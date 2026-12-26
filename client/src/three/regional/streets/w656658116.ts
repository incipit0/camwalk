import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Beagle Road turns from the first Darwin Green plots to the newer
// allotments, Sedgwick Crescent and the Jenyns Drive crossing.
// Barratt, 17 March 2021, BDW1 site plan, photographs and street views, pp. 8–10
// https://www.cambridge.gov.uk/media/9161/north-west-and-west-community-forum-2021-03-17-darwin-green-update-1.pdf
// Cambridge JDCC, 20 July 2022, Darwin Green BDW2
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
// The earlier buildings have narrow stair lights, dark reveals, a
// tile-hung corner and low links. The later primary-street drawing
// (p. 9) shows a first-floor window over the wider garage links, p. 10
// the lower returns into the two shared streets. Storeys and footprints
// follow OSM 2026-12-16. No EA profile for these houses. Eaves, garage
// heights, allocation of brick colours, front beds and lamps are estimates.

const umber = 'brick:#a16954'
const stock = 'gault:#d2b789'
const pale = 'gault:#d5c7af'
const russet = 'brick:#ad6852'
const slate = 'slate:#555961'
const red = 'plain:#975d45'
const ink = '#35454b'
const green = '#49554a'
const clay = '#674a40'
const link = {
  eaves: 5.55,
  ridge: 7.48,
  roof: 'gable',
  paint: '#55595c',
  walls: { front: { lower: [[0.5, 2.55, 0]], upper: [[0.5, 1.28, 2]] } },
} satisfies Wing
const garage = { eaves: 2.56, ridge: 3.25, roof: 'cross', garage: true, paint: '#4d5154' } satisfies Wing
const tall = {
  floors: 3,
  ridges: 'each',
  eaves: 8.08,
  ridge: 10.54,
  depth: 12.22,
  wall: umber,
  cover: slate,
  side: garage,
  flatBacks: true,
  porch: 'recess',
  paint: ink,
  door: 1.13,
  lower: [[0.73, 1.19, 2]],
  upperWindows: [
    [0.27, 0.96, 1],
    [0.73, 1.14, 2],
  ],
  tall: [1.48, 1.68],
  lintel: 'brick:#995c45',
  garden: 'beds',
  paving: 'block',
  drive: 'none',
} satisfies HomeChange
const primary = {
  floors: 3,
  ridges: 'each',
  eaves: 8.35,
  ridge: 10.75,
  depth: 9.76,
  wall: stock,
  cover: slate,
  side: link,
  flatBacks: true,
  porch: 'hood',
  hood: '#454b4f',
  door: 1.24,
  doorStyle: 'tall',
  sideLight: true,
  lower: [[0.73, 1.06, 1]],
  upperWindows: [
    [0.26, 0.86, 1],
    [0.73, 1.24, 2],
  ],
  tall: [1.35, 1.55],
  garden: 'beds',
  paving: 'block',
  drive: 'none',
} satisfies HomeChange
const middle = {
  ...primary,
  floors: 2,
  eaves: 5.58,
  ridge: 8.51,
  depth: 8.91,
  wall: pale,
  side: { ...link, eaves: 5.34, ridge: 6.72 },
  lower: [[0.71, 1.69, 2]],
  upperWindows: [
    [0.26, 1.1, 2],
    [0.72, 1.36, 2],
  ],
} satisfies HomeChange

export default {
  tarmac: true,
  footway: 1.72,
  posts: [
    [0, 1, 14, 'lamp'],
    [0, -1, 48.2, 'lamp'],
    [0, 1, 86, 'lamp'],
    [0, -1, 107.6, 'lamp'],
    [1, 1, 10.4, 'lamp'],
    [1, -1, 31.6, 'lamp'],
    [4, 1, 19, 'lamp'],
    [4, -1, 55.9, 'lamp'],
    [4, 1, 88, 'lamp'],
  ],
  homes: [
    // BDW1 east, plots 141–151. The end of every link rests behind the
    // line of the gable. The first plot has a long return by the bend.
    {
      type: 'flushRow',
      ...tall,
      edge: 0,
      homes: [
        [
          'w1389871924',
          'R',
          {
            garden: 'open',
            plot: 3.16,
            crossing: 4.06,
            walls: {
              left: {
                lower: [[0.38, 0.61, 1]],
                upper: [
                  [0.38, 0.61, 1],
                  [0.76, 0.77, 1],
                ],
              },
            },
          },
        ],
        ['w1389871923', 'R', { paint: '#533f39' }],
        ['w1389871922', 'R', { paint: green }],
        ['w1193870100', 'L', { depth: 9.8, paint: green }],
        ['w1389871921', 'R', { paint: '#3f484a' }],
        ['w1389871920', 'R', { paint: '#5f4c40' }],
        ['w1389871919', 'R', { paint: ink }],
        ['w1193870078', 'L', { paint: ink }],
        ['w1389871918', 'R', { paint: green }],
        ['w1389871917', 'R', { paint: clay }],
        ['w1193870073', 'L', { paint: clay }],
      ],
    },
    // The two-storey run continues round the end of Plymouth Close.
    {
      type: 'flushRow',
      ...tall,
      floors: 2,
      edge: 1,
      depth: 7.98,
      eaves: 5.5,
      ridge: 7.93,
      ridges: 'along',
      wall: 'brick:#ac7259',
      upperWindows: [
        [0.26, 0.81, 1, 5, 1.14],
        [0.72, 1.17, 2, 5, 2.02],
      ],
      homes: [
        ['w860344395', 'L', { drive: 'side' }],
        ['w860344394', 'R', { drive: 'side' }],
        ['w860344392', 'R', { ridges: 'each', ridge: 7.76, paint: '#483c36' }],
      ],
    },
    // The two small houses on the inside corner read as one tiled
    // upper storey from the junction. Turn the lights onto both roads.
    {
      type: 'flushRow',
      ...tall,
      edge: 3,
      setBack: 2.25,
      depth: 7.84,
      eaves: 7.98,
      ridge: 10.38,
      ridges: 'along',
      wall: stock,
      upper: 'tile:#796e61',
      split: 2.7,
      lintel: 'gault:#b09576',
      upperWindows: [
        [0.26, 0.68, 1],
        [0.74, 1.08, 2],
      ],
      lower: [[0.73, 1.06, 2]],
      garden: 'paved',
      homes: [
        [
          'w925249228',
          'R',
          {
            walls: {
              left: {
                lower: [
                  [0.24, 1.22, 2],
                  [0.75, 1.22, 2],
                ],
                upper: [
                  [0.21, 1.44, 2],
                  [0.5, 0.7, 1],
                  [0.79, 1.44, 2],
                ],
              },
            },
          },
        ],
        ['w925249226', 'L', { depth: 7.24 }],
      ],
    },
    // Across the first stretch, with a wider strip of paving in front.
    {
      type: 'flushRow',
      ...tall,
      edge: 2,
      wall: 'brick:#a6634c',
      homes: [
        ['w1193870085', 'R', { paint: clay }],
        ['w1389871914', 'L', { edge: 6, paint: clay }],
        ['w1193870088', 'R', { paint: ink }],
        ['w1389871915', 'L', { edge: 6, paint: ink }],
        ['w1193870091', 'R', { paint: green }],
        ['w1389871916', 'L', { edge: 6, paint: green }],
        ['w1056517243', 'L', { depth: 10.04, wall: stock, drive: 'side' }],
        ['w1056517244', 'L', { depth: 10.04, wall: stock, drive: 'side', paint: green }],
      ],
    },

    // BDW2. One pair with a bedroom link before Wallace Way, then the
    // lower gables running down the west side to Jenyns Drive.
    {
      type: 'flushRow',
      ...primary,
      wall: russet,
      cover: red,
      homes: [
        ['w1389871925', 'L', { edge: 3, paint: ink }],
        ['w1196778703', 'R', { edge: 1, paint: ink }],
      ],
    },
    {
      type: 'flushRow',
      ...middle,
      edge: 3,
      homes: [
        ['w1449345708', 'R', { paint: green, wall: 'gault:#ceb48a' }],
        ['w1449345703', 'L', { paint: clay }],
        ['w1449345702', 'R', { edge: 5, paint: clay }],
        ['w1389775455', 'L', { paint: ink }],
        ['w1389775454', 'R', { edge: 5, paint: ink }],
        ['w1186053699', 'R', { edge: 1, depth: 10.52, wall: 'gault:#ceb48a', paint: green }],
      ],
    },
    // Short staggered fronts on the approach to the blocks of flats.
    {
      type: 'flushRow',
      ...middle,
      edge: 3,
      depth: 6.86,
      wall: russet,
      cover: red,
      side: garage,
      homes: [
        ['w1255757213', 'L', { paint: ink }],
        ['w1255757214', 'L', { paint: green }],
        ['w1255757215', 'R', { edge: 1, depth: 6.59, paint: green }],
      ],
    },
    // Along the allotments: four detached gables and two linked pairs.
    {
      type: 'flushRow',
      ...primary,
      edge: 3,
      homes: [
        ['w1145450147', 'R', { paint: ink, drive: 'side' }],
        ['w1145450148', 'R', { paint: clay, drive: 'side' }],
        ['w1145450149', 'R', { paint: green, drive: 'side' }],
        ['w1145450150', 'R', { paint: green, drive: 'side' }],
        ['w1366333224', 'L', { paint: ink }],
        ['w1376303359', 'R', { edge: 1, paint: ink }],
        ['w1366333221', 'L', { paint: clay }],
        ['w1376303360', 'R', { edge: 1, paint: clay }],
      ],
    },
    {
      type: 'flushRow',
      ...primary,
      wall: russet,
      cover: red,
      homes: [
        ['w1434006650', 'L', { edge: 7, paint: green }],
        ['w1434006651', 'L', { edge: 7, paint: ink }],
        ['w1434006647', 'R', { edge: 3, paint: ink }],
      ],
    },
  ],
  // Small service enclosure on the spur to the allotments. OSM gives
  // a gabled roof. No operator or lettering inferred from the road name.
  blocks: [
    [
      'w1314021489',
      'store',
      {
        front: 2,
        eaves: 2.48,
        ridge: 3.53,
        roof: 'gable',
        ridges: 'across',
        wall: 'gault:#c5a97b',
        cover: slate,
        trim: '#4b4e4d',
        walls: { 2: ['LL'], 3: ['s'] },
        usual: ['.'],
      },
    ],
  ],
} satisfies StreetStudy
