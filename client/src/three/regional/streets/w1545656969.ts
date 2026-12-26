import type { WallPlan, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Balfour Lane from Fell Road to the bend at the planted walk. The
// December 2025 plan and BDW4 report, 21 Dec 2022, §§13.7–11 & 15.8,
// show flats and maisonettes over parking on the mews. Behind them the
// deeper three-storey houses look out over the orbital route. Use the
// OSM plot and party lines. Heights, garage count, tones and side windows
// are estimates of the completed scheme, beyond the EA survey date.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
const buff = 'gault:#cbb18c',
  red = 'brick:#ae6e51',
  light = 'gault:#d9c7a5'
const trim = '#464a4b',
  slate = 'slate:#585a5d'
const link: Wing = {
  eaves: 5.54,
  cover: 'felt',
  paint: '#585553',
  wall: 'gault:#b89c77',
  walls: {
    front: { lower: [[0.5, 2.38, 0]], upper: [[0.5, 1.29, 2]] },
    rear: { lower: [[0.5, 0.92, 1]], upper: [[0.5, 1.12, 2]] },
    left: {},
    right: {},
  },
}
const end: WallPlan = {
  lower: [
    [0.24, 1.4, 2],
    [0.74, 0.85, 1],
  ],
  upper: [
    [0.24, 1.41, 2],
    [0.74, 0.93, 1],
  ],
}

export default {
  homes: [
    // Returns beside the junctions. The middle return looks down Perutz Way.
    {
      type: 'flushRow',
      edge: 2,
      depth: 10.54,
      wall: red,
      frame: trim,
      trim,
      cover: slate,
      floors: 3,
      eaves: 8.28,
      ridge: 10.58,
      ridges: 'across',
      overhang: 0.18,
      doorStyle: 'tall',
      lower: [
        [0.47, 1.33, 2],
        [0.77, 1.42, 2],
      ],
      upperWindows: [
        [0.16, 0.93, 1],
        [0.47, 1.34, 2],
        [0.77, 1.42, 2],
      ],
      tall: [1.82, 1.7],
      lintel: light,
      heads: [2.34, 5.09],
      door: 1.16,
      paint: '#494e54',
      porch: 'hood',
      hood: trim,
      drive: 'none',
      garden: 'beds',
      paving: 'flags',
      homes: [
        ['w1567582276', 'L', { walls: { left: end, right: {} } }],
        ['w1568191690', 'R', { walls: { right: end, left: {} }, wall: buff }],
        ['w1568191689', 'L', { walls: { left: end, right: {} }, wall: buff }],
      ],
    },
    // Each stepped front has a lower link set about two metres behind
    // its gable. On the far side of Perutz Way the links change hands.
    {
      type: 'flushRow',
      edge: 4,
      depth: 9.95,
      eaves: 5.73,
      ridge: 8.02,
      wall: light,
      trim,
      frame: trim,
      cover: slate,
      overhang: 0.16,
      ridges: 'each',
      side: link,
      porch: 'recess',
      lower: [[0.68, 1.44, 2]],
      upperWindows: [
        [0.24, 0.86, 1],
        [0.68, 1.47, 2, 5.06, 2.12],
      ],
      juliet: trim,
      doorStyle: 'tall',
      drive: 'none',
      paving: 'block',
      garden: 'beds',
      homes: [
        ['w1568492806', 'R'],
        ['w1568492807', 'R', { paint: '#57544b' }],
        ['w1568492808', 'L', { edge: 2, wall: buff }],
        ['w1568492805', 'L', { edge: 6, wall: red, side: { ...link, wall: 'brick:#965b43' } }],
        [
          'w1568492804',
          'L',
          { edge: 6, wall: red, side: { ...link, wall: 'brick:#965b43' }, paint: '#58635c' },
        ],
      ],
    },
    // The two triples share eaves over the parking side. Most of the
    // lower fronts are garage doors, right up against the pavement.
    {
      type: 'flushRow',
      edge: 0,
      depth: 6.29,
      eaves: 5.81,
      ridge: 7.64,
      overhang: 0.12,
      wall: buff,
      upper: light,
      split: 2.78,
      cover: slate,
      frame: trim,
      trim,
      door: 1.14,
      doorStyle: 'tall',
      porch: 'recess',
      paint: '#4a4e50',
      lower: [
        [0.28, 2.52, 0],
        [0.55, 2.52, 0],
        [0.82, 2.52, 0],
      ],
      upperWindows: [
        [0.09, 1, 1],
        [0.28, 1.61, 2],
        [0.55, 1.65, 2],
        [0.82, 1.65, 2],
      ],
      walls: {
        rear: {
          lower: [[0.5, 0.67, 1, 2.22, 0.49]],
          upper: [
            [0.23, 1.38, 2],
            [0.54, 1.54, 2],
            [0.82, 1.4, 2],
          ],
        },
      },
      tall: [1.65, 1.63],
      garden: 'paved',
      drive: 'full',
      paving: 'block',
      homes: [
        ['w1568752286', 'R'],
        ['w1568752284', 'L', { paint: '#564e47' }],
        ['w1568752288', 'L'],
        ['w1568752283', 'R', { wall: 'brick:#9b644a', upper: red }],
        ['w1568752279', 'R', { wall: 'brick:#9b644a', upper: red, paint: '#5e5149' }],
        ['w1568752280', 'L', { wall: 'brick:#9b644a', upper: red }],
      ],
    },
  ],
} satisfies StreetStudy
