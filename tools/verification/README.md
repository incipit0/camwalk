# Independent street review

Use a fresh set of cameras to check street details at eye level. The [fixed survey](../streets/README.md) remains a separate regression check with its original 66° camera, grades and output directory.

## Capture

Run from a Git checkout with project dependencies and Chrome installed.

```sh
npm run verify:streets
npm run verify:streets -- --region
npm run verify:streets -- --seed 20261216 --plan
npm run verify:streets -- --seed 20261216 --limit 5 --night --rain
```

The first two commands each choose a random seed and render 100 views in the centre and region respectively. The third only writes a camera plan. The fourth is a quick smoke test for the same coordinates. A seed from 1 through 4294967295 reproduces the camera selection for the same data and code. Use `--note "…"` to record a change or caveat. Each invocation creates a new `test-results/verification/<seed>/<timestamp>/` directory.

* **plan.json** freezes 100 positions, directions, map coordinates, weather, Git revision and local-change flag before rendering. Preserve the checkout alongside the plan if testing uncommitted changes.
* **`h-*.webp`** (centre) and **`r-*.webp`** (region) files are 1280 × 720 captures from the live `PlayScene` renderer. A development-only page uses the standing eye height of 1.62 m above the local Rapier floor, a 75° vertical field of view and no zoom. It includes the world, ambient activity, physics, light, shadows and weather. It excludes the HUD, player avatar and multiplayer session. Lighting, animations and GPU differences can change individual pixels on a rerun.
* **manifest.json** records each frame’s SHA-256, camera height, aspect ratio, field of view and active render path. `Optics` indicates the gameplay colour and depth passes. `direct` indicates the fallback renderer. A location with no walkable surface stays unverified and appears in `unavailable`, and the command exits with an error. No substitute camera is drawn.
* **index.html** is a self-contained review page with the captured frames. Open it directly in Chrome. The local Vite server exits after rendering. External reference links load only when opened.

To check the images, hashes, map links, review workflow and mobile layout in an isolated, offline browser, run this command with the printed directory.

```sh
node tools/verification/check.mjs "test-results/verification/<seed>/<timestamp>"
```

## Review by hand

1. Choose a captured view from the list or use the left and right arrows outside form controls. The URL fragment selects a site such as `#h-e01`.
2. Follow **Open Street View**. Verify the actual camera position, heading and date after Maps snaps to a panorama. Use another clearly located photo if necessary. No street photography is downloaded by the runner.
3. Enter the inspected HTTPS link, observation and comparison. Assess paving and the whole street separately using the [survey grading criteria](../streets/README.md#grading). A whole-street match requires a paving match. Leave ambiguous or missing views unverified. Saving a review records it locally.
4. **Export grades** to retain the JSON file alongside the manifest. **Import grades** replaces browser reviews after confirmation and accepts only the same capture round, identified by a digest of the manifest. Keep a portable copy because browser storage for local files may be unavailable.

The requested threshold is at least 96 **whole-street matches out of 100**. Captures and automated checks do not establish any visual matches. A partial run retains all 100 sites in the denominator.

## What the sample covers

The default centre sampler uses clear points along named ways, stratified across five districts with 20 positions each. It favours different street names before sampling additional metres of eligible road. Each camera is at least 14 m from the other cameras and the frozen survey, and at least 8 m from hand-picked map previews. Like the fixed survey, it looks along the way and 10.9° down to include the paving. The map link uses the camera heading, pitch and horizontal field of view.

Use `--region` for a separate round outside the centre. The [regional sampler](region.mts) takes 25 sites in each compass sector, starting with a different sector each frame. Each sector contributes 20 named streets and five walking or cycle links. It samples by length along mapped ways. It excludes known private or restricted access, the fixed survey, the three pilot camera sets, registered building views and map previews. Positions are at least 45 m apart and 14 m from those reference cameras. The view follows the way, pitched 6.3° down. Some paths have no published street imagery. Retain those in the count and leave them unverified without a suitable reference. These checks select in-game locations and do not establish public access in Cambridge.

Use a fresh seed after freezing a candidate. Record the layer, revision and seed with every result and report the two areas separately. Use the same review page and `node tools/verification/check.mjs <folder>` for either area. The historical archive and `--replay` cover the centre only.

Nearby cameras may still share a street, building or reference. These checks measure the selected positions. They cannot establish citywide fidelity. If a round informs edits, retain its evidence for regression checks and use a new seed for the next independent assessment.

### Repeatable development views

Use `npm run verify:streets -- --way w1113762764 --way w134757107 --way w1590428804` for Gwydir Street, Burleigh Street and Sidgwick Avenue. Substitute any complete regional way ID at least one metre long. Each way gets ten eye-level views along the approach, looking back, across the street and up to the roofline. The [camera script](region.mts) uses fixed fractions of the original line. Check the ID and location with `npm run districts -- --find <id>`.

To inspect one or more buildings on a single [street sheet](../region/STREETS.md), add `--front` for each full ID. For example, `npm run verify:streets -- --way w1113762764 --front w134415814 --front w134415820` gives three views per building in place of the ten street views. The first is at normal zoom. The second looks obliquely towards the ground floor at 4× and the third looks up at the same scale. Each uses the selected street edge and the original way. Compare the edge on the sheet and the coordinates in `plan.json` on both builds if the frontage assignment changes. A large site or an obstruction can put a useful detail outside the frame. Walk both approaches as well. Zoomed views are excluded from independent grading.

The ungraded gallery, images and camera manifest stay under `test-results/verification/development/`. Run the same command before and after an edit. Keep unavailable cameras visible in the handoff. These views are developer references. Only the independent survey is eligible for grading.

## Archived photo comparison

`npm run verify:baseline` validates the five district review files and the original capture manifest in [baseline](baseline/). The 16 December 2026 daylight capture used seed 4231354212 on revision `4b46bb00` with local changes. It predates the memorial and museum entrance work. Reviewers used published and locally archived photographs, with different years and camera angles. Many references cover only part of a street. Follow **View inspected source** to see the reference for a grade. **Open Street View** is a separate link for further checks.

| Scope | Match | Partial | Miss | Unverified |
| --- | ---: | ---: | ---: | ---: |
| Whole street | 0 | 76 | 13 | 11 |
| Paving | 3 | 79 | 0 | 18 |

The command exports `test-results/baseline.json`, which can be imported in the original round’s review page. The WebP captures stay outside Git. If the original frames are in `test-results/verification/4231354212/2026-12-16T22-51-35.675Z/`, the command checks each SHA-256 and builds `test-results/baseline.html` with the images and reviews already paired. Re-rendering the same seed produces a separate round. Do not carry these grades forward.

## Replaying a street

Run `npm run verify:streets -- --replay "Saint Andrew's Street"` for the two views past Barclays and HSBC. Open `test-results/compare-saint-andrew-s-street.html` to compare the captures for `h-e11` and `h-e12`.

Run `npm run verify:streets -- --replay "Green Street"` to capture all four original viewpoints. Open `test-results/compare-green-street.html` and move the divider to compare each view. The page embeds the images and works offline. The reference photograph and Street View links need an internet connection. Add a frame ID to the URL, such as `#h-e03`, to open a particular camera.

Replay reads the archived positions, headings and pitch directly. A new sample with the same seed can move when the map gains preview cameras. Replay checks the manifest and each available original image against its stored hash. If an original WebP is absent, the page shows only the new capture. New street captures freeze pedestrians at the start of their walks, so their positions can differ from the original. Map thumbnails omit passing pedestrians. The notes describe the archived image and the new frames receive no automatic grade.

Use a street name from the archive. Replay fixes the seed, weather and camera count, so omit `--seed`, `--night`, `--rain` and `--limit`. Use `--plan` to inspect the camera selection without launching Chrome.

## Geometry checks

Use `--at=X,Z` to include additional locations in local metres. For example, `npm run verify:geometry -- --at=1463.2,355.8 --at=1031,-236.6 --at=-520,399.8` adds the three pilot streets. Repeat the coordinates in the same order when using `--compare`.

Run `npm run verify:geometry` for the regional layer or add `-- --core` for central architecture. Each check starts local Vite and headless Chrome, builds the chunks around six fixed locations and saves a JSON report under `test-results/geometry/`. The report includes the Git revision and flags local changes in `client/` or `shared/`. Use a previous report from the same layer to measure changes.

```sh
npm run verify:geometry -- --compare "test-results/geometry/<timestamp>.json"
npm run verify:geometry -- --core --compare "test-results/geometry/<core-timestamp>.json"
```

The core check uses the game's 285 m district radius at King's Parade, Market Square, Trinity Street, Sidney Street, Trumpington Street and Downing Street. It measures the building batches in `Architecture.ts` with standard roofs. Standalone landmarks, photographic overlays, ground, actors and other separate models are outside this count. The regional check uses each regional chunk's distance filter, so it sees very little of central King's Parade.

Meshes include signs and instanced batches. Instances count individual copies within those batches. Triangles include every copy before camera culling. Trees stream by themselves, so their number, meshes and triangles have separate columns, which older reports lack. Use these counts to spot changes in scene complexity. Frame rate, texture memory and actual draw calls require separate profiling. The command fails on an empty site, invalid triangle count or non-finite mesh attributes or transforms.

Regional baseline measured on `39c1414` with a clean client and shared layer.

| Site | Chunks | Meshes | Instances | Triangles |
| --- | ---: | ---: | ---: | ---: |
| King's Parade | 20 | 50 | 872 | 12,445 |
| Castle Street | 41 | 576 | 80,538 | 1,054,037 |
| Station Square | 49 | 698 | 88,074 | 1,173,897 |
| Mill Road | 50 | 739 | 136,462 | 1,790,070 |
| Cambridge Leisure Park | 48 | 733 | 91,678 | 1,213,486 |
| Eddington | 46 | 355 | 41,236 | 532,725 |

## Regional loading

Run these checks from the root with Chrome and the procedural city. They start a local server with an in-memory database and use the production client.

```sh
npm run build
node --import tsx server/test/region-loading-browser.ts
node --import tsx tools/verification/region-performance.mjs current
```

The [browser check](../../server/test/region-loading-browser.ts) verifies that King’s Parade starts without the Mill Road download and both Marvin’s Sandwiches branches are searchable. It delays both asphalt images and watches one texture progress from the built-in colour through the WebP preview to the original JPEG after two simulated failures. It interrupts a distant preview and checks that the small image retries before Green Street paving upgrades and survives a WebGL context loss, that a nearby gallery window uses the full panorama and that Hitcham Cloister recovers its original UVs when the prepared crop fails.

The check also delays the response during a teleport to 44A Mill Road, returns HTTP 503 once and checks the Co-op sign in the rendered scene after recovery and a return trip from the station. The renderer must release the Lakeland façade geometry and materials when leaving Sidney Street for the station. The fitted and detailed screenshots are saved in `test-results/`.

Use `node --import tsx tools/verification/region-performance.mjs pilot-base client/dist --pilots --settle` to replace the default travel sequence with [three district walks](../region/CONTRIBUTING.md#cost-as-detail-grows). Each starts at the first fixed development camera and walks to the second and back. The runner teleports to the same starting positions again, recording memory after collection, and saves the results in `test-results/region-bench/pilot-base.json`. Compare retained resources after a walk with those on return. Camera orientation and prefetch state can change the resident set. Keep timed walks separate from screenshots and other browser tests.

The [performance check](region-performance.mjs) writes `test-results/region-bench/current.json`. Use a different report name for each run. Pass a production output directory after the name to test a saved build. Compare the same machine, browser, viewport and street data with other benchmarks stopped. The local server uses unthrottled loopback without compression.

* Before each guest click, wait for the landing page to finish loading. `landingTransferBytes` and its subsets `landingScriptBytes` and `landingImageBytes` use Chrome network events so the CSS backdrop is counted even when absent from Resource Timing. All exclude the HTML document.
* Entry measures a guest click to the first rendered player frame, first in a fresh browser and then in the same tab. For requests started since the click, `transferBytes` covers those completed by that frame. Add `postControlTransferBytes` for any that finish during the next 120 frames. These use Resource Timing, which estimates header sizes and excludes Socket.IO frames. Sum the three intervals for an approximate total when comparing builds that defer scripts. The `images` and `scripts` lists cover entry only. The separate `startScripts` log includes requests since page navigation. Browser caches affect transfers. JavaScript heap samples exclude GPU memory.
* The camera stays on King’s Parade for another 120 frames. Check `entryFrameGapsMs` for stalls after the controls appear. Compare `firstPrograms` against `street.programs` to spot late shader compilation. The `street` snapshot includes the main camera's draw calls and triangles before post-processing, plus renderer-wide geometry and texture counts.
* The player walks from Guest Road to Emery Street and back at the fastest slider setting. Frame intervals around the 45 m camera threshold estimate the cost of changing tiles. Check the sample counts alongside the 95th percentile and worst interval. Each walk records the camera position and elapsed time just before its longest frame gap in `worstAt`.
* `travel.teleports` covers a pin at Guest Road, then five alternating station and 44A Mill Road pins after the walks. `mapOpenMs`, `fullMapMs` and `pinMs` time individual inputs to the first animation callback with the corresponding dialog, zoom control or pin state. These include browser scheduling and exclude waits between the gestures. A missing state is recorded as `null`.
* `clickToArrivalMs` measures the time from clicking **Teleport** to the first main-camera render within 8 m of the pin, allowing for the third-person camera. The reported player position must come within 1.5 m. Detail can still be loading. Check `arrivalFrameGapsMs` for stalls across the next 60 frame intervals. These are render callbacks before post-processing, so they cannot establish when pixels reached the display.
* After each station and 44A Mill Road measurement, the benchmark requests garbage collection and samples Three.js geometry and texture counts and the JavaScript heap. Compare later visits to the same stop after the initial loads.

Regional building files join a neighbourhood download automatically when their cameras enter `regionalBlockViews.json`. Newly created files stay eager until camera generation. Atlas, verification and geometry tools load all detail before measuring or capturing a scene.

### Startup profiling

Run `npm run build` followed by `npm run profile:startup` to capture a fresh guest entry and a repeat visit in `test-results/region-bench/startup.json`. The extra instrumentation is confined to this benchmark. It stops timing WebGL calls at the first control frame. Ordinary players send no measurements.

For comparisons, run the lighter check several times per build on the same machine, alternating build order. Use different names to keep the reports.

```sh
node --import tsx tools/verification/region-performance.mjs before01 path/to/saved/dist --entry-only --settle
node --import tsx tools/verification/region-performance.mjs after01 client/dist --entry-only --settle
```

Add `--profile` for a breakdown. The marks cover scene startup, physics, city assembly, collider creation, shader submission and the first physics step. `geometry` aggregates timed Kit builds. `resources` gives the first and last request times by file type. Compare the first pass, first nonempty draw and control pass with the next 120 frame gaps. The main-thread long tasks, geometry work and WebGL waits can overlap. Do not add them together. A WebGL call can wait for earlier driver work, and the shader submission mark can precede actual shader completion.

Use `--settle` to keep each visit open until at least three seconds of image inactivity after the 120-frame sample. `imageBytes` counts responses completed by controls. Add `postControlImageBytes` for the next 120 frames. `settled.imageBytes` is the cumulative street total, excluding the landing page. `settled.images` ranks requests by bytes and records request time, response time and completion phase. `settled.failedRequests` lists interrupted image transfers during the visit, including requests that later succeeded on retry. Check both the count of gaps over 50 and 100 ms and the duration of the interval. A shorter download window can have fewer stalls and a higher percentile. Heap peaks are sampled at controls, through the 120 frames and through the wait.

Use `node --import tsx tools/verification/region-performance.mjs slow client/dist --entry-only --throttle` for a separate test with 25 Mbps down, 5 Mbps up and 50 ms of emulated latency. This enables `--settle` automatically. The browser still uses the host CPU and GPU. A response can precede decoding and drawing. Separately walk immediately, turn and zoom at storefronts, look down at wet and dry paving and compare the first visible view with the settled street. Keep screenshots, profiling and render-list tracing out of timed comparisons.

### Scene textures

[Vite](../../client/sceneTextures.ts) prepares photographs, diffuse maps and outdoor lighting from local originals on the first development run or build. It reuses the results in `client/.vite/scene` while the source bytes, recipe and encoder versions are unchanged. Production copies go into `dist/assets`. Keep the original photographs and attribution pages in `client/public`. Leave generated files out of Git.

The [crop table](../../client/src/three/textureURL.ts) trims unused borders in source pixels. Keep authoring UVs against the complete original. The [coverage test](../../server/test/photoCrops.test.ts) checks each projection and a 64-pixel filtering margin at trimmed edges. After changing a projection, relax or remove its crop if necessary.

Only the live walk enables [progressive detail](../../client/src/three/textureDetail.ts). Atlas, verification and building export retain their full source paths. Previews use the same frame as the served photograph, including any UV crop. A small set of foreground images starts its full download as soon as the preview is ready during opening. Other upgrades follow the main camera’s opaque render list, projected size, drawing-buffer resolution and zoom. Large surface batches need a nearby instance or triangle. A submitted surface can still be hidden by a closer building.

The walk shares one texture across its upgrades. It allows two view-driven full requests at a time and cancels stale upgrades after travel. A delayed preview on a submitted surface can keep loading until a replacement slot opens. [firstUpload](../../client/src/three/firstUpload.ts) limits explicit decodes to four at a time, with priority for the foreground. Large opening responses that arrive during play enter the decoder one at a time. Current views can bypass this backlog. Small previews use the browser’s image cache and upload on first draw. A failed thumbnail gets one retry within its deadline. A transport failure during a prepared download also gets one retry before the larger source is used. Large prepared images can use bitmaps that close after upload. A regular image remains available for WebGL context recovery.

Before adding a projection to the preview list, check that the shared texture appears directly on an opaque material. A clone or a reflection sampled only through shader uniforms can miss the upgrade. Calculate survey UVs from original dimensions, including fractional heights at the survey scale, as in [Sidney Sussex](../../client/src/three/SidneyCollege.tsx). Check the first frame, full detail and a return visit at the same camera angle.

The optional `camwalk-opening-v1` browser cache holds compressed files with content-based names and drops superseded names on the next visit. Mutable originals use normal HTTP caching. The walk can run with browser storage disabled. Clear site data as well as the browser’s HTTP cache when testing a cold start manually.

Kit signs still paint on first draw. A distant sign can start with a quarter-size canvas. Approaching or zooming upgrades the same artwork for every face that shares it. Check fine borders, raised type and shop lettering in both directions when changing these thresholds.

The 2K HDR panoramas retain their angular resolution. Vite converts the courtyard and sky to 8-bit sRGB using different curves and encodes those samples as lossless WebP. [Sky](../../client/src/three/Sky.tsx) restores the courtyard's scale after filtering and expands the sky's highlights before applying weather. A replacement courtyard with brighter highlights needs a larger `outdoor.range`.

The landing page and lobby share a 4992 × 2496 crop of the 8192 × 4096 Cambridge panorama. Smaller windows can use a 2496 × 1248 copy when the screen density and viewport allow it to cover every displayed pixel. The CSS size and anchor preserve the framing. Check both landscape and portrait windows when changing either. Pembroke Old Court uses a separate lossless crop. Three.js and Rapier load when entering a walk.

If a prepared projection fails, the original photograph uses its original UV coordinates. The sky and courtyard can fall back independently to the HDR files. A 15-second limit on sky and tree loads lets the player enter with simpler lighting or foliage if a decorative request stalls.

Run `npm run test:browser` to check which textures the production walk downloads. For a visual comparison, inspect the sky and chapel on King’s Parade, the shop windows at Tindalls and Grand Arcade, the Eagle sign on Bene’t Street and the north and west walls inside Pembroke Old Court.

## Destination checks

Dedicated in-game previews are optional. Prioritise popular destinations, landmarks and places where a preview helps unfamiliar players decide where to go. A destination can be complete without its own preview. Treat **No dedicated preview** as informational. Keep checking search, the map pin, safe arrival and walking routes for every destination. Keep developer screenshots for visual review separate from player-facing previews.

Keep the automatic landing and route checks. Prioritise reliable teleportation and ordinary walking on busy streets and approaches. Fix unsafe landings, blocked entrances and new breaks in common routes. A minor detour or a missing direct route into a little-used courtyard can be an optional follow-up when a nearby public entrance, Blink or a safe teleport works. Record that alternative in the handoff.

`npm run verify:destinations` writes `test-results/destinations.html` and `test-results/destinations.json`. Open the HTML locally to search names and entrances, filter by a problem, or check memorials. Map links use the physical subject where known. Landing and route offsets are measured from the requested waypoint, which can be a separate public approach. The preview links use the local checkout.

For [campus stops](../../docs/places/campus-approaches.md), filter by **Exterior only** and search the gate name to see all rooms sharing it. Each **Entrance** link opens the same view as the in-game map. The report counts these links separately from dedicated previews.

The check uses the game’s Rapier collision surfaces, player capsule and walking planner. It fails if a registered preview file is missing. It also fails on an ambiguous directory round trip, a physical map pin that resolves to a different approach from search, or an unsafe landing. Inspect large offsets individually. A shop pin can be inside a solid building and a route from King’s Parade can end at its pavement. An enclosed college view can be reachable from within the same court. When a separate gate is reachable, the report lists it as an alternative and still flags the missing direct route.

The directory check plans paths. The navigation tests in `npm test` also move the capsule along selected routes, including the connected memorial approaches, museums, all 27 Green Street stops, all 18 St Andrew’s Street stops and the Grand Arcade lobby. Neither test establishes that the object looks correct. Inspect the previews and references separately.

After running both verification commands, use `node tools/verification/check-reports.mjs` to exercise the reports offline in Chrome. This checks the mobile and desktop layouts, search, filters, local preview links and the archived image pairings when the original captures are available. For generated Green Street and St Andrew’s Street comparisons it also checks frame navigation, image decoding, reference links and the slider controls.
