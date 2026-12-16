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

## Credits

- [LIDAR Composite DSM 1 m](https://environment.data.gov.uk/dataset/9ba4d5ac-d596-445a-9056-dae3ddec0178) and
  [LIDAR Composite DTM 1 m](https://environment.data.gov.uk/dataset/13787b9a-26a4-4775-8523-806d13af58fc).
  © Environment Agency copyright and/or database right 2022. All rights reserved.
  Available under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
  The adapted database in `heights.json` is released under the
  [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
  Preserve both credits when redistributing it.
