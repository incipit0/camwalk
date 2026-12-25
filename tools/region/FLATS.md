# Describe a block of flats

Blocks of flats, student housing and long buildings under one roof are data too. This page goes with [the page on homes](HOMES.md), which has the finishes, the fences and the rules for sources. All options and their comments are in [homeBlocks.ts](../../client/src/three/regional/homeBlocks.ts). Use the homes kit where each home has a front of its own, even when one outline holds six of them. Use this one where homes lie above each other.

## The file

Rows stand under `blocks` in the file of the street, beside its `homes`. A row is the building ID, a type and what differs.

```ts
import type { StreetStudy } from '../streetStudies'

// Example Court. Eaves and ridges come from the Environment Agency 1 m height
// survey flown on 11 December 2019. Bays follow a photograph of 2014, colours
// and the rear are estimates.
export default {
  blocks: [
    [
      'w132630019',
      'courtFlats',
      {
        front: 3,
        eaves: 8.6,
        ridge: 11.5,
        walls: {
          3: ['WwwwW', 'WwDwW'],
          1: ['wWwWw'],
        },
        gablets: [
          [3, 0.1, 4],
          [3, 0.9, 4],
        ],
      },
    ],
  ],
} satisfies StreetStudy
```

`npx tsx tools/region/blocks.mts w132630019` prints the walls of any building with their numbers, lengths, the way they face and what they face, listed or not. Run it first. Without IDs it lists every block and marks with `!` what needs a look.

## Elevations as text

A wall is a few lines of text. Each line is a storey, from the top. Each letter is a bay, from the left as seen from outside.

| Letter      | What                                                                            | Letter | What                                            |
| ----------- | ------------------------------------------------------------------------------- | ------ | ----------------------------------------------- |
| `.`         | Wall only                                                                       | `D`    | Shared door with a canopy                       |
| `w` `W` `n` | Window, wide, narrow                                                            | `d`    | Front door of one home                          |
| `s`         | Small high window                                                               | `G`    | Garage door                                     |
| `F`         | Window from floor to head                                                       | `L`    | Louvred doors of a store                        |
| `J`         | The same with a railing                                                         | `U`    | Open parking between posts                      |
| `P`         | Window with a panel beside it                                                   | `T`    | Passage right through                           |
| `B`         | Balcony with a glazed door                                                      | `g`    | Glazed stair, one strip through all its storeys |
| `R`         | Balcony set into the wall                                                       | `X`    | Glass from side to side                         |
| `A`         | Access deck with a door and a window                                            | `C`    | Canted bay, one through all its storeys         |
| `I`         | Stair set back between the walls, boarded in the finish of `panel`, above a `D` |        |                                                 |

- One line stands for every storey. Two are the upper storeys and the ground floor. Three are the top, the storeys between and the ground floor. Otherwise give a line for each storey. One line more is the loft, for windows in a gable.
- `walls` names walls by their number. A named wall is drawn as it stands, even beside another building. `street` is the front and `usual` every other wall. These two repeat along the wall, a bay every `pitch` metres, and leave out walls against a neighbour.
- `widths: { 3: [1, 1, 1.4, 1, 1] }` shares out a wall unevenly. `sizes: { w: [1.2, 1.3, 2] }` sets width, height and lights for a letter.
- `clad` draws panels in the same way with letters of your own: `clad: { 3: ['a.a.a', '.....'] }, finishes: { a: 'zinc:#6d7478' }`. One letter alone covers the whole line.
- `boxes` puts flower boxes below the windows in the same way: `boxes: { 7: ['.a.', '...'] }`.

## Types

| Type           | Storeys, eaves / ridge | Look                                                                                             |
| -------------- | ---------------------- | ------------------------------------------------------------------------------------------------ |
| `courtFlats`   | 3, 8.4 / 11.4 gable    | Pale brick of about 1995, red bands and lintels, small gabled porch. Add `gablets` over the bays |
| `gardenCourt`  | 3, 8.7 / 11.9 hip      | About 2000, bays, tall windows with railings                                                     |
| `mansardFlats` | 2, 5.9 / 9.4 mansard   | The same years, steep slates with white dormers                                                  |
| `councilFlats` | 3, 8 / 9.9 gable       | 1960 to 1980, plain brick, wide windows                                                          |
| `deckFlats`    | 3, 8.1 flat            | The same years, doors on access decks. Swap `street` and `usual` when the decks are at the back  |
| `cityFlats`    | 4, 12.2 flat           | 2015 to 2022, brick, dark frames, balconies above each other                                     |
| `boxFlats`     | 3, 8.6 flat            | 2000 to 2015, brick below, render above, a metal top storey set back                             |
| `slopeFlats`   | 3, 8.2 / 10 one slope  | 2005 to 2015, metal roof                                                                         |
| `studentRooms` | 4, 11.6 flat           | Many equal tall windows with a panel                                                             |
| `store`        | 1, 2.6 flat            | Bin and cycle stores, garages in a row with `usual: ['G']`                                       |
| `oriel`        | 1                      | Glazed box which hangs on the wall. For `add` with `above`                                       |

## Options

| Option                                                                                       | What it does                                                                                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eaves` `ridge` `levels` `floors`                                                            | As for homes. Without a `ridge` the roof keeps the height of its type. The storeys share the height of the wall evenly, unless `storey` or `ground` says otherwise                                                                                                                                                                           |
| `front`                                                                                      | Number of the wall at the street, where the kit picks another one                                                                                                                                                                                                                                                                            |
| `roof`                                                                                       | `flat gable hip mansard mono lean butterfly zigzag`. `mono` is highest at the back and `lean` at the front. `ridges: 'across'` turns the ridge, `parapet` stands round a flat roof. `gableEnd: 'left'` leaves one end of a hip as a gable, `ridgeAt` and `rearEaves` set the ridge off the middle, `crown: 3` is a flat top over a deep plan |
| `bars`                                                                                       | Parts with roofs of their own, see below                                                                                                                                                                                                                                                                                                     |
| `gablets`                                                                                    | `[wall, middle, width, rise]`. The middle runs from 0 to 1. Without a width the gable takes the whole wall, for a bay which the outline shows. `gablePosts: true` puts a white post and beam in its top                                                                                                                                      |
| `dormers` `roofLights`                                                                       | Metres from one to the next, then width and height                                                                                                                                                                                                                                                                                           |
| `top`                                                                                        | Storey set back: `{ back: 1.6, high: 2.7, wall, usual: ['F'], keep: [3] }`. It stands flush over the walls in `keep`. `walls` names its windows by the same edges as below                                                                                                                                                                   |
| `wall` `base` `upper` `bands` `piers`                                                        | Finish of all, of the ground floor and of the top storey, courses `[height, how high, finish]`, and how far brick piers between the bays stand out                                                                                                                                                                                           |
| `lintel` `sill` `frame` `glazing` `trim` `gutter` `crest` `panel` `door` `garageDoor` `slab` | Colours and finishes of the small parts. `slab` is for balconies, decks and canopies                                                                                                                                                                                                                                                         |
| `rail` `balcony` `bay` `canopy`                                                              | `glass`, `bars` or a colour. `[1.5, true]` is a balcony 1.5 m deep on posts. Bay width and depth. `slab`, `gable`, `hood` in lead or `none`. `arch: true` curves the heads of passages and parking, in the finish of `lintel`                                                                                                                |
| `solar` `plant` `stacks`                                                                     | Number of panels, housings `[u, v, wide, deep, high]` on a flat roof, chimneys `[u, v, pots]`                                                                                                                                                                                                                                                |
| `add`                                                                                        | Stores, porches and stair towers beside the outline: `{ at: [left, right, front, back], type?, eaves, … }` in metres from the front left corner. In front of the block is negative. Its own walls are 0 front, 1 right, 2 rear, 3 left. With `above: 2.6` it hangs on the wall from that height                                              |
| `fences` `paths`                                                                             | Boundaries from point to point. The kit finds a way from each shared door to the street. Give `paths` where it does not                                                                                                                                                                                                                      |

## Together with a model

A block can also have a file under `blocks/` with its `name` and `view`, and a site record. Leave out `mass` and `facade` there and the row still draws the building, with its posts, passages and paths. Add what the kit lacks in `extra(k, building, eaves)`, which runs after it in map metres. A model with `mass` or `facade` paints the whole building itself, so its row then only serves navigation.

## Roofs over an L or a T

A pitched roof on an outline which is not a plain rectangle is split into large rectangles, each with its own ridge. Where they overlap the higher roof shows, so valleys and hips come out by themselves. This works when the walls stand square to each other. Name the parts where they do not, or where the heights differ:

```ts
bars: [
  // On wall 10, 8.6 m deep. `more` makes it longer at its left and right end.
  { edge: 10, deep: 8.6, more: [0, 2] },
  // Anywhere in U and V, with a roof of its own.
  { at: [12, 20.4, 0, 11.4], roof: 'flat', eaves: 3 },
  // A pointed roof over a round or many-sided corner: middle and half its width.
  { turret: [1.8, 1.6, 2.1], ridge: 14.5 },
]
```

Windows stop below the roof of the part they stand in. The wall between a high and a low part closes itself.

## Check your work

```sh
npx tsx tools/region/blocks.mts
node --import tsx --test server/test/regionalBlocks.test.ts
```

Common mistakes:

- **The picture read from inside.** Stand outside and look at the wall. For the rear, walk round the block first.
- **A long wall given as one bay.** `walls: { 3: ['w'] }` is one window in the middle. Leave the wall out and it repeats `usual`.
- **Doors on every wall.** Use `D` only where the photograph shows one. `usual` has none.
- **Flat pieces in a pitched roof.** The lister says where. Name `bars`, or reach a little farther with `more`.
- **Homes with their own doors and gardens.** They belong under `homes`.
