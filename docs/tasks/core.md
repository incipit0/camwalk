# Core · Central Cambridge and shared systems

Improve central Cambridge and maintain the shared systems that keep the whole city running smoothly. Use the [roadmap](../../ROADMAP.md) to prioritise work and [AGENTS.md](../../AGENTS.md) to identify the features in scope.

## Extent

The [central extract](../../client/src/geo/README.md) spans **52.201–52.208° N, 0.111–0.123° E**. In map metres this is X −444.38 to 376.01 and Z −445.08 to 333.81. It covers King’s Parade, Market Square and the central shopping streets, colleges and river approaches within the extract.

Use `npm run areas` for the exact list in `test-results/areas/core.tsv`. The current [city layer](../../client/src/geo/index.ts) contains **606 buildings and 1,034 road/path features**, plus its plazas, bridges, water, gardens, walls, fixtures and landmarks. Each listed feature stays in core even where it extends beyond the rectangle.

## Work independently

- Own central buildings and their evidence files, street-specific paving, streetscape, central destinations and atlas. Use `npm run blocks -- --write --core` to refresh only `client/src/geo/blockViews.json`.
- Maintain shared rendering interfaces, map, routing, physics, multiplayer, tools and data imports. Keep shared interfaces compatible with regional modules. Coordinate any change that would transfer an ID between layers.
- Keep [regional files](region.md) separate. When integrating, check both directories, cross-boundary routes and adjacent surfaces. Run the shared checks and `npm run test:browser` for changes affecting gameplay.
