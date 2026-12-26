import type { StreetStudy } from '../streetStudies'
import type { HomeChange } from '../homeTypes'

// Wedgewood Avenue, end plots across from the park footpath.
// Darwin Green BDW2 committee pack, 20 July 2022, pp. 4, 10 and §13.16
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
// The narrower plans have side garages on the OSM outlines. The last
// detached house turns its ridge along the street. Heights estimated
// from the drawings. Brick tone, exact openings and planting inferred.
const road = 'w1523589389'
const narrow = {
  road,
  eaves: 5.6,
  ridge: 8.45,
  ridges: 'each',
  wall: 'gault:#d4bd96',
  cover: 'slate:#59575a',
  flatBacks: true,
  frame: '#41474b',
  door: 1.33,
  doorStyle: 'tall',
  sideLight: true,
  porch: 'hood',
  hood: '#494e50',
  upperWindows: [
    [0.28, 1.16, 2],
    [0.71, 1.39, 2],
  ],
  lower: [[0.71, 1.72, 2]],
  side: { eaves: 2.6, ridge: 3.74, roof: 'cross', garage: true, paint: '#575e61' },
  paving: 'block',
  garden: 'beds',
  drive: 'side',
} satisfies HomeChange
export default {
  homes: [
    {
      type: 'flushRow',
      ...narrow,
      edge: 4,
      homes: [
        [
          'w1583630284',
          'L',
          {
            paint: '#374f55',
            walls: {
              right: {
                lower: [
                  [0.3, 1.4, 2],
                  [0.66, 0.86, 1],
                ],
                upper: [
                  [0.3, 1.4, 2],
                  [0.66, 0.86, 1],
                ],
              },
            },
          },
        ],
      ],
    },
    {
      type: 'flushRow',
      ...narrow,
      edge: 4,
      homes: [
        ['w1583630295', 'R', { paint: '#4c5353' }],
        ['w1583630291', 'R', { paint: '#6c4b40' }],
        ['w1583630289', 'L', { edge: 2, paint: '#6c4b40', drive: 'none', depth: 10.32, rear: 2.85 }],
      ],
    },
    {
      type: 'flushRow',
      road,
      edge: 6,
      eaves: 5.5,
      ridge: 8.32,
      depth: 7.38,
      flatBacks: true,
      wall: 'brick:#ad6852',
      cover: 'plain:#975d45',
      crest: '#8e553e',
      frame: '#444748',
      porch: 'hood',
      hood: '#494e50',
      doorStyle: 'tall',
      sideLight: true,
      lower: [
        [0.19, 1.97, 3, 2.25, 1.8],
        [0.82, 1.35, 2],
      ],
      upperWindows: [
        [0.2, 1.35, 2],
        [0.5, 0.76, 1, 4.95, 1.01],
        [0.81, 1.34, 2],
      ],
      garden: 'beds',
      drive: 'side',
      paving: 'block',
      // The carriageway ends partway across the front on OSM.
      // Finish at the same distance behind the kerb as the next plot.
      plot: 1.4,
      homes: [['w1583630281', 'C', { paint: '#384e4d', rear: [5.02, 6.68, 'gable'] }]],
    },
  ],
} satisfies StreetStudy
