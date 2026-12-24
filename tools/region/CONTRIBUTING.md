# Working across Cambridge

Use this guide with the [regional brief](../../docs/tasks/region.md), [street grading guide](../streets/README.md#grading) and [building records](../buildings/README.md#edit-one-site). The regional source includes scenery outside the playable perimeter. A mapped position does not establish a public right of access.

## Choose one batch

On the published base, use Node 22 and `npm ci`. From the repository root run

```sh
npm run districts
npm run districts -- --find "Mill Road"
npm run districts -- --batch e10s2
npm run areas -- "Mill Road"
```

Open `test-results/districts/index.html` locally. Select a square or search for a place, batch or full ID. In the selected area, choose a footprint or way on the map or in the list. The outline and URL fragment identify your selection. The map works offline. Only the links to check claims and draft an issue need GitHub. It lists 1,181 batches on `a5fea27`, with at least one anchor inside the boundary in 901 of them. Read `batches.tsv` for the inventory and `owners.tsv` for every assignment. A street may span several cells and layers. Search by the full ID for its one owner. Use the exact building or road ID, including a suffix such as `.2`. Street hints are for orientation. Keep unnamed ways and rear elevations in the count.

- **Write set** — `e10s2.tsv`. [Check open work and reserve the batch](../../docs/contributing.md#reserve-your-work) with its base revision in an issue or pull request before editing. Describe any smaller subset by full IDs. Only one writer per feature. Start an independent branch from that same base. A square can take several small reviews.
- **Neighbour checks** — `e10s2-review.tsv`. These are read-only. Check the adjoining footways, sightlines, road markings, courtyards, party walls and destinations. Contact the listed owner for a complementary change. A long way can bring distant streets into this list.
- **Shared work** — keep shared runtime code, terrain, imports, server and renderer with core. Send the nearest IDs, coordinates, dated evidence and a minimal reproduction for a shared issue. Keep off-map scenery visible and leave the playable boundary alone.

Each batch has a stable address on the renderer’s 135 m grid. E0 S0 starts at the game origin. West and north start at 1. A building follows the centre of its bounding box and a road follows the point halfway along the complete line. Split parts of the same mapped object stay together. For nearby buildings with the same mapped name, the first matching wing within 110 m supplies the default owner in full ID order. Inspect adjoining unnamed wings before claiming a campus. Agree on one owner where an architectural site crosses cells. A feature belongs to its source layer even when its geometry crosses the centre. The review list uses a 12 m margin around footprint bounds and short road segments. Inspect joins in game for visibility and collision. Re-run ownership after a map refresh.

## Start now

Use [Model one street](STREETS.md) to inspect a way, compare heights and choose a file. The first three streets have worked examples. Review the next joins and any buildings outside the pilot rows from the same published base. Each lead owns one **batch**, including building records and the full ways in its inventory. The listed way is a starting point. A lead can split the work by ID with another contributor. Coordinate shared systems separately from individual street submissions.

| Lead | Batch | First walk | Buildings / ways | What to check |
| --- | --- | --- | ---: | --- |
| Petersfield housing | `e10s2` | Gwydir Street `w1113762764` | 52 / 11 | Compare eaves across party walls, bays, short front gardens, gate openings and slab direction. Walk into Ditchburn Place. |
| Shopping streets | `e7n2` | Burleigh Street `w134757107` | 31 / 10 | Read a continuous run of distinct shops at walking distance. Check upper floors, recessed entries, glazing, paving up to thresholds and the cross street. |
| Sidgwick institutions | `w4s2` | Sidgwick Avenue `w1590428804` | 11 / 19 | Follow the Classics example for campus entrances. Check the separate Raised Faculty wings `w164110937`, `w164110938`, `w26378136` together. Inspect the street edge, planted verge, long elevations, campus access and opposite houses. |

These **additional batches can start immediately** on evidence, individual models, seam checks and before views. The three pilots should inform repeated treatments before applying them across a district. Existing hand-built sites are regression controls.

| Lead | Batch | First way | First submission |
| --- | --- | --- | --- |
| Mill Road | `e9s2` | `w1530338643` | Preserve the modelled shop row. Survey returns, thresholds and the Emery Street join. Coordinate Ditchburn Place with `e10s2`. |
| Romsey | `e14s6` | Romsey Terrace `w4196794` | Party walls, garden gates and alley mouths from Argyle Street. |
| Station | `e9s7` | Station Square `w1212222956` | Map the pedestrian approaches, cycle conflicts and wayfinding by the existing hotel. |
| West Cambridge | `w14n6` | The Green `w1302270339` | Inspect the Maxwell Centre edge and paths around the cycle park. |
| North Cambridge | `e3n9` | Victoria Road `w1032622144` | Survey corner returns, crossings and surface changes towards Chesterton Road. |
| South Cambridge | `e6s7` | Hills Road `w1002837771` | Check the Station Road corner and opposite frontage, tree spacing and normal walking clearances. |
| Northwest | `w14n17` | Huntingdon Road `w1032682137` | Compare setbacks, roof pitches, hedges and footways from both directions. |

Other contributors can start on the following in parallel.

- **Site authors** can verify addresses, street side, dates and distinctive silhouettes, then build complete front, side, rear and courtyard elevations in `client/src/three/blocks/<id>.ts` and record sources and estimates in `tools/buildings/sites/<id>.json`. Use separate assets under the ID. Keep uncertain signs unlabelled. Use [modelled or procedural windows, glazing bars, doors, displays and signs](STREETS.md#windows-and-displays-at-walking-distance). Reuse [shared finishes and tints](../buildings/MATERIALS.md) for masonry, glazing, metalwork, timber and paving. Avoid new whole-façade photos, pixelated photographic crops or fake room backdrops. Retire existing placeholders as their streets come up. Keep source photographs local and document rights for any shipped artwork.
- **Street authors** can survey surface changes, slab direction, kerbs, service entrances, dropped crossings and the approach to each door. Tie notes to the way ID, segment endpoints and side when looking along the stored coordinates. Check both directions. Ground height, physics and the visible top should follow the same cross-section. Distinguish flush joins and steps. Leave unmapped details as estimates.
- **Street life authors** can trace plausible public walking and cycle paths in both directions, stops and crossing waits. Check the route against parked cycles, posts, bridges, steps and doors. Record failures by position and direction. Keep active work tied to the visible neighbourhood and preserve quiet streets. Use one `life/streets/<way>.ts` file per way. Coordinate changes to shared actors with their owner.
- **Reviewers** can collect dated, redistributable references at eye level and record the direction, viewpoint and missing evidence. Reviewers select the independent sample after the candidate is fixed. Keep development cameras and independent grading separate.

## Integration sequence

| Owner | Deliverable | Acceptance |
| --- | --- | --- |
| Survey maintainer | Rebuild regional eaves and ridges offline against the terrain grid. Document confidence and explicit exclusions. | Pinned source files and transform, credible shapes at all three pilots, no height requests during play. Keep tagged heights, custom roofs and known exceptions. |
| Architecture maintainer | Reusable details, a measured massing option and tests for both windings and party walls. | No holes, broken shop windows or missing return walls. Measure cost per frontage in a dense row. |
| Ground maintainer | Shared kerb, paving and crossing profiles. | No new z-fighting, floating footways or route regressions. Verify both sides and the next junction. |
| Street life maintainer | Bounded local pedestrian and cycle activity. | Continuous movement, no forbidden shortcuts or population growth on return. Report resident and active counts. |
| Integration maintainer | Camera catalogue, shared files, checks and scale measurements. | One camera regeneration after each merge, retained search aliases, reproducible tests, cost by district. |
| Independent reviewer | A fresh regional sample and evidence-backed grades. | All unverified frames remain in the denominator. Report the centre separately. |

Use `npm run blocks -- --write --region` for the regional cameras after adding a block. Only the camera integrator regenerates the combined file during conflict resolution. Re-run the generator on the rebased sources. Never hand-merge the camera or height rows. Regenerate the full inventory at each shared map revision.

## Acceptance for one street

1. Record the base and candidate revisions, batch, IDs, nearby owners and evidence dates. Compare before and after at the same daytime poses at both ends, opposite side, one oblique angle and the nearest join. Add a roof view for altered massing. Use `node tools/atlas/render.mjs --blocks <id>` for registered blocks. Record uncertain estimates and missing views. Include any dated changes since the survey.
2. Walk both directions in `npm run dev`. Turn round and zoom to 4×. Check both sides past the end of the way, including the next batch. Inspect the rear if visible, upper floors, connecting passage, thresholds, kerbs, paving and visible figures. Travel away and back to exercise unloading. Compare a busy view, a quiet view and a narrow screen.
3. Run `npm run buildings`, `npm test`, `npm run build`. Add `npm run verify:destinations` for arrivals and routes and `npm run test:browser` for gameplay. Run the scale checks below. Keep captures, downloads, inventories and timing logs in ignored `test-results/`.
4. Prioritise safe arrival and everyday walking. Minor direct-route gaps can follow later where there is a convenient nearby entrance, Blink or a safe teleport. Dedicated player previews are optional. Focus them on popular places and landmarks. See [destination checks](../verification/README.md#destination-checks).
5. Ask the neighbouring owner to check the seam and a separate reviewer to assess the whole street. List unresolved issues and shared requests. Merge the three pilots and measure again before widening coverage.

## Cost as detail grows

Run on the same machine, browser, adapter and production settings on a clean base and candidate. Keep the reports with their actual revisions. Run performance tests serially. These are review triggers for a small district change, based on the pilot measurements below. They are estimates. A single slow frame merits a note when it is visible. Prioritise repeated stalls, climbing memory, missed input, route failures or a broken visit.

- **Every street.** Record geometry at the nearest busy approach on both builds. Review a local increase above 5% in resident triangles or meshes. Check the absolute counts and a distant control site so new detail does not leak across the city. Geometry reports count the active district set before culling. Inspect texture resolution and a close view as well.
- **Shared changes and the first three streets.** Record uncompressed and compressed JavaScript, transferred images, cold and warm control time, repeat arrivals, draw gaps, live geometry and texture counts on return. The appearance of an unrelated district download at spawn, failure to reclaim resources or a missing building on return needs investigation. Review additional startup transfer over 100 kB compressed, control delays over 0.5 s, or an increase over 10% in warmed p95 gaps, retained heap or backing storage or repeat arrival. Record absolute as well as relative changes.
- **As coverage expands.** Retain the initial pilot report as a cumulative reference. Compare at each merged district and after changes to the compiler, terrain, lighting, materials, people or streaming. Use three alternating pairs when a comparison moves materially. Extend to five if results disagree. Keep isolated outliers in the report. Distinguish CPU memory, WebGL estimates and network bytes. Confirm on a physical phone before making handset claims.

Reproduce the pilots with Chrome installed. Keep the same way IDs and coordinates on both builds. Append `--compare "test-results/geometry/<timestamp>.json"` to the geometry command on the candidate. Replace `pilot-base` with a new name for each timing report.

```sh
npm run verify:streets -- --way w1113762764 --way w134757107 --way w1590428804
npm run verify:geometry -- --at=1463.2,355.8 --at=1031,-236.6 --at=-520,399.8
npm run build
node --import tsx tools/verification/region-performance.mjs pilot-base client/dist --pilots --settle
```

Regional layer only at `a5fea27`, before frustum culling, on the three added approaches

| Way | X, Z (m) | Tiles | Meshes | Instances | Triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| Gwydir Street | 1463.2, 355.8 | 44 | 1,021 | 139,888 | 1,992,043 |
| Burleigh Street | 1031, −236.6 | 45 | 802 | 119,831 | 1,604,865 |
| Sidgwick Avenue | −520, 399.8 | 43 | 452 | 44,779 | 627,405 |

For independent review, run `npm run verify:streets -- --region` once the candidate is fixed. Follow the [review procedure](../verification/README.md#review-by-hand). Keep the frozen 100 positions, including missing references. Separate grades for paving and the whole street. Development views and telemetry cannot establish a visual match.
