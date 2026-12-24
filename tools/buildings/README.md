# Cambridge building catalogue

Run from the repository root. These commands work offline.

```sh
npm run buildings
npm run buildings -- "King’s Dough"
npm run buildings -- w1037990951
npm run buildings -- --all w5639400
npm run buildings -- --missing-height
npm run buildings -- --issues
npm run --silent buildings -- "Malcolm Street" --json
npm run buildings -- --write
npm run buildings:review
```

The default catalogue covers the central layer and any regional footprints with
a building module or site notes. Use `--all` to search every footprint, including
generic buildings and scenery outside the playable boundary. Preserve any part
suffix in the ID, for example `r10603420.2`. The link opens the parent OSM relation.

`--write` exports the default catalogue to `test-results/buildings.json`.
`--json` sends the current selection to stdout. Both exports carry attribution and
the coordinate projection. The review command builds `test-results/buildings.html`.
Open that file locally with the repository in place so its previews can load.
Search for a tenant such as Tindalls or select a building and use its camera
menu to compare individual frontages. The arrow on the enlarged map shows
the approach, and the Street View link uses that preview's position and angle.
Google may open a different camera or date. Only the external links need a connection.
For a regional model, run `node tools/atlas/render.mjs --blocks w5639400`
with the desired ID before `npm run buildings:review`. The report links to the
local image in `test-results/blocks` when available. Re-render after edits to
avoid comparing a stale image. Regional previews stay out of the game atlas.
Run `node tools/buildings/check.mjs` with Chrome installed to test the report.
In TypeScript, call `await loadCatalogue()` from [records.ts](records.ts) and
`searchBuildings(catalogue.buildings, query)` from [search.ts](search.ts).

## Edit one site

1. Check the building outline at its linked OSM way or relation. The ID is the
   join key. Shops on either side of a party wall can have very close map pins.
2. Add a file named `sites/<id>.json`. See [7–21 King Street](sites/w1037990951.json)
   for multiple shops sharing a footprint. Give each frontage a name and source
   URL. Add an address, window notes and outstanding issues when known. Only set
   `lastVerified` (`YYYY-MM-DD`) after checking the site against dated evidence.
3. Site notes add evidence to the developer catalogue. To change what players see,
   edit the linked [model](../../client/src/three/blocks/). Check ownership with
   `npm run areas -- <id>`. Use `npm run blocks -- --write --core` or
   `npm run blocks -- --write --region` to refresh that layer’s viewpoints.
   Then run `npm run buildings`.

Build new façades with modelled or procedural windows, glazing bars,
doors, signs and shallow displays that stay crisp at walking distance
and zoom. Reuse [shared materials](MATERIALS.md) with individual tints.
Check the physical scale, UVs and normals around corners and openings.
Avoid whole-façade photos, photographic window crops and generic room
backdrops. Retire older placeholders progressively when working on a site.
Keep light detail at distance. Check the [window and display examples](../region/STREETS.md#windows-and-displays-at-walking-distance)
and inspect adjacent frontages from both directions.

For a regional site with several footprints and a single public approach,
give each wing its own descriptive model name, evidence and review camera.
Set `partOf` on each secondary model to the **primary model’s full ID**.
Put search aliases and the arrival on that primary model. For example, both
[Classics wings](../../client/src/three/blocks/w132558144.ts) share
[the museum approach](../../client/src/three/blocks/w26987091.ts).
The catalogue checks direct ownership and keeps every camera available for
visual review and streaming.

## Read the evidence

- [Map](../../client/src/geo/README.md) coordinates are metres east and south.
  Each record retains the original outline, courtyard holes and tags. The district
  is the first vertex's 100 m grid cell. The building address comes from its tags.
  Individual shop addresses stay on their own frontages.
- `approaches` lists additional shop cameras from the walking directory. An exact
  name or alias and a camera target within 1.5 m of the wall are both required.
  A camera records an accessible view of a façade. It does not imply entry.
- [LiDAR](../heights/README.md) eaves and ridge estimates are in metres. An optional
  1 m roof grid stores unsigned byte offsets in decimetres above the eaves, in rows
  from west to east in the centre. The regional survey gives bounds and, for
  simple gables, a zero-based `eaveEdge` into the original footprint. The review
  page numbers these edges from one. A missing grid can still have a valid
  height estimate. The dated central flight only covers the central crop.
  Model overrides and OSM tags remain separate. Missing height
  means no LiDAR estimate or explicit mapped height, even if a floor count exists.
- Facade confidence records available evidence. `documented` means at least one
  site URL appears in a model comment or frontage record. It may cover just one
  elevation or trading name. `model only` indicates an independent block without
  a site URL. `unknown` can include buildings drawn in shared street modules.
  Review dates default to null. No search result establishes a visual match.

Keep both source credits and licence links with exported data. The map and
derived heights use the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/).
See the linked map and LiDAR documentation for detailed credits.
