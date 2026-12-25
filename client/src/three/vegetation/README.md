# Canopy survey

Tree rendering uses local game assets. The offline generators use the
[roof survey](../../../../tools/heights/README.md) environment and its cached
surface, terrain and OSTN15 files. Follow the [western survey](../../../../tools/terrain/README.md#western-tree-crowns)
to regenerate `westCanopy.json`. To regenerate `canopy.json` for the centre,
add SciPy 1.16 or later for spatial peak finding. From the project root, PowerShell users can run

```powershell
tools/heights/.venv/Scripts/python.exe -m pip install "scipy>=1.16"
New-Item -ItemType Directory -Force client/src/three/vegetation/.venv
node_modules/.bin/tsx.cmd -e "import {centreTrees} from './client/src/geo/centreTrees';import {writeFileSync} from 'node:fs';writeFileSync('client/src/three/vegetation/.venv/all.json',JSON.stringify(centreTrees))"
tools/heights/.venv/Scripts/python.exe client/src/three/vegetation/survey.py client/src/three/vegetation/.venv/all.json
```

The extra two first-return tiles require approximately 137 MB in the ignored
cache. Each entry in `measured` holds estimated height and crown radius in metres.
The script uses 90th percentile first-return height above terrain near a mapped
stem, with 16 radial sections for crown size. Gaps between first and last returns
help identify vegetation. Additional peaks along the Backs are filtered against
mapped structures, water, streets and existing trees. They approximate tree
centres, so an irregular crown might represent several stems. Individual
locations, willows and the Trinity Gate pair may be set explicitly in
`geo/centreTrees.ts`. The scene uses the same marker array for central trees and collision bodies.
Near King's Bridge, Mill Pond and First Island the planted stem positions are
estimates on dry ground under the surveyed crowns. Their outer branches can
overhang the Cam. The two regional corrections in `regionalTreePoint` preserve
the source coordinates and ordering in the generated map.

## Regional crowns

A regional tree with both `height` and `diameter_crown` fills its surveyed size.
[forms.ts](forms.ts) gives a few genera their own outline, e.g. a weeping willow,
a yew dome or a palm. Add one only when it can be told apart from across a road.
[headroom.ts](headroom.ts) lifts the branches over mapped roads and paths, so
small trees elsewhere can branch low. It does not know paths that exist only in
a place plan.

OpenStreetMap trees without a size grow to a random 8 to 15 m. List a measured
size in a place plan at the same spot to replace one. For the finished western
places see [mappedTrees.ts](../regional/places/plans/mappedTrees.ts).

[Source attributions and licences](../../../public/vegetation/credits.html) include
© Environment Agency copyright and/or database right 2022, Open Government
Licence v3.0, and © OpenStreetMap contributors. The adapted canopy database is
available under the [Open Database Licence](https://opendatacommons.org/licenses/odbl/1-0/).
