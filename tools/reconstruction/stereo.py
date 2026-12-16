"""Triangulate measured spherical feature pairs from the Panoramax sequence.

Run from the repository with --download once to cache the six neighboring
frames outside /client. See STEREO.md for conventions, provenance and limits.
"""
import argparse
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

import cv2 as cv
import numpy as np
from scipy.optimize import least_squares

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SOURCE = json.loads((HERE / "frames.json").read_text())
FRAMES = {f["rank"]: f for f in SOURCE["frames"]}
CENTERS = {"little-rose": 46, "fitzwilliam": 49, "terraces": 52}
SIZE = (5760, 2880)
RAD_TO_PX = SIZE[0] / (2 * np.pi)
THREE_AXES = np.diag([1., -1., -1.])


def frame(rank, download):
    meta = FRAMES[rank]
    path = ROOT / meta["file"]
    if not path.exists():
        if not download or path.parent != ROOT / "test-results/stereo":
            raise FileNotFoundError(f"{path} absent. Use --download for missing neighbors.")
        url = meta["source"]
        if not url.startswith("https://panoramax.openstreetmap.fr/images/"):
            raise ValueError(url)
        with urlopen(url, timeout=45) as response:
            data = response.read()
    else:
        data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != meta["sha256"]:
        raise ValueError(f"Source changed: {path}. Verify the new photo and its license.")
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    gray = cv.imdecode(np.frombuffer(data, np.uint8), cv.IMREAD_GRAYSCALE)
    if gray.shape != SIZE[::-1]:
        raise ValueError(f"Unexpected image dimensions for {rank}")
    return gray


def trajectory():
    """Smooth horizontal GPS over the contiguous 34-second traverse."""
    points = list(FRAMES.values())
    ll = np.array([[p["lon"], p["lat"]] for p in points])
    t = np.array([p["rank"] - 49 for p in points])
    # WGS84 metres per degree around latitude 52.20 N.
    xy = (ll - ll[0]) * [68366., 111267.]
    polynomial = np.polynomial.polynomial
    fit = polynomial.polyfit(t, xy, 2)
    return {p["rank"]: polynomial.polyval(s, fit) for p, s in zip(points, t)}


def unit(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-10)


def rays(uv):
    lon, lat = ((uv - .5) * [2*np.pi, np.pi]).T
    return np.column_stack([np.sin(lon)*np.cos(lat), np.sin(lat), np.cos(lon)*np.cos(lat)])


def detect(img, mask):
    keys, des = cv.SIFT_create(nfeatures=26000, contrastThreshold=.024).detectAndCompute(img, mask)
    pixels = np.float64([p.pt for p in keys]) + .5
    root_sift = np.sqrt(des / np.maximum(des.sum(axis=1, keepdims=True), 1e-6))
    return pixels, root_sift


def features(gray):
    w, h = 3840, 1920
    img = cv.resize(gray, (w, h), interpolation=cv.INTER_AREA)
    mask = np.zeros_like(img)
    mask[int(h*.22):int(h*.715), :] = 255
    pixels, descriptors = detect(img, mask)
    return pixels / [w,h], descriptors


def project(vectors):
    x,y,z = vectors
    return np.arctan2(x,z)/(2*np.pi)+.5, np.arctan2(y,np.hypot(x,z))/np.pi+.5


def side_features(gray, axes):
    # Perspective planes aligned with the street keep the same apparent
    # window shape despite the wide baseline. Only matching uses these
    # projections. All observations are returned in original spherical UV.
    w,h,f = 3200,1600,685.
    right, down, forward = axes.astype(np.float32)
    def direction(x,y):
        return [c + a*((x-w/2)/f) + b*((y-h/2)/f) for a,b,c in zip(right,down,forward)]
    u,v = project(direction(np.arange(w,dtype=np.float32)[None,:]+.5,
                            np.arange(h,dtype=np.float32)[:,None]+.5))
    rect = cv.remap(gray, u*SIZE[0]-.5, v*SIZE[1]-.5, cv.INTER_LINEAR, borderMode=cv.BORDER_WRAP)
    pixels, descriptors = detect(rect, ((v>.215)&(v<.705)).astype(np.uint8)*255)
    uv = np.column_stack(project(direction(*pixels.T)))
    return uv, descriptors


def pairs(first, second):
    u, a = first
    v, b = second
    matcher = cv.FlannBasedMatcher(dict(algorithm=1, trees=4), dict(checks=70))

    def best(x, y):
        return {(m.queryIdx, m.trainIdx) for m, n in matcher.knnMatch(x, y, k=2)
                if m.distance < .79*n.distance}

    matches = sorted(best(a, b) & {(j, i) for i, j in best(b, a)})
    i, j = np.array(matches).T
    # Multiple SIFT orientations at a single point do not provide independent evidence.
    keep = np.unique(np.rint(u[i]*SIZE), axis=0, return_index=True)[1]
    return u[i[keep]], v[j[keep]]


def pose(a, b):
    """Initialize an essential matrix, then refine spherical epipolar error."""
    # For the initializer, exclude rays near the singular side horizon of
    # the pinhole model. The spherical fit below uses the entire image.
    ok = (np.abs(a[:, 2]) > .25) & (np.abs(b[:, 2]) > .25)
    e, _ = cv.findEssentialMat(a[ok,:2]/a[ok,2:], b[ok,:2]/b[ok,2:], np.eye(3),
                               method=cv.USAC_MAGSAC, threshold=.012, maxIters=15000)
    r1, r2, t = cv.decomposeEssentialMat(e)
    r = max([r1,r2], key=np.trace)  # successive frames face roughly the same way
    p = np.r_[cv.Rodrigues(r)[0].ravel(), t.ravel()]

    def unpack(x):
        return cv.Rodrigues(x[:3])[0], unit(x[3:])

    def error(x):
        r, t = unpack(x)
        return np.sum(unit(np.cross(t, a@r.T))*b, axis=1)

    for width in [.02,.009,.0045,.003]:
        keep = np.abs(error(p)) < width
        p = least_squares(lambda x: np.r_[error(x)[keep], np.linalg.norm(x[3:])-1], p,
                          loss="soft_l1", f_scale=.0013, max_nfev=80).x
    r, t = unpack(p)
    rotated = a@r.T
    cos = np.sum(rotated*b, axis=1)
    # Closest points on two 3D viewing rays in the neighbor's coordinate frame.
    da, db = rotated@t, b@t
    first = (cos*db-da) / np.maximum(1-cos**2, 1e-10)
    second = (db-cos*da) / np.maximum(1-cos**2, 1e-10)
    angle = np.arccos(np.clip(cos,-1,1))
    ok = (np.abs(error(p)) < .003) & (angle > .04) & (first*second > 0)
    if ok.sum() < 18:
        raise ValueError(f"Insufficient spherical matches: {ok.sum()}")
    if np.median(first[ok]) < 0:
        t, first, second = -t, -first, -second
    return r, t, first, second, angle


def triangulate(center, neighbor, photo1, photo2, reference, baseline):
    uv1, uv2 = pairs(reference, features(photo2))
    r, t, _, _, _ = pose(rays(uv1), rays(uv2))
    forward = (-r.T@t)*np.sign(neighbor-center)
    right = unit(np.cross([0.,1.,0.], forward))
    down = np.cross(forward, right)
    for sign in [-1., 1.]:
        axes = np.array([-sign*forward, down, sign*right])
        side1, side2 = pairs(side_features(photo1, axes), side_features(photo2, axes@r.T))
        uv1 = np.vstack([uv1, side1])
        uv2 = np.vstack([uv2, side2])
    a, b = rays(uv1), rays(uv2)
    r, t, d1, d2, angle = pose(a,b)
    d1, d2, t = d1*baseline, d2*baseline, t*baseline
    # Project the measured center pixel at its best-fit depth. The angular
    # error is measured against the independently observed neighbor pixel.
    xyz = a*d1[:,None]
    residual = unit(xyz@r.T+t)
    error = np.arccos(np.clip(np.sum(residual*b, axis=1), -1, 1))*RAD_TO_PX
    parallax = np.degrees(angle)
    height = -xyz@down
    keep = ((error < 2.35) & (parallax > 3.5) & (parallax < 145) &
            (d1 > 2) & (d1 < 100) & (d2 > 2) & (height > -2.65) & (height < 31))
    data = []
    for i in np.flatnonzero(keep):
        u,v = uv1[i].round(7).tolist()
        u2,v2 = uv2[i].round(7).tolist()
        x,y,z = (xyz[i]@THREE_AXES).round(5).tolist()
        data.append(dict(u=u, v=v, d=round(float(d1[i]),5), x=x, y=y, z=z,
                         neighbor=neighbor, u2=u2, v2=v2, errorPx=round(float(error[i]),4),
                         parallaxDeg=round(float(parallax[i]),3)))
    print(f"{center} -> {neighbor}: {keep.sum()}/{len(a)} inliers, "
          f"median angular error {np.median(error[keep]):.2f}px, "
          f"rotation {np.degrees(cv.Rodrigues(r)[0].ravel()).round(2)}, "
          f"translation {(-r.T@t).round(2)}", flush=True)
    transform = dict(rank=neighbor, baselineM=round(float(baseline),5),
                     R=(THREE_AXES@r@THREE_AXES).round(9).tolist(),
                     t=(THREE_AXES@t).round(7).tolist(),
                     centerInScene=(-THREE_AXES@r.T@t).round(7).tolist())
    return data, transform


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--download", action="store_true", help="Cache missing neighbors in test-results/stereo")
    args = parser.parse_args()
    cv.setNumThreads(4)
    smoothed = trajectory()
    output = {}
    for name, center in CENTERS.items():
        photo = frame(center,args.download)
        reference = features(photo)
        anchors, transforms = [], []
        for neighbor in [center-1,center+1]:
            cv.setRNGSeed(neighbor)
            baseline = np.linalg.norm(smoothed[center]-smoothed[neighbor])
            data, transform = triangulate(center, neighbor, photo, frame(neighbor,args.download), reference, baseline)
            anchors.extend(data)
            transforms.append(transform)
        output[name] = dict(rank=center, width=SIZE[0], height=SIZE[1],
                            neighbors=transforms, anchors=anchors)
    (HERE / "anchors.json").write_text(json.dumps(output, separators=(",", ":"))+"\n")


if __name__ == "__main__":
    main()
