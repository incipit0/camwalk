import type { WallPlan, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Crick Road. The BDW4 report (21 Dec 2022), §§13.7–11, distinguishes the
// three-storey secondary street and the two-storey side roads. The L&Q
// plan (December 2025) shows the stepped houses and intervening parking.
// See also Franklin Gardens show houses, 2025, for the broad front gables.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
// https://homes.bidwells.co.uk/properties/franklin-gardens-cambridge-cb3-0xx2/rps_bid-NCA250377/
// https://dgra.cam/blog/2026-02-26-community-forum-report/
// Project the completed scheme from the mapped footprints. The EA survey
// predates these plots. Individual eaves, brick tones, doors, parking
// openings, boundary planting and exact division of tenures are estimates.
const buff = 'gault:#ccb18a',
  red = 'brick:#b27054',
  white = 'gault:#e1d6be'
const dark = '#464749',
  tiles = 'slate:#58595b'
const link: Wing = {
  eaves: 5.74,
  wall: 'brick:#985e48',
  cover: 'felt',
  paint: '#595654',
  walls: {
    front: { lower: [[0.5, 2.58, 0]], upper: [[0.5, 1.36, 2]] },
    rear: { lower: [[0.5, 0.91, 1]], upper: [[0.5, 1.47, 2]] },
    left: {},
    right: {},
  },
}
const end: WallPlan = {
  lower: [
    [0.24, 1.39, 2],
    [0.77, 0.78, 1],
  ],
  upper: [
    [0.24, 1.37, 2],
    [0.77, 0.87, 1],
  ],
}

export default {
  homes: [
    // Wider returns beside Fell Road and Perutz Way. Light the end rooms
    // towards the side streets, leaving the walls at the links blank.
    {
      type: 'flushRow',
      edge: 0,
      depth: 10.39,
      wall: buff,
      frame: dark,
      cover: tiles,
      floors: 3,
      eaves: 8.24,
      ridge: 10.54,
      ridges: 'across',
      overhang: 0.17,
      trim: dark,
      doorStyle: 'tall',
      lower: [
        [0.48, 1.38, 2],
        [0.77, 1.44, 2],
      ],
      upperWindows: [
        [0.16, 0.98, 1],
        [0.48, 1.37, 2],
        [0.77, 1.44, 2],
      ],
      tall: [1.81, 1.68],
      lintel: white,
      heads: [2.36, 5.09],
      door: 1.18,
      paint: '#495857',
      porch: 'hood',
      hood: dark,
      drive: 'none',
      garden: 'beds',
      paving: 'flags',
      homes: [
        ['w1566454280', 'R', { walls: { left: end, right: {} } }],
        ['w1566454297', 'L', { walls: { right: end, left: {} } }],
        ['w1566454287', 'R', { walls: { left: end, right: {} }, wall: red }],
        ['w1566454298', 'L', { walls: { right: end }, wall: red }],
      ],
    },
    // The centre plots have a deep principal range with the parking
    // door pulled two metres back to its left.
    {
      type: 'ownGable',
      edge: 2,
      depth: 9.73,
      eaves: 6.38,
      ridge: 9.74,
      wall: red,
      cover: tiles,
      frame: dark,
      side: link,
      porch: 'recess',
      doorStyle: 'tall',
      lower: [[0.7, 1.23, 2, 2.31, 1.75]],
      upperWindows: [
        [0.23, 0.76, 1],
        [0.7, 1.3, 2, 5.08, 2.12],
      ],
      gableWindows: [[0.5, 1.19, 2, 8.02, 2.12]],
      juliet: dark,
      trim: dark,
      overhang: 0.16,
      heads: [2.31, 5.08],
      lintel: white,
      drive: 'none',
      paving: 'block',
      garden: 'beds',
      homes: [
        ['w1566454284', 'L'],
        ['w1566454285', 'L', { wall: 'brick:#ae6b51' }],
        ['w1566454286', 'L', { paint: '#596355' }],
        ['w1566454295', 'L', { wall: buff, side: { ...link, wall: 'gault:#b99f78' } }],
        ['w1566454293', 'L', { wall: 'gault:#d2b992', side: { ...link, wall: 'gault:#b99f78' } }],
        ['w1566454289', 'L', { wall: buff, side: { ...link, wall: 'gault:#b99f78' } }],
      ],
    },
    // Narrower plots opposite, with the gaps left for drives.
    {
      type: 'ownGable',
      edge: 2,
      depth: 10.85,
      eaves: 6.59,
      ridge: 9.85,
      wall: 'gault:#d4bc96',
      trim: dark,
      frame: dark,
      cover: tiles,
      porch: 'recess',
      doorStyle: 'tall',
      door: 1.04,
      paint: '#4e5253',
      lower: [[0.68, 1.28, 2]],
      upperWindows: [
        [0.24, 0.85, 1],
        [0.68, 1.35, 2, 5.05, 2.12],
      ],
      gableWindows: [[0.5, 1.24, 2, 8.05, 2.12]],
      juliet: dark,
      garden: 'open',
      drive: 'side',
      paving: 'block',
      homes: [
        ['w1566454264', 'R'],
        ['w1566454265', 'R', { paint: '#6c5549' }],
        ['w1566454266', 'L', { wall: 'gault:#c8ae84' }],
        ['w1566454267', 'L', { wall: 'gault:#c8ae84', paint: '#3b4d4e' }],
      ],
    },
    {
      type: 'flushRow',
      edge: 2,
      depth: 9.73,
      eaves: 5.62,
      ridge: 8.16,
      wall: red,
      frame: dark,
      trim: dark,
      cover: tiles,
      doorStyle: 'tall',
      hood: dark,
      porch: 'hood',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      homes: [
        ['w1566741585', 'L', { walls: { left: {} } }],
        ['w1566741587', 'R'],
        // The last gate meets the footway at the change of bearing.
        [
          'w1566454299',
          'L',
          { edge: 0, depth: 9.23, wall: buff, ridge: 8.12, crossing: 4.45, walls: { left: end } },
        ],
      ],
    },
  ],
  blocks: [
    // The eastern coach house spans the drive w1566454271.
    [
      'w1566454268',
      'cityFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.9,
        parapet: 0.39,
        wall: buff,
        base: 'gault:#ae9071',
        garageDoor: '#595855',
        canopy: 'none',
        frame: dark,
        walls: { 0: ['swws', '..w.'], 1: ['.'], 2: ['nWwW', 'dTGG'], 3: ['s', '.'] },
        widths: { 2: [1.45, 4.12, 2.85, 2.85] },
        sizes: { T: [3.61, 2.54, 0] },
      },
    ],
    // A three-level walk-up by the cut through to Galton Road.
    [
      'w1566454269',
      'cityFlats',
      {
        mitrePaths: true,
        front: 2,
        floors: 3,
        eaves: 9.1,
        parapet: 0.4,
        wall: white,
        base: 'gault:#b9a17e',
        frame: dark,
        rail: dark,
        slab: '#5d5952',
        balcony: [1.24],
        walls: { 0: ['Pww', 'wDw'], 1: ['ww'], 2: ['BgFw', 'FDFw'], 3: ['FwJ', 'FwF'] },
        fences: [
          ['beds', [0.45, -1.8], [2.4, -1.8], 0.63],
          ['beds', [6.1, -1.8], [10.3, -1.8], 0.52],
        ],
      },
    ],
    [
      'w1566741590',
      'cityFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.92,
        parapet: 0.37,
        wall: red,
        base: 'brick:#9b624a',
        garageDoor: '#5c554e',
        canopy: 'none',
        frame: dark,
        walls: { 0: ['wsws', 's...'], 1: ['sF', '..'], 2: ['wPnW', 'GGdG'], 3: ['ws', '..'] },
        widths: { 2: [3.3, 3.3, 1.42, 3.3] },
      },
    ],
  ],
} satisfies StreetStudy
