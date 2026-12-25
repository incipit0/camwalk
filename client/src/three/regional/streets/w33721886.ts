import type { StreetStudy } from '../streetStudies'

// Homes south of Madingley Road, on the gravel drive beyond Wilberforce Road, Cambridge.
// They stand behind trees, and no photograph of them is known.
// Outlines, storeys and the kind of each roof: OpenStreetMap. Eaves and ridges:
// Environment Agency 1 m lidar, December 2019.
// Estimated: brick, tiles, frames and every opening, after other houses of the road.
const brick = 'brick:#8b6452',
  tiles = 'plain:#6b4c40',
  frame = '#ece8de'

export default {
  blocks: [
    // House in an L around a drive
    [
      'w169843804',
      'councilFlats',
      {
        floors: 2,
        front: 4,
        eaves: 4.9,
        ridge: 7.6,
        roof: 'hip',
        wall: brick,
        cover: tiles,
        frame,
        bars: [
          { at: [0, 13.1, 0, 5.7], ridge: 7.2 },
          { at: [-2, 6.3, 0, 13.7] },
          { at: [0.5, 8.6, 7.5, 22.4] },
        ],
        walls: {
          4: ['W.w.W', 'W.d.W'],
          1: ['W', 'F'],
          3: ['W', 'F'],
          11: ['W.W', 'F.W'],
          9: ['w.w.w', 'w.s.w'],
          10: ['w', 'w'],
          5: ['w', 'W'],
          6: ['w.w', 'W.w'],
          0: ['.', '.'],
          2: ['.', '.'],
          7: ['w', 'w'],
          8: ['.', '.'],
        },
        paths: false,
      },
    ],
    // House with a wing towards the garden
    [
      'w169843788',
      'councilFlats',
      {
        floors: 2,
        front: 12,
        eaves: 6.2,
        ridge: 9.2,
        roof: 'hip',
        wall: brick,
        cover: tiles,
        frame,
        bars: [
          { at: [0, 9.1, 0, 20.7] },
          { at: [4.8, 11.8, 9.4, 20.7] },
          { at: [5, 24.6, 15.8, 23.4], eaves: 5.6, ridge: 8.4 },
        ],
        walls: {
          11: ['w.w.w.w', 'w.w.s.w'],
          12: ['w', 'd'],
          6: ['w.W.w', 'F.w.F'],
          7: ['W', 'F'],
          8: ['w.w.w', 'w.w.w'],
          10: ['w.w', 'W.w'],
          13: ['w', 'W'],
          0: ['.', '.'],
          1: ['w', 'w'],
          2: ['.', '.'],
          3: ['w', 'F'],
          4: ['.', '.'],
          5: ['.', '.'],
          9: ['.', '.'],
        },
        paths: false,
      },
    ],
    // Flats of three storeys, with a low gable at each end
    [
      'w169843797',
      'councilFlats',
      {
        front: 0,
        eaves: 8.3,
        ridge: 9.6,
        roof: 'gable',
        wall: 'brick:#957361',
        frame,
        walls: {
          0: ['W.w.w.W.w.w.W', 'W.w.w.W.w.w.W', 'W.D.w.W.w.D.W'],
          2: ['B.w.W.w.B.w.B', 'B.w.W.w.B.w.B', 'F.w.W.w.F.w.F'],
          1: ['.w.', '.w.', '.w.'],
          3: ['.w.', '.w.', '.w.'],
        },
      },
    ],
  ],
} satisfies StreetStudy
