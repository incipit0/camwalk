# Model one street

Use the [district assignments](CONTRIBUTING.md) to reserve a complete way and the exact building IDs you are changing. A facing house can belong to the next batch. Check the write and review lists and agree the split with the neighbouring owner. On the published base capture the street before editing.

```sh
npm run districts -- --find "Gwydir Street"
npm run districts -- --batch e10s2
npm run districts -- --street w1113762764
npm run verify:streets -- --way w1113762764
```

Open `test-results/districts/w1113762764.html`. Select an outline or choose a frontage in the list. The roof profiles compare both sides from the start of the stored way. The detail below the plan gives the original edge index, local coordinates, distance along the segment and signed offset. The matching TSV includes both local heights and levels above the Cam.

The sheet looks for an outward-facing edge within 24 m of the chosen way. Corners, back rows and side streets can appear in more than one sheet. A named model can have its entrance elsewhere. Check party walls, grade, public access and street evidence by hand. A fitted gable marks its two eave edges. A range without a direction cannot establish a roof shape.

## Choose the smallest useful file

| What you are changing | Where to work under `client/src/three/` | Local example |
| --- | --- | --- |
| Whole row of houses, front gardens or bays | `regional/streets/<way>.ts` | [Gwydir Street](../../client/src/three/regional/streets/w1113762764.ts) |
| Suburban semis, council rows, bungalows and small flats | Same way file, under `homes` | [Langham Road](../../client/src/three/regional/streets/w4196885.ts) |
| Shop windows, upper floors and returns | Same way file, under `parade` | [Burleigh Street](../../client/src/three/regional/streets/w134757107.ts) |
| Existing corner or side with a photographic placeholder | Same way file, under `joinery` | [Approaches to Gwydir Street](../../client/src/three/regional/streets/w1113762764.ts) |
| Parked cars | Same way file, under `parking` | [Sidgwick Avenue](../../client/src/three/regional/streets/w1590428804.ts) |
| Detached homes, or grounds and paving across several ways | `regional/places/<name>.ts` with `regional/places/plans/<name>.ts` | [Shared parts](../../client/src/three/regional/placeParts.ts) |
| Distinctive building or campus | `blocks/<building>.ts` with a [building record](../buildings/README.md#edit-one-site) | [Classics](../../client/src/three/blocks/w26987091.ts) and [one of its wings](../../client/src/three/blocks/w132558144.ts) |
| Walkers and stationary groups | `life/streets/<way>.ts` | [Shoppers and people stopping by the windows](../../client/src/three/life/streets/w134757107.ts) |

Keep the complete way ID, including any part suffix, in each file name. The game and local checks discover these studies directly. Export plain data with `satisfies StreetStudy` or `satisfies StreetLife` and use type-only imports. Keep evidence links, dates and estimates beside the data. Contributors on different ways can work independently. Coordinate the smaller pieces on the same way before editing.

### Homes and grounds in one place

Use a [place](../../client/src/three/regional/placePainters.ts) when a terrace study cannot show the form of the houses, or when paving, planting and boundaries run across several ways. Both files are found by name, with no shared list to edit.

- The [plan](../../client/src/three/regional/places.ts) is data only and loads with the game. It lists trees, walls and other solids, any way whose standard surface the painter replaces, and the IDs of its homes. Navigation, collision and arrivals read the same plan. `bounds` holds the limits of the painted ground, because each ground streams by itself.
- The painter loads when a walker comes near. Until then, the standard streets and houses stand in. It draws the ground in parts, with a `yield` at least every 5 ms or so, and complete buildings under `homes`. These homes get no name, search result or review camera. Use a [block](../buildings/README.md) with its evidence record for a public or distinctive building. A private home stays in a place even when it is well known, so that search does not lead to its door.
- Record the sources, their dates and the estimates in a short comment at the head of the painter.
- `server/test/regionalPlaces.test.ts` checks the geometry, the cost of each home, the trees and that every mapped path stays open. `server/test/regionalPlaceTiles.test.ts` checks that the tiles draw everything in the plan, and that `bounds` fit.

### Frontages and roofs

Check the real side, roofline and corners against dated evidence. Edge 0 runs from the first footprint vertex to the second in the **original** order. The last edge wraps to vertex 0. A shared wall cannot be a shop window. Preserve the full ID of each part. Give an individually modelled building its own returns, rear and yard. Remove it from the row in the same change so the two descriptions cannot compete.

- For a terrace, group adjacent fronts only where their eaves run together. A row's optional `levels` gives **absolute** eaves and ridge in metres above the Cam. Compare the [regional survey](../heights/README.md#regional-buildings) plus each foundation. Skip the override if the row steps. `fenceOffset` is the distance from the road axis to the front wall of the garden. At south Gwydir the 2.95 m half road and 1.48 m footway leave a further 0.25 m to a 4.68 m wall line. The plan fits short gardens only. Check the gate from inside and out. Include a house in `bays` only when there is room and evidence for a projection.
- For suburban houses, name a [type](../../client/src/three/regional/homeTypes.ts) and list each building ID with the side of its front door as seen from the street: `L`, `R` or `C`. Add only what differs, on the row or on one home. Joined homes share a roof when their eaves, ridge and `depth` agree and their fronts are in line. Garden walls and hedges stop walkers. The street file can cover every way of the same name, and `road` names another street for a home round the corner. A mistake in the data stops the page with the building ID, so run `node --import tsx --test server/test/regionalSuburbs.test.ts` after each change.

  ```ts
  export default {
    homes: [
      {
        type: 'baySemi',
        edge: 3,
        homes: [
          ['w172788330', 'L'],
          ['w172927395', 'R', { upper: 'render:#e9e7df', loft: ['box'], rear: [2.4, 3.3] }],
        ],
      },
    ],
  } satisfies StreetStudy
  ```

  [Describe a street of homes](HOMES.md) has the types, the options, the conditions for a shared roof and a tool that prints what the kit made of each house.

- For a parade, set the frontage edge, wall finish and one [display style](../../client/src/three/regional/parade.ts) per unit. The optional `heights` pair is **relative to the foundation**, useful when the survey includes a taller rear wing. Use `frontGable: true` with both heights for a gabled shop with a circular light, provided the footprint can take a pitched roof. Check the window reveals, threshold and upper floors. Keep uncertain tenants unnamed.
- For an individual site, use geometry for window recesses, reveals, balconies, roof steps and deep entrances. See [display cases](../../client/src/three/blocks/shopDisplays.ts) and [faculty bays](../../client/src/three/blocks/academicRange.ts). A wing with a shared public entrance can set `partOf` to the main building ID. Give each wing its own review camera and keep one search result. If two public stops should face different subjects, use distinct safe positions. Teleport uses the landing position to select the bearing. Run `npm run blocks -- --write --region` when the models change.

### Windows and displays at walking distance

Use geometry first on new work. Players should see a distinct recess, glazing bars, a sill, door panels or handle, stock behind glass and legible signs when they stop and zoom. Reuse the [shared material palette](../buildings/MATERIALS.md) and vary tints per piece. Check UV scale and normals across corners, reveals and changes of slope. Keep distant detail cheap. Avoid whole-façade photographs, cropped photographic sashes and generic room or shop panoramas. Replace existing placeholders as you work on a street. Keep good bespoke geometry.

- In wall space, positive Z faces the street. Pass the opening centre, backing depth in metres, width, height and **1, 2 or 3** lights to [`sashWindow`](../../client/src/three/blocks/sashWindow.ts). This gives one over one, two over two or six over six. Use `plainSash` for a less prominent opening. Use [`ironLight` or `wheelLight`](../../client/src/three/blocks/ironLights.ts) for an arched or circular industrial window with supporting evidence. See [Dale’s Brewery](../../client/src/three/blocks/w134415820.ts).
- At an existing window with little space, [`shallowDisplay(k, width, height, index)`](../../client/src/three/blocks/shopDisplays.ts) uses 10.3 cm from the backing to the glass. Centre it horizontally with its base at the sill. Keep the old frame clear. For a deeper bay use `displayCase` with a stock type and check the projection against the pavement. A sheet of glazing can cover many physical items.
- To keep an ordinary building’s opening pattern, put its full ID in the owning study’s `joinery` array. This opts supported elevations into modelled glass and stock on all sides. A house in `terraces` or a unit in `parade` already opts in. Never claim the same ID in two studies. Inspect returns and passages too. A dedicated building uses its own model.
- Check the sightline past the end of the way, including buildings in the next square. On the street sheet, select a frontage and run its capture command. For example, `npm run verify:streets -- --way w1113762764 --front w134415814` checks the shop in `e10s3` visible on the approach to `e10s2`. Compare the ground floor and upper windows to the street view at normal zoom. Agree changes across the boundary with the owner.

### Pavements and street life

Distance along a segment starts at zero at its first stored point. Segment 0 ends at point 1. Positive offset is to the right looking towards the end, in metres. Follow the actual kerb at bends. For changes to shared paving send the way ID, side, stations, evidence and a view in both directions to the ground maintainer. Check the pavement against the wall and the next street, including dropped crossings. Walk across the join.

- Each parking row holds segment, station, signed offset and paint index. Use straight sections with enough room for through traffic. Leave the junctions, pedestrian route and drives open. Check tyre contact and how the collision feels from both sides.
- Each walk holds segment, offset, start and end stations, phase in [0, 2), speed in m/s and group size 1 or 2. The optional last field `browseLeft` or `browseRight` turns a shopper towards that side. Keep starts and turns clear of doors, posts and moving traffic. Put each stop at a segment, offset and station with an action and turn in degrees. Positive 90 faces the right side of the way.
- Walkers keep to the pavement beside a road. On a cycle way with `foot` set to `designated`, `yes` or `permissive` they may use the path itself. Put all of them on one side, clear of the middle, and check that no cycle route brushes them.
- People share a fixed set of bodies across distant streets. The roster test reports the way and position of any role without a compatible slot. Check adjacent streets together. Reduce or change a proposed group if the neighbourhood is full.

### Check the change

For quick checks during authoring, run the relevant test files from the repository root.

```sh
node --import tsx --test server/test/regionalStudies.test.ts server/test/regionalTerraces.test.ts server/test/regionalSuburbs.test.ts server/test/regionalHomeWalks.test.ts server/test/regionalHomeFinish.test.ts server/test/regionalParade.test.ts server/test/regionalParking.test.ts server/test/districtRoster.test.ts
```

Use the [acceptance checks](CONTRIBUTING.md#acceptance-for-one-street) before handoff. Keep the exact IDs, neighbouring owners, camera poses, before and after views, geometry cost and unresolved questions together. Test normal walking and teleporting back. Dedicated in-game previews are optional. Keep developer captures and timing reports in ignored `test-results/`.
