import type { StreetStudy } from '../streetStudies'

// Vineyard Place, two pairs of gabled houses behind 151 to 155 Vinery Road.
//
// Heights, the rear wings, the carport and the bin store are measured on the
// Environment Agency 1 m height survey flown on 11 December 2019. The mapped
// outlines of the S pair stand about 2.5 m too far E. Planning report
// 14/1634/FUL of 7 January 2015, pages 19 to 32, describes the twin gables, the
// narrow outer windows, the corner window, the carport with four spaces and the
// shared bin store:
// https://democracy.cambridge.gov.uk/documents/g2606/Public%20reports%20pack%2007th-Jan-2015%2013.00%20Planning.pdf?T=10
//
// Estimates: no photograph of the fronts was found. Brick, tiles and frames
// follow 151 to 155, built in the same scheme. The place of each door, the
// rear windows and the boarding of the carport and store are also estimates.
export default {
  homes: [
    {
      type: 'infill',
      edge: 0,
      ridges: 'each',
      eaves: 5.7,
      ridge: 8.3,
      depth: 11.7,
      wall: 'gault:#aa967f',
      cover: 'plain:#6f5f5a',
      crest: '#6f5f5a',
      trim: '#958876',
      gutter: '#c2c3c0',
      frame: '#c6c7c3',
      glazing: 'plain',
      paint: '#474c4f',
      split: 2.74,
      heads: [2.12, 5.1],
      tall: [1.3, 1.5],
      lower: [[0.7, 2, 2]],
      upperWindows: [
        [0.34, 1.75, 2],
        [0.86, 0.8, 1],
      ],
      homes: [
        ['w552810606', 'L', { add: [{ at: [0, 6, 11.7, 14.6], wing: 3.1 }] }],
        [
          'w552810607',
          'R',
          {
            add: [
              { at: [0, 6.4, 11.7, 14.6], wing: 3.1 },
              // The carport, entered from the road. Its back is boarded towards
              // the gardens of 151 to 155.
              {
                at: [0, 12, -12.4, -8.25],
                wing: {
                  eaves: 2.4,
                  ridge: 4.3,
                  roof: 'cross',
                  wall: 'plank:#7d6a55',
                  cover: 'slate',
                  open: 2.15,
                  posts: true,
                },
              },
            ],
            fences: [['fence', [0.1, -12.3], [11.9, -12.3], 2.1, '#7d6a55']],
          },
        ],
        ['w552810608', 'L', { add: [{ at: [0, 5.6, 11.7, 14.6], wing: 3.1 }] }],
        [
          'w552810604',
          'R',
          {
            walls: { left: { lower: [[0.92, 1.1, 1]] } },
            add: [
              { at: [0, 6.8, 11.7, 14.6], wing: 3.1 },
              {
                at: [0.6, 4.2, -12, -3.6],
                wing: {
                  eaves: 3.1,
                  wall: 'plank:#7d6a55',
                  paint: '#6f5d49',
                  walls: {
                    front: {},
                    left: {},
                    right: {
                      lower: [
                        [0.25, 1.4, 0],
                        [0.7, 1.4, 0],
                      ],
                    },
                    rear: {},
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
