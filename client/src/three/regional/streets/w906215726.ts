import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Gildenhowe at the footway through to Milne Gardens. The west-side row
// continues south of the crossing in w585442405. Follow its zinc profiles.
// Buff brick, folded roof, integral parking and enclosed backs to the park:
// https://www.onthemarket.com/details/17778159/ (built 2024)
// https://search.savills.com/je/en/property-detail/gbcarscas260266 (seen Dec 2026)
// Hill plans for the Trinity villa (Apr 2022) and eight apartments (Jun 2021):
// https://www.hill.co.uk/sites/default/files/2022-04/Knights%20Park%20The%20Villas%20Brochure_30069_%20FINAL_LR.pdf
// https://www.hill.co.uk/sites/default/files/2021-06/Knights%20Park%20Brochure%20-%20Gildenhowe%20Apartments.pdf
// The map gives three floors and the chamfer on the apartment building.
// No reliable height fit in the EA 2022 regional composite. Roof pitches,
// colours, garage positions, balcony bays and garden boundaries are estimates.

const park = {
  road: 'w585442405',
  edge: 0,
  eaves: 6.45,
  ridge: 9.95,
  floors: 2,
  knee: [2.75, 1.1],
  cover: 'zinc:#8b8680',
  parapet: 0,
  wall: 'brick:#c2b7a3',
  trim: '#746a5c',
  frame: '#4b433b',
  gutter: '#655f57',
  paint: '#59514a',
  dormerWall: 'zinc:#c2bdb1',
  dormers: [
    [0.27, 2.3, 2, 8.94, 2],
    [0.72, 2.65, 2, 8.94, 2],
  ],
  drive: 'full',
  paving: 'block',
  garden: 'paved',
  door: 3.85,
  porch: 'hood',
  hood: '#706354',
  lower: [
    [0.2, 2.25, 2],
    [0.758, 2.9, 0],
  ],
  upperWindows: [
    [0.25, 2.55, 2],
    [0.72, 2.8, 2],
  ],
  heads: [2.57, 5.85],
  tall: [2.43, 2.15],
  juliet: 'glass:#675845',
  patches: [[0.448, 1.43, 0.11, 2.49, 'zinc:#655747']],
  walls: {
    rear: {
      lower: [
        [0.26, 3.65, 3, 2.56, 2.45],
        [0.75, 3.48, 3, 2.56, 2.45],
      ],
      upper: [
        [0.25, 2.65, 2],
        [0.72, 2.85, 2],
      ],
    },
    left: {
      lower: [[0.42, 1.32, 1]],
      upper: [
        [0.42, 1.32, 1],
        [0.74, 1.46, 1],
      ],
    },
    right: {
      lower: [[0.66, 1.44, 1]],
      upper: [
        [0.29, 1.26, 1],
        [0.66, 1.44, 1],
      ],
    },
  },
  flatBacks: true,
} satisfies HomeChange

export default {
  homes: [
    // The last pair below the crossing, facing the dormers across the street.
    {
      type: 'cubeTown',
      ...park,
      depth: 11.65,
      ridgeAt: 4.25,
      fences: [
        ['rail', [0.04, 11.78], [0.04, 15.95], 1.02],
        ['rail', [0.04, 15.95], [3.74, 15.95], 1.02],
        ['rail', [4.96, 15.95], [8.65, 15.95], 1.02],
      ],
      homes: [
        ['w1127507062', 'R'],
        ['w1127507063', 'L'],
      ],
    },
    // The six houses across the path have shallower plans and wider drives.
    {
      type: 'cubeTown',
      ...park,
      depth: 10.88,
      ridgeAt: 5.44,
      wall: 'brick:#c7bba4',
      cover: 'zinc:#928b81',
      band: 'brick:#b1a58f',
      bandHigh: 0.16,
      bandAt: [3.06],
      fences: [
        ['rail', [0.04, 10.95], [0.04, 14.85], 1.04],
        ['rail', [0.04, 14.85], [3.56, 14.85], 1.04],
        ['rail', [4.82, 14.85], [8.43, 14.85], 1.04],
      ],
      homes: [
        ['w1127507050', 'R'],
        ['w1127507051', 'L'],
        ['w1127507052', 'R'],
        ['w1127507053', 'L'],
        ['w1127507054', 'R'],
        ['w1127507055', 'L'],
      ],
    },
    // First detached villa to the east of the corner building.
    {
      type: 'cubeTown',
      road: 'w585442404',
      edge: 3,
      eaves: 9.65,
      ridge: 9.65,
      parapet: 0.42,
      floors: 3,
      wall: 'brick:#d5c9b6',
      trim: '#887966',
      frame: '#514739',
      sill: '#695b4b',
      paint: '#5d5347',
      doorStyle: 'tall',
      sideLight: true,
      porch: 'recess',
      heads: [2.58, 5.76],
      tall: [2.44, 2.24],
      lower: [
        [0.18, 3.16, 3],
        [0.798, 3.42, 0],
      ],
      upperWindows: [
        [0.18, 3.16, 3],
        [0.49, 1.68, 1],
        [0.798, 3.27, 3],
      ],
      juliet: 'glass:#695b49',
      patches: [
        [0.497, 2.4, 0.11, 2.7, 'zinc:#7e684f'],
        [0.49, 1.97, 3.23, 8.91, 'zinc:#9d886b'],
      ],
      walls: {
        left: { upper: [[0.67, 1.1, 1, 5.74, 1.58]] },
        right: {
          lower: [[0.37, 1.3, 1]],
          upper: [
            [0.37, 1.3, 1],
            [0.72, 1.45, 1],
          ],
        },
        rear: {
          lower: [
            [0.24, 4.15, 3, 2.58, 2.47],
            [0.73, 4.4, 3, 2.58, 2.47],
          ],
          upper: [
            [0.2, 2.45, 2],
            [0.5, 1.9, 2],
            [0.79, 2.28, 2],
          ],
        },
      },
      garden: 'paved',
      paving: 'block',
      drive: 'full',
      flatBacks: true,
      homes: [['w993665362', 'C']],
    },
  ],
  blocks: [
    // The Gildenhowe Building. Keep the return and the angled corner, use
    // the slot in the south elevation for a recessed common stair and lobby.
    [
      'w993665363',
      'cityFlats',
      {
        front: 1,
        floors: 3,
        eaves: 9.7,
        ridge: 9.7,
        parapet: 0.4,
        overhang: 0.04,
        wall: 'brick:#d5c9b6',
        base: 'brick:#c2b299',
        cover: 'felt:#787568',
        frame: '#51483f',
        trim: '#766959',
        sill: '#706554',
        panel: 'zinc:#998367',
        slab: '#a99b86',
        rail: 'glass:#5e503f',
        balcony: [1.13],
        canopy: 'none',
        door: '#685644',
        head: 2.56,
        piers: 0.09,
        sizes: {
          F: [1.94, 2.38, 2],
          J: [2.2, 2.35, 2],
          w: [1.35, 1.81, 1],
          P: [1.6, 2.06, 2],
          D: [1.66, 2.42, 2],
        },
        walls: {
          0: ['wF', 'wF'],
          1: ['g', 'D'],
          2: ['n', 'L'],
          3: ['RF', 'FF'],
          4: ['wPwwP', 'wP.wP'],
          5: ['FJBPF', 'FJBPB', 'FFFPF'],
          6: ['JFRF', 'FFPF'],
          7: ['P', 'F'],
          8: ['RF', 'FF'],
        },
        widths: { 3: [1.34, 1], 5: [1, 1, 1.44, 0.88, 1.32], 6: [1, 1, 1.5, 1], 8: [1.38, 1] },
        finishes: { b: 'zinc:#92816a', t: 'brick:#c3b296' },
        clad: { 1: ['b'], 3: ['t.', '..'], 6: ['..t.', '..b.'], 7: ['b', '.'] },
        bands: [
          [3.04, 0.13, 'brick:#e1d6c5'],
          [6.2, 0.13, 'brick:#e1d6c5'],
          [9.49, 0.13, 'brick:#c5b7a0'],
        ],
        solar: 8,
      },
    ],
  ],
} satisfies StreetStudy
