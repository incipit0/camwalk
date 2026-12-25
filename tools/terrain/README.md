# Cambridge terrain

The client and server use [the same ground surface](../../shared/terrain.ts).
The height grids cover the playable boundary with a margin of at least 400 m.
Meshes, walking and placement can sample any point without a network request.

## Rebuild

Use the [roof survey environment](../heights/README.md#rebuild) with Python
3.11 or 3.12. The pinned rasterio wheel includes GDAL 3.9 or newer for nearest
bank filling. Run these commands from the repository root. On Unix replace
`.venv/Scripts/python.exe` with `.venv/bin/python`.

```powershell
python -m venv tools/heights/.venv
tools/heights/.venv/Scripts/python.exe -m pip install -r tools/heights/requirements.txt
tools/heights/.venv/Scripts/python.exe -B tools/terrain/generate.py
tools/heights/.venv/Scripts/python.exe -B tools/terrain/shore.py
tools/heights/.venv/Scripts/python.exe -B tools/terrain/lawns.py
node --import tsx tools/terrain/footway-gaps.ts
tools/heights/.venv/Scripts/python.exe -B tools/terrain/test_generate.py
```

The first terrain build downloads about 247 MB into the ignored environment,
or 119 MB if the roof surveys are cached. The generator verifies SHA-256
fingerprints on every run. Later runs can work offline. Use the
`generate.py --check` option to compare the height data without overwriting it.
All four generators accept `--out <path>`. After a map update, rebuild
the affected layers in the order shown above.

- Changes to road centrelines, road types or bridge approaches in either
  `landscape.json` or `region.json` require `generate.py` and `footway-gaps.ts`.
  The terrain smoother uses the mapped carriageways and bridge endpoints.
- Changes to the river, water masks, First or Second Island outlines or
  grid layout require `generate.py` followed by `shore.py`. Other regional
  grass outline changes require only `shore.py`.
- Changes to elevations alone require only `generate.py`.
- Changes to grass outlines or their vertex order in `landscape.json`
  require `lawns.py`.

## Survey and river level

The Environment Agency's 2022 bare-earth composite supplies 1 m cells in
British National Grid tiles TL4055, TL4555, TL4060 and TL4560. The build
inverts the [CamWalk projection](../../client/src/geo/README.md) and uses
[OSTN15](https://github.com/OrdnanceSurvey/os-transform) through PROJ to
transform longitude and latitude to EPSG:27700. The game ships neither
the survey rasters nor the grid shift file.

Water is always at game height zero. Most ground heights equal the surveyed
metres above Ordnance Datum Newlyn (ODN) less **5.38 m**. We chose the
median over 8,826 cells at least 2 m inside the main Cam polygon
`w148187173` from z = −405 to 245, keeping cells where the terrain and
last-return surface models agree within 10 cm. The 10th and 90th percentiles
are 5.25 and 5.50 m. Queens’ College measures 5.39 m nearby.

We make two local compromises for the single water surface.

- Downstream of Jesus Lock, 60,405 terrain cells at least 2 m inside
  `w304067419` and `w13275019` have a median of 3.83 m ODN. Applying
  the central datum directly would put much of the floodplain under water.
  We lift low ground by up to 1.55 m. The correction eases in over the
  northern lowlands, falls smoothly from full strength at 5.2 m ODN to
  zero at 9.2 m ODN and leaves the central grids unchanged.
  The raster changes at Magdalene Bridge. The nearly uniform 3.95 m
  reading for `w144555410` starts well upstream of the mapped lock,
  so we keep the upstream banks at the central datum. The
  [Cam Conservancy](https://www.camconservancy.org/river-users) places
  the lock at Jesus Green. The [Environment Agency gauge](https://environment.data.gov.uk/flood-monitoring/id/stations/E60501.html)
  is at TL 4500 5930. We use both as location checks. The correction
  returns smoothly 8–64 m inland to preserve the relief of Jesus Green.
  It also blends across the lock `n612997462` at (223.3, −975.4) along
  the normal to the footbridge.
- Mill Pond measures about 5.22 m ODN, while the upper reach at Granta Place
  measures about 6.81 m. We preserve the surveyed land levels, giving taller
  retaining walls on the upper reach. [Landing geometry](../../shared/landingTerrain.ts)
  joins the shore to the lower floating decks. At Granta Place, restore the
  dry street behind fence `w169783539` before reaching the University Centre
  and boathouse entrances. Nearby terrain and surface returns that agree
  within 12 cm give medians of 7.76 and 7.84 m ODN. The grade across this
  short bank is inferred to reconcile those levels with one water surface.
  The tarmac apron at [the Boatyard](https://www.scudamores.com/uploads/ZgmPBshH31hiYV9C.pdf#page=5)
  shares its planes with the rendered ground, walking and collision.

## Building the ground

| Area | NW corner (x, z) | SE corner (x, z) | Spacing | Samples |
| --- | --- | --- | --- | --- |
| Cambridge | −3344, −3632 | 3264, 2720 | 16 m | 414 × 398 |
| Centre | −512, −512 | 432, 400 | 4 m | 237 × 229 |
| Mill Pond, Silver Street and Queens’ | −312, 108 | −36, 372 | 2 m | 139 × 133 |
| Mill Lane station | −112, 264 | −96, 284 | 1 m | 17 × 21 |
| Ridgeway mound | −1888, −1520 | −1840, −1472 | 2 m | 25 × 25 |
| Hauser Forum pond | −1920, −528 | −1840, −480 | 1 m | 81 × 49 |

1. Extend land levels into the channel using the nearest dry survey cells
   outside a 1.25 m buffer. This avoids pulling the banks down towards
   surveyed water. The ground surface is hidden inside the channel.
2. Take the median of nine bilinear samples at each vertex and lightly smooth
   neighbouring samples. Apply a 15 cm minimum above the Cam to the offline
   survey before fitting the approaches.
3. Restore the approaches to seven bridges where the bare-earth survey
   removes the deck and parts of the banks. Diffuse steep height changes,
   with tighter limits along mapped carriageways. The limits apply to
   individual grid edges during smoothing. Fixed bridge controls, diagonal
   slopes and quantisation can exceed them. Restore the measured crest
   at Castle Mound, where mapped steps climb a genuine steep slope, with
   a 24 m radius taper back to the surrounding terrain.
4. Align finer grids to the exact height and north-west to south-east
   triangle diagonal of the containing grid. Blend over one coarse cell.
   The outer grid uses 5 cm increments and finer grids use 2.5 cm increments.
   Parent vertices along an inner seam use whole multiples of that seam's
   subdivision count so every new edge sample is exactly representable.

The mound and the pond are small insets in the 16 m grid. They take the
survey without street smoothing and leave every height outside unchanged.
`parent` in the output is the index of the grid that each one refines. The
decoder takes the perimeter from the parent, so the seams stay closed. The
two add about 1.6 kB to the compressed file.

- The mound beside Storey’s Field stands about 2.2 m above the 16 m ground.
  The laser survey flown on 11 December 2019 shows it, as do photographs
  from 2017.
- At the pond the inset lowers only the cells wholly inside the mapped pond
  `w164021979` and wetland `w437731468`. It keeps the 16 m ground below the
  ramp, the boards and the ground outside to 1.3 cm, so floors and paths stay
  in place. Only the south wall of the cafe, which stands in the pond, has a
  deeper foot. The survey gives water at 8.8 m beside the cafe and about
  8.6 m among the reeds. The bed 30 cm below it and the water hidden by the
  cafe deck are estimates.
- The low mounds in the lawn `r17852386` by the Ray Dolby Centre are left
  out. The survey predates the finished garden and shows no mounds there.
  Add them when a later flight covers it.

When decoding the grids, the client and server both apply
[`settleLanding`](../../shared/landingTerrain.ts) before interpolating
heights. It blends the ground beneath the hire decks into the adjoining
bank. The target ground heights above the Cam are 3 cm at the Anchor,
12 cm at Granta Place and 14.5 cm at Mill Lane. The latter leaves space
for the setts behind the 23 cm floating landing. The short street edge
uses the 1 m grid where the water, ticket office and carriageway meet.

At Mill Lane the mapped metal stair w165371914 connects the road centre
to the boat walk. Reserve the pavement and the turning space before
placing steps. The [operator’s detailed access notes](https://www.scudamores.com/uploads/ZgmPBshH31hiYV9C.pdf#page=4)
give a 1.60 m width and total 1.28 m descent across two flights. The
[December 2020 installation report](https://www.tyha.co.uk/attachments/articles/a230_F%26A%20Magazine%20Issue%204%202020.pdf#page=15)
describes replacement floating pontoons with constant freeboard. The
[river photograph](../../client/public/mill-lane/station.jpg) also shows
the queue and the hire walk close to level. Use a continuous low landing
and estimate the risers between it and the street. The documents do
not establish the present number of treads.
[The station model](../../shared/millStation.ts) places eight 16 cm drops
below a 1.51 m upper pavement, close to the 1.52 m surveyed street level
at (−102.63, 277.44). The stair is offset 44 cm from the mapped line to
clear the corner of the floating office. Paving bounds, the queue width,
wall returns, the short drop to the north footway and the rise into
Granta Place are estimates. The street transitions use the same
triangles for the visible surface, placement and collision.

The approach controls in `generate.py` follow the [central deck profiles](../../shared/bridgeDecks.ts)
and the regional Wren Bridge in the original direction of each mapped centre
line. At Wren, the measured deck rises from about 7.95 m ODN on the east
to 8.21 m at midspan and descends to 7.76 m on the west. A nominal 36 mm offset
leaves room for paving over the ground. Silver Street extends the nearly
level road on both sides of the arch. Garret Hostel needs longer slopes.
The last-return surface survey constrains the deck heights, with estimates
under trees at King’s and the lodge at the east end of Mathematical Bridge.
Adjust the deck and approach controls together if the mapped spans change.

Ten coarse-grid controls support the approaches to Magdalene Bridge
`w3992971` and the north landing at Jesus Lock `w30335817`. Clear
road samples 9 m from the two ends of Magdalene Bridge give 7.63 m
and 7.40 m ODN. These guide the fit where coarse triangles cross
the channel. The north approach at Jesus Lock measures about 8.37 m
on Chesterton Road. The transition onto the steps `w96443899`
underneath the bridge is estimated.

At Lammas Land, five ways share an untagged crossing of the narrow
channel `w431162577`. The DTM follows the water here. Last returns along
the road give a median of 7.96 m ODN. The northern path gives 8.00 m.
Three nearby outer grid samples use a common estimate of 7.98 m ODN.
Retain water below the slab and use the adjoining reaches for the two
parapet guards. The rail profiles and slab depth are estimates.

## Data layout

[`shared/terrainData.json`](../../shared/terrainData.json) stores rows from
north to south. Heights are integer units of 1/40 m above the Cam. The
`z64` codec resets the previous height to zero at the start of each row and
encodes west-to-east differences using signed zigzag integers, five low bits
first, and bit 5 as the continuation flag. It uses the regional map's
URL-safe alphabet. The grid spacing limits the features this mesh can
resolve. Survey ages, map alignment, overhangs and slope smoothing also
affect accuracy. Kerbs, stairs, quay faces and decks use separate geometry.

[`hydro.py`](hydro.py) combines the river polygons with Mill Pond and
preserves First and Second Island. [`shore.py`](shore.py) cuts each affected
ground triangle against that shoreline and triangulates the dry remainder.
[`terrainShore.json`](../../client/src/geo/terrainShore.json) stores the
resulting faces and shore segments in base64-encoded binary with millimetre
coordinates local to each cell. The renderer samples the shared elevations
at these positions. The same shoreline clips regional meadows that would
otherwise extend across the river.

[`lawns.py`](lawns.py) combines overlapping lawns in the centre, leaving
the separate aggregate finish in All Saints’ Garden. It triangulates the
union with constrained edges and removes long internal diagonals while
keeping each patch convex. The generator checks that the patches cover
the source outlines without overlap. The renderer clips whole patches to
the survey grid before triangulating so arbitrary diagonals do not add
vertices to every cell they cross.

[`coreLawns.json`](../../client/src/geo/coreLawns.json) stores base64-encoded
little-endian 16-bit indices. The low 15 bits index the original grass
vertices in map order (each outline followed by its holes) then additional
intersection points in `extra`. The high bit ends a patch.

[`footway-gaps.ts`](footway-gaps.ts) samples each side of a regional road
every 25 cm or less to find places where a crossing or parallel road
intersects its pavement. A cycle track that a [place](../../client/src/three/regional/places.ts)
draws counts too where it runs across a street. Streets listed as
`unraised` in a place plan have no pavement here, and `mouths` keeps the
pavements of side streets out of their surveyed lanes.
[`footwayGaps.json`](../../client/src/geo/footwayGaps.json)
stores pairs of start and end distances along each way, in decimetres.
The renderer and collision mesh taper the kerb at these positions. Run
this step after changing the road map, carriageway widths or kerb rules.
Use `node --import tsx tools/terrain/footway-gaps.ts --check` to verify
the saved output.

## Western tree crowns

The [western survey](west_canopy.py) covers Burrell’s Walk, Queen’s Road
and West Road. Use Node 22 and the pinned Python environment above. The
[map mask](west-mask.mts) uses both layers’ buildings, roads, water,
existing tree markers and obstacles. Rebuild after changing these features
or regenerating the [central canopy](../../client/src/three/vegetation/README.md).
The mask imports only the existing tree inventory from `centreTrees.ts`.
It can regenerate a missing `westCanopy.json`.

In addition to the DTM, last returns and OSTN15 used by the
[roof survey](../heights/README.md), the generator uses the 2022
[TL4055 first returns](https://environment.data.gov.uk/tiles/collections/survey/lidar_composite_first_return_dsm/2022/1/TL4055).
If the central canopy survey has not cached that 67 MB archive, save it as
`client/src/three/vegetation/.venv/TL4055.zip` first. All four inputs are
checked against pinned SHA-256 digests locally. No SciPy is required for
this step. Run from the repository root.

```powershell
tools/heights/.venv/Scripts/python.exe -B tools/terrain/west_canopy.py
tools/heights/.venv/Scripts/python.exe -B tools/terrain/west_canopy.py --check
tools/heights/.venv/Scripts/python.exe -B tools/terrain/test_west_canopy.py
```

The generator searches 1 m cells within 28 m of the streets. It keeps
broad peaks with a large gap between first and last returns and requires
clearance from mapped structures, paths, channel edges and other trees.
Each [output row](../../client/src/three/vegetation/westCanopy.json)
holds X, Z, height and radius in decimetres. Height is the 90th percentile
above the surveyed ground in a 7 × 7 window. The radius uses 16 radial
cuts. These are approximate crown centres. They cannot identify species,
exact trunks or removals since the flight. The generator skips peaks
over the northern pavement on West Road. A survey of the tree pits would
be needed to place the trunks there.

The same markers drive the walking grid, collision, atlas and streamed
tree instances. The simple tree model leaves room for the projected
foliage beyond the branch tips. It estimates the height of the lowest
branches to keep the paths open. Both sides of the layer boundary use
the shared ground level. The raster files stay offline. The [vegetation credits](../../client/public/vegetation/credits.html)
also apply to this adapted database.

## Credits

- [LIDAR Composite first returns 1 m](https://www.data.gov.uk/dataset/92534f24-0b92-4b28-9986-347cf6678b39/lidar-composite-first-return-digital-surface-model-fz-dsm-1m),
  [LIDAR Composite DTM 1 m](https://environment.data.gov.uk/dataset/13787b9a-26a4-4775-8523-806d13af58fc)
  and [LIDAR Composite DSM 1 m](https://environment.data.gov.uk/dataset/9ba4d5ac-d596-445a-9056-dae3ddec0178).
  © Environment Agency copyright and/or database right 2022. All rights reserved.
  Available under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
  The adapted databases in `terrainData.json`, `terrainShore.json`, `coreLawns.json`,
  `footwayGaps.json` and `westCanopy.json` are
  released under the [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
  Preserve [both credits](../../client/public/heights/credits.html) with the data.
