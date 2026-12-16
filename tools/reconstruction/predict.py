"""Depth on overlapping tangent cameras. The original photographs stay unchanged.
Run from the repository root. The inference cache is deliberately outside the app.
"""

from pathlib import Path
import argparse
import hashlib
import numpy as np
import cv2
import onnxruntime as ort

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / "test-results/reconstruct"
IMAGES = ROOT / "client/public/panoramas"
SCENES = ("cambridge", "little-rose", "fitzwilliam", "terraces")
FOV = 98
RES = 630


def views(name):
    # Right/up/forward in an east/up/north local frame with the central
    # meridian facing north. Rows of this basis are the camera axes.
    for pitch in (-23, 34) if name == "cambridge" else (9,):
        for heading in range(0, 360, 45):
            a, b = np.deg2rad([heading, pitch])
            c, s = np.cos(a), np.sin(a)
            u, v = np.cos(b), np.sin(b)
            yield np.array(
                [[c, 0, -s], [-s * v, u, -c * v], [s * u, v, c * u]], np.float32
            )


def equirect(d):
    return (
        np.arctan2(d[..., 0], d[..., 2]) / (2 * np.pi) + 0.5,
        0.5 - np.arcsin(np.clip(d[..., 1], -1, 1)) / np.pi,
    )


def rays(w, h):
    lng, lat = np.meshgrid(
        (np.arange(w, dtype=np.float32) / w - 0.5) * (2 * np.pi),
        (0.5 - np.arange(h, dtype=np.float32) / h) * np.pi,
    )
    return np.stack(
        [np.sin(lng) * np.cos(lat), np.sin(lat), np.cos(lng) * np.cos(lat)], -1
    )


def infer(session, name):
    src = IMAGES / (name + ".jpg")
    pano = cv2.imread(str(src))
    h, w = pano.shape[:2]
    side = np.tan(np.deg2rad(FOV / 2))
    x, y = np.meshgrid(
        ((np.arange(RES) + 0.5) * 2 / RES - 1) * side,
        (1 - (np.arange(RES) + 0.5) * 2 / RES) * side,
    )
    rays = np.stack([x, y, np.ones_like(x)], -1).astype(np.float32)
    rays /= np.linalg.norm(rays, axis=-1, keepdims=True)
    values = []
    for i, basis in enumerate(views(name)):
        u, v = equirect(rays @ basis)
        rgb = cv2.remap(
            pano, u * w - 0.5, v * h - 0.5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP
        )[..., ::-1]
        data = (rgb / 255.0 - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
        disparity = session.run(
            None,
            {
                "pixel_values": np.ascontiguousarray(
                    data.transpose(2, 0, 1)[None], np.float32
                )
            },
        )[0][0]
        if not np.isfinite(disparity).all():
            raise ValueError("Invalid depth map")
        values.append(disparity)
        print(
            name,
            i,
            np.percentile(disparity, [0.2, 5, 50, 95, 99.8]).round(2),
            flush=True,
        )
    np.savez(
        CACHE / (name + ".npz"),
        values=values,
        sha256=hashlib.sha256(src.read_bytes()).hexdigest(),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default=CACHE / "small.onnx")
    parser.add_argument("names", nargs="*")
    args = parser.parse_args()
    CACHE.mkdir(parents=True, exist_ok=True)
    options = ort.SessionOptions()
    options.intra_op_num_threads = 6
    cv2.setNumThreads(3)
    session = ort.InferenceSession(
        str(args.model), sess_options=options, providers=["CPUExecutionProvider"]
    )
    for name in args.names or SCENES:
        infer(session, name)
