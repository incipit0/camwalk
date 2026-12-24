# Region · Surrounding Cambridge

Follow [AGENTS.md](../../AGENTS.md). Bring **all surrounding districts** up to the centre’s quality standard. Choose the order and size of each batch independently. Improve whole streets, walking routes, public spaces, buildings and landscape together where useful.

## Extent

Run `npm run areas` for `test-results/areas/region.tsv`. The current [regional layer](../../client/src/geo/region.ts) contains **19,872 buildings and 10,048 road/path features**, plus regional railways, water, greenery, trees and landmarks. It includes the station, Mill Road and Romsey, West Cambridge, and the northern and southern approaches. Prioritise playable streets. Keep scenery beyond the [playable boundary](../../tools/region/README.md) visible.

The layer owns each listed feature in full. Where a street crosses the [centre](core.md), check the adjoining way and match its width, height and surface at the join. Keep central IDs untouched.

## Parallel street work

Run `npm run districts` and open `test-results/districts/index.html` to choose a batch. Read the [ownership, pilot streets and acceptance guide](../../tools/region/CONTRIBUTING.md) before starting. Follow [Model one street](../../tools/region/STREETS.md) for the frontage sheet, roof profiles and examples of per-way studies. Different batches can progress at the same time. Reserve exact IDs on a common base, compare the whole street and coordinate shared changes with core. Use `npm run verify:streets -- --region` for a [separate independent review](../../tools/verification/README.md#what-the-sample-covers).

## Work independently

- Own regional block and evidence files by ID, [default buildings](../../client/src/three/regionalBuilding.ts), [regional details](../../client/src/three/blocks/regionalDetails.ts), [roads and landscape](../../client/src/three/Region.ts), [landmarks](../../client/src/three/regionalSites.ts) and [destination approaches](../../client/src/geo/regionalApproaches.ts).
- Add regional helpers and assets under dedicated `regional/` directories and use separate regional test files. Use `npm run blocks -- --write --region` to refresh only `client/src/geo/regionalBlockViews.json`. Keep existing destination names to preserve aliases.
- Compare real views at eye level and check continuous walks between improved areas. Include unresolved evidence in the handoff and flag any shared engine or data changes for [core](core.md).
