# CamWalk roadmap

Both areas share one quality standard. Follow [AGENTS.md](AGENTS.md) to look up a feature’s area and check a change.

| Area | Scope |
| --- | --- |
| [core](docs/tasks/core.md) | Central Cambridge and shared systems |
| [region](docs/tasks/region.md) | All surrounding districts |

## World scope

The [boundary](shared/boundary.json) defines CamWalk’s whole playable world, about 16.4 km². Scenery beyond the edge provides context for the streets inside it.

## P0 · Reliable exploration

Keep search, pins, teleport and walking consistent with safe public approaches. Preserve multiplayer and smooth movement as detail grows. Use the [destination audit](tools/verification/README.md#destination-checks) and test affected walks in game.

## P1 · Street-level fidelity

Prioritise central Cambridge while the regional branch brings the rest of the map up to the same standard. Check placement, proportions, current frontages, paving, kerbs and street furniture against dated evidence.

Compare streets and buildings across both areas for recurring features. Share geometry, materials and textures for features such as sash windows, brick courses and kerbs. Vary dimensions and spacing by site, and reserve bespoke work for details that make a place recognisable. Check the effect on download size, startup time and frame times.

Use the [fixed survey](tools/streets/README.md) for regressions. The target is at least 96 whole-street matches out of 100 in an [independent review](tools/verification/README.md). Report the area sampled. A central result cannot establish regional coverage.
