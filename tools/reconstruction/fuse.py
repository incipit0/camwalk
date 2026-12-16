"""Recover radial distances (metres) from tangent predictions and survey constraints."""

import sys, json, hashlib
import numpy as np
import cv2
from predict import CACHE, ROOT, FOV, SCENES, IMAGES, rays, views


def field(angles, table):
    # A wall segment is linear in *inverse* depth in the perspective domain.
    t = np.array(table)
    i = np.clip(np.searchsorted(t[:, 0], angles, side="right") - 1, 0, len(t) - 2)
    a, b = t[i, 0], t[i + 1, 0]
    rad = np.pi / 500
    return (
        np.tan((t[i, 1] - 250) * rad) * np.sin((b - angles) * rad)
        + np.tan((t[i + 1, 1] - 250) * rad) * np.sin((angles - a) * rad)
    ) / np.sin((b - a) * rad)


# Ground contacts marked on the archived 2:1 photos, normalised to 1000 x 500.
# A base contact alone constrains the depth of a vertical masonry plane.
court = [
    (0, 300),
    (20, 286),
    (60, 295),
    (235, 258),
    (282, 261),
    (293, 265),
    (332, 293),
    (351, 310),
    (386, 298),
    (468, 268),
    (500, 258.5),
    (535, 258),
    (602, 257.4),
    (653, 255.8),
    (673, 255.9),
    (746, 258.4),
    (785, 260),
    (799, 269),
    (830, 275),
    (877, 279),
    (942, 284),
    (1000, 300),
]
street = {
    "little-rose": [
        (0, 278),
        (81, 281),
        (151, 292),
        (255, 308),
        (307, 306),
        (378, 289),
        (437, 266),
        (480, 253),
        (520, 254),
        (570, 277),
        (658, 295),
        (777, 298),
        (915, 282),
        (1000, 278),
    ],
    "fitzwilliam": [
        (0, 278),
        (93, 282),
        (163, 295),
        (237, 301),
        (352, 292),
        (441, 267),
        (483, 254),
        (522, 256),
        (597, 281),
        (705, 299),
        (796, 298),
        (899, 282),
        (1000, 278),
    ],
    "terraces": [
        (0, 277),
        (110, 287),
        (191, 293),
        (248, 300),
        (366, 283),
        (438, 268),
        (484, 253),
        (510, 253),
        (582, 275),
        (668, 288),
        (771, 292),
        (872, 283),
        (1000, 277),
    ],
}
HEIGHT = 1.62


def bounds(name, w):
    theta = np.arange(w) * 1000 / w
    contacts = field(theta, court if name == "cambridge" else street[name])
    h = HEIGHT if name == "cambridge" else 2.15
    return contacts / h


def projection(d, basis):
    direction = d @ basis.T
    forward = direction[..., 2]
    xy = (
        direction[..., :2]
        / np.maximum(0.001, forward[..., None])
        / np.tan(np.deg2rad(FOV * 0.5))
    )
    mask = np.max(abs(xy), axis=-1) < 1
    mask &= forward > 0.05
    # Smooth falloff on the tangent frame boundaries.
    return mask, forward, xy, np.prod(np.maximum(0, 1 - xy**2), axis=-1)


def observations(d, basis, depth):
    mask, z, xy, weight = projection(d, basis)
    h, w = depth.shape
    px = ((xy[..., 0] + 1) * 0.5 * w - 0.5).astype(np.float32)
    py = ((1 - xy[..., 1]) * 0.5 * h - 0.5).astype(np.float32)
    value = cv2.remap(
        depth, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE
    ).reshape(mask.shape)
    return value, z, weight * mask


def fit(name, data):
    w, h = 192, 96
    directions = rays(w, h)
    horizon = bounds(name, w)
    ground = -directions[..., 1] / (HEIGHT if name == "cambridge" else 2.15)
    wall = horizon * np.linalg.norm(directions[..., ::2], axis=2)
    anchors = []
    path = ROOT / "tools/reconstruction/anchors.json"
    if name != "cambridge":
        info = json.loads(path.read_text())
        anchors = info[name]["anchors"]
        if not anchors:
            raise ValueError(f"Missing stereo anchors for {name}")
    d = directions.reshape(-1, 3)
    if anchors:
        u, v = np.array([[p["u"], p["v"]] for p in anchors]).T
        a, b = (u - 0.5) * 2 * np.pi, (0.5 - v) * np.pi
        d = np.concatenate(
            [d, np.stack([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)], 1)]
        )
    # Each tangent has an unknown inverse-depth scale and zero point.
    # Solve for them jointly using overlaps and metric observations.
    history = []
    system = []
    for i, (basis, depth) in enumerate(zip(views(name), data)):
        value, z, weight = observations(d, basis, depth)
        j = np.stack([value * z, z], 1)
        matrix = np.zeros((len(d), 2 * len(data) + 1))
        matrix[:, 2 * i : 2 * i + 2] = j

        def constrain(m, target, factor):
            x = m.copy()
            x[:, -1] = target
            use = factor > 1e-5
            system.append(x[use] * np.sqrt(factor[use, None]))

        n = w * h
        active = weight[:n].reshape(h, w)
        if name == "cambridge":
            known = (ground > wall + 0.016) & (ground < 0.60)
            known[:, int(w * 0.59) : int(w * 0.644)] &= (
                ground[:, int(w * 0.59) : int(w * 0.644)] > 0.35
            )
            constrain(matrix[:n], ground.ravel(), (known * active).ravel())
        else:
            known = (ground > wall) & (ground < 0.143)
            constrain(matrix[:n], ground.ravel(), (known * active).ravel() * 2.0)
        known = (
            (ground < wall * 0.88)
            & (directions[..., 1] > -0.02)
            & (directions[..., 1] < 0.21)
            & (wall > 0.032)
        )
        constrain(matrix[:n], wall.ravel(), (known * active).ravel() * 0.9)
        if anchors:
            constrain(
                matrix[n:], 1 / np.array([p["d"] for p in anchors]), weight[n:] * 8.0
            )
        constrain(matrix[:n], np.zeros(n), (weight[:n] * (value[:n] < 0.04)) * 0.6)
        for prev, prevWeight in history:
            constrain(matrix - prev, 0, weight * prevWeight * 1.4)
        history.append((matrix, weight))
    mat = np.concatenate(system)
    x, y = mat[:, :-1], mat[:, -1]
    q = np.ones_like(y)
    for _ in range(6):
        p = np.linalg.lstsq((x.T * q) @ x, (x.T * q) @ y, rcond=None)[0]
        q = 1 / np.sqrt(1 + ((x @ p - y) / 0.012) ** 2)
    return p.reshape(-1, 2)


def regularise(name, d, guess, ground):
    """Fit walls on vertical support lines and ground on a level plane.

    Model depth varies across the sky and tiny objects such as posts. Allowing
    each edge to jump straight to infinity tears the roofline on translation.
    Constrain the nearby part of the sky to continue the tangent of each roof.
    """
    h, w = guess.shape
    x = np.arange(w) * 1000 / w
    y = np.arange(h)[:, None] * 500 / h
    horizontal = np.linalg.norm(d[..., ::2], axis=2)

    def blur(q, r):
        return cv2.GaussianBlur(q.astype(np.float32), (0, 0), r)

    def rise(t, a, b):
        u = np.clip((t - a) / (b - a), 0.0, 1.0)
        return u * u * (3 - 2 * u)

    profile = guess[int(h * 0.446) : int(h * 0.483)]
    core = np.median(profile, axis=0)
    if name == "cambridge":
        # The cloister and east face are measured from the arch springing
        # line and the base of the masonry. Preserve small relief in stone.
        near = np.clip(
            field(
                x,
                [
                    (0, 297),
                    (62, 299),
                    (176, 275),
                    (238, 259),
                    (280, 260),
                    (291, 264),
                    (335, 295),
                    (351, 307),
                    (383, 300),
                    (467, 271),
                    (501, 259.5),
                    (595, 257.9),
                    (672, 256.1),
                    (780, 258.5),
                    (791, 263),
                    (804, 271),
                    (840, 275),
                    (891, 281),
                    (938, 285),
                    (1000, 297),
                ],
            )
            / HEIGHT,
            0.012,
            0.4,
        )
        mask = rise(x, 280, 293) * (1 - rise(x, 922, 962))
        core = near * mask + core * (1 - mask)
        profile = blur(core[None, :], 1.9)
        relief = 0.055
    else:
        # Regularise along the runs of terraces. Depth anchors and camera
        # scale still determine the actual plane positions.
        profile = blur(core[None, :], 9.0)
        relief = 0.07
        if name == "fitzwilliam":
            # The matched column faces are 18 m away, the rail ~9 m.
            # Keep the depth break on the rail's top edge, below the columns.
            normal = np.maximum(0.25, np.cos((x - 735) * np.pi / 500))
            facade = normal / 18.2
            balustrade = normal / 9.1
            frontage = rise(x, 541, 600) * (1 - rise(x, 887, 940))
            coping = np.interp(
                x,
                [587, 620, 651, 665, 688, 745, 793, 814, 831, 850, 866, 899],
                [243, 244, 245, 238, 240, 241, 243, 241, 249, 250, 245, 248],
            )
            model = facade + (balustrade - facade) * rise(y, coping - 0.4, coping + 1.2)
            profile = profile * (1 - frontage) + model * frontage
        if name == "terraces":
            # The façade recedes by ~2 m along the terrace.
            row = rise(x, 74, 138) * (1 - rise(x, 406, 464))
            depth = np.interp(x, [130, 213, 282, 332, 406], [8.9, 8.6, 9.6, 10.2, 10.9])
            normal = np.maximum(0.21, np.cos((x - 235) * np.pi / 500))
            profile = profile * (1 - row) + row * normal / depth
            # Preserve the row of bikes as a foreground layer along the
            # kerb, with the transition along the pavement above the bars.
            tops = np.interp(
                x,
                [175, 225, 242, 258, 280, 303, 333, 357, 387, 407, 431],
                [283, 287, 286, 291, 279, 273, 271, 266, 264, 262, 258],
            )
            rack = rise(x, 234, 267) * (1 - rise(x, 415, 435))
            forward = rack * rise(y, tops - 4, tops + 4)
            profile = profile * (1 - forward) + forward * normal / 4.85
    envelope = profile * horizontal
    detail = blur(guess, 1.9)
    delta = np.clip(detail - envelope, -envelope * 0.18, envelope * 0.18)
    walls = envelope + relief * delta
    skyline = rise(y, 6, 55) if name == "cambridge" else rise(y, 10, 64)
    shell = walls * skyline
    # Keep physical ground contacts sharp without adding rounded footings.
    return np.maximum(shell, ground)


def reconstruct(name):
    w = 1280
    h = w // 2
    d = rays(w, h)
    with np.load(CACHE / (name + ".npz")) as cache:
        if (
            str(cache["sha256"])
            != hashlib.sha256((IMAGES / (name + ".jpg")).read_bytes()).hexdigest()
        ):
            raise ValueError(f"Photo changed. Run predict.py {name} again.")
        data = cache["values"]
    coeff = fit(name, data)
    print(name, "scales", coeff[:, 0].round(3), "offsets", coeff[:, 1].round(3))
    acc = np.zeros((h, w), np.float32)
    count = np.zeros_like(acc)
    for basis, depth, (a, b) in zip(views(name), data, coeff):
        v, z, q = observations(d, basis, depth)
        acc += (a * v + b) * z * q
        count += q
    guess = acc / np.maximum(0.0001, count)
    ground = -d[..., 1] / (HEIGHT if name == "cambridge" else 2.15)
    guess = regularise(name, d, guess, ground)
    if not np.isfinite(guess).all():
        raise ValueError(f"Invalid depth estimate for {name}")
    guess = np.clip(guess, 1 / 125, 1 / 0.8)
    # Smooth the depth field, never the source RGB.
    out = cv2.GaussianBlur(np.pad(guess, ((0, 0), (2, 2)), mode="wrap"), (5, 5), 0.7)[
        :, 2:-2
    ]
    destination = ROOT / "client/public/reconstructions"
    destination.mkdir(parents=True, exist_ok=True)
    # Fixed point inverse range. Decode with distance = 50000 / stored.
    binary = np.rint(out * 50000).astype("<u2")
    binary.tofile(destination / (name + ".depth"))
    return out


if __name__ == "__main__":
    cv2.setNumThreads(3)
    for name in sys.argv[1:] or SCENES:
        reconstruct(name)
