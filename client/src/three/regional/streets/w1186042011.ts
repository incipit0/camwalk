import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Sedgwick Crescent. Short gable-fronted houses along the two shared
// streets, and shallower gables on the square plots at the pocket garden.
// Cambridge JDCC, 20 July 2022, Darwin Green BDW2
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
// The six-plot rows and single return at the bend follow pp. 4, 8 and 11.
// Paving stones, storeys and front walls follow the December 2026 OSM
// plans. Estimated roof heights, rear openings, colour groups and drive
// sides. The rail-free thresholds leave the mouths of both paths open.
const stock = 'gault:#d3bc93'
const clay = 'brick:#af7054'
const redTile = 'plain:#995e47'
const greyTile = 'slate:#5f6062'
const deep = {
  ridges: 'each',
  eaves: 5.54,
  ridge: 7.94,
  depth: 10.24,
  wall: stock,
  cover: greyTile,
  porch: 'hood',
  hood: '#494e4e',
  doorStyle: 'tall',
  sideLight: true,
  door: 1.29,
  lower: [[0.72, 1.2, 2]],
  upperWindows: [
    [0.29, 1.2, 2],
    [0.71, 1.2, 2],
  ],
  tall: [1.64, 1.36],
  flatBacks: true,
  garden: 'beds',
  drive: 'side',
  paving: 'block',
} satisfies HomeChange
const square = {
  ...deep,
  depth: 6.1,
  eaves: 5.45,
  ridge: 7.15,
  door: 1.48,
  lower: [[0.72, 1.23, 2]],
  upperWindows: [
    [0.3, 1.15, 2],
    [0.7, 1.15, 2],
  ],
  paint: '#444e4e',
  garden: 'beds',
  drive: 'front',
} satisfies HomeChange
export default {
  // The stone paving of each arm comes from its own mapped surface.
  homes: [
    // Side facing towards Jenyns Drive. The end houses look over the
    // junction rather than along the wide drive between two plots.
    {
      type: 'flushRow',
      ...deep,
      edge: 0,
      homes: [
        ['w1186053656', 'R', { paint: '#77604b' }],
        ['w1186053657', 'R', { paint: '#63453c' }],
        ['w1186053658', 'R', { paint: '#454c57', garden: 'open' }],
        ['w1186053659', 'R', { paint: '#48585b' }],
        ['w1186053660', 'R', { paint: '#46554b' }],
        ['w1186053661', 'R', { paint: '#475857' }],
        ['w1186053662', 'R', { paint: '#554941', drive: 'none', flank: 'hedge' }],
      ],
    },
    // The opposite six doors have short paved thresholds. Their
    // outlines run up to the kerb, so shorten the plans at the front.
    {
      type: 'flushRow',
      ...deep,
      edge: 2,
      wall: clay,
      cover: redTile,
      depth: 8.65,
      setBack: 1.86,
      garden: 'paved',
      drive: 'none',
      homes: [
        ['w1186053655', 'R', { paint: '#365456' }],
        ['w1186053654', 'R', { paint: '#3e5351' }],
        ['w1186053653', 'R', { paint: '#594c44' }],
        ['w1186053652', 'R', { paint: '#60514a' }],
        ['w1186053651', 'R', { paint: '#344950' }],
        ['w1186053650', 'R', { paint: '#4f5449' }],
      ],
    },
    // Another six on the parallel arm.
    {
      type: 'flushRow',
      ...deep,
      edge: 0,
      road: 'w1447355747',
      wall: 'gault:#d6c9ad',
      homes: [
        ['w1564411546', 'R', { paint: '#5b4741' }],
        ['w1564411545', 'R', { paint: '#514840' }],
        ['w1564411544', 'R', { paint: '#525d61' }],
        ['w1564411543', 'R', { paint: '#445660' }],
        ['w1564411542', 'R', { paint: '#36534c' }],
        ['w1255757216', 'R', { paint: '#41544e', drive: 'none' }],
      ],
    },
    // Narrow thresholds along the parking court shared with Jenyns.
    {
      type: 'flushRow',
      ...square,
      edge: 2,
      road: 'w1447355747',
      depth: 5.78,
      setBack: 1.62,
      garden: 'paved',
      drive: 'none',
      homes: [
        ['w1564411551', 'L', { paint: '#5c453e' }],
        ['w1564411550', 'L'],
        ['w1564411549', 'L', { paint: '#37495b' }],
        ['w1564411548', 'L', { paint: '#4e5354' }],
        ['w1564411547', 'L', { paint: '#4c6459' }],
      ],
    },
    // The cross street ends at paths into Wallace Way and Jenyns Drive.
    {
      type: 'flushRow',
      ...square,
      depth: 6.14,
      edge: 1,
      road: 'w1186042013',
      wall: clay,
      cover: redTile,
      homes: [
        ['w1186053669', 'L', { paint: '#694942' }],
        ['w1186053668', 'L'],
        ['w1186053667', 'L', { paint: '#485966' }],
        ['w1186053666', 'L', { paint: '#425349' }],
        ['w1186053665', 'L', { garden: 'paved' }],
        ['w1186053663', 'L', { garden: 'paved', paint: '#495458' }],
        [
          'w1186053664',
          'L',
          { road: 'w1434317725', plot: 3.12, crossing: 0.89, garden: 'open', drive: 'side' },
        ],
        // Single house opposite, at the narrow waist of the crescent.
        ['w1564411541', 'R', { edge: 3, wall: stock, cover: greyTile, drive: 'none', paint: '#6d4a42' }],
      ],
    },
  ],
} satisfies StreetStudy
