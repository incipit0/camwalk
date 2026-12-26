import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// King's Court, built here by 2011. The terrace and garden on the inside
// of Burlton Road are described at https://rah.co.uk/property/burlton-road-cambridge/.
// Tall glazing, light brick, cream render and vertical panels follow
// https://www.primelocation.com/for-sale/details/71130204/ (consulted Dec 2026).
// The flats have glass balconies as at https://fs-02.apex27.co.uk/data_459b/listing_540321_0019_02da91df.pdf.
// Map outlines and EA 1 m ranges are from the regional survey. The flight
// date here is unknown. Door hands, cladding extents, the use of the broad
// shallow links as coach houses, paths and the colours of the doors are estimates.
const brick = 'brick:#c0a17b'
const cream = 'render:#e2ddcc'
const slate = 'slate:#575956'
const coach = {
  cover: slate,
  wall: brick,
  frame: '#e5e5df',
  doorStyle: 'panel',
  porch: 'hood',
  hood: '#676767',
  paint: '#465259',
  lower: [
    [0.29, 2.28, 0],
    [0.555, 2.28, 0],
    [0.82, 2.28, 0],
  ],
  upperWindows: [
    [0.15, 1.2, 2],
    [0.38, 1.05, 2],
    [0.62, 1.05, 2],
    [0.85, 1.2, 2],
  ],
  garden: 'open',
  drive: 'full',
  paving: 'block',
} satisfies HomeChange

const stair = {
  roof: 'gable',
  cover: slate,
  overhang: 0.2,
  wall: brick,
  glazing: 'plain',
  frame: '#e5e5df',
  rail: 'glass',
  balcony: [1.1],
  slab: '#777878',
  canopy: 'slab',
  finishes: { c: cream },
  usual: ['wnw'],
} satisfies BlockOptions

export default {
  tarmac: true,
  homes: [
    // Five equal pitches on the long north-west front. Their rear walls
    // enclose the parking court behind the two short projecting end blocks.
    {
      type: 'flushRow',
      edge: 0,
      eaves: 5.55,
      ridge: 8.15,
      depth: 11.7,
      wall: brick,
      cover: slate,
      frame: '#eeece7',
      porch: 'hood',
      hood: '#5b5952',
      lower: [[0.68, 1.45, 2]],
      upperWindows: [
        [0.2, 0.8, 1],
        [0.68, 1.48, 2],
      ],
      garden: 'beds',
      paving: 'block',
      homes: [
        ['w190746509', 'R', { wall: cream, paint: '#394c51' }],
        ['w1460179579', 'L', { paint: '#3c3b3d' }],
        ['w1460179578', 'R', { wall: cream, patches: [[0.45, 0.5, 2.95, 5.13, 'plank:#967557']] }],
        ['w1460179577', 'L', { paint: '#555448' }],
        ['w1460179576', 'R', { wall: cream, paint: '#495b60' }],
      ],
    },
    // The second terrace stands 2.84–3.19 m from the mapped axis.
    // On this side of the shared drive and beyond, the adjusted kerb
    // puts the back of the pavement at 2.83 m. Run the paths and paved
    // thresholds just under that edge, keeping the planting in place.
    {
      type: 'flushRow',
      edge: 2,
      wall: brick,
      cover: 'plain:#805347',
      eaves: 5.45,
      ridge: 7.75,
      depth: 9.2,
      frame: '#f1efe9',
      porch: 'hood',
      hood: '#505559',
      tall: [1.4, 1.5],
      garden: 'beds',
      paving: 'flags',
      crossing: 3.03,
      homes: [
        ['w1460179591', 'L', { paint: '#495655' }],
        ['w1460179590', 'R', { wall: cream, rear: 2.7, paint: '#3e3c39' }],
        ['w1460179589', 'L', { paint: '#363e40' }],
      ],
    },
    {
      type: 'flushRow',
      edge: 2,
      wall: brick,
      cover: slate,
      eaves: 5.55,
      ridge: 8.35,
      depth: 11.35,
      frame: '#edece5',
      garden: 'paved',
      footway: 3.11,
      porch: 'recess',
      upperWindows: [
        [0.23, 0.86, 1],
        [0.7, 1.48, 2, 5, 2.12],
      ],
      juliet: 'glass',
      homes: [
        ['w1460179581', 'R', { paint: '#40575b' }],
        ['w1460179582', 'L', { upper: cream, paint: '#454549' }],
        ['w155192056', 'R', { paint: '#384442' }],
      ],
    },
    // Higher end house at the turn to the cross street.
    {
      type: 'flushRow',
      edge: 3,
      eaves: 7.6,
      ridge: 9.3,
      floors: 3,
      wall: cream,
      cover: slate,
      frame: '#e5e5df',
      porch: 'hood',
      garden: 'paved',
      footway: 3.11,
      walls: {
        right: {
          lower: [
            [0.28, 1.2, 2],
            [0.74, 1.2, 2],
          ],
          upper: [
            [0.28, 1.3, 2],
            [0.74, 1.3, 2],
          ],
        },
      },
      homes: [['w155192050', 'R']],
    },
    {
      type: 'flushRow',
      ...coach,
      homes: [
        ['w1460179572', 'R', { road: 'w1460179573', edge: 3, crossing: 1.98, eaves: 5.4, ridge: 7.8 }],
        // The garage apron reaches the elbow of the parking lane.
        ['w190746516', 'L', { road: 'w155192036', edge: 3, crossing: 0.97, eaves: 5.2, ridge: 7.7, plot: 3 }],
      ],
    },
    {
      type: 'garage',
      edge: 2,
      eaves: 3.1,
      ridge: 5.3,
      ridges: 'across',
      cover: slate,
      wall: brick,
      paint: '#686967',
      garden: 'paved',
      homes: [['w1460179580', 'C']],
    },
  ],
  blocks: [
    // The drive w1460179575 passes through the coach house from
    // Burlton Road to the rear court. It meets edge 0 at 5.53 m and
    // leaves on edge 2. Raise the low EA eaves by 0.28 m to fit the
    // 2.43 m clear drive and the rooms above it.
    [
      'w190746511',
      'gardenCourt',
      {
        front: 0,
        floors: 2,
        ground: 2.68,
        eaves: 5.08,
        ridge: 7.7,
        roof: 'gable',
        overhang: 0.22,
        wall: brick,
        cover: slate,
        frame: '#e5e5df',
        glazing: 'plain',
        door: '#465259',
        garageDoor: '#686967',
        canopy: 'hood',
        head: 2.13,
        walls: { 0: ['wwww', 'dLTG'], 2: ['wwww', 'w..w'] },
        usual: ['s', '.'],
        widths: { 0: [1.92, 1.47, 4.22, 3.59] },
        sizes: { T: [3.84, 2.43, 0], G: [2.54, 2.11, 0], L: [1.05, 2.08, 0], w: [1.16, 1.22, 2] },
      },
    ],
    // The long elevation faces the cross street.
    [
      'w190746510',
      'gardenCourt',
      {
        ...stair,
        front: 3,
        eaves: 7.9,
        ridge: 11.4,
        walls: { 3: ['BwJgJwB', 'FwwDwwF'], 0: ['wJw', 'www'], 1: ['wnWwnWw'] },
        clad: { 3: ['..ccc..'] },
        widths: { 3: [1.2, 1, 1, 0.8, 1, 1, 1.2] },
      },
    ],
    [
      'w190746517',
      'gardenCourt',
      {
        ...stair,
        front: 7,
        eaves: 9,
        ridge: 11.2,
        walls: { 7: ['wJgw', 'wwDw'], 2: ['BwnB', 'FwnF'], 5: ['.'] },
        clad: { 7: ['..c.'] },
      },
    ],
    [
      'w190746518',
      'gardenCourt',
      {
        ...stair,
        front: 0,
        eaves: 8.9,
        ridge: 11.1,
        walls: { 0: ['wgnJ', 'wDnw'], 2: ['.'], 6: ['wB', 'wF'] },
        clad: { 0: ['.c..'] },
      },
    ],
  ],
} satisfies StreetStudy
