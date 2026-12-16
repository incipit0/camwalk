# Rebuilding the Cambridge photo walks

Run these steps only when rebuilding the geometry. The game ships the four depth grids and the original JPEGs. Neither Python nor the neural model runs in the browser or on the Express server.

## Reproduce the files

From the repository root in Windows PowerShell with Python 3.11 installed, create a local environment and fetch the [Depth Anything V2 Small ONNX weights](https://huggingface.co/onnx-community/depth-anything-v2-small). The cache is ignored by Git.

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install numpy==2.2.6 scipy==1.14.1 opencv-python-headless==4.10.0.84 onnxruntime==1.32.0
curl.exe --fail --location --create-dirs https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx -o test-results/reconstruct/small.onnx
Get-FileHash test-results/reconstruct/small.onnx -Algorithm SHA256
```

The model used for these grids has SHA-256 `AFB6A5C28F3B6BF1618C6E43F02073EF9DFDC70E937502D51603E57B0A1DF10C`. Check the digest before loading the model. For the three street scenes, [anchors.json](anchors.json) already contains the triangulated observations. To recalculate them from neighbouring photographs, follow [the stereo instructions](STEREO.md) and run `.\.venv\Scripts\python.exe tools/reconstruction/stereo.py --download` before fusion.

```powershell
.\.venv\Scripts\python.exe tools/reconstruction/predict.py
.\.venv\Scripts\python.exe tools/reconstruction/fuse.py
npm.cmd test
```

Both Python commands also accept a list of scene names. For example, append `fitzwilliam terraces` to each to rebuild only those two grids. Changing only the geometric constraints in `fuse.py` requires just the second command. The fusion step checks each cached prediction against the source JPEG digest.

## How it works

1. `predict.py` samples 630 × 630 rectilinear views with a 98° field of view every 45° in longitude. Pembroke uses two rings of eight views. The street captures use a single ring of eight. The model predicts relative depth independently in each view.
2. `stereo.py` matches the three street views to their six adjacent frames. Relative pose, triangulation and GPS-based scale estimates give 2,118 accepted points in this version. Pembroke has only one image, so its scale relies on camera height, the ground plane and visible masonry contacts.
3. `fuse.py` jointly fits the scale and offset of each inverse-depth prediction by robust least squares. It combines the overlaps with the floor, estimated wall positions and matched feature distances. Vertical masonry, the museum balustrade, terrace bike rack and rooflines have additional constraints to reduce visible distortion under translation. All measurements are approximate.
4. Each `.depth` file is a 1280 × 640 little-endian unsigned 16-bit array with no header. Rows run from the top of the photo downwards. Values represent inverse radial range. Divide 50,000 by a sample to get the estimated distance in metres. The grid wraps in longitude.
5. [PhotoScene.tsx](../../client/src/three/PhotoScene.tsx) converts these ranges into an indexed Three.js mesh and projects the original image. [Planter.tsx](../../client/src/three/Planter.tsx) and [Beacon.tsx](../../client/src/three/Beacon.tsx) reconstruct foreground objects as separate meshes. The ground under the camera car and small patches behind foreground objects are filled in by the shader. Phones use a lower tessellation density.
6. Movement stays near the original viewpoint. A depth grid records one visible surface per ray and cannot recover hidden geometry. The greatest distortions are around overlapping people, vegetation, vehicles, thin railings and the pavement. The photos freeze lighting and bystanders at capture time. Weather and night colour changes are artistic effects.

See the [credits and licences](../../client/public/reconstructions/credits.html) for photographers, source files, reconstruction tools and attribution. The Trumpington Street image adaptations, triangulated points and derived street grids are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
