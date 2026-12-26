import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Acrefield Drive. Staggered pairs and threes between the bend and Cutter
// Ferry Path, then the garage court at the head of the street. Outlines,
// garage divisions and addresses from OSM, 16 Dec 2026. The EA 1 m survey
// has the first few roof heights and a range for the centre row on the bend.
// Carry that low pitch over the adjoining unsampled houses.
// The 1960s date, tall sitting-room window, full-width bedroom window,
// sliding garden doors, garage block and rear gates are described here
// https://fs-03.apex27.co.uk/data_01bc/listing_463173_0018_4952ccfb.pdf
// White boarding and hanging tiles on this street in the Cheffins particulars
// https://alto-live.s3.amazonaws.com/y8NNX3Sxxyr-jDfHgAdfX2ng9KQ/IPFz5lqyQdSHuClSFK3aOEcTHio/Brochure/%5B0%5D/weS7wdJSi0mV7eH0q_IYRw.pdf
// Both undated, consulted 26 Dec 2026. Door hands, distribution of finishes,
// planting, fence depths and garage colours and heights are estimates.

const ivory = 'board:#e5e2da'
const tile = 'tile:#735043'
const chalk = '#ebeae2'
const sage = '#82948c'
const blue = '#506773'
const facing = {
  road: 'w3994657',
  edge: 2,
  wall: 'brick:#a8785d',
  upper: ivory,
  sides: 'brick:#976a53',
  split: 2.8,
  cover: 'concrete:#59514b',
  trim: '#e5e4de',
  gutter: '#363538',
  doorStyle: 'half',
  porch: 'hood',
  door: 0.83,
  lower: [[0.65, 2.62, 3, 2.32, 1.92]],
  upperWindows: [
    [0.17, 0.68, 1],
    [0.62, 2.95, 3],
  ],
  heads: [2.32, 5.03],
  tall: [1.9, 1.32],
  stack: 'far',
  stackWall: 'brick:#865843',
  pots: 2,
  garden: 'beds',
  drive: 'none',
  paving: 'flags',
  yard: { kind: 'fence', deep: 12, gate: 'left' },
} satisfies HomeChange

// Door leaves face into the court. The double spine has its backs together.
const lockup = {
  depth: 5.15,
  eaves: 2.39,
  ridge: 2.39,
  overhang: 0.05,
  wall: 'brick:#9d7058',
  cover: 'felt:#646365',
  gutter: '#5b5a57',
  trim: '#d6d3c8',
  paint: chalk,
  garden: 'paved',
} satisfies HomeChange

export default {
  homes: [
    // The single end of the opposite terrace.
    {
      type: 'lowSemi',
      ...facing,
      edge: 0,
      depth: 9.1,
      eaves: 5.65,
      ridge: 6.86,
      yard: false,
      homes: [['w580266502', 'R', { paint: blue, garden: 'open', upper: tile, bins: false }]],
    },
    {
      type: 'lowSemi',
      ...facing,
      eaves: 5.78,
      ridge: 7.36,
      depth: 9.3,
      homes: [
        ['w580266504', 'R', { paint: '#436058', upper: tile, garden: 'hedge' }],
        ['w580266505', 'L', { paint: chalk, wall: 'render:#e1e0d8' }],
      ],
    },
    {
      type: 'lowSemi',
      ...facing,
      depth: 9.75,
      eaves: 5.75,
      ridge: 7.32,
      homes: [
        ['w580266506', 'R', { paint: '#784839', upper: 'board:#c4c5bb', garden: 'open' }],
        ['w580266507', 'L', { paint: chalk, upper: tile, garden: 'picket' }],
        // Allow for the half-metre wedge between these gates and the bend.
        [
          'w580266508',
          'R',
          { paint: blue, garden: 'hedge', crossing: 4.05, yard: { kind: 'fence', deep: 10, gate: 'right' } },
        ],
        [
          'w580266509',
          'L',
          { paint: chalk, upper: 'tile:#604b43', crossing: 4.05, yard: { kind: 'fence', deep: 8 } },
        ],
      ],
    },
    // Front lawns widen out as the carriageway swings west.
    {
      type: 'lowSemi',
      ...facing,
      eaves: 5.72,
      ridge: 7.22,
      depth: 9.37,
      yard: { kind: 'fence', deep: 8.2, gate: 'right' },
      homes: [
        ['w580266510', 'L', { paint: '#393d3d', garden: 'open', upper: tile, crossing: 4.6 }],
        ['w580266511', 'R', { paint: chalk, wall: 'painted:#e8e5de', garden: 'beds', crossing: 4.05 }],
        // At the stepped end the path runs two metres past the garden.
        ['w170216405', 'L', { paint: '#574337', upper: 'board:#899491', plot: 6.3, crossing: 2.52 }],
      ],
    },
    {
      type: 'lowSemi',
      ...facing,
      eaves: 5.63,
      ridge: 7.14,
      depth: 9,
      yard: { kind: 'fence', deep: 8.6, gate: 'left' },
      crossing: 4.62,
      homes: [
        ['w170216480', 'R', { paint: blue, garden: 'picket' }],
        ['w580266513', 'L', { paint: chalk, upper: tile, garden: 'beds' }],
        ['w580266512', 'R', { paint: '#546d64', garden: 'hedge', wall: 'brick:#a38165' }],
      ],
    },
    // North wall of the court, with its long run towards the road head.
    {
      type: 'garage',
      ...lockup,
      edge: 3,
      homes: [
        ['w1069677059', 'C', { paint: sage }],
        ['w1069677058', 'C'],
        ['w1069677057', 'C', { paint: '#c6c1af' }],
        ['w1069677056', 'C'],
        ['w1069677055', 'C'],
        ['w1069677054', 'C', { paint: blue }],
        ['w1069677053', 'C'],
        ['w1069677052', 'C', { paint: '#b5bbb3' }],
        ['w1069677051', 'C', { paint: sage }],
        ['w1069677050', 'C'],
        ['w1069677049', 'C'],
        ['w1069677048', 'C', { paint: '#797d7f' }],
        ['w1069677047', 'C'],
      ],
    },
    // The return backs onto Cutter Ferry Close.
    {
      type: 'garage',
      ...lockup,
      edge: 2,
      homes: [
        ['w1069677046', 'C'],
        ['w1069677037', 'C', { paint: '#b1babe' }],
        ['w1069677038', 'C', { paint: blue }],
        ['w1069677039', 'C'],
        ['w1069677040', 'C'],
        ['w1069677041', 'C', { paint: sage }],
        ['w1069677042', 'C'],
        ['w1069677043', 'C', { paint: '#bcb4a3' }],
        ['w1069677044', 'C'],
        ['w1069677045', 'C', { paint: blue }],
      ],
    },
    // Centre island, north then south.
    {
      type: 'garage',
      ...lockup,
      edge: 1,
      homes: [
        ['w1069677066', 'C', { paint: blue }],
        ['w1069677067', 'C'],
        ['w1069677068', 'C'],
        ['w1069677069', 'C', { paint: sage }],
        ['w1069677070', 'C'],
        ['w1069677071', 'C', { paint: '#bab8a9' }],
        ['w1069677072', 'C'],
      ],
    },
    {
      type: 'garage',
      ...lockup,
      edge: 3,
      homes: [
        ['w1069677065', 'C'],
        ['w1069677064', 'C', { paint: sage }],
        ['w1069677063', 'C'],
        ['w1069677062', 'C'],
        ['w1069677061', 'C', { paint: blue }],
        ['w1069677060', 'C'],
        ['w1069677036', 'C', { paint: '#abb3ba' }],
      ],
    },
    // South bank behind the nearest pair of homes.
    {
      type: 'garage',
      ...lockup,
      edge: 1,
      homes: [
        ['w1069677074', 'C'],
        ['w1069677075', 'C', { paint: '#7a807e' }],
        ['w1069677076', 'C', { paint: sage }],
        ['w1069677077', 'C'],
        ['w1069677078', 'C', { paint: blue }],
        ['w1069677079', 'C'],
        ['w1069677080', 'C'],
      ],
    },
  ],
} satisfies StreetStudy
