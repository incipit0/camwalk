import type { StreetStudy } from '../streetStudies'
import { doors, gault, pale, red, white } from '../victoriaParkParts'

// Green's Road, the east side with Albert Mews and the garages at its end, and
// round the block the west side of Corona Road.
//
// Measured: eaves, ridges and flat roofs, from the Environment Agency 1 m
// height survey flown on 11 December 2019. It has no height for the garages.
//
// Seen: gault fronts of Green's Road with a red band under the eaves, one at
// the sills and one in line with the red heads, some heads painted white, two
// doors side by side and low brick garden walls, on a letting photograph of
// 2026: https://www.rightmove.co.uk/properties/174798674
// Low flat-roofed houses of buff brick with white fascias at the north end, on
// https://cambridgevictoriahomes.chessck.co.uk/Allotments
// Corona Road Nos. 11 to 15 with pairs of sashes, red arches and one slate
// roof on curved brackets over doors and windows, on a sale photograph of 2025:
// https://www.rightmove.co.uk/properties/158517350
// The Castle and Victoria Road conservation area appraisal of June 2012 has the
// same slate roof along the row, and new housing on the corner.
//
// Estimates: which row the photograph of 2026 shows, party lines, the colours
// of doors, both fronts of Albert Mews, the use of the long shed as garages and
// the whole of the two newer houses at the corner of Corona Road.
export default {
  tarmac: true,
  homes: [
    {
      type: 'redArchRow',
      wall: gault,
      stackWall: gault,
      lintel: red,
      band: red,
      bandAt: [2.5, 3.62],
      bandHigh: 0.16,
      dentil: red,
      cogged: 'none',
      heads: [2.42, 4.95],
      tall: [1.6, 1.5],
      lower: [[0.7, 0.98, 1]],
      upperWindows: [[0.7, 0.98, 1]],
      garden: 'wall',
      divider: 'wall',
      gardenWall: pale,
      paint: doors[0],
      outrigger: false,
      homes: [
        [
          'w162211015',
          'LRLR',
          {
            edge: 10,
            footway: 3.4,
            garden: 'paved',
            depth: 7.6,
            eaves: 5.7,
            ridge: 8,
            rear: [4.7, 6, 'gable'],
            each: {
              0: { paint: doors[3] },
              1: { lintel: white, paint: doors[1] },
              2: { paint: '#5b86b8' },
              3: { lintel: white, paint: doors[2] },
            },
          },
        ],
        [
          'w162211001',
          'R',
          {
            edge: 6,
            footway: 3.1,
            garden: 'paved',
            depth: 7.4,
            eaves: 5.2,
            ridge: 7.5,
            rear: [4.4, 5.6, 'gable'],
          },
        ],
        [
          'w176493199',
          'L',
          {
            edge: 4,
            footway: 3.1,
            garden: 'paved',
            depth: 7.4,
            eaves: 5.2,
            ridge: 7.5,
            rear: [4.4, 5.6, 'gable'],
            paint: doors[3],
          },
        ],
        [
          'w162250128',
          'LRLR',
          {
            edge: 10,
            garden: 'paved',
            depth: 7.4,
            eaves: 5.4,
            ridge: 7.5,
            rear: [4.5, 5.6, 'gable'],
            each: {
              0: { lintel: white, paint: doors[2] },
              2: { lintel: white, paint: doors[3] },
              3: { paint: '#5b86b8' },
            },
          },
        ],
        [
          'w176493200',
          'R',
          { edge: 4, garden: 'paved', depth: 7.6, eaves: 5.8, ridge: 8, rear: [4.5, 5.6, 'gable'] },
        ],
        [
          'w176493201',
          'L',
          {
            edge: 4,
            garden: 'paved',
            depth: 7.6,
            eaves: 5.8,
            ridge: 8,
            rear: [4.5, 5.6, 'gable'],
            paint: doors[2],
          },
        ],
        [
          'w176493202',
          'LRL',
          {
            edge: 6,
            garden: 'paved',
            depth: 7.6,
            eaves: 5.5,
            ridge: 7.9,
            rear: [4.6, 5.8, 'gable'],
            each: { 1: { lintel: white, paint: doors[3] }, 2: { lintel: white } },
          },
        ],
      ],
    },
    // Two floors under a flat roof at the end of the road, about 1970.
    {
      type: 'lowSemi',
      edge: 3,
      eaves: 5.25,
      ridge: 5.25,
      wall: pale,
      cover: 'felt:#6d706f',
      trim: '#e9e8e1',
      gutter: '#e9e8e1',
      parapet: 0,
      porch: 'canopy',
      hood: '#e4e2da',
      stack: 'none',
      garden: 'open',
      drive: 'none',
      plot: 3,
      road: 'w3994587',
      homes: [
        ['w369531410', 'L'],
        ['w369531409', 'R'],
        ['w369531408', 'R'],
      ],
    },
    // Corona Road, west side: ten houses in one outline.
    {
      type: 'roofedBayRow',
      road: 'w3994589',
      wall: gault,
      stackWall: gault,
      lintel: red,
      arch: 'segment',
      band: red,
      bandAt: [3.3],
      dentil: red,
      cogged: 'none',
      bay: { shape: 'square', wide: 2.7, out: 0.5, lights: 2, brick: gault, base: gault },
      gardenWall: 'brick:#8d6351',
      homes: [
        [
          'w162295178',
          'LRLRLRLRLR',
          {
            edge: 2,
            depth: 6.4,
            eaves: 5.5,
            ridge: 7.4,
            rear: [4.7, 5.6, 'gable'],
            paint: doors[0],
            each: {
              1: { paint: doors[2] },
              3: { paint: doors[3] },
              4: { paint: '#5b86b8' },
              5: { paint: doors[1] },
              7: { paint: '#5b86b8' },
              8: { paint: doors[2] },
            },
          },
        ],
      ],
    },
    {
      type: 'townHouse',
      road: 'w3994589',
      wall: pale,
      garden: 'wall',
      gardenWall: 'brick:#8d6351',
      homes: [['w162295182', 'LR', { edge: 0, floors: 3, eaves: 8.1, ridge: 9.5 }]],
    },
    // Rooms in a steep roof behind it, with the way in from the side.
    {
      type: 'infill',
      wall: pale,
      cover: 'slate:#66686c',
      garden: 'none',
      drive: 'none',
      lower: [
        [0.18, 1.2, 2],
        [0.82, 1.2, 2],
      ],
      upperWindows: [],
      dormers: [
        [0.22, 1.1, 2],
        [0.78, 1.1, 2],
      ],
      homes: [['w162295180', 'C', { edge: 3, eaves: 4.3, ridge: 8.2, road: 'w3994589' }]],
    },
  ],
  blocks: [
    // Two ranges on either side of a yard, buff brick under slates. The west end
    // of the longer one is rounded in the outline.
    [
      'w162250143',
      'courtFlats',
      {
        front: 7,
        floors: 2,
        eaves: 5.2,
        ridge: 8.3,
        wall: pale,
        cover: 'slate:#66686c',
        bands: [[2.7, 0.15, red]],
        lintel: red,
        bars: [{ edge: 9, deep: 5.8 }],
        walls: {
          7: ['wwwww', 'wDwDw'],
          8: ['.'],
          9: ['wswwsw'],
          10: ['w'],
          5: ['w'],
          2: ['w'],
          3: ['w'],
        },
      },
    ],
    [
      'w162250134',
      'courtFlats',
      {
        front: 3,
        floors: 2,
        eaves: 6.2,
        ridge: 8.6,
        wall: pale,
        cover: 'slate:#66686c',
        bands: [[2.9, 0.15, red]],
        lintel: red,
        bars: [{ edge: 8, deep: 4.9 }],
        walls: { 3: ['www', 'wDw'], 0: ['.'], 7: ['w'], 8: ['wwww'] },
      },
    ],
    [
      'w162211012',
      'store',
      { front: 3, eaves: 2.45, wall: gault, walls: { 3: ['GGGGGGGG'] }, garageDoor: '#5f6f6a' },
    ],
  ],
} satisfies StreetStudy
