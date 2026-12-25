import type { Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Seymour Street, 1B on the north side and 8 to 16 on the south. The almshouses
// have a model of their own and 1A is listed with 70 and 72 Vinery Road.
//
// Roofs come from the Environment Agency 1 m height survey of 2019 or 2020.
// 8A and 10 to 16: https://www.geograph.org.uk/photo/5914280 (21 September 2018).
// No photograph of 1B was found. It follows its type.

// Board fence round the rest of a plot.
const boards: Wing = {
  eaves: 1.85,
  wall: 'board:#84735c',
  cover: 'felt:#5d5a4c',
  walls: { front: {}, rear: {}, left: {}, right: {} },
}

export default {
  homes: [
    // North side.
    {
      type: 'lowBungalow',
      ridges: 'across',
      eaves: 2.4,
      ridge: 4.6,
      heads: [2.12, 2.12],
      garden: 'hedge',
      homes: [
        [
          'w484549826',
          'C',
          {
            edge: 3,
            porch: 'none',
            lower: [
              [0.2, 1.4, 2],
              [0.8, 1.4, 2],
            ],
          },
        ],
      ],
    },
    // South side. The outline of 8 is still that of the shop which stood here
    // until 2018. The survey shows the new pair 2 m wider to the east and 4.7 m
    // shorter, so its eastern half is an added part and a board fence closes the
    // rest of the old plot. The report on 18/1552/S73 (6 November 2019) describes
    // buff brick and a bay through both floors at each end.
    // https://democracy.cambridge.gov.uk/documents/s48053/181552S73%20-%20Report.pdf
    {
      type: 'infill',
      drive: 'front',
      homes: [
        [
          'w133625076',
          'L',
          {
            edge: 3,
            eaves: 5.9,
            ridge: 8.5,
            depth: 10.7,
            wall: 'gault:#c4b592',
            trim: '#544740',
            bay: { shape: 'square', storeys: 2, wide: 2, out: 0.5, top: 'flat', lights: 3 },
            upperWindows: [],
            add: [
              {
                at: [-4.5, 0, 0, 10.7],
                wing: {
                  eaves: 5.9,
                  ridge: 8.5,
                  roof: 'gable',
                  walls: {
                    front: { door: 0.8 },
                    left: { lower: [[0.3, 0.6, 1]] },
                    rear: { lower: [[0.5, 2.1, 3]], upper: [[0.5, 1.5, 2]] },
                  },
                },
              },
              {
                at: [-4.3, -2.3, -0.5, 0],
                wing: {
                  eaves: 5.8,
                  walls: { front: { lower: [[0.5, 1.7, 3]], upper: [[0.5, 1.7, 3]] }, left: {}, right: {} },
                },
              },
            ],
            side: boards,
            rear: boards,
          },
        ],
        // Yellow brick with red courses. A tiled canopy runs over the door and
        // the window beside it, here with the shallow bay the canopy needs.
        [
          'w133625077',
          'L',
          {
            edge: 1,
            eaves: 5.8,
            ridge: 8.1,
            wall: 'gault:#b89662',
            cover: 'concrete:#54483f',
            band: 'brick:#96594a',
            bandAt: [3.85],
            lintel: 'brick:#96594a',
            porch: 'lean',
            bay: { shape: 'square', storeys: 1, wide: 2.1, out: 0.3, top: 'flat', lights: 3, at: 0.4 },
            lower: [[0.8, 1.5, 3]],
            upperWindows: [
              [0.17, 1.2, 2],
              [0.47, 0.7, 1],
              [0.8, 1.5, 3],
            ],
          },
        ],
        // Flats in brown brick with brown windows under the same canopies.
        [
          'w133625083',
          'RL',
          {
            edge: 1,
            eaves: 5.6,
            ridge: 8,
            wall: 'gault:#8f785d',
            cover: 'concrete:#54483f',
            frame: '#4c3a2f',
            trim: '#43362d',
            paint: '#4c3a2f',
            garden: 'wall',
            porch: 'lean',
            bay: { shape: 'square', storeys: 1, wide: 2.1, out: 0.3, top: 'flat', lights: 3, at: 0.62 },
            lower: [],
            upperWindows: [[0.6, 2.1, 3]],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
