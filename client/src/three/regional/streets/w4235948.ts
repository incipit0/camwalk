import type { StreetStudy } from '../streetStudies'

// Hulatt Road, north end. Pairs of small gabled brick houses, late twentieth
// century infill by the caption of the photographs, 200 to 330 m beyond the
// walk.
//
// The roofs, the steps between the pairs and the parts in front and behind come
// from the Environment Agency 1 m height survey flown on 11 December 2019. It
// lies about 1 m west and 2.5 m south of the outlines here, and its roofs are
// up to 1 m shallower. No photograph shows these houses. The red brick, brown
// tiles, pale boards and tiled porches follow the south part of the estate:
// https://www.geograph.org.uk/photo/6674518 (November 2020)
// https://www.geograph.org.uk/photo/7644136 (November 2023)
// Doors at the outer ends of the pairs are an estimate. So are those beside the
// party wall in the taller pair, w174281763 and w177484414.
const brick = 'brick:#a5644c'
const tiles = 'concrete:#69503f'

// Tiled garage in front of the outer half of a taller house, 2 m deep.
const garage = (from: number) => ({
  at: [from, from + 3.3, -2, 0] as [number, number, number, number],
  wing: { eaves: 2.4, ridge: 3.6, garage: true },
})

export default {
  homes: [
    // Three pairs along the street, each further west than the one before.
    {
      type: 'steppedRow',
      edge: 2,
      eaves: 5.3,
      ridge: 6.9,
      depth: 8,
      wall: brick,
      cover: tiles,
      homes: [
        ['w174281727', 'L'],
        ['w177484436', 'R'],
        ['w174281767', 'L'],
        ['w177484434', 'R'],
        ['w174281725', 'L'],
        ['w177484433', 'R'],
      ],
    },
    // The taller pair at the north end of that row. The low parts in front and behind are
    // measured. That the front ones are garages is an estimate.
    {
      type: 'steppedRow',
      edge: 2,
      eaves: 5.1,
      ridge: 7.6,
      depth: 7.5,
      wall: brick,
      cover: tiles,
      door: 4.05,
      lower: [[0.84, 1.5, 2]],
      homes: [
        ['w174281763', 'L', { add: [garage(0), { at: [0, 5.5, 7.5, 10.7], wing: [2.7, 3.9] }] }],
        ['w177484414', 'R', { add: [garage(2.98), { at: [2.9, 6.2, 7.5, 9.2], wing: [2.6, 3.3] }] }],
      ],
    },
    // Row of four round the corner, facing south. The ends step back or forward.
    {
      type: 'steppedRow',
      edge: 3,
      eaves: 5.4,
      ridge: 7,
      depth: 8.4,
      wall: brick,
      cover: tiles,
      homes: [
        ['w174281737', 'L'],
        ['w177484441', 'L'],
        ['w177484427', 'R'],
        ['w174281734', 'R'],
      ],
    },
    // Pair across the road, facing north, with a steeper roof and low rear parts.
    {
      type: 'steppedRow',
      edge: 3,
      eaves: 5.3,
      ridge: 7.8,
      depth: 7.4,
      wall: brick,
      cover: tiles,
      homes: [
        ['w177484424', 'R'],
        ['w177484423', 'L'],
      ],
    },
    // Two houses at the south end. Their street side is an estimate.
    {
      type: 'steppedRow',
      edge: 0,
      eaves: 5.3,
      depth: 7.4,
      wall: brick,
      cover: tiles,
      homes: [
        ['w174281720', 'L', { ridge: 6.9 }],
        // The survey roof runs on for another house to the south, which the map
        // does not have.
        [
          'w174281743',
          'R',
          {
            eaves: 5.1,
            ridge: 7.7,
            add: [
              {
                at: [-6.5, 0, 0, 7.4],
                wing: {
                  eaves: 5.1,
                  ridge: 7.7,
                  roof: 'gable',
                  walls: {
                    front: {
                      door: 0.15,
                      lower: [[0.62, 2.2, 3]],
                      upper: [
                        [0.24, 1.3, 2],
                        [0.72, 1.9, 3],
                      ],
                    },
                    left: { upper: [[0.52, 0.6, 1]] },
                    rear: {
                      lower: [
                        [0.3, 1.2, 2],
                        [0.7, 1.6, 2],
                      ],
                      upper: [
                        [0.3, 0.8, 1],
                        [0.7, 1.25, 2],
                      ],
                    },
                  },
                },
              },
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
