# Describe a street of homes

The suburban kit builds semis, council rows, bungalows, terraces and small flats with their front gardens from a few lines of data per house. This page follows the [street guide](STREETS.md). All options and their comments are in [homeTypes.ts](../../client/src/three/regional/homeTypes.ts), and [homePlan.ts](../../client/src/three/regional/homePlan.ts) works out walls, roofs, gardens and what stops a walker. Write data only. Blocks with homes above each other have [a kit of their own](FLATS.md). If neither can say something you can see, give the building its own model under `blocks/` or ask for an option in the handoff.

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
- **Finishes** are a material with an optional colour as seen in flat daylight, `'dash:#b9a98c'`. Walls are `brick gault render dash tile board plank zinc painted`, where `painted` is brickwork under paint, roofs `plain concrete pantile slate felt zinc`.

## Types

Eaves and ridge are metres above the ground at the house. Take your own from the survey and use the type for the rest.

| Type                               | Eaves / ridge                         | Look                                                                                                 |
| ---------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `councilRow`                       | 5.25 / 8.25 hip                       | Long pale gault row, square bay under a flat hood                                                    |
| `councilPlain`                     | 5.4 / 8 hip                           | The same family rendered, without a bay                                                              |
| `renderedRow`                      | 5.1 / 8.3 hip                         | Rendered row, tall canted bays, recessed doors                                                       |
| `hoodedRow`                        | 5.2 / 8 hip                           | Brick and dash, low bays each under a small tiled roof                                               |
| `rowOfFour`                        | 5.4 / 8 hip                           | Red brick, tall bays. Give the inner homes `bay: false`                                              |
| `baySemi`, `gabletSemi`            | 5.1 / 7.9 and 8.1 hip                 | Brick and dash, tall bay, arched porch. The second has a small gable over each bay                   |
| `wingPair`                         | 5.1 / 8.2 hip                         | Hipped wing coming forward at each outer end, doors in the middle                                    |
| `tiledSemi`                        | 5.3 / 8.2 hip                         | Brick, tile-hung tall bay, gabled porch                                                              |
| `quoinedSemi`                      | 5.7 / 8.3 hip                         | Pale gault with red corners, low square bay                                                          |
| `paleSemi`, `tallBaySemi`          | 5.4 / 8.2 and 8.3 hip                 | Render, low or tall bay                                                                              |
| `detached`                         | 5.4 / 8.2 hip                         | Rendered, low bay, gabled porch                                                                      |
| `bungalow`, `lowBungalow`          | 2.9 / 5.8 hip, 2.8 / 4.3 gable        | Between the wars, 1960s                                                                              |
| `postWarSemi`                      | 5.4 / 7.3 gable                       | Plain brick, flat canopy                                                                             |
| `lowSemi`, `steppedRow`            | 5.5 / 7.1, 5.4 / 6.9 gable            | 1960s and 1970s, wide plain windows                                                                  |
| `estateRow`                        | 5.4 / 6.9 gable                       | Mottled buff terrace with a store beside each door                                                   |
| `flats`                            | 8.4 flat                              | Three floors                                                                                         |
| `buffHouse`                        | 5.2 / 7.6 gable                       | Buff brick, red bands, brown frames                                                                  |
| `leanPorch`                        | 5.1 / 7.3 gable                       | Buff or red brick of the 1980s, brown frames, tiled lean-to over the door                            |
| `garageTown`                       | 7.7 / 9.2 gable                       | Three floors, garage beside the door, wide window above. 1965 to 1990                                |
| `mansardRow`                       | 5.9 / 9.2 mansard                     | Pale brick terrace of about 2000, steep slates with white dormers over two floors                    |
| `gardenHip`                        | 5.7 / 8.6 hip                         | The same estates, a canted bay under a metal hip and a rendered stack                                |
| `flushRow`, `panelRow`             | 5.5 / 8.4 gable                       | About 2015 to 2022, dark frames. The second is red with pale panels and copings over the party walls |
| `ownGable`                         | 6.5 / 9.9 gables                      | Narrow, each home under its own steep gable                                                          |
| `slopedRow`, `metalTop`            | 5.5 / 6.7, 5.2 / 6.9 one slope        | Buff brick with railings before tall windows, or a metal upper floor and roof                        |
| `cubeTown`                         | 8.4 flat                              | Three floors behind a parapet, garage, glass rails                                                   |
| `infill`, `townHouse`, `newGabled` | 5.6 / 8.3, 6.7 / 9.1, 5.6 / 9.6 gable | Late twentieth century and newer                                                                     |
| `flatFront`, `cottage`             | 5.6 / 8.4, 5.6 / 7.9 gable            | Before 1914, no bay                                                                                  |
| `gaultBay`, `gaultTallBay`         | 5.9 / 7.7 gable                       | Gault terrace, low or tall hipped bay                                                                |
| `gaultHood`                        | 5.1 / 7.8 gable                       | One tiled roof over bay and door                                                                     |
| `lintelRow`                        | 5.6 / 7.8 gable                       | Terrace on the pavement, painted stone lintels                                                       |
| `bandedRow`                        | 5.6 / 7.8 gable                       | The same with cogged red courses under the eaves and between the floors                              |
| `redArchRow`                       | 5.6 / 7.8 gable                       | Red segmental arches over the door and every window                                                  |
| `plainRow`                         | 5.2 / 7.4 gable                       | Narrow, one window on each floor under flat brick arches                                             |
| `roundDoorRow`                     | 5.3 / 7.3 gable                       | Early brown row, round-headed doors, small panes                                                     |
| `stoneBayRow`                      | 5.7 / 7.8 gable                       | Canted stone bay with a parapet, round door with a keystone                                          |
| `redBayRow`                        | 5.7 / 7.8 gable                       | Red brick bay under a slate roof, red arches                                                         |
| `roofedBayRow`                     | 5.8 / 7.8 gable                       | Red bays and doors under one long slate roof                                                         |
| `tallBayRow`                       | 5.7 / 7.8 gable                       | Stone bay through both floors                                                                        |
| `tallTownRow`                      | 9.1 / 11.3 gable                      | Three floors over a cellar, stone steps and iron rails up to the door                                |
| `shopRow`                          | 5.6 / 7.8 gable                       | Shopfront across the ground floor with the house door beside it                                      |
| `cornerShop`                       | 5.6 / 7.8 gable                       | The same on a corner: the shop door in a splay, glass round the end wall                             |
| `cornerPub`                        | 5.6 / 7.8 gable                       | Painted public house with its door in a splayed corner, also where it is a home now                  |
| `garage`, `shed`                   | 2.35 flat, 1.9 / 2.4                  | Buildings in gardens and yards                                                                       |

### Villas and houses with gables

For De Freville, Chesterton Road, St Barnabas Road, Glisson Road and the better houses of Romsey and Coleridge. They are in [homeVillaTypes.ts](../../client/src/three/regional/homeVillaTypes.ts).

| Type                | Eaves / ridge   | Look                                                                        |
| ------------------- | --------------- | --------------------------------------------------------------------------- |
| `stoneBayVilla`     | 6.1 / 8.7 gable | Gault pair, stone bays through both floors, round-headed doors side by side |
| `battlementVilla`   | 6.1 / 8.7 gable | The same with a low stone bay under battlements. Most of Kimberley Road     |
| `turretVilla`       | 6.1 / 8.7 gable | Tall bay with a slated turret and a spike                                   |
| `redDressedTerrace` | 5.8 / 8.3 gable | Gault terrace with red window heads and brick bays under turrets            |
| `gabledVilla`       | 6.1 / 9.6 gable | Tall bay below an attic gable with timbers                                  |
| `balconyVilla`      | 6.1 / 9.8 gable | The same, with a white balcony on turned posts between the bays             |
| `verandaVilla`      | 6.1 / 8.7 gable | One slate roof over low bays and the porch between them                     |
| `roughcastVilla`    | 5.4 / 8.6 gable | Red brick below, roughcast above, gable and small panes over each bay       |
| `timberedSemi`      | 5.2 / 8.1 hip   | 1930s, timbered gable carried forward over each tall bay                    |
| `gabledDetached`    | 5.2 / 8.6 hip   | 1930s, one broad tile-hung gable and a bow window                           |

Their options work with every other type too.

| Option                                       | What it does                                                                                                                                                                                                                                                     |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gables`                                     | Gables on the front wall, `{ wide, at, top, low, out, wall, timber, window }`. Over the bay, or both of a `twin`, unless `at` names a place. Each has its own roof running back into the main one                                                                |
| `dormers` with an object                     | `{ at, wide, lights, high, roof, up, wall }`, a dormer with its own `gable`, `hip` or `flat` roof on the front slope. `shared: true` in the row puts one over the party wall between two doors. A list `[at, wide, lights]` gives the plain box of a newer house |
| `bay`                                        | `top: 'turret'` is a slated spire, `rise` its height above the eaves. `skirt` is a small tiled roof over the lower windows, `moulded` a cornice and sunk panels in stone, and `walls` builds the bay in brick                                                    |
| `crested` `finial` `stackHead`               | Pierced ridge tiles, spikes on gables and turrets, and stacks which widen in three steps                                                                                                                                                                         |
| `fret`                                       | Turned posts, a lattice and brackets under a `lean` porch, in white or a colour                                                                                                                                                                                  |
| `porch: 'balcony'`                           | A balcony over the front door, from the bay to the party wall. `crossed` gives it crossed rails, `loggia` a second row of posts with a small roof below the eaves                                                                                                |
| `panes` `sideLight`                          | Small panes `[across, down]` in the top lights or upper sashes, and a window beside the front door                                                                                                                                                               |
| `doorStyle: 'stained'`                       | Leaded coloured glass over two panels                                                                                                                                                                                                                            |
| `piers` `garden: 'privet'` `paving: 'tiles'` | Gate piers with a `cap` or a `ball`, a clipped hedge behind a low wall, and a path of black, red and buff tiles                                                                                                                                                  |
| `flatBacks`                                  | Draws the windows at the back and sides flat. These types have it, and it saves a third of the triangles                                                                                                                                                         |

## Options

| Option                                                             | What it does                                                                                                                                                                                                   |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eaves` `ridge` `levels`                                           | `levels: [eaves, ridge]` are absolute, above the Cam, and replace both. Equal values make a flat roof                                                                                                          |
| `roof` `ridges` `ridgeAt` `rearEaves` `crown`                      | `gable`, `hip` or `half`, or `[left, right]`. Party ends never hip. The ridge runs `along` the street, `across` the pair or across `each` home                                                                 |
| `knee` `mono`                                                      | `knee: [2.2, 0.75]` makes a mansard: the steep slope rises 2.2 m over 0.75 m, then the usual one runs to the ridge. With `ridgeAt` only the front bends. `mono: 'rear'` is one slope, highest at the rear      |
| `parapet` `upstand`                                                | Height of the wall round a flat roof, coped in `trim`. `upstand` is the colour of the copings of party and end walls standing above the tiles                                                                  |
| `dormers` `dormerRoof` `dormerWall`                                | `[at, wide, lights, head?, high?]` as for windows, in the front slope                                                                                                                                          |
| `depth`                                                            | From the front to the back of the main roof. It ends where the outline narrows unless you name it                                                                                                              |
| `rear` `side` `front`                                              | Wings on the parts of the outline outside the main roof: a height for a flat roof, `[eaves, ridge, shape]` or an object. `rear: [[1.6, wing], [9, wing]]` are slices behind each other. `false` is open ground |
| `main` `fill` `setBack` `stretch`                                  | Correct an outline that is wrong: extent of the main roof, a step that is not there, a front that really stands further back, a house that is longer now                                                       |
| `add`                                                              | Pieces the map lacks, `{ at: [left, right, front, back], wing }` from the front left corner. In front of the house is negative. `open: 2.4` in a wing leaves a clear way below it                              |
| `wall` `upper` `split` `sides`                                     | Ground floor, first floor, the height between them, and the end and rear walls                                                                                                                                 |
| `quoins` `band` `dentil` `panels` `lintel` `sill` `jambs` `plinth` | Brick and stone dressings                                                                                                                                                                                      |
| `porch` `hood` `door` `doorStyle` `paint`                          | Porches are `hood gable lean canopy arch round recess glazed cheeks`. `doorStyle: 'none'` has its way in elsewhere                                                                                             |
| `bay`                                                              | `shape` `canted square bow`, `storeys` 1 or 2, `wide`, `out`, `top`, `apron`, `base`, `lights`, `at`, `twin`                                                                                                   |
| `lower` `upperWindows`                                             | `[at, wide, lights]` with `at` from 0 at the **door end** to 1. Without lights it is a store door, or a garage door from 1.8 m                                                                                 |
| `gableWindows`                                                     | The same, above the eaves in a gable over the front                                                                                                                                                            |
| `juliet`                                                           | `glass`, `bars` or their colour. A railing before each upper window that reaches its floor, so 1.85 m high or more                                                                                             |
| `patches`                                                          | Panels on the front wall, `[at, wide, low, high, finish]`                                                                                                                                                      |
| `walls`                                                            | `left`, `right` and `rear`: `lower`, `upper`, `gable`, `door`, `bay`. Here `at` runs from the left as seen from outside. The kit adds a few plain windows where you name none                                  |
| `passage`                                                          | `[at, wide, 'arch'?]`                                                                                                                                                                                          |
| `stack` `loft` `roofLights`                                        | Chimneys, then `box light lights solar dormer`. `roofLights: [0.3, 0.7]` places roof lights from the left of the front                                                                                         |
| `garden` `divider` `flank` `drive` `paving`                        | Front boundary, the one between two gardens, the one down an open side, and what the car stands on. Most semis and council rows pick garden and drive by ID until you name them                                |
| `fences`                                                           | Any other boundary around the home, from point to point. It needs a `garden`                                                                                                                                   |
| `road` `footway` `crossing` `plot`                                 | The street in front where it is not the way of the file. Then metres from the road axis to the front boundary, to the back of a footway beyond a verge, and the depth of a garden at a bend                    |

## Terraces before 1914

The types from `lintelRow` to `cornerPub` have `thrift: true`. It draws a house with fewer pieces, about 700 to 1,400 triangles near the walk and 300 far away, and switches on these options. They are in [homeTerraceTypes.ts](../../client/src/three/regional/homeTerraceTypes.ts). They combine freely and work for any other type once you add `thrift: true`.

| Option                   | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `coat`                   | Paints or renders the whole front of one house: `coat: 'painted:#ece8dc'` shows the bricks, `coat: 'render:#e6ddc8'` hides them. Stone keeps its colour and the end wall stays brick                                                                                                                                                                                                                                                                                                                                                                                       |
| `arch`                   | Heads in the finish of `lintel`: `segment`, `gauged` for bricks on end or `flat` for a beam                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `motif` `keys`           | A sunk ornament in each stone lintel, and keystones                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `panes`                  | Panes across and down in one sash, `[2, 1]`. An early sash of small panes is `[3, 2]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `cogged`                 | `eaves` with `dentil`, `band` with `band`, `both` or `none`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `plaque`                 | Name or date stone `[at, y, wide?, high?, text?]`. Leave the text out unless a photograph shows it                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `scraper`                | Boot scraper beside the door                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `stackRows` `pots`       | Two rows of pots make the broad stack of these streets. `pots` counts all of them                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `outrigger`              | Rooms behind the house, which the map mostly leaves out: `{ two: 3, one: 2.5, side: 'far' }` is a two-storey part of 3 m and a low one of 2.5 m behind it. It stands at the party wall beside the front door unless `side` says otherwise. Where the two sides differ, give a list: `[{ side: 'left', one: 2 }, { side: 'right', two: 5 }]`. With two storeys on both sides their roofs lean on the house, unless `roof` says otherwise. It is cut short where another building or a way is close and left out where the outline already has a rear part. `false` for none |
| `yard`                   | Walls on both sides and across the back as far as the lane, with a boarded gate: `{ deep: 9, gate: 'left', shed: true }`. `deep` runs from the main rear wall and has to reach behind the outrigger. `kind: 'fence'` for boards. The left house of two builds the wall between them                                                                                                                                                                                                                                                                                        |
| `raise` `rails` `cellar` | Stone steps up to a front door that stands higher than the pavement, by default with handrails from two steps. `cellar: [[0.7, 0.9]]` are barred windows below, as `[at, wide]` from the door end                                                                                                                                                                                                                                                                                                                                                                          |
| `shop`                   | Shopfront: `paint`, `fascia`, `door` `left right middle none`, `stall` for the height of the riser, `round` for the metres it runs on round a free end wall, `awning`. `text` only from a dated photograph. With `doorStyle: 'none'` it takes the whole front, otherwise it stands beside the house door                                                                                                                                                                                                                                                                   |
| `splay`                  | Cuts the free corner off from the ground to the eaves: `{ size: 1.25, door: true, window: true }`. In the middle of a row it does nothing. Not for an outline with several homes                                                                                                                                                                                                                                                                                                                                                                                           |
| `bay` with `brick`       | Piers and heads of a bay in brick, `lights: 2` for two sashes in front                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

The rest of the study describes the street itself: `footway`, `tarmac`, `verges` with birches, `posts` for telegraph poles and lamps, `parking` and `limes`. See [streetStudies.ts](../../client/src/three/regional/streetStudies.ts).

## Roofs over several homes

Joined homes share one roof when all of this agrees. Otherwise the roof steps at the party wall.

- The same `ridges` (not `each`), `ridgeAt`, `rearEaves`, `crown`, `knee`, `parapet` and `mono` (`front` or `rear`)
- Eaves and ridge within 2 cm, and main roofs within 0.75 m in depth
- Fronts parallel within about 4° and in line within 0.38 m, or within 2.5 cm under a mansard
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

The kit test checks every type, and the homes of the street files with changes that are not on another branch yet. Name street files or buildings to check others: `HOMES=w4196885,w172788330 node --import tsx --test server/test/regionalSuburbs.test.ts`. It lists every fault of a street at once. `npm test` checks all homes, in the four `regionalHomes` files.

The first command lists what the kit made of each home and marks with `!` where the roof steps, a window is hidden or a garden is missing. Some of these are right for the real house. With IDs it prints every wall and opening, or the numbered outline of a building not listed yet. The kit test also plans a walk to every front door and back. With passages or a front that stands back, run [regionalHomeWalks](../../server/test/regionalHomeWalks.test.ts) after it, and with new finishes [regionalHomeFinish](../../server/test/regionalHomeFinish.test.ts).

The page stops with the building ID when the data cannot work. The usual reasons are an ID outside the region, a building with its own model, an edge or finish that does not exist, `fences` without a garden, a bay on the rear wall and a bay over the front door. The kit test also finds a building listed in two places.

Common mistakes:

- **`undefined` to remove an option.** It keeps the type’s value. Name another value, such as `dormers: []`.
- **No `depth` on a pair.** The outlines differ a little and the roof steps.
- **Left and right read off the map.** Stand in the street and check the render.
- **A house round the corner without `road`.** It faces the wrong street or has no garden.
- **A garden wall on the footway, or no garden.** The road is wider than the map says. Name `footway`.
- **A low flat box beside the front.** The outline stands back there. Name `side`, or `fill: true` if the step is not real.

Say in the comment at the top of the file what is measured, what is seen in a dated photograph and what is an estimate. Take the date of a height survey from its flight and not from the year of the composite.
