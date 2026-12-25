# Cambridge regional layer

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
The adapted geographic data in [region.json](../../client/src/geo/region.json)
and [mapContext.json](../../client/src/geo/mapContext.json)
is available under the [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
The game uses the local extract and does not fetch tiles during play.

For street work, see [Working across Cambridge](CONTRIBUTING.md). Use `npm run districts` to build the offline assignment map and per-feature lists from this extract. The [street guide](STREETS.md) shows how to inspect the surveyed heights on both sides and add a row of buildings or a group of walkers. The [guide to suburban homes](HOMES.md) lists the house types and options.

## Extent

[boundary.json](../../shared/boundary.json) contains the 341 vertices of the
playable area in clockwise map order. Coordinates are metres east and south
of 52.204° N, 0.1175° E. The ring covers about 16.4 km².

The perimeter follows local features in the OSM extract. Road edges are
estimated from mapped centrelines, using the local pavement side where
possible. Intersections, short links and field margins are approximate.
The main stretches, starting in the northwest and going clockwise, are

- The northern edge of Girton and Darwin Green, then Tavistock, Carisbrooke,
  Warwick and Gilbert roads.
- Milton Road, Elizabeth Way and Chesterton High Street, the Cam, the
  southern edge of Stourbridge Common and the railway by Coldham’s Common.
- Brooks Road, Perne Road and the eastern end of Cherry Hinton Road.
- The inside pavements of Hinton Avenue and Cavendish Avenue, across
  Hills Road and west along Luard Road.
- The track past the end of Luard Road, the railway and the east and north
  edges of Clare College Sports Ground, then Hobson’s Brook and the short
  channel across to Vicar’s Brook.
- Vicar’s Brook, the Lammas Land side of Driftway, Barton Road, Bin Brook
  Diversion Channel, the fields by Coton Path and the M11 verge.

The dashed map line and lighter surroundings mark the limit of travel.
The 3D scene uses low railings, posts and planting along exposed stretches.
These are visual cues for gameplay. Their individual positions are artistic
choices and do not establish conditions or access on the real streets.

OSM maps Vicar’s Brook, Hobson’s Brook and their open links as centrelines.
The regional layer uses an estimated channel width of 2.4 m for rendering
and collision. Culverts remain covered.

The [shared perimeter functions](../../shared/region.ts) control the server
pose limit, map mask, pin bounds and physical walls. If the perimeter changes,
update that one polygon, rebuild the data and exercise the regional tests.
The current extraction window is limited to the Cambridge area. Extend
`nearby` in read.py if a future boundary approaches its limits.

## Rebuilding from OSM

Use Python 3.12 with osmium 4.4.0 and Shapely 2.2.0. From the repository
root, put the [Geofabrik Cambridgeshire extract](https://download.geofabrik.de/europe/united-kingdom/england/cambridgeshire.html)
in the ignored `test-results` directory. The input was
`cambridgeshire-261216.osm.pbf`, SHA-256
`0292d5ccb3779d903b9cb7f32cc8748832a7508fedff36a75d454fbcd5810ce3`.
Different snapshots will contain edits.

```sh
uv run --no-project --python 3.12 --with osmium==4.4.0 python tools/region/read.py test-results/cambridgeshire-261216.osm.pbf test-results/cambridge-raw.ndjson
uv run --no-project --python 3.12 --with shapely==2.2.0 python tools/region/build.py test-results/cambridge-raw.ndjson
```

If roads, bridges, water or grass outlines changed, follow the
[terrain rebuild instructions](../terrain/README.md#rebuild) to refresh
the affected ground, shoreline and dropped kerb data before running the checks.

```sh
npm run typecheck
npm test
npm run verify:destinations
```

The extraction window reaches 52.160° N to cover the southern map context.
Rebuild the intermediate file if it uses a different window or PBF. Otherwise
the second step can reuse it when editing the perimeter or choosing a new
arrival point. Both scripts run offline once dependencies and the PBF are
present. Keep the PBF and raw extracts out of version control.

## Editing this layer

- Preserve the detailed [centre database](../../client/src/geo/README.md).
  The builder skips its existing IDs and keeps 320 m of scenery outside the
  playable edge. Counts include fringe features and split geometries.
- The same build writes anonymous map paths to `mapContext.json`. These
  continue the 320 m fringe with buildings and paths up to 800 m from
  the perimeter, and roads, railways, fields and water up to 2.1 km.
  Offset contours fade them into the map background. Only the atlas
  loads this file. Keep its geometry out of navigation and collision data.
- Each geometry row stores the OSM ID, a shared tag index and one or more
  rings separated by dots. IDs with a numeric suffix are additional parts.
  Positions use signed deltas in decimetres. Edit the source or generator
  and rebuild instead of hand-editing compressed rows.
- Leave the tracked `region.json` in place to keep existing tag indices
  stable. A clean generation without it assigns indices in extract order.
  The decoded features are identical.
- Named destinations have separate arrival and view coordinates. In build.py,
  `targets` selects OSM objects and `approaches` overrides automatic locations.
  Check these after a map update. Give buildings their own [footprint module](../../README.md#editing-a-single-cambridge-building).
  Use the existing destination name to retain its search aliases. Its authored
  camera takes precedence over the generated approach. Keep non-building
  features such as the Bridge of Sighs in [regionalSites.ts](../../client/src/three/regionalSites.ts).
- Road and building layouts are approximate. The [regional roof survey](../heights/README.md#regional-buildings)
  gives local height estimates for 14,859 footprints. Rebuild it whenever
  the map or ring ordering changes. Check distinctive roofs and façades
  against dated evidence. Bridge decks are level, and
  buffered track boundaries leave openings for mapped crossings. Navigation
  is for the simulation and does not establish real-world permissions.
- **M** opens at walking scale. **Full map** fits the whole polygon.
  **City centre** returns to the core. The aerial view uses existing 3D tiles
  in the centre with vector geography around them.
