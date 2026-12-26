import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Cornford Drive between Beagle Road and Falmouth Avenue.
// Cambridge JDCC, 20 July 2022, Darwin Green BDW2
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
// Pages 4–5 show the five broad plots backing onto the allotments and
// the four deeper houses across the road, inside Henslow Crescent. OSM
// 2026-12-16 gives the gables and storey counts. The four deeper plots
// have ridges across their long axis. No usable EA ranges.
// Estimated roof heights, windows, colour order, verge and drive layout.

const broad = {
  floors: 3,
  eaves: 8.02,
  ridge: 10.35,
  depth: 4.8,
  wall: 'gault:#d2bd95',
  cover: 'slate:#59575a',
  porch: 'hood',
  hood: '#474e4f',
  doorStyle: 'tall',
  sideLight: true,
  lower: [
    [0.18, 1.53, 2],
    [0.81, 1.49, 2],
  ],
  upperWindows: [
    [0.19, 1.56, 2],
    [0.5, 0.72, 1, 4.92, 0.99],
    [0.82, 1.56, 2],
  ],
  tall: [1.52, 1.62],
  drive: 'side',
  paving: 'block',
  garden: 'beds',
  flatBacks: true,
} satisfies HomeChange
const gable = {
  ridges: 'along',
  eaves: 5.55,
  ridge: 7.93,
  wall: 'brick:#a96652',
  cover: 'plain:#975d45',
  porch: 'hood',
  hood: '#504b48',
  door: 1.32,
  doorStyle: 'tall',
  sideLight: true,
  lower: [[0.71, 1.24, 2]],
  upperWindows: [
    [0.29, 1.18, 2],
    [0.71, 1.18, 2],
  ],
  tall: [1.65, 1.35],
  flatBacks: true,
  paving: 'block',
  garden: 'beds',
  drive: 'none',
} satisfies HomeChange
export default {
  tarmac: true,
  footway: 1.72,
  posts: [
    [0, 1, 26.7, 'lamp'],
    [0, -1, 57.5, 'lamp'],
    [0, 1, 93.8, 'lamp'],
  ],
  homes: [
    {
      type: 'flushRow',
      ...broad,
      edge: 0,
      homes: [
        ['w1300725116', 'C', { paint: '#4d585a' }],
        ['w1300725115', 'C', { paint: '#6d4d41', garden: 'open' }],
        ['w1300725114', 'C', { paint: '#3a525c', wall: 'gault:#c9ac83' }],
        ['w1300725117', 'C', { paint: '#38544b', wall: 'gault:#c9ac83' }],
        ['w1300725118', 'C', { paint: '#565950', garden: 'open' }],
      ],
    },
    // The outline starts at the kerb. Leave a continuous footway in
    // front of the four entrances and keep their backs clear of Henslow.
    {
      type: 'flushRow',
      ...gable,
      edge: 2,
      setBack: 2.55,
      depth: 8.12,
      garden: 'paved',
      homes: [
        ['w1300725126', 'L', { paint: '#334c53', drive: 'side' }],
        ['w1300725128', 'R', { paint: '#4c514b' }],
        ['w1300725127', 'L', { paint: '#4c514b' }],
        ['w1300725125', 'R', { paint: '#334c53', drive: 'side' }],
      ],
    },
  ],
  blocks: [
    // One-storey building on the allotment path w1564493981. A modest
    // boarded communal store is an estimate. Keep its use unlabelled.
    [
      'w1564493980',
      'store',
      {
        front: 0,
        eaves: 2.58,
        ridge: 3.87,
        roof: 'gable',
        overhang: 0.23,
        wall: 'plank:#866f53',
        cover: 'zinc:#555f58',
        door: '#445048',
        frame: '#434b48',
        walls: { 0: ['wDLw'], 1: ['s'], 2: ['s..s'], 3: ['L'] },
        sizes: { w: [1.36, 1.16, 2] },
        canopy: 'slab',
        slab: '#535b55',
      },
    ],
  ],
} satisfies StreetStudy
