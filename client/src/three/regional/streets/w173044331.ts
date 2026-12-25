import type { StreetStudy } from '../streetStudies'

// The garage row on the Lichfield Road estate and the five pairs whose gardens
// back on to it, 27 to 45 Perne Road.
//
// David Howard's photograph of 12 September 2021 shows 45, 43 and the side of
// 41: red brick on every wall, bays through both floors with a white panel
// between the windows and a small gable above, a round brick arch at the outer
// end and a red stack on the party wall. 45 has black frames, new grey tiles
// and a gabled side extension.
// https://www.geograph.org.uk/photo/8204365
// Roofs, extensions, the line of the garden walls and the places of the bays
// come from the survey of 2022. It also has a trace of the small gables on all
// pairs but 35 and 37. The fronts of 27 to 39 are estimates in the same style.
// A planning report calls No. 67 "finished in tile and red brick".
// https://democracy.cambridge.gov.uk/documents/s49173/190866FUL%20-%20Report.pdf
const brick = 'brick:#8c6453'
const white = 'render:#dedfdd'
// The garden walls stand about 5 m in front of the houses, with grass between
// them and the footway. An open forecourt runs on over the grass.
const crossing = 6.13
export default {
  homes: [
    // Five doors facing the way in from the hall. The side is an estimate.
    {
      type: 'garage',
      edge: 1,
      wall: 'gault:#b3a187',
      trim: '#2b2a29',
      gutter: '#232424',
      homes: [['w172664151', 'CCCCC']],
    },
    {
      type: 'tiledSemi',
      road: 'w4040907',
      edge: 0,
      footway: 9.5,
      wall: brick,
      porch: 'arch',
      doorStyle: 'panel',
      cover: 'plain:#64504a',
      crest: '#6d5048',
      stackWall: 'brick:#80584a',
      bay: { wide: 2.4, at: 0.725, top: 'gable', apron: white, gable: white },
      drive: 'front',
      screen: false,
      bins: false,
      homes: [
        // 45 and 43.
        [
          'w172791736',
          'R',
          {
            depth: 8.1,
            ridge: 8.2,
            roof: 'gable',
            wall: 'brick:#916a59',
            cover: 'concrete:#5d5e62',
            crest: '#55565a',
            trim: '#26282a',
            gutter: '#26282a',
            frame: '#2a2d30',
            paint: '#202224',
            porch: 'none',
            door: 1.5,
            upperWindows: [[0.21, 1, 1]],
            loft: ['box', 'light'],
            garden: 'open',
            footway: crossing,
            paving: 'gravel',
            walls: { right: { door: 0.1 } },
            add: [
              {
                at: [6.05, 9.9, 1.4, 8.1],
                wing: {
                  eaves: 5.2,
                  ridge: 7.7,
                  roof: 'gable',
                  walls: {
                    front: { lower: [[0.45, 1.35, 2]], upper: [[0.45, 1.4, 3]] },
                    right: {
                      upper: [
                        [0.2, 0.95, 1],
                        [0.6, 0.8, 1],
                      ],
                    },
                  },
                },
              },
              { at: [2.5, 9.9, 8.1, 11.4], wing: 5.5 },
              { at: [0, 2.5, 8.1, 11.2], wing: 3.1 },
            ],
          },
        ],
        [
          'w172920327',
          'L',
          {
            depth: 8.1,
            ridge: 8.2,
            trim: '#33302e',
            upperWindows: [[0.18, 0.95, 2]],
            garden: 'open',
            footway: crossing,
            paving: 'block',
          },
        ],
        // 41 and 39.
        [
          'w172791790',
          'R',
          {
            depth: 7.7,
            ridge: 8,
            upperWindows: [[0.18, 0.95, 2]],
            garden: 'open',
            footway: crossing,
            paving: 'concrete',
            screen: true,
          },
        ],
        ['w172920326', 'L', { depth: 7.7, ridge: 8, garden: 'wall', paving: 'gravel' }],
        // 37 and 35. The survey has bays here but no gables.
        [
          'w172791712',
          'R',
          {
            depth: 8,
            ridge: 8.3,
            bay: { top: 'flat', apron: 'tile:#8d4f3b' },
            garden: 'open',
            footway: crossing,
            paving: 'tarmac',
            add: [{ at: [4.1, 6.5, 8, 11.8], wing: 2.7 }],
          },
        ],
        [
          'w172920325',
          'L',
          {
            depth: 8,
            ridge: 8.3,
            bay: { top: 'flat', apron: 'tile:#8d4f3b' },
            garden: 'wall',
            paving: 'block',
            add: [{ at: [0.2, 5.2, 8, 9.5], wing: [2.5, 3.3] }],
          },
        ],
        // 33 and 31.
        ['w172791828', 'R', { depth: 7.8, ridge: 8.1, garden: 'wall', drive: 'none' }],
        [
          'w172920324',
          'L',
          {
            depth: 7.8,
            ridge: 8.1,
            garden: 'fence',
            paving: 'concrete',
            add: [
              { at: [0.3, 6.5, 7.8, 9.6], wing: 2.9 },
              { at: [2.8, 5.9, 9.6, 11.1], wing: 2.8 },
            ],
          },
        ],
        // 29 and 27, half as deep again under a roof with a flat top.
        [
          'w172791716',
          'R',
          { depth: 12.1, ridge: 8.1, crown: 3.7, garden: 'open', footway: crossing, paving: 'block' },
        ],
        [
          'w172920323',
          'L',
          {
            depth: 12.1,
            ridge: 8.1,
            crown: 3.7,
            garden: 'hedge',
            drive: 'none',
            add: [{ at: [0.4, 5.5, 12.1, 16.4], wing: 3.1 }],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
