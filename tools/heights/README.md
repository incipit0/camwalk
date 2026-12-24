# Cambridge roof elevations

`survey.py` joins 1 m Environment Agency lidar samples to the building rings in
[the Cambridge extract](../../client/src/geo/README.md). The generated table
`client/src/geo/heights.json` covers 538 of the 606 source footprints, including
524 with non-flat elevation profiles. The renderer can keep its separate
hand-modelled landmarks. Tiny structures, open roofs, works in progress and
footprints with too few reliable samples keep their existing models.

## Rebuild

Run from the repository root using Python 3.11 or 3.12. The following example
uses PowerShell. On Unix, replace `.venv/Scripts/python.exe` with `.venv/bin/python`.

```powershell
python -m venv tools/heights/.venv
tools/heights/.venv/Scripts/python.exe -m pip install -r tools/heights/requirements.txt
tools/heights/.venv/Scripts/python.exe tools/heights/survey.py
node_modules/.bin/tsx.cmd tools/heights/check.ts
```

The first run downloads around 260 MB into the ignored virtual environment.
Subsequent runs check SHA-256 fingerprints and can run offline. The game serves
only the derived data. It never requests surveys or coordinate transforms at runtime.

## Method and limitations

The 2022 last-return surface and bare-earth terrain composites on tiles
`TL4055` and `TL4555` share a metre grid in EPSG:27700. Their GeoPackage
metadata identifies flight P_10771 on 11 December 2019 throughout the crop.
The script subtracts terrain elevation from surface elevation, inverts the
game projection and uses the [Ordnance Survey OSTN15 grid](https://github.com/OrdnanceSurvey/os-transform)
via PROJ to place the map outlines on the British National Grid. The global
grid shift file is a build dependency and is not distributed with the game.

Street edges can contain pavement and adjacent structures. The fit uses a
one-metre inset where possible to estimate the main volume, rejects low returns,
then bounds the 18th and 94th percentiles around the core median to estimate the
eaves and ridge. Individual roof profiles retain local relief between these bounds.
The script applies a local median filter with 35% weight and samples that surface
on a grid aligned with the game. Different survey dates, complex roofs, trees
and imperfect map alignment can introduce errors. The height of a roof at
street level cannot establish the exact number of storeys or window positions.

Each entry starts with two integer decimetre values for eaves and ridge height.
For non-flat roofs the next four entries are the grid origin in east and south
metres, its row width, and a base64 string of unsigned decimetre offsets.
Each row runs west to east at 1 m spacing. The client interpolates across cells.

## Regional buildings

After the environment setup above, run

```powershell
tools/heights/.venv/Scripts/python.exe -B tools/heights/test_regional.py
tools/heights/.venv/Scripts/python.exe -B tools/heights/regional.py
tools/heights/.venv/Scripts/python.exe -B tools/heights/regional.py --check
npm run buildings -- --all w860363254
```

The separate [regional fitter](regional.py) uses the raw metre terrain mosaic
from [the terrain generator](../terrain/generate.py) before smoothing, water
conditioning and resampling. It reuses the two southern DSM archives, the
four DTM archives and the OSTN15 grid. For TL4060 and TL4560 it requests
eight integer-metre crops from the Environment Agency’s last-return DSM
coverage service. The crop coordinates and elevation fingerprints are in
`NORTH`. The fingerprint covers row-major little-endian float32 heights so
TIFF container metadata can change. The service may change edition. Check
the survey and its licence before updating a fingerprint. The complete
regional cache uses about 408 MB. A warm rebuild works offline.

The source outlines come from [region.json](../../client/src/geo/region.json).
Project every outer ring and courtyard into EPSG:27700. Compare DSM and
DTM at the same cell centres. Reject tiny shapes, missing roofs, sparse
returns and visibly conflicting height clusters. Use an 80 cm inset to
check interior coverage, then recover the edges for the eaves. On simple
quadrangles try a symmetric pair of slopes along each axis. Require returns
at both eaves and near the crest. Refit without large residuals and limit
the 75th percentile error to 44 cm or 24% of the rise, whichever is smaller.
For the rest, record the 18th and 94th percentiles of the dominant volume,
or use a single median for low relief.

The `roofs` table in `client/src/geo/regionalHeights.json` contains 14,859
of 19,872 full IDs. Keeping them together avoids a JavaScript binding per
building. Each entry starts with eaves and ridge in integer decimetres above bare
earth. There are 709 nearly level roofs, 1,320 two-slope fits and 12,830
height ranges with no inferred direction. Only two-slope fits have a third
integer. A 1 puts the eaves on edges 1 and 3 of the original outline, a 2
on edges 2 and 4. Regenerate from the source after a footprint or vertex
order change. Preserve the complete ID, including any part suffix.

The survey is evidence for a contributor. A fitted range can include
dormers, parapets, vegetation or later changes to a building. The
central flight date is specific to the central crop. Avoid assigning this
date to every regional site. A fit cannot establish a storey count or
current tenant. Keep hand-built exceptions and compare the whole terrace
before adopting a new massing. See the [district checks](../region/CONTRIBUTING.md).

## Credits

- [LIDAR Composite DSM 1 m](https://environment.data.gov.uk/dataset/9ba4d5ac-d596-445a-9056-dae3ddec0178) and
  [LIDAR Composite DTM 1 m](https://environment.data.gov.uk/dataset/13787b9a-26a4-4775-8523-806d13af58fc).
  © Environment Agency copyright and/or database right 2022. All rights reserved.
  Available under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
  The adapted databases in `heights.json` and `regionalHeights.json` are released under the
  [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
  Preserve both credits when redistributing them.
