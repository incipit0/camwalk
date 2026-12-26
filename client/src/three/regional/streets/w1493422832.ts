import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Jenyns Drive, from Wallace Way past the T-shaped green to Falmouth Avenue.
// Cambridge JDCC, 20 July 2022, Darwin Green BDW2
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
// The primary street and linear park elevations on pp. 9 and 12 show the
// paired entrances, low metal canopies, two lights in each gable and the
// lower links over the drives. The ground plan on p. 7 sets the stair and
// recessed balconies of the two hipped blocks on the green. OSM 2026-12-16
// gives the runs and steps. No useful EA return here. Estimated heights,
// brick choices within §13.16, rear windows, lamps and planting.

const buff = 'gault:#d4bd96'
const russet = 'brick:#ad6852'
const pale = 'gault:#d9cdb5'
const slate = 'slate:#59575a'
const tile = 'plain:#975d45'
const town = {
  floors: 3,
  ridges: 'each',
  eaves: 8.35,
  ridge: 10.75,
  wall: buff,
  cover: slate,
  flatBacks: true,
  porch: 'hood',
  hood: '#48505a',
  doorStyle: 'tall',
  sideLight: true,
  door: 1.25,
  heads: [2.28, 5.04],
  tall: [1.35, 1.55],
  lower: [[0.74, 1.02, 1]],
  upperWindows: [
    [0.26, 0.89, 1],
    [0.73, 1.25, 2],
  ],
  garden: 'beds',
  divider: 'beds',
  paving: 'block',
} satisfies HomeChange

// The recessed links have a bedroom over the parking space.
const link = {
  eaves: 5.55,
  ridge: 7.48,
  roof: 'gable',
  paint: '#5b6267',
  walls: { front: { lower: [[0.5, 2.57, 0]], upper: [[0.5, 1.32, 2]] } },
} satisfies NonNullable<HomeChange['side']>
const store = { eaves: 2.45, ridge: 3.45, roof: 'cross', garage: true, paint: '#575e63' } satisfies NonNullable<
  HomeChange['side']
>

const flats = {
  eaves: 8.65,
  ridge: 12.85,
  overhang: 0.22,
  roof: 'hip',
  wall: pale,
  cover: slate,
  trim: '#515352',
  gutter: '#393d3f',
  frame: '#424547',
  sill: '#736e64',
  door: '#385056',
  glazing: 'plain',
  rail: 'bars',
  canopy: 'slab',
  slab: '#635c54',
  piers: 0.08,
  head: 2.38,
  sizes: { n: [0.68, 1.94, 1], F: [1.76, 2.14, 2], J: [1.55, 2.23, 2], w: [1.21, 1.54, 2] },
  bands: [
    [2.82, 0.12, 'gault:#e2d9c6'],
    [5.68, 0.12, 'gault:#e2d9c6'],
  ],
  usual: ['wnw', 'wFw'],
} satisfies BlockOptions
const green = {
  ...flats,
  front: 2,
  stacks: [
    [6.4, 6.25, 1],
    [14.4, 6.25, 1],
  ],
  stackWall: pale,
  widths: { 2: [1.42, 1, 0.84, 0.84, 1, 1.42] },
  walls: {
    2: ['RFnnFR', 'FFnDFF'],
    0: ['JwwwwJ', 'FwnnwF'],
    1: ['wFnw', 'wFnw'],
    3: ['wnFw', 'wnFw'],
  },
} satisfies BlockOptions

export default {
  footway: 1.8,
  posts: [
    [0, 1, 16, 'lamp'],
    [1, -1, 33, 'lamp'],
    [3, 1, 15, 'lamp'],
    [3, -1, 45.8, 'lamp'],
    [3, 1, 88, 'lamp'],
  ],
  homes: [
    // West of the footpath to Sedgwick Crescent. The short side pieces
    // step well back and are narrower than the through rooms further east.
    {
      type: 'flushRow',
      ...town,
      depth: 9.8,
      edge: 4,
      wall: russet,
      cover: tile,
      side: store,
      drive: 'side',
      homes: [
        ['w1564422428', 'R', { edge: 0, paint: '#5c433e' }],
        ['w1564422431', 'L', { paint: '#44585a' }],
        ['w1564422433', 'L', { paint: '#4e5158', garden: 'open' }],
        [
          'w1564422436',
          'L',
          { paint: '#654439', walls: { right: { lower: [[0.45, 0.73, 1]], upper: [[0.45, 0.73, 1]] } } },
        ],
        ['w1564422441', 'R', { edge: 0, paint: '#544646' }],
        ['w1564422438', 'L', { edge: 0, paint: '#414957', crossing: 4.9 }],
      ],
    },
    // Twin gables with the doors at the free ends, as in the upper elevation.
    {
      type: 'flushRow',
      ...town,
      depth: 9.65,
      edge: 0,
      side: link,
      homes: [
        ['w1564422427', 'L', { paint: '#4b5851' }],
        ['w1564422424', 'R', { edge: 2, paint: '#3b4850', drive: 'side' }],
        ['w1564422423', 'L', { paint: '#795340' }],
        ['w1564422420', 'R', { edge: 2, paint: '#795340', drive: 'side' }],
        ['w1564422416', 'L', { paint: '#44505e' }],
        ['w1564422418', 'R', { edge: 2, paint: '#44505e', drive: 'side' }],
      ],
    },
    // Three groups of four. A shared eaves line but a separate ridge for
    // every plot. The central run has a pair of equal bedroom windows.
    {
      type: 'flushRow',
      ...town,
      edge: 0,
      depth: 9.1,
      wall: pale,
      homes: [
        ['w1564422394', 'R', { paint: '#444f54' }],
        ['w1564422393', 'L', { paint: '#444f54' }],
        ['w1564422396', 'R', { paint: '#74463a' }],
        ['w1564422395', 'L', { paint: '#74463a' }],
      ],
    },
    {
      type: 'flushRow',
      ...town,
      edge: 0,
      depth: 9.1,
      wall: russet,
      cover: tile,
      upperWindows: [
        [0.26, 1.2, 2],
        [0.74, 1.2, 2],
      ],
      homes: [
        ['w1564422400', 'R', { paint: '#41545a' }],
        ['w1564422399', 'L', { paint: '#41545a' }],
        ['w1564422398', 'R', { paint: '#605048' }],
        ['w1564422397', 'L', { paint: '#605048' }],
      ],
    },
    {
      type: 'flushRow',
      ...town,
      edge: 0,
      depth: 9.1,
      wall: pale,
      homes: [
        ['w1564422404', 'R', { paint: '#6b4739' }],
        ['w1564422403', 'L', { paint: '#6b4739' }],
        ['w1564422402', 'R', { paint: '#374b52' }],
        ['w1564422401', 'L', { paint: '#374b52' }],
      ],
    },
    // Opposite, looking towards the play space. The shallowest plots
    // have a paved threshold in place of a projecting fence.
    {
      type: 'flushRow',
      ...town,
      edge: 2,
      depth: 9.05,
      garden: 'paved',
      homes: [
        ['w1564407084', 'R', { paint: '#445665', footway: 4.6 }],
        ['w1564407083', 'L', { paint: '#445665' }],
        ['w1564407082', 'R', { paint: '#6f4e3b' }],
        ['w1564407081', 'L', { paint: '#6f4e3b' }],
        ['w1564407079', 'R', { paint: '#405054', wall: russet, cover: tile }],
        ['w1564407080', 'L', { paint: '#405054', wall: russet, cover: tile }],
        ['w1564407078', 'R', { paint: '#49605b', wall: russet, cover: tile }],
        ['w1564407077', 'L', { paint: '#49605b', wall: russet, cover: tile }],
      ],
    },
    {
      type: 'flushRow',
      ...town,
      depth: 9.65,
      side: link,
      homes: [
        ['w1564407088', 'L', { edge: 4, paint: '#3d5751', drive: 'side' }],
        ['w1564407085', 'R', { edge: 2, paint: '#3d5751' }],
      ],
    },
  ],
  blocks: [
    // The long elevations turn onto Beagle Road and Falmouth Avenue.
    // Centre a passage on each mapped drive, w1575582589 at 12.42 m
    // along the first wall and w1450145320 at 17.39 m on the second.
    // The Beagle-side entrance is the floor datum. Raise the four
    // uphill sills where the terrain climbs another half metre.
    [
      'w1186053692',
      'gardenCourt',
      {
        ...flats,
        front: 7,
        wall: buff,
        ridge: 11.55,
        widths: { 7: [3.5, 3.4, 3.2, 4.6, 2.6, 2.7, 2.7, 2.7, 2.7] },
        ground: 3.08,
        sizes: { ...flats.sizes, T: [3.96, 2.75, 0], W: [1.76, 1.67, 2] },
        walls: {
          7: ['RFwnnwJFR', 'WWwTDwJFF'],
          6: ['nF', 'nW'],
          5: ['wFwnJw', 'wFwnWw'],
          4: ['wFww'],
          3: ['nF'],
          2: ['wJFJ', 'wDFF'],
          1: ['.'],
          0: ['RJ', 'FF'],
        },
        stacks: [
          [7, 3.6, 1],
          [20.5, 3.6, 1],
        ],
        stackWall: buff,
      },
    ],
    [
      'w1447355749',
      'gardenCourt',
      {
        ...flats,
        front: 5,
        wall: buff,
        ridge: 11.55,
        widths: { 5: [3.1, 3, 3, 3, 3, 4.6, 2.8, 2.8, 2.8] },
        ground: 3.08,
        sizes: { ...flats.sizes, T: [3.96, 2.75, 0] },
        walls: {
          5: ['RFJwnnwFR', 'FFJwDTwFF'],
          6: ['Fn', 'Fn'],
          7: ['wJnwFw', 'wFnwFw'],
          0: ['wwFw'],
          1: ['Fn'],
          2: ['JFJw', 'FFDw'],
          3: ['.'],
          4: ['JR', 'FF'],
        },
        stacks: [
          [7.6, 3.6, 1],
          [21, 3.6, 1],
        ],
        stackWall: buff,
      },
    ],
    ['w1564422413', 'gardenCourt', green],
    ['w1564422414', 'gardenCourt', { ...green, door: '#65443b', wall: 'gault:#d5c4a4' }],
  ],
} satisfies StreetStudy
