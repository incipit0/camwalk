# Contributing to CamWalk

Help make Cambridge recognisable from the pavement. Pick a place you know or choose a task from the [roadmap](../ROADMAP.md).

**No code needed to report a problem.** [Open an issue](https://github.com/jizhang495/camwalk/issues/new) with the place, viewing direction and what seems wrong. Include a dated reference, screenshot or steps to reproduce it. For performance problems, add your device and browser.

## Find a place

Start a branch from the latest `main`. With Node.js 22 installed, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173) and explore as a guest. In a second terminal, look up a place such as **St Edmund’s College**.

```sh
npm run areas -- "St Edmund's College"
npm run districts -- --find "St Edmund's College"
npm run districts -- --batch w5n8
npm run buildings -- --all w147318813
```

The name finds the chapel `w147318813` in regional batch `w5n8`. The Norfolk Building `w60375445` and the Luzio Building `w60375463` have their own IDs. Run `npm run districts`, open `test-results/districts/index.html` and select `w5n8` to see the surrounding footprints, including unnamed ones.

## Reserve your work

Select a footprint or way on the local map to see its full ID. The map groups features by location. Check [open issues](https://github.com/jizhang495/camwalk/issues) and [pull requests](https://github.com/jizhang495/camwalk/pulls) for active contributors. Search by place, batch and full ID. Agree a split on the existing thread if work overlaps.

For unclaimed work, choose **Draft a reservation** on the map to prefill a GitHub issue. Review and submit it on GitHub. You can also [open an issue](https://github.com/jizhang495/camwalk/issues/new) directly or start a draft pull request. Include the base from `git rev-parse --short HEAD` and update the thread if you change scope. Here’s a sample reservation.

> **w5n8 · St Edmund’s College Chapel · w147318813**
>
> I’ll model the chapel and check the adjoining paths. The other buildings are outside this change.

Keep a building, courtyard and elevations together. Keep each mapped way intact and preserve ID suffixes such as `.2`. Neighbour lists are for review only.

## Make a change

| I want to work on… | Start here |
| --- | --- |
| A single building or college | [Building records and models](../tools/buildings/README.md#edit-one-site) · [Shared materials](../tools/buildings/MATERIALS.md) |
| A street, pavement or local activity | [Choose a regional batch](../tools/region/CONTRIBUTING.md#start-now) · [Model one street](../tools/region/STREETS.md) |
| Central Cambridge or shared game systems | [Core brief](tasks/core.md) · [Working together](../AGENTS.md) |
| Checking the city against real views | [Independent street review](../tools/verification/README.md#review-by-hand) |

Check the [Cambridge place notes](places/README.md) and dated evidence for the correct side of the street. Record estimates and leave uncertain tenants unnamed. Model windows, doors, displays and signs so they stay crisp on foot and at 4× zoom. Reuse shared finishes with individual tints. Keep reference images local unless you have [redistribution rights and credits](../THIRD_PARTY_NOTICES.md).

## Open a pull request

Keep the change small enough to review together. For a visual change, walk both directions, cross the joins and compare before and after from the same camera. Check ordinary walking and safe arrival. Dedicated in-game previews are optional. Prioritise popular places and landmarks.

```sh
npm run buildings
npm test
npm run build
```

Run `npm run verify:destinations` if arrivals or routes changed. Link the issue and include the relevant IDs, evidence, checks, remaining gaps and any work that needs another owner. Include matching views for visual changes and [measure the cost](../tools/region/CONTRIBUTING.md#cost-as-detail-grows) of new detail. Keep local captures and reports under ignored `test-results/`.
