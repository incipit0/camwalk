import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Riverside between the private cul-de-sac and the common. The 2005 planning
// report gives five gault and slate houses, the flat roof on their west, and
// the new pitched roof over the 1960s flats east of Stanley Road. The 2011
// appraisal identifies the white balconies and the little red-dressed row of
// three. Savills' Water View cover shows two-storey glazing, glass balconies,
// broad eaves, dark frames and hedges. Roof ranges from EA's 2022 composite.
// https://democracy.cambridge.gov.uk/Data/East%20Area%20Committee/20050512/Agenda/Item%205%20-%20Planning%20Applications.pdf#page=23
// https://democracy.cambridge.gov.uk/documents/s6065/Riverside%20CA%20Appendix%202%20-%20Appraisal.pdf#page=16
// https://assets.savills.com/properties/GBCARSCAS190236/CAS190236_CAS19003278.PDF#page=1
// Estimates: exact slopes, bay and stair spacing, entrance sides, garden
// limits, lamp positions and colours. No resident or tenant names.
const glass = {
  front: 0,
  floors: 4,
  roof: 'mono',
  wall: 'render:#e2dcd0',
  base: 'brick:#826650',
  cover: 'zinc:#535961',
  overhang: 0.46,
  trim: '#43454a',
  gutter: '#444445',
  rail: 'glass',
  balcony: [1.5],
  slab: '#50545a',
  frame: '#3e4348',
  door: '#344245',
  sizes: { B: [2.94, 2.4, 3], F: [1.77, 2.32, 2] },
  head: 2.39,
  bands: [[5.6, 0.18, 'zinc:#616368']],
  usual: ['.'],
  canopy: 'slab',
} satisfies BlockOptions
const waterFront = {
  2: ['X', 'X', 'B', 'X'],
  4: ['B', 'X', 'X', 'X'],
}
export default {
  tarmac: true,
  posts: [
    [1, 1, 20, 'lamp'],
    [2, 1, 12, 'lamp'],
    [4, 1, 9, 'lamp'],
    [5, 1, 21, 'lamp'],
  ],
  blocks: [
    // The drive w839847053 runs under the first building all the way to
    // w839847052. Only the recessed riverside bay receives the far opening.
    [
      'w839847054',
      'slopeFlats',
      {
        ...glass,
        eaves: 11,
        ridge: 13.8,
        ground: 3.08,
        sizes: { ...glass.sizes, T: [4.12, 2.76, 0] },
        walls: {
          0: ['Wgw', 'T.D'],
          2: ['B', 'X', 'B', 'X'],
          4: ['XX', 'XX', 'XX', '..'],
          5: ['wFnwwF', 'wFswwF'],
        },
        widths: { 0: [6.04, 1.45, 2.29] },
        // Keep the foot of the flags on the drive beside the passage.
        paths: [
          [
            [8.63, -0.35],
            [8.63, -8.02],
          ],
        ],
        fences: [
          ['hedge', [5.62, 26.5], [11.65, 26.2], 1.21],
          ['beds', [6.26, 24.65], [10.55, 24.63], 0.68],
        ],
      },
    ],
    [
      'w839847055',
      'slopeFlats',
      {
        ...glass,
        eaves: 11.9,
        ridge: 13.9,
        walls: { ...waterFront, 0: ['Wgw', 'WDL'] },
        fences: [
          ['hedge', [1.18, 26.02], [11.06, 25.19], 1.17],
          ['beds', [1.6, 24.64], [4.9, 24.4], 0.7],
        ],
      },
    ],
    [
      'w839847056',
      'slopeFlats',
      {
        ...glass,
        eaves: 12.1,
        ridge: 13.7,
        walls: { ...waterFront, 0: ['wgW', 'LDW'] },
        fences: [
          ['hedge', [-0.06, 23.52], [9.23, 23.85], 1.16],
          ['beds', [4.06, 22.12], [7.47, 22.24], 0.67],
        ],
      },
    ],
    [
      'w839847057',
      'slopeFlats',
      {
        ...glass,
        eaves: 10.8,
        ridge: 13.7,
        walls: {
          0: ['gw', 'DW'],
          2: ['n', 'L'],
          3: ['..n.w', '..s.w'],
          4: ['X', 'B', 'X', 'X'],
          6: ['B', 'X', 'B', 'X'],
        },
        fences: [
          ['hedge', [0, 21.6], [9.23, 22.51], 1.09],
          ['beds', [0.92, 19.42], [4.8, 19.86], 0.63],
        ],
      },
    ],
    // Riverside House. The return path leads to the stair on the garden side.
    [
      'w135995127',
      'councilFlats',
      {
        front: 2,
        roof: 'flat',
        eaves: 8.5,
        ridge: 8.5,
        parapet: 0.19,
        cover: 'felt:#626365',
        wall: 'brick:#a96e4b',
        trim: '#e2dfd6',
        slab: '#dad6c9',
        rail: '#eeeeea',
        walls: { 2: ['WBWWBW', 'WFWWFW'], 0: ['wsWgWsw', 'wsWDWsw'], 1: ['sn'], 3: ['.'] },
        paths: [
          [
            [8.68, 10.1],
            [8.64, 14.06],
          ],
        ], // to the bend of footway w135996168
        fences: [['hedge', [0.8, -5.34], [16.52, -4.95], 0.91]],
      },
    ],
    // Stourbridge House. Keep the wide riverside balconies on edge 2,
    // with shared entrances and little stair lights beside the rear drive.
    [
      'w56428977',
      'councilFlats',
      {
        front: 2,
        roof: 'gable',
        ridges: 'along',
        eaves: 8,
        ridge: 10.8,
        wall: 'gault:#b49870',
        cover: 'concrete:#61524b',
        rail: '#f1eee6',
        slab: '#e4e1d6',
        trim: '#e6e4db',
        balcony: [1.31],
        canopy: 'slab',
        walls: { 2: ['WBWWBWWBW', 'WFWWFWWFW'], 0: ['WgWwWgWW', 'WDWwWDWW'], 1: ['sn'], 3: ['nWn'] },
        mitrePaths: true,
        paths: [
          [
            [20.19, 12.37],
            [20.22, 13.52],
          ],
          [
            [8.14, 12.67],
            [8.2, 15.94],
            [9.75, 15.78],
          ],
        ],
        fences: [
          ['beds', [1.3, -2.23], [7.6, -2.49], 0.57],
          ['hedge', [12.8, -2.88], [21.7, -3.3], 0.85],
        ],
      },
    ],
  ],
  homes: [
    {
      type: 'lintelRow',
      edge: 2,
      wall: 'gault:#b3a17f',
      eaves: 5.61,
      ridge: 7.85,
      cover: 'slate:#575c60',
      garden: 'wall',
      gardenWall: 'gault:#ac9a75',
      divider: 'wall',
      drive: 'none',
      paving: 'tiles',
      panes: [2, 1],
      outrigger: { two: 2.32, one: 1.85 },
      homes: [
        [
          'w135995130',
          'RLRLR',
          {
            each: {
              0: { paint: '#354d49' },
              1: { paint: '#43474f' },
              2: { paint: '#833e33' },
              3: { paint: '#3b5261' },
              4: { paint: '#284339' },
            },
          },
        ],
      ],
    },
    {
      type: 'redArchRow',
      edge: 2,
      eaves: 5.3,
      ridge: 8.2,
      wall: 'gault:#bba984',
      cover: 'slate:#5c6268',
      dentil: 'brick:#a04d3d',
      heads: [2.32, 4.71],
      garden: 'wall',
      gardenWall: 'brick:#945640',
      divider: 'wall',
      paving: 'tiles',
      drive: 'none',
      homes: [
        [
          'w135995129',
          'LRL',
          { each: { 0: { paint: '#273849' }, 1: { paint: '#752f29' }, 2: { paint: '#395443' } } },
        ],
      ],
    },
  ],
} satisfies StreetStudy
