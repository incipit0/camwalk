# Cambridge map data

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The local
database in `city.json`, `landscape.json`, `fixtures.json` and `surroundings.json` is adapted from OpenStreetMap and released under the
[Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Keep this attribution and licence with the data and display the linked credit in the game.

The [map extract](https://api.openstreetmap.org/api/0.6/map.json?bbox=0.111,52.201,0.123,52.208)
covers 0.111–0.123° E, 52.201–52.208° N. Run `node client/src/geo/convert.mjs`
from the project root to refresh from the live map. Pass the path to an existing
OSM API JSON response as the final argument to convert offline. The game reads
the resulting local database without contacting the map service.

Use `--check` to compare building IDs, outer rings and holes without writing any data.
Use `--fixtures` to refresh just the street furniture. The renderer uses a mapped
direction when available and estimates alignment from the closest street otherwise.
It leaves out duplicates, obstructions and points already modelled by hand.
The site-specific camera positions in `blockViews.json` come from the building
modules. Regenerate them with `npm run blocks -- --write`.

Run `node client/src/geo/convert.mjs --surroundings` after a map update to
regenerate the outer buildings from a [wider extract](https://api.openstreetmap.org/api/0.6/map.json?bbox=0.1085,52.1995,0.1255,52.2095).
These background buildings extend sightlines past the walking boundary. Their
floor counts and finishes are estimates where tags are missing. They are
excluded from searches, physics and routing.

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
