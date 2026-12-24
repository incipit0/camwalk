# CamWalk roadmap

Both areas share one quality standard. Follow [AGENTS.md](AGENTS.md) to look up a feature’s area and check a change.

| Area | Scope |
| --- | --- |
| [core](docs/tasks/core.md) | Central Cambridge and shared systems |
| [region](docs/tasks/region.md) | All surrounding districts |

## World scope

The [boundary](shared/boundary.json) defines CamWalk’s whole playable world, about 16.4 km². Scenery beyond the edge provides context for the streets inside it.

## P0 · Performance and reliability

- Keep exploration smooth on phones and desktops, including when turning, crossing districts or travelling across the map.
- Load detail progressively and reuse geometry and textures to keep downloads and memory use low.
- Keep [search, pins, walking and teleport destinations](tools/verification/README.md#destination-checks) consistent with safe public approaches.
- Maintain reliable collision and multiplayer as the city gains detail. Repeat the [production walks and geometry checks](tools/region/CONTRIBUTING.md#cost-as-detail-grows) as coverage grows. Focus on repeated or disruptive stalls.

## P1 · Street-level fidelity

- Recreate Cambridge’s distinctive buildings, shopfronts, paving and public spaces from dated evidence. Prioritise [whole streets in surrounding districts](tools/region/CONTRIBUTING.md), starting with housing, shopping streets and institutions. Preserve the centre as a reference.
- Preserve the details that make each place recognisable across different lighting and weather conditions.
- Bring streets and the river to life with [pedestrians, cyclists, traffic, punts and local sounds](docs/tasks/street-life.md).

Use the [fixed survey](tools/streets/README.md) to catch regressions. Aim for at least 96 whole-street matches out of 100 in an [independent review](tools/verification/README.md). Report which area was sampled.
