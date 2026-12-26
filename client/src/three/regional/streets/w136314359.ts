import type { StreetStudy } from '../streetStudies'
import type { BlockOptions } from '../homeBlocks'

// Greengates Court, off Histon Road. The OSM map gives three storeys
// and fifteen flats in the inner block and identifies both cycle stores.
// Cambridge 2000, June 2023, shows the three-block development.
// https://www.cambridge2000.com/cambridge2000/html/2023/P6033250o.html
// The two-storey exterior, red brick, vertical grey cladding, dark frames
// and recessed glass balcony are based on Gray & Toynbee's Greengates
// Court letting brochure, undated, checked on 26 December 2026.
// https://alto3-alto-media.s3.amazonaws.com/Hc9BvD_P1m36BO2-QHtP1xHU5mI/SqgNf124z7v6SQ83kYcFM5BNnPE/Brochure/%5B0%5D/Ktt9oJaeI0-XtAeeToH4fQ.pdf
// No reliable roof samples. Heights and window groups, assignment of
// cladding to each wing and the cycle store doors are estimates.

const court: BlockOptions = {
  floors: 2,
  eaves: 5.95,
  ridge: 5.95,
  parapet: 0.24,
  roof: 'flat',
  cover: 'felt:#50575c',
  wall: 'brick:#a3634b',
  upper: 'zinc:#a5abae',
  frame: '#3b4348',
  trim: '#777f82',
  door: '#40484c',
  slab: '#555e63',
  sill: '#525a5e',
  panel: 'zinc:#7a8389',
  rail: 'glass',
  canopy: 'slab',
  pitch: 3.25,
  usual: ['wF', 'ww'],
  sizes: { F: [1.6, 2.12, 2], W: [2.05, 1.54, 2] },
}
const cycles: BlockOptions = {
  eaves: 2.5,
  ridge: 2.5,
  cover: 'felt:#4b5052',
  wall: 'plank:#8c7962',
  door: '#5a6163',
}
export default {
  blocks: [
    // The stepped blocks face the paved spur. Keep the small facets blank.
    [
      'w925220873',
      'cityFlats',
      {
        ...court,
        front: 6,
        floors: 3,
        eaves: 8.8,
        ridge: 8.8,
        // The paved spur runs at an angle to the two recessed doors.
        // End each run just inside its edge on the OSM plan.
        paths: [
          [
            [5.544, -0.35],
            [5.544, -2.58],
          ],
        ],
        walls: {
          0: ['Ww'],
          1: ['.'],
          2: ['n'],
          3: ['F'],
          4: ['.'],
          5: ['FRw', 'FFw'],
          6: ['Wgw', 'WDw'],
          7: ['wRF', 'www'],
          8: ['n'],
          9: ['FwwF', 'WwWw'],
          10: ['wFwRFw', 'wFwFFw'],
        },
        widths: { 6: [1.3, 0.85, 1] },
        clad: { 6: ['.a.'] },
        finishes: { a: 'zinc:#70797d' },
      },
    ],
    ['w953822580', 'store', { ...cycles, front: 1, walls: { 1: ['L'], 2: ['LLL'] } }],
    [
      'w1062481396',
      'cityFlats',
      {
        ...court,
        front: 7,
        paths: [
          [
            [4.622, -0.35],
            [4.622, -1.79],
          ],
        ],
        walls: {
          0: ['wF'],
          1: ['.'],
          2: ['n'],
          3: ['.'],
          4: ['.'],
          5: ['w'],
          6: ['RFw', 'FFw'],
          7: ['WgnF', 'WDwF'],
          8: ['wFR', 'wFW'],
          9: ['n'],
          10: ['.'],
          11: ['.'],
          12: ['ww'],
          13: ['.'],
          14: ['wW'],
          15: ['WwFwwRF', 'WwFwwFF'],
        },
        widths: { 7: [1.15, 0.8, 0.8, 1.25] },
        clad: { 7: ['.a..'] },
        finishes: { a: 'zinc:#747c81' },
      },
    ],
    ['w1177110439', 'store', { ...cycles, front: 0, walls: { 0: ['L'] } }],
    // The outer block follows the bend at the entrance.
    [
      'w1062481397',
      'cityFlats',
      {
        ...court,
        front: 3,
        walls: {
          0: ['wFRwFWR', 'wFFwFWW'],
          1: ['.'],
          2: ['.'],
          3: ['gW', 'DW'],
          4: ['.'],
          5: ['nPw'],
          6: ['wRwWwFR', 'wFwWwFW'],
          7: ['wFwWw', 'wFwWw'],
        },
      },
    ],
  ],
  // The houses behind the court turn towards Nursery Walk. It belongs to
  // the next batch. The local EPC records suggest the 1980s to early 1990s.
  // https://www.streetdossier.com/streets/nursery-walk-cambridge/
  // OSM addresses and EA 1 m regional survey (local flight date unknown).
  // Estimated door sides, court approaches, brickwork and garden edges.
  homes: [
    {
      type: 'buffHouse',
      road: 'w4076084',
      edge: 3,
      eaves: 5.7,
      ridge: 7.5,
      cover: 'concrete:#66554b',
      wall: 'gault:#b79c74',
      garden: 'beds',
      paving: 'block',
      drive: 'none',
      roof: 'hip',
      homes: [
        ['w161828241', 'R', { paint: '#415141', plot: 3.4, depth: 6.2, rear: 2.5 }],
        [
          'w161828230',
          'L',
          { edge: 5, paint: '#3f3832', eaves: 5.7, ridge: 7.2, plot: 3.05, depth: 7.1, rear: 2.5 },
        ],
        [
          'w161828232',
          'L',
          { edge: 6, paint: '#364c5d', eaves: 5.6, ridge: 7.5, plot: 2.9, depth: 8, rear: 2.55 },
        ],
      ],
    },
    {
      type: 'leanPorch',
      road: 'w4076084',
      edge: 3,
      eaves: 5.55,
      ridge: 7.5,
      cover: 'concrete:#644e43',
      wall: 'gault:#bc9e77',
      garden: 'paved',
      drive: 'none',
      paving: 'block',
      rear: 2.55,
      homes: [
        ['w161828234', 'L', { paint: '#28404b', eaves: 5.8, ridge: 7.6 }],
        ['w161828236', 'R', { paint: '#4a352e', eaves: 5.4, ridge: 7.6 }],
        ['w161828231', 'L', { edge: 5, paint: '#345346', eaves: 5.5, ridge: 7.3 }],
      ],
    },
  ],
} satisfies StreetStudy
