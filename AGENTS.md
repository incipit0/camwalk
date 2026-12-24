# Working on CamWalk

Use [Contributing to CamWalk](docs/contributing.md) to find and reserve a place. Read the [roadmap](ROADMAP.md) and the brief for your area. [Core](docs/tasks/core.md) covers central Cambridge and shared systems. [Region](docs/tasks/region.md) covers all surrounding districts. Anyone can work on either area. Choose work freely within the scope of your branch.

## Find the area

Use Node.js 22 and run `npm ci` at the repository root on a fresh checkout. Start from the same published base on separate branches. Check `git status -sb` before editing.

| Command | Result |
| --- | --- |
| `npm run areas` | Generate complete building and road/path lists in `test-results/areas/core.tsv` and `test-results/areas/region.tsv` |
| `npm run areas -- "Silver Street"` | See which parts of the street belong to each layer |
| `npm run areas -- w5639400` | Look up a full feature ID, keeping any part suffix such as `.2` |

Use the source layer and full ID to determine the area. Keep a complete building, courtyard and its elevations together. A street can span both layers. Keep each way intact even where it crosses the [central bounds](docs/tasks/core.md). For new detail follow the parent feature. For unassigned ground use `isCentre(x, z)` in [region.ts](client/src/geo/region.ts).

## Keep changes independent

- Both areas use `client/src/three/blocks/<id>.ts` and `tools/buildings/sites/<id>.json` for their respective IDs. Add local helpers, tests and assets under distinct names. Use the camera command in your brief. Never hand-edit generated geography, heights or camera files.
- Shared APIs, engine, collision and route logic, map imports, boundary, dependencies and shared docs belong to core. If a regional change needs one of these, describe the request with IDs and coordinates in the handoff.
- Work in reviewable batches. Sync from the shared branch regularly. Check the diff for edits outside your area. Walk both sides of any changed join, including kerbs, paving, walls and navigation. Different files can still produce overlapping surfaces or broken routes.

## Quality and handoff

- Reuse [shared materials](tools/buildings/MATERIALS.md) with individual tints and metre-scale UVs. Model the details people see up close.
- Check the [building record](tools/buildings/README.md#edit-one-site), address, street side and dated evidence. Document estimates and unknowns. Leave uncertain tenants unnamed. Only ship assets with redistribution rights and credits.
- Use `npm run dev` to inspect the walk and `node tools/atlas/render.mjs --blocks <id>` in Chrome for repeatable views. Compare before and after using the [street grading guide](tools/streets/README.md#grading). Keep captures and inventories in ignored `test-results/`.
- Run `npm run buildings`, `npm test` and `npm run build`. Add `npm run verify:destinations` for changes to arrivals or routes. Include the base revision, affected IDs, evidence, checks, remaining gaps and any shared requests in the review.
