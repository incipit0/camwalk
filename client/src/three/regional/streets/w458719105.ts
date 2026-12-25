import type { StreetStudy } from '../streetStudies'

// Lichfield Road estate, about 1970: the houses on the lawn at the north end
// of the path. The council's photograph shows the fronts of 68 and 66 and the
// middle of the row behind them: low store door, dark blue and red front doors
// with white frames, a wide window beside them, small windows under the eaves
// and no canopy.
// https://www.cambridge.gov.uk/lichfield-road-sheltered-housing-scheme
// Roofs, garden garages and stores come from the Environment Agency survey of
// 2022. Backs, garage doors and other door colours are estimates.
export default {
  homes: [
    // 56 at the north end, then the next two. The row goes on beyond this batch.
    {
      type: 'estateRow',
      edge: 0,
      depth: 7.6,
      wall: 'gault:#b3a187',
      cover: 'pantile:#453d3a',
      door: 3,
      lower: [
        [0.15, 0.7, 0],
        [0.775, 1.9, 3],
      ],
      upperWindows: [
        [0.12, 0.62, 1],
        [0.42, 0.55, 1],
        [0.845, 0.62, 1],
      ],
      walls: { left: {}, right: {} },
      homes: [
        [
          'w172664154',
          'L',
          {
            add: [
              {
                at: [-0.85, 2, 15, 19.3],
                wing: { eaves: 2.35, walls: { rear: { lower: [[0.5, 2.3, 0]] } } },
              },
            ],
          },
        ],
        [
          'w430531610',
          'L',
          {
            add: [
              {
                at: [2.85, 5.65, 15, 19.3],
                wing: { eaves: 2.35, walls: { rear: { lower: [[0.5, 2.3, 0]] } } },
              },
            ],
          },
        ],
        [
          'w430531618',
          'L',
          {
            add: [
              {
                at: [-0.5, 2.1, 15, 19.3],
                wing: { eaves: 2.35, walls: { rear: { lower: [[0.5, 2.3, 0]] } } },
              },
            ],
          },
        ],
      ],
    },
    // 68 and 66, against the flats. Low stores stand behind both.
    {
      type: 'estateRow',
      edge: 1,
      depth: 7.7,
      wall: 'gault:#b3a187',
      cover: 'pantile:#453d3a',
      lower: [
        [0.15, 0.7, 0],
        [0.75, 1.5, 2],
      ],
      upperWindows: [
        [0.12, 0.62, 1],
        [0.4, 0.55, 1],
        [0.79, 0.55, 1],
      ],
      walls: { left: {}, right: {} },
      homes: [
        ['w173047007', 'L', { door: 3, paint: '#2c3b4c', add: [{ at: [0.2, 3, 7.7, 9.7], wing: 2.4 }] }],
        ['w173047012', 'L', { door: 2.6, paint: '#7b2f38', add: [{ at: [0.1, 2.2, 7.7, 9.7], wing: 2.4 }] }],
      ],
    },
  ],
} satisfies StreetStudy
