import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Garage lane north of Hawthorn Way and the terraces either side of the
// last straight of the road. Both garage faces look into the lane.
// Cambridge North Area Committee, 19 May 2011, §§1.1–1.3 and 8.10
// https://democracy.cambridge.gov.uk/documents/s4607/11-0078-FUL.pdf
// Brick below render, porches and a two-storey terrace elsewhere in
// Hawthorn Way, Cambridge Planning Committee, 31 Aug 2016 §§8.5–8.6
// https://democracy.cambridge.gov.uk/documents/s35653/160824FUL%20-%20Report.pdf
// The EA 1 m fits show the ridge running along the street. A few low
// eaves readings on the north are averaged with the higher party walls.
// OSM, 16 Dec 2026, fixes the outlines. Porches, render, door positions,
// rear fences, plantings and the number of garage doors are estimates.

const brick = 'brick:#985f48'
const light = 'render:#e7e4d8'
const cream = 'render:#dad3be'
const terrace = {
  road: 'w3994607',
  depth: 9.5,
  wall: brick,
  upper: cream,
  split: 2.72,
  cover: 'plain:#76513f',
  crest: '#744632',
  roof: 'gable',
  glazing: 'top',
  stackWall: brick,
  pots: 3,
  garden: 'picket',
  paving: 'flags',
  drive: 'none',
  porch: 'hood',
  door: 1.47,
  lower: [[0.67, 2.38, 3]],
  upperWindows: [
    [0.23, 1.27, 2],
    [0.67, 2.04, 3],
  ],
  tall: [1.47, 1.32],
  screen: false,
} satisfies HomeChange

export default {
  homes: [
    {
      type: 'postWarSemi',
      ...terrace,
      edge: 0,
      eaves: 5.48,
      ridge: 7.77,
      yard: { kind: 'fence', deep: 14, high: 1.65 },
      homes: [
        ['w26986866', 'R', { roof: 'hip', garden: 'hedge', paint: '#465749' }],
        ['w430319508', 'L', { paint: '#efece0', upper: light, loft: ['light'] }],
        ['w430319509', 'R', { paint: '#8c392c', garden: 'fence', porch: 'glazed' }],
        ['w430319515', 'L', { paint: '#30485d', drive: 'front', paving: 'gravel', upper: light }],
        ['w430319517', 'R', { paint: '#f1eee4', garden: 'hedge', porch: 'none' }],
        ['w430319520', 'L', { paint: '#703633', upper: 'dash:#c4b79c', garden: 'beds' }],
        ['w430319522', 'R', { paint: '#3e5648', upper: light, garden: 'hedge', porch: 'canopy' }],
        ['w430319527', 'L', { paint: '#dedcd2', wall: 'painted:#e8e6db', upper: light }],
        ['w430319536', 'R', { paint: '#44413c', garden: 'fence', loft: ['light'], yard: false }],
      ],
    },
    {
      type: 'postWarSemi',
      ...terrace,
      edge: 2,
      cover: 'plain:#6c4837',
      eaves: 5.85,
      ridge: 7.65,
      stack: 'door',
      garden: 'hedge',
      upper: light,
      homes: [
        ['w430319470', 'L', { paint: '#475865', garden: 'fence' }],
        ['w430319463', 'R', { paint: '#833936', garden: 'picket', upper: cream }],
        ['w430319452', 'L', { paint: '#efeee6', porch: 'glazed', porchBase: brick }],
        ['w430319441', 'R', { paint: '#4e4b45', drive: 'front', paving: 'block', upper: cream }],
      ],
    },
    // The three Hawthorn Way houses on the spur have doors on the footpath.
    {
      type: 'lowSemi',
      road: 'w28403919',
      edge: 3,
      eaves: 5.86,
      ridge: 7.65,
      depth: 8,
      wall: 'brick:#a2785e',
      upper: 'render:#dfdacc',
      split: 2.95,
      glazing: 'top',
      stack: 'far',
      pots: 2,
      porch: 'hood',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      footway: 6.6,
      crossing: 1.12,
      homes: [
        ['w28410626', 'L', { paint: '#485957', garden: 'picket' }],
        ['w430319490', 'R', { paint: '#7e422e', upper: 'board:#e6dfcf', crossing: 1.01 }],
        ['w430319500', 'L', { paint: '#eeede7', garden: 'hedge', flank: 'fence', crossing: 1.01 }],
      ],
    },
  ],
  blocks: [
    [
      'w179616803',
      'store',
      {
        front: 0,
        eaves: 2.42,
        wall: 'brick:#966e53',
        cover: 'felt:#57585a',
        walls: { 0: ['GGGGGGGGG'] },
        garageDoor: '#e5e3db',
        trim: '#ded9c8',
      },
    ],
    [
      'w179616804',
      'store',
      {
        front: 2,
        eaves: 2.42,
        wall: 'brick:#9e7156',
        cover: 'felt:#565755',
        walls: { 2: ['GGGGGGGGGG'] },
        garageDoor: '#a9b4ae',
        trim: '#dfdccf',
      },
    ],
  ],
} satisfies StreetStudy
