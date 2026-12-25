import type { StreetStudy } from '../streetStudies'

// Vinery Road, Romsey, from Vinery Park to Coldham's Lane, and the S end of
// the E side of Ross Street. The flats, the Christadelphian hall and the hut on
// the E side of Vinery Road are modelled separately.
//
// Eaves, ridges, wings and the unmapped garages and sheds are measured on the
// Environment Agency 1 m height survey of 2022.
//
// Ross Street: council houses refurbished in white render with brown stacks.
// The row runs on N with the same settings.
// https://www.geograph.org.uk/photo/8279214 (26 March 2026)
// https://www.geograph.org.uk/photo/8025665 (20 April 2025)
// 147, 149 and the brick pair beyond: https://www.geograph.org.uk/photo/743128
// (29 March 2008). Cars stood on the W side and double yellow lines ran along
// the E side.
// 151 to 159: https://www.geograph.org.uk/photo/7818874 (20 December 2017)
// Materials of 151 to 155: planning report 14/1634/FUL, 7 January 2015
// https://democracy.cambridge.gov.uk/documents/g2606/Public%20reports%20pack%2007th-Jan-2015%2013.00%20Planning.pdf?T=10
// 127 to 133: drawings in planning report 11/1321/FUL
// https://democracy.cambridge.gov.uk/documents/s8885/11-1321-FUL%20Vinery%20Rd.pdf
// Garages beside the flats: https://www.geograph.org.uk/photo/7818870 (2017)
//
// Estimates: the ground floors of 135 to 145, the fronts of 176 to 182, the
// colours of most doors, every rear window, garden edges and paving outside
// the photographs, the finish of the sheds and the place of each car.
export default {
  parking: [
    [0, 17.2, 1.9, 4],
    [4, 9.5, 1.9, 1],
    [4, 21.8, 1.91, 6],
    [5, 5.6, -1.9, 0],
    [5, 11.4, -1.89, 3],
    [6, 13, -1.91, 5],
    [6, 53.4, -1.9, 2],
  ],
  homes: [
    // Ross Street
    {
      type: 'councilPlain',
      road: 'w3959597',
      edge: 2,
      eaves: 5.6,
      ridge: 7.95,
      depth: 7.45,
      wall: 'render:#d3d4cf',
      band: 'render:#f6f6f3',
      bandAt: [5.12, 5.27],
      heads: [2.16, 4.98],
      cover: 'plain:#5c5047',
      crest: '#857465',
      trim: '#f2f2ee',
      stackWall: 'brick:#7e5847',
      lower: [[0.62, 1.4, 2]],
      upperWindows: [
        [0.16, 0.55, 1],
        [0.62, 1.2, 2],
      ],
      homes: [
        ['w430755331', 'L', { garden: 'fence', add: [{ at: [0, 3.2, 7.45, 11.4], wing: 2.6 }] }],
        [
          'w430755329',
          'R',
          {
            garden: 'hedge',
            bay: { shape: 'canted', storeys: 1, wide: 2.1, out: 0.6, top: 'hip', at: 0.56 },
            upperWindows: [
              [0.22, 1.15, 2],
              [0.72, 1.15, 2],
            ],
            add: [{ at: [1.5, 5.2, 7.45, 12], wing: [5, 6.3, 'hip'] }],
          },
        ],
        [
          'w134061685',
          'R',
          { garden: 'picket', walls: { right: {} }, add: [{ at: [0, 2.8, 7.45, 11.6], wing: 2.6 }] },
        ],
      ],
    },
    {
      type: 'councilPlain',
      road: 'w3959597',
      edge: 2,
      eaves: 5.6,
      ridge: 7.95,
      depth: 7.2,
      wall: 'render:#d3d4cf',
      band: 'render:#f6f6f3',
      bandAt: [5.12, 5.27],
      heads: [2.16, 4.98],
      cover: 'plain:#5c5047',
      crest: '#857465',
      trim: '#f2f2ee',
      stackWall: 'brick:#7e5847',
      lower: [[0.62, 1.4, 2]],
      upperWindows: [
        [0.16, 0.55, 1],
        [0.62, 1.2, 2],
      ],
      homes: [
        [
          'w430376374',
          'L',
          {
            garden: 'fence',
            walls: { left: { upper: [[0.76, 0.5, 1]] } },
            add: [{ at: [2.8, 8.4, 7.2, 12], wing: [5.1, 6.6, 'gable'] }],
          },
        ],
        [
          'w134061693',
          'R',
          {
            garden: 'hedge',
            walls: {
              right: { upper: [[0.24, 0.5, 1]] },
              rear: { lower: [[0.25, 1.6, 2]], upper: [[0.25, 1.2, 2]] },
            },
          },
        ],
        [
          'w430376369',
          'L',
          {
            garden: 'hedge',
            walls: { left: { upper: [[0.76, 0.5, 1]] } },
            add: [{ at: [0, 3, 7.2, 11.8], wing: [4.7, 5.8, 'gable'] }],
          },
        ],
        [
          'w134061684',
          'R',
          {
            garden: 'open',
            drive: 'front',
            walls: { right: { upper: [[0.24, 0.5, 1]] } },
            add: [{ at: [1.4, 4.4, 7.2, 10.8], wing: 2.5 }],
          },
        ],
      ],
    },
    // Bungalows
    {
      type: 'bungalow',
      edge: 0,
      garden: 'open',
      drive: 'front',
      homes: [
        [
          'w133271129',
          'L',
          {
            ridges: 'each',
            roof: 'gable',
            eaves: 2.9,
            ridge: 5.6,
            wall: 'brick:#876654',
            cover: 'plain:#5f5547',
            crest: '#7b5a4a',
            trim: '#4d3c35',
            gutter: '#4a3a33',
            door: 2.9,
            doorStyle: 'plank',
            paint: '#eceae4',
            porch: 'none',
            lower: [[0.72, 1.8, 3]],
            stack: 'door',
            pots: 1,
            paving: 'gravel',
            bins: true,
          },
        ],
        [
          'w133271126',
          'C',
          {
            ridges: 'each',
            roof: 'hip',
            eaves: 3,
            ridge: 6,
            wall: 'brick:#876452',
            sides: 'gault:#c9bc98',
            cover: 'plain:#604e43',
            crest: '#6b5445',
            lower: [],
            bay: { shape: 'bow', storeys: 1, wide: 2.7, out: 0.35, top: 'flat', at: 0.77, twin: true },
            paint: '#5b3a28',
            add: [
              { at: [0, 11, 21.8, 28], wing: { eaves: 2.7, wall: 'board:#8b7b68' } },
              // Old garages across the road, beside the flats
              {
                at: [-15.1, -10.9, -29.7, -15.8],
                wing: {
                  eaves: 2.2,
                  wall: 'render:#b4b8a2',
                  walls: {
                    front: {},
                    right: {},
                    rear: {},
                    left: {
                      lower: [
                        [0.1, 2.2, 0],
                        [0.3, 2.2, 0],
                        [0.5, 2.2, 0],
                        [0.7, 2.2, 0],
                        [0.9, 2.2, 0],
                      ],
                    },
                  },
                },
              },
            ],
            stack: 'both',
            stackWall: 'brick:#80594a',
            pots: 2,
            paving: 'tarmac',
          },
        ],
      ],
    },
    // 151 to 155
    {
      type: 'infill',
      edge: 0,
      eaves: 5.6,
      ridge: 8.3,
      depth: 10,
      rear: 3,
      wall: 'gault:#aa967f',
      cover: 'plain:#6f5f5a',
      crest: '#6f5f5a',
      trim: '#958876',
      gutter: '#c2c3c0',
      frame: '#c6c7c3',
      glazing: 'plain',
      porch: 'recess',
      paint: '#474c4f',
      split: 2.74,
      panels: 'render:#a9b7ba',
      heads: [2.12, 5.1],
      tall: [1.3, 1.5],
      lower: [[0.66, 1.75, 2]],
      upperWindows: [
        [0.2, 0.95, 1],
        [0.66, 1.75, 2],
      ],
      garden: 'hedge',
      drive: 'none',
      homes: [
        ['w133271133', 'L', { walls: { right: { upper: [[0.54, 0.95, 1]] } } }],
        [
          'w552810605',
          'L',
          {
            add: [
              {
                at: [-0.6, 11.4, 27.2, 29.3],
                wing: {
                  eaves: 2.4,
                  ridge: 4.3,
                  roof: 'lean',
                  wall: 'board:#7d6a55',
                  cover: 'slate',
                  walls: {
                    left: {},
                    right: {},
                    front: {},
                    rear: {
                      lower: [
                        [0.125, 2.6, 0],
                        [0.375, 2.6, 0],
                        [0.625, 2.6, 0],
                        [0.875, 2.6, 0],
                      ],
                    },
                  },
                },
              },
            ],
          },
        ],
        ['w1128275487', 'L', { walls: { left: { lower: [[0.5, 0.95, 1]] } } }],
      ],
    },
    // 147 and 149
    {
      type: 'cottage',
      edge: 0,
      eaves: 5.9,
      ridge: 7.9,
      depth: 8.85,
      wall: 'render:#efeee6',
      glazing: 'top',
      garden: 'fence',
      homes: [
        [
          'w430376268',
          'L',
          {
            cover: 'slate:#75787c',
            stackWall: 'gault:#8f7b55',
            pots: 5,
            paint: '#a3262c',
            doorStyle: 'fan',
            gutter: '#e6e4dc',
            bay: { shape: 'square', storeys: 1, wide: 2.3, out: 0.65, top: 'hip', lights: 3, at: 0.68 },
            lower: [],
            upperWindows: [
              [0.32, 0.8, 2],
              [0.76, 0.8, 2],
            ],
            heads: [2.2, 5.35],
            tall: [1.5, 1.6],
            walls: { right: {} },
            add: [
              { at: [2.9, 6.4, 8.85, 13.4], wing: [4.9, 6, 'gable'] },
              { at: [3.6, 6.2, 13.4, 18], wing: 2.5 },
            ],
          },
        ],
        [
          'w133271128',
          'L',
          {
            wall: 'gault:#c6b083',
            upper: 'render:#ece9de',
            cover: 'slate:#625c5a',
            trim: '#5a342c',
            gutter: '#3c2d29',
            stack: 'none',
            door: 3,
            doorStyle: 'half',
            paint: '#e6e5df',
            porch: 'lean',
            lower: [
              [0.17, 0.85, 2],
              [0.77, 1.25, 2],
            ],
            upperWindows: [
              [0.18, 1.15, 2],
              [0.76, 1.15, 2],
            ],
            heads: [2.2, 5.5],
            tall: [1.5, 1.2],
            add: [
              { at: [1.2, 6.2, 8.85, 14.8], wing: [2.6, 3.7, 'gable'] },
              { at: [1.5, 5, 31, 36.5], wing: 2.6 },
            ],
          },
        ],
      ],
    },
    // 135 to 145
    {
      type: 'lowSemi',
      wall: 'brick:#845f50',
      cover: 'concrete:#4a433f',
      crest: '#4a433f',
      trim: '#f0efea',
      glazing: 'mixed',
      upperWindows: [
        [0.25, 1.45, 2],
        [0.75, 1.45, 2],
      ],
      garden: 'hedge',
      drive: 'side',
      homes: [
        [
          'w133271131',
          'L',
          {
            edge: 0,
            ridges: 'each',
            roof: ['gable', 'hip'],
            eaves: 4.9,
            ridge: 7.2,
            add: [{ at: [3.9, 7.2, -10.6, -4.4], wing: { eaves: 2.6, garage: true } }],
          },
        ],
        [
          'w430553211',
          'R',
          {
            edge: 1,
            ridges: 'across',
            pipe: '#7a584a',
            eaves: 5.4,
            ridge: 7.2,
            depth: 12.95,
            door: 3.15,
            lower: [[0.855, 1.2, 2]],
            paving: 'gravel',
            add: [{ at: [2.65, 5.2, -4.8, 0], wing: { eaves: 2.6, garage: true } }],
          },
        ],
        [
          'w133271127',
          'L',
          {
            edge: 1,
            ridges: 'across',
            pipe: '#7a584a',
            eaves: 5.4,
            ridge: 7.2,
            depth: 12.95,
            door: 3.15,
            lower: [[0.84, 1.3, 2]],
            paving: 'concrete',
            paint: '#e4e2da',
            add: [
              { at: [0, 2.6, -5.4, 0], wing: { eaves: 2.6, garage: true } },
              { at: [0.6, 5.2, 12.95, 15.4], wing: 2.6 },
            ],
          },
        ],
        [
          'w430553206',
          'R',
          {
            edge: 1,
            eaves: 5.6,
            ridge: 7.7,
            depth: 12.65,
            door: 3.4,
            paint: '#40699c',
            lower: [[0.79, 1.6, 2]],
            add: [
              { at: [3.7, 6.5, -6.2, 0], wing: { eaves: 2.6, garage: true } },
              { at: [4, 6.4, 12.65, 15], wing: 2.5 },
            ],
          },
        ],
        [
          'w133271119',
          'L',
          {
            garden: 'open',
            edge: 1,
            eaves: 5.6,
            ridge: 7.7,
            depth: 12.65,
            door: 3.4,
            paving: 'tarmac',
            lower: [[0.79, 1.6, 2]],
            add: [
              { at: [0, 2.8, -6.2, 0], wing: { eaves: 2.6, garage: true } },
              { at: [0.6, 3.6, 12.65, 16.6], wing: 2.6 },
            ],
          },
        ],
      ],
    },
    // 127 to 133, the terrace at the front
    {
      type: 'townHouse',
      edge: 1,
      wall: 'gault:#cbbd9f',
      cover: 'slate:#6a6d70',
      eaves: 5.6,
      ridge: 8.2,
      depth: 6.5,
      rear: [[3, [4.9, 5.9, 'gable']]],
      heads: [2.2, 5.05],
      porch: 'hood',
      hood: '#cfc7b4',
      lower: [[0.7, 0.95, 2]],
      upperWindows: [[0.7, 0.95, 2]],
      loft: ['box'],
      garden: 'hedge',
      drive: 'none',
      homes: [
        [
          'w305888632',
          'L',
          {
            garden: 'open',
            walls: { right: { lower: [[0.57, 0.6, 1]], upper: [[0.88, 0.6, 1]] } },
            add: [{ at: [0, 4, 9.5, 13.4], wing: 3 }],
          },
        ],
        ['w305888631', 'L', { garden: 'open', add: [{ at: [0, 4.2, 9.5, 13.4], wing: 3 }] }],
        [
          'w305888635',
          'L',
          { walls: { left: { lower: [[0.14, 0.6, 1]] } }, add: [{ at: [0, 4.7, 9.5, 13.4], wing: 3 }] },
        ],
      ],
    },
    // 182 and 180
    {
      type: 'lowSemi',
      edge: 1,
      wall: 'brick:#8a6555',
      eaves: 5,
      door: 0.75,
      garden: 'hedge',
      drive: 'front',
      lower: [[0.72, 1, 2]],
      homes: [
        [
          'w133271217',
          'L',
          {
            ridge: 7.1,
            depth: 7.4,
            main: [-3.7, 2.95],
            upperWindows: [
              [-0.66, 1.7, 3],
              [0.5, 1.3, 2],
            ],
            front: { eaves: 2.7, ridge: 3.4, roof: 'gable', garage: true },
          },
        ],
        [
          'w133271219',
          'L',
          {
            ridges: 'each',
            ridge: 7,
            depth: 11.4,
            main: [-4, 3.05],
            upperWindows: [
              [-0.66, 1.7, 3],
              [0.5, 1.3, 2],
            ],
            front: { eaves: 2.7, garage: true },
            add: [{ at: [-2.6, 0, 11.4, 14.5], wing: 2.6 }],
          },
        ],
      ],
    },
    // 178 and 176
    {
      type: 'baySemi',
      edge: 3,
      eaves: 5.6,
      ridge: 8.1,
      depth: 7.75,
      garden: 'hedge',
      drive: 'none',
      homes: [
        ['w430553253', 'L', { add: [{ at: [0, 2.8, 7.75, 11.8], wing: [4.9, 5.9, 'gable'] }] }],
        [
          'w133271220',
          'R',
          {
            roof: 'gable',
            loft: ['box'],
            add: [
              { at: [2.8, 5.8, 7.75, 11.2], wing: 5.4 },
              {
                at: [2.95, 5.65, 7.75, 11.05],
                wing: {
                  eaves: 7.7,
                  wall: 'tile:#53565b',
                  walls: { front: {}, right: {}, rear: {}, left: {} },
                },
              },
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
