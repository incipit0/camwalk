import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Lawrence Weaver Road at the NIAB turn. BDW1 photographs (March 2021,
// p 9) show yellow brick, grey pitched roofs, black metalwork, beds and
// separate parking behind. The spurs of w924137248 reach the rear doors.
// https://www.cambridge.gov.uk/media/9161/north-west-and-west-community-forum-2021-03-17-darwin-green-update-1.pdf#page=9
// Heights follow the 2022 EA 1 m composite. Details of stair glazing,
// rails, recesses and PV are estimates. The four smaller
// ranges share a language but step with the change in road direction.
const stock: BlockOptions = {
  front: 0,
  wall: 'gault:#cfb586',
  base: 'gault:#b4966e',
  roof: 'gable',
  parapet: 0,
  eaves: 12.1,
  ridge: 13.95,
  overhang: 0.25,
  cover: 'slate:#5c5e60',
  trim: '#565657',
  frame: '#404343',
  panel: 'zinc:#565c5e',
  rail: '#303335',
  slab: '#45494a',
  balcony: [1.28],
  finishes: { s: 'zinc:#51595c' },
  sizes: { F: [1.25, 2.14, 1], W: [1.85, 1.6, 2] },
  bands: [[2.95, 0.17, 'gault:#d6bf9a']],
}

export default {
  // The cycle lanes, trees and lamps follow the wider kerbs in places/lawrenceWeaver.
  tarmac: true,
  blocks: [
    // Hawking, with two set-back stairs between three paired wings.
    [
      'w693642743',
      'cityFlats',
      {
        ...stock,
        ridge: 13.9,
        bars: [
          { edge: 0, deep: 9, more: [0.12, 0.2] },
          { edge: 2, deep: 5.4, roof: 'flat', cover: 'felt' },
          { edge: 4, deep: 9, more: [0.1, 0.12] },
          { edge: 6, deep: 5.75, roof: 'flat', cover: 'felt' },
          { edge: 8, deep: 9, more: [0.1, 0.1] },
        ],
        walls: {
          0: ['BFFw', 'FFFw'],
          2: ['gg', 'Dw'],
          4: ['wBBw', 'wFFw'],
          6: ['gg', 'wD'],
          8: ['wFFB', 'wFFF'],
          9: ['wJW', 'wFW'],
          10: ['PwwP'],
          12: ['gg', 'LD'],
          14: ['wwww'],
          16: ['gg', 'DL'],
          18: ['PwwP'],
          19: ['WJw', 'WFw'],
        },
        clad: { 2: ['s'], 6: ['s'], 12: ['s'], 16: ['s'] },
        usual: ['.'],
        // Meet the side of w924137248 just before its square end.
        // A straight approach to the head would miss the paving.
        mitrePaths: true,
        paths: [
          [
            [11.42, 2.73],
            [11.42, -8.77],
          ],
          [
            [29.56, 2.21],
            [29.56, -9.19],
          ],
          [
            [26.8, 8.38],
            [26.8, 14.5],
          ],
          [
            [14.01, 8.39],
            [14.01, 11.26],
            [19.73, 13.91],
            [19.79, 14.9],
          ],
        ],
        fences: [
          ['rail', [0.3, -2.6], [9.9, -2.6], 0.85, '#3c4042'],
          ['beds', [16, -2.3], [24.7, -2.3], 0.61],
          ['rail', [31.3, -2.6], [40.9, -2.6], 0.85, '#3c4042'],
        ],
      },
    ],
    // Newton and Darwin. Follow the slight bend between the end walls
    // instead of stretching a single rectangular roof across the site.
    [
      'w693642742',
      'cityFlats',
      {
        ...stock,
        ridge: 13.9,
        wall: 'gault:#c8ae80',
        bars: [
          { edge: 0, deep: 9.45 },
          { edge: 2, deep: 6.2, roof: 'flat', cover: 'felt' },
          { edge: 4, deep: 9.44 },
        ],
        walls: {
          0: ['BFFw', 'FFFw'],
          2: ['gg', 'wD'],
          4: ['wFFB', 'wFFF'],
          5: ['wJw', 'wFw'],
          6: ['PwwP'],
          8: ['gg', 'DL'],
          10: ['PwwP'],
          11: ['WwW'],
        },
        usual: ['.'],
        clad: { 2: ['s'], 8: ['s'] },
        fences: [
          ['beds', [0.6, -2.3], [9.9, -2.3], 0.65],
          ['rail', [15.6, -2.4], [25.3, -2.6], 0.8, '#383f42'],
        ],
      },
    ],
    [
      'w860344358',
      'cityFlats',
      {
        ...stock,
        ridge: 14,
        bars: [
          { edge: 0, deep: 9.45 },
          { edge: 2, deep: 6.76, roof: 'flat', cover: 'felt' },
          { edge: 4, deep: 9.4 },
        ],
        walls: {
          0: ['wBFw', 'wFFw'],
          2: ['gg', 'Dw'],
          4: ['wFBw', 'wFFw'],
          5: ['WwW'],
          6: ['FwwP'],
          8: ['gg', 'LD'],
          10: ['PwwF'],
          11: ['wJw', 'wFw'],
        },
        usual: ['.'],
        clad: { 2: ['s'], 8: ['s'] },
        fences: [
          ['rail', [0.6, -2.4], [9.9, -2.4], 0.82, '#373c3d'],
          ['beds', [15.6, -2.1], [25.1, -2.1], 0.62],
        ],
      },
    ],
    // The last range is less deeply recessed at the Falmouth junction.
    [
      'w693642732',
      'cityFlats',
      {
        ...stock,
        eaves: 12.2,
        ridge: 14.1,
        wall: 'gault:#c5a478',
        bars: [
          { edge: 0, deep: 9.42 },
          { edge: 2, deep: 8.2, roof: 'flat', cover: 'felt' },
          { edge: 4, deep: 9.35 },
        ],
        walls: {
          0: ['BFFw', 'FFFw'],
          2: ['ngn', 'wDw'],
          4: ['wFB', 'wFF'],
          5: ['JwW', 'FwW'],
          6: ['wwP'],
          8: ['wgw', 'LDw'],
          10: ['PwwF'],
          11: ['Www'],
        },
        usual: ['.'],
        clad: { 2: ['.s.'] },
        solar: 6,
        // The rear stair is beyond the blind end of w1196778708.
        // Turn back to meet its paving just before the road ends.
        mitrePaths: true,
        paths: [
          [
            [13.58, 0.57],
            [13.58, -7.98],
          ],
          [
            [13.51, 9.3],
            [13.51, 10.1],
            [11.7, 11.9],
            [11.7, 12.66],
          ],
        ],
        fences: [
          ['beds', [0.7, -2.1], [9.2, -2.1], 0.6],
          ['beds', [17.8, -2.1], [25.3, -2.1], 0.6],
        ],
      },
    ],
    // Opposite corner. Three floors wrap back into Falmouth Avenue.
    // Two service ways pass under the wings. Centre the openings on
    // w1145450141 and w1145450144 and break the rail across the drives.
    [
      'w693642729',
      'cityFlats',
      {
        ...stock,
        front: 4,
        floors: 3,
        eaves: 9.1,
        ridge: 12.3,
        wall: 'brick:#a86f57',
        bars: [
          { edge: 4, deep: 8.7 },
          { edge: 3, deep: 12.4 },
        ],
        walls: {
          0: ['wwPwwgPww', 'wwPwwDPww'],
          1: ['wPwwwgPwww', 'wPwwwDPwww'],
          2: ['wFJw', 'wFFw'],
          3: ['wFBwJwgFwwBFw', 'wFFTFwDFwwFFw'],
          4: ['BFwJwgFFwBFwJ', 'FFwFwDFFTFFwF'],
          5: ['wFB', 'wFF'],
        },
        widths: {
          3: [3, 3, 3, 4.2, 3, 3, 3, 3, 2.9, 2.9, 2.9, 2.9, 3],
          4: [3.22, 3.22, 3.22, 3.22, 3.22, 3.22, 3.22, 3.22, 4.4, 2.8, 2.8, 2.8, 2.8],
        },
        sizes: { ...stock.sizes, T: [3.74, 2.72, 0] },
        solar: 10,
        mitrePaths: true,
        paths: [
          [
            [17.72, -0.25],
            [17.72, -5.69],
          ],
          [
            [-0.25, 19.16],
            [-4.63, 19.16],
          ],
          [
            [23.51, 8.85],
            [23.51, 11.43],
            [26.36, 11.43],
          ],
          [
            // The door is less than a metre from the edge of the
            // drive. Turn onto it clear of the opening under the flats.
            [12.46, 25.78],
            [14.3, 25.78],
            [14.31, 26.67],
          ],
        ],
        fences: [
          ['beds', [1, -2.25], [11.25, -2.25], 0.58],
          ['rail', [21, -2.4], [25.3, -2.4], 0.84, '#3c3f42'],
          ['rail', [30.7, -2.4], [40, -2.4], 0.84, '#3c3f42'],
        ],
      },
    ],
  ],
} satisfies StreetStudy
