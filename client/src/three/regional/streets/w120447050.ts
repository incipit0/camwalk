import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Signet Court. Two courts of buff-brick offices with dark metal frames,
// doors to one side and pitched roofs. Use the OSM levels and EA composite
// 2022 heights, including the taller corner and the three-storey eastern
// range above the drive. Only the buildings in the northern batch.
// 2017 directions and photograph, and unit 1 particulars seen Dec 2026.
// https://www.wavefx.co.uk/download/wavefx_map.pdf#page=1
// https://media.rightmove.co.uk/292k/291920/164691914/291920_4304FH_DOC_00_0000.pdf#page=2
// Estimate the internal divisions, roof intersections and planting. The
// drive w273502118 runs beneath the offices from Swann's Road.
const office = {
  floors: 2,
  front: 0,
  wall: 'gault:#bd9b70',
  roof: 'gable',
  cover: 'concrete:#564740',
  frame: '#393a38',
  trim: '#51423d',
  door: '#30383d',
  gutter: '#343639',
  sill: '#8c7560',
  glazing: 'top',
  canopy: 'hood',
  lintel: 'brick:#92513b',
  sizes: { W: [2.25, 1.44, 3], w: [1.29, 1.42, 2] },
  bands: [[2.96, 0.15, 'brick:#91523e']],
} satisfies BlockOptions

const north = {
  ...office,
  levels: [9.88, 12.04],
  ridges: 'along',
} satisfies BlockOptions

export default {
  blocks: [
    // Short two-storey offices, with the doors onto the court rather than
    // the rear service lane. Leave the two long party walls blank.
    [
      'w296886729',
      'store',
      { ...north, walls: { 0: ['Ww', 'WD'], 4: ['wWwW'], 2: ['W'], 3: ['n'] }, widths: { 0: [3.15, 2.23] } },
    ],
    ['w296886728', 'store', { ...north, walls: { 0: ['Ww', 'WD'], 2: ['Wn'] }, widths: { 0: [3.15, 2.23] } }],
    [
      'w296886015',
      'store',
      { ...north, walls: { 0: ['wW', 'DW'], 1: ['wWwwW'], 2: ['Wn'] }, widths: { 0: [2.15, 3.04] } },
    ],
    // The chamfer at the turn and the high corner beyond. The narrow
    // eastern end drops a storey and has the lower ridge in the survey.
    [
      'w296886730',
      'store',
      {
        ...office,
        eaves: 6.1,
        ridge: 8.9,
        walls: { 0: ['Wn', 'Wd'], 2: ['n'], 3: ['WwWw', 'WwWD'], 4: ['s'], 6: ['W'] },
      },
    ],
    [
      'w296903515',
      'store',
      {
        ...office,
        eaves: 6.2,
        ridge: 10.6,
        roofLights: 6.3,
        front: 3,
        walls: { 0: ['W'], 1: ['n', 'd'], 3: ['wW'], 4: ['.'] },
      },
    ],
    [
      'w296893441',
      'store',
      {
        ...office,
        floors: 3,
        front: 4,
        eaves: 9.3,
        ridge: 12.4,
        roof: 'hip',
        walls: { 0: ['.'], 1: ['s'], 2: ['.'], 3: ['WwWwWw'], 4: ['wWwgWw', 'wWwDWw'] },
        bands: [
          [3.07, 0.17, 'brick:#925136'],
          [6.17, 0.14, 'brick:#925136'],
        ],
        paths: [
          [
            [10.33, -0.18],
            [10.33, -1.19],
          ],
        ],
      },
    ],
    // The crossing is near the short return. With 2.45 m to its axis on
    // edge 1 both cheeks emerge on edge 13 before the next projection.
    // At the other end OSM w1304923077 is a footway through the building.
    // The mapped line turns in from edge 5 and hugs the party wall. Carry
    // its long leg straight to the court on edge 4, about 5.7 m past that
    // turn. The first bay of edge 6 leaves a 1.56 m clear passage.
    [
      'w171931900',
      'store',
      {
        ...office,
        floors: 3,
        front: 1,
        ground: 3.44,
        eaves: 8.3,
        ridge: 10.9,
        head: 2.12,
        bars: [
          { at: [-6.86, 17.34, 0, 13.06] },
          { at: [-6.86, 0.06, -3.76, 8.82], ridge: 10.42 },
          { at: [4.81, 17.08, 6.91, 14.98], ridge: 10.25 },
          { at: [17.05, 36.56, -2.34, 12.88], ridge: 10.84 },
          { at: [35.54, 49.08, -5.8, 8.52], ridge: 10.75 },
        ],
        sizes: { T: [4.34, 3.18, 0], W: [2.28, 1.38, 3], w: [1.43, 1.37, 2] },
        bands: [
          [3.43, 0.15, 'brick:#92543d'],
          [5.89, 0.16, 'brick:#92543d'],
        ],
        walls: {
          0: ['w'],
          1: ['WwWWw', 'TwWDw'],
          2: ['n'],
          3: ['WwwWwwW', 'WwdWwdW'],
          4: ['W', '.'],
          5: ['wWwWw', 'wW...', '.....'],
          6: ['wWWwW', 'TWWwW'],
          7: ['wWgWw', 'wWDWw'],
          8: ['Wn'],
          9: ['WwWwWwW', 'WwWwWdW'],
          10: ['.'],
          11: ['wWwWw', 'wWDWw'],
          12: ['.'],
          13: ['wWWw', '..Ww'],
          14: ['WwWwWW'],
          15: ['Ww'],
        },
        widths: { 1: [4.9, 3.13, 3.13, 3.13, 3], 6: [1.9, 3.1, 3.1, 3.1, 3.1] },
      },
    ],
  ],
} satisfies StreetStudy
