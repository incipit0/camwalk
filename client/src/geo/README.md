# Cambridge map data

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The local
database in `city.json`, `landscape.json`, `fixtures.json`, `region.json`,
`mapContext.json`, `surroundings.json`, `terrainShore.json`, `coreLawns.json` and `footwayGaps.json`
is adapted from OpenStreetMap and released under the
[Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Keep this attribution and licence with the data and display the linked credit in the game.

The [terrain tools](../../../tools/terrain/README.md) describe how to rebuild the
river outline, central lawns, dropped kerbs and matching Environment Agency elevation grid
offline. Rerun `lawns.py` after changing the grass in `landscape.json`, including
the order of its vertices.

The [map extract](https://api.openstreetmap.org/api/0.6/map.json?bbox=0.111,52.201,0.123,52.208)
covers 0.111–0.123° E, 52.201–52.208° N. Run `node client/src/geo/convert.mjs`
from the project root to refresh from the live map. Pass the path to an existing
OSM API JSON response as the final argument to convert offline. The game reads
the resulting local database without contacting the map service.

Use `--check` to compare building IDs, outer rings and holes without writing any data.
Use `--fixtures` to refresh just the street furniture. The renderer uses a mapped
direction when available and estimates alignment from the closest street otherwise.
It leaves out duplicates, obstructions and points already modelled by hand.
Building modules supply camera positions. Use `npm run blocks -- --write --core`
for `blockViews.json` or `npm run blocks -- --write --region` for
`regionalBlockViews.json`. The integration command `npm run blocks -- --write`
regenerates both. Use `npm run areas` for the current building and road/path
inventories by [area](../../../AGENTS.md#find-the-area).

The playable [regional layer](../../../tools/region/README.md) uses a wider
[Geofabrik extract](https://download.geofabrik.de/europe/united-kingdom/england/cambridgeshire.html).
Regenerate it after refreshing the core so that both layers use the same
building IDs. The older `--surroundings` command and `surroundings.json`
describe the retired backdrop and are retained for reference.

Coordinates are metres east and south of 52.204° N, 0.1175° E. The converter
uses WGS84 local curvature at that origin and rounds coordinates to centimetres.
Map survey accuracy varies. Complete ways can extend beyond the requested bounds.
Outer and inner rings omit the repeated closing vertex. A relation with more than
one outer ring can give several features the same relation ID.

IDs begin with `n` for a node, `w` for a way, or `r` for a relation. Selected tags
retain OSM names, including `building:levels` and `roof:shape`. Only 3 of the 606
building outlines in this snapshot have a mapped height, and 119 have a level
count. The four mapped chapel turrets are separate from the main footprints.
Roads include private footways and steps, and bridges include both traversing
ways and deck polygons. The database describes the game setting and cannot
establish public access or current conditions.
