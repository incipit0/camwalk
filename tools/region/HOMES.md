# Describe a street of homes

The suburban kit builds semis, council rows, bungalows, terraces and small flats with their front gardens from a few lines of data per house. This page follows the [street guide](STREETS.md). All options and their comments are in [homeTypes.ts](../../client/src/three/regional/homeTypes.ts), and [homePlan.ts](../../client/src/three/regional/homePlan.ts) works out walls, roofs, gardens and what stops a walker. Write data only. If the kit cannot say something you can see, give the building its own model under `blocks/` or ask for an option in the handoff.

## The file

Use one file per street name, `client/src/three/regional/streets/<way>.ts`, with the rows under `homes`. The way can be any mapped way of that name and its file covers all of them. Two streets of the eastern strip differ. The homes of Radegund Road are in [w156614680](../../client/src/three/regional/streets/w156614680.ts), named after the school’s entrance road. Romsey Road is split between [w3959607](../../client/src/three/regional/streets/w3959607.ts) for the south side and [w1033244723](../../client/src/three/regional/streets/w1033244723.ts), an unnamed service way, for the north side.

```ts
import type { StreetStudy } from '../streetStudies'

// Example Road. Rooflines come from the Environment Agency 1 m height survey
// flown on 11 December 2019. Bays, doors, colours and gardens are estimates.
export default {
  homes: [
    // Gault terrace. One `depth` keeps the three under one roof.
    {
      type: 'gaultBay',
      edge: 0,
      eaves: 5.9,
      ridge: 7.8,
      depth: 9,
      homes: [
        ['w430553184', 'L'],
        ['w430553183', 'R', { paint: '#26282a' }],
        ['w430553175', 'L', { loft: ['light'] }],
      ],
    },
    // Semi. The map lacks the garage beside the left house.
    {
      type: 'quoinedSemi',
      edge: 4,
      depth: 8,
      homes: [
        ['w430553237', 'L', { add: [{ at: [-2.7, 0, 0.6, 5.6], wing: { eaves: 2.6, garage: true } }] }],
        ['w134015969', 'R'],
      ],
    },
    // Six homes in one outline, one of them rendered.
    {
      type: 'gaultBay',
      edge: 0,
      depth: 7.5,
      homes: [['w134015951', 'LRLRLR', { each: { 1: { wall: 'render:#e9e2cd' } } }]],
    },
  ],
} satisfies StreetStudy
```

- **Row and home.** A row is `{ type, ...options, homes }` and a home is `[id, doors, changes?]`. The later one wins: type, row, `each` of the row, home, `each` of the home. A partial `bay: { top: 'flat' }` keeps the rest of the type’s bay. `bay: false` and `quoins: false` take them away.
- **Doors** are seen from the street, facing the house: `L`, `R` or `C` for the end where the front door is. The left house of a pair with its doors side by side in the middle is `R` and the right one `L`. With doors at the outer ends it is the other way round.
- **Several homes in one outline** take several letters, from the left: `'RLRL'`. `at: [5.2, 10.1]` gives their party lines in metres. They are equally wide without it. `each` changes one of them, counted from 0.
- **Edge** `i` runs from point `i` of the original outline to the next. `[first, last]` spans a stepped front. The kit picks the wall that looks most squarely at the road, so name the edge on corners.
- **Finishes** are a material with an optional colour as seen in flat daylight, `'dash:#b9a98c'`. Walls are `brick gault render dash tile board plank`, roofs `plain concrete pantile slate felt`.

## Types

Eaves and ridge are metres above the ground at the house. Take your own from the survey and use the type for the rest.

| Type | Eaves / ridge | Look |
| --- | --- | --- |
| `councilRow` | 5.25 / 8.25 hip | Long pale gault row, square bay under a flat hood |
| `councilPlain` | 5.4 / 8 hip | The same family rendered, without a bay |
| `renderedRow` | 5.1 / 8.3 hip | Rendered row, tall canted bays, recessed doors |
| `hoodedRow` | 5.2 / 8 hip | Brick and dash, low bays each under a small tiled roof |
| `rowOfFour` | 5.4 / 8 hip | Red brick, tall bays. Give the inner homes `bay: false` |
| `baySemi`, `gabletSemi` | 5.1 / 7.9 and 8.1 hip | Brick and dash, tall bay, arched porch. The second has a small gable over each bay |
| `wingPair` | 5.1 / 8.2 hip | Hipped wing coming forward at each outer end, doors in the middle |
| `tiledSemi` | 5.3 / 8.2 hip | Brick, tile-hung tall bay, gabled porch |
| `quoinedSemi` | 5.7 / 8.3 hip | Pale gault with red corners, low square bay |
| `paleSemi`, `tallBaySemi` | 5.4 / 8.2 and 8.3 hip | Render, low or tall bay |
| `detached` | 5.4 / 8.2 hip | Rendered, low bay, gabled porch |
| `bungalow`, `lowBungalow` | 2.9 / 5.8 hip, 2.8 / 4.3 gable | Between the wars, 1960s |
| `postWarSemi` | 5.4 / 7.3 gable | Plain brick, flat canopy |
| `lowSemi`, `steppedRow` | 5.5 / 7.1, 5.4 / 6.9 gable | 1960s and 1970s, wide plain windows |
| `estateRow` | 5.4 / 6.9 gable | Mottled buff terrace with a store beside each door |
| `flats` | 8.4 flat | Three floors |
| `buffHouse` | 5.2 / 7.6 gable | Buff brick, red bands, brown frames |
| `infill`, `townHouse`, `newGabled` | 5.6 / 8.3, 6.7 / 9.1, 5.6 / 9.6 gable | Late twentieth century and newer |
| `flatFront`, `cottage` | 5.6 / 8.4, 5.6 / 7.9 gable | Before 1914, no bay |
| `gaultBay`, `gaultTallBay` | 5.9 / 7.7 gable | Gault terrace, low or tall hipped bay |
| `gaultHood` | 5.1 / 7.8 gable | One tiled roof over bay and door |
| `garage`, `shed` | 2.35 flat, 1.9 / 2.4 | Buildings in gardens and yards |

## Options

| Option | What it does |
| --- | --- |
| `eaves` `ridge` `levels` | `levels: [eaves, ridge]` are absolute, above the Cam, and replace both. Equal values make a flat roof |
| `roof` `ridges` `ridgeAt` `rearEaves` `crown` | `gable`, `hip` or `half`, or `[left, right]`. Party ends never hip. The ridge runs `along` the street, `across` the pair or across `each` home |
| `depth` | From the front to the back of the main roof. It ends where the outline narrows unless you name it |
| `rear` `side` `front` | Wings on the parts of the outline outside the main roof: a height for a flat roof, `[eaves, ridge, shape]` or an object. `rear: [[1.6, wing], [9, wing]]` are slices behind each other. `false` is open ground |
| `main` `fill` `setBack` `stretch` | Correct an outline that is wrong: extent of the main roof, a step that is not there, a front that really stands further back, a house that is longer now |
| `add` | Pieces the map lacks, `{ at: [left, right, front, back], wing }` from the front left corner. In front of the house is negative. `open: 2.4` in a wing leaves a clear way below it |
| `wall` `upper` `split` `sides` | Ground floor, first floor, the height between them, and the end and rear walls |
| `quoins` `band` `dentil` `panels` `lintel` `sill` `jambs` `plinth` | Brick and stone dressings |
| `porch` `hood` `door` `doorStyle` `paint` | Porches are `hood gable lean canopy arch round recess glazed cheeks`. `doorStyle: 'none'` has its way in elsewhere |
| `bay` | `shape` `canted square bow`, `storeys` 1 or 2, `wide`, `out`, `top`, `apron`, `base`, `lights`, `at`, `twin` |
| `lower` `upperWindows` | `[at, wide, lights]` with `at` from 0 at the **door end** to 1. Without lights it is a store door, or a garage door from 1.8 m |
| `walls` | `left`, `right` and `rear`: `lower`, `upper`, `door`, `bay`. Here `at` runs from the left as seen from outside. The kit adds a few plain windows where you name none |
| `passage` | `[at, wide, 'arch'?]` |
| `stack` `loft` `roofLights` | Chimneys, then `box light lights solar dormer`. `roofLights: [0.3, 0.7]` places roof lights from the left of the front |
| `garden` `divider` `flank` `drive` `paving` | Front boundary, the one between two gardens, the one down an open side, and what the car stands on. Most semis and council rows pick garden and drive by ID until you name them |
| `fences` | Any other boundary around the home, from point to point. It needs a `garden` |
| `road` `footway` `crossing` `plot` | The street in front where it is not the way of the file. Then metres from the road axis to the front boundary, to the back of a footway beyond a verge, and the depth of a garden at a bend |

The rest of the study describes the street itself: `footway`, `tarmac`, `verges` with birches, `posts` for telegraph poles and lamps, `parking` and `limes`. See [streetStudies.ts](../../client/src/three/regional/streetStudies.ts).

## Roofs over several homes

Joined homes share one roof when all of this agrees. Otherwise the roof steps at the party wall.

- The same `ridges` (not `each`), `ridgeAt`, `rearEaves` and `crown`
- Eaves and ridge within 2 cm, and main roofs within 0.75 m in depth
- Fronts parallel within about 4° and in line within 0.38 m
- Foundations within 0.5 m

## What walkers can do

- Garden boundaries, walls, bays and porches are solid. The path from the footway to each front door stays open and route planning uses it. A garage behind a corner house gets a paved drive to the footway of the side street when its door faces that street.
- A `passage` up to 2 m wide is open. It comes out behind the house, or ends at a rear wing that stands across it. A wider one is a parking bay with a back wall.
- Homes more than 60 m beyond the edge of the walk get no garden, pipes or other small parts. Get their type, roof and colours right and stop there. A distinctive building out there goes in [scenery.ts](../../client/src/three/regional/scenery.ts), which draws it without a pin on the map. A model under `blocks/` always has one.

## Check your work

```sh
npx tsx tools/region/homes.mts
npx tsx tools/region/homes.mts w172791848 w172640756
node --import tsx --test server/test/regionalSuburbs.test.ts
npm run verify:streets -- --way w4196883 --front w172791848
```

The first command lists what the kit made of each home and marks with `!` where the roof steps, a window is hidden or a garden is missing. Some of these are right for the real house. With IDs it prints every wall and opening, or the numbered outline of a building not listed yet. After the kit test run [regionalHomeWalks](../../server/test/regionalHomeWalks.test.ts), which plans a walk to nearly every front door and back, and [regionalHomeFinish](../../server/test/regionalHomeFinish.test.ts).

The page stops with the building ID when the data cannot work. The usual reasons are an ID outside the region, a building with its own model, an edge or finish that does not exist, `fences` without a garden, a bay on the rear wall and a bay over the front door. The kit test also finds a building listed in two places.

Common mistakes:

- **No `depth` on a pair.** The outlines differ a little and the roof steps.
- **Left and right read off the map.** Stand in the street and check the render.
- **A house round the corner without `road`.** It faces the wrong street or has no garden.
- **A garden wall on the footway, or no garden.** The road is wider than the map says. Name `footway`.
- **A low flat box beside the front.** The outline stands back there. Name `side`, or `fill: true` if the step is not real.

Say in the comment at the top of the file what is measured, what is seen in a dated photograph and what is an estimate. Take the date of a height survey from its flight and not from the year of the composite.
