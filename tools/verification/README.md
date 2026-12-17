# Independent street review

Use a fresh set of cameras to check what a first-person player can see. The [fixed survey](../streets/README.md) remains a separate regression check with its original 66° camera, grades and output directory.

## Capture

Run from a Git checkout with project dependencies and Chrome installed.

```sh
npm run verify:streets
npm run verify:streets -- --seed 20261216 --plan
npm run verify:streets -- --seed 20261216 --limit 5 --night --rain
```

The first command chooses a random seed and renders 100 views. The second only writes a camera plan. The third is a quick smoke test for the same coordinates. A seed from 1 through 4294967295 reproduces the camera selection for the same data and code. Use `--note "…"` to record a change or caveat. Each invocation creates a new `test-results/verification/<seed>/<timestamp>/` directory.

* **plan.json** freezes 100 positions, directions, map coordinates, weather, Git revision and local-change flag before rendering. Preserve the checkout alongside the plan if testing uncommitted changes.
* **`h-*.webp`** files are 1280 × 720 captures from the live `PlayScene` renderer. A development-only page uses the standing eye height of 1.62 m above the local Rapier floor, a 75° vertical field of view and no zoom. It includes the world, ambient activity, physics, light, shadows and weather. It excludes the HUD, player avatar and multiplayer session. Lighting, animations and GPU differences can change individual pixels on a rerun.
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

The sampler uses clear points along named ways, stratified across five districts with 20 positions each. It favours different street names before sampling additional metres of eligible road. Each camera is at least 14 m from the other cameras and the frozen survey, and at least 8 m from hand-picked map previews. Like the fixed survey, it looks along the way and 10.9° down to include the paving. The map link uses the camera heading, pitch and horizontal field of view.

Nearby cameras may still share a street, building or reference. These checks measure the selected positions. They cannot establish citywide fidelity. If a round informs edits, retain its evidence for regression checks and use a new seed for the next independent assessment.
