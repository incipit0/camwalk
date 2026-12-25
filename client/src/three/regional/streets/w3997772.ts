import type { StreetStudy } from '../streetStudies'

// Cranmer Road, laid out from about 1890 with large detached and paired houses.
//
// Measured: plans, eaves, ridges, wings, hips and gables, from the Environment
// Agency 1 m height survey flown on 11 December 2019. It shows most outlines of
// the map 2 to 4 m too far west and some of them a wing short. The houses keep
// their mapped place here, and the missing wings are added.
//
// Seen in photographs:
// - No. 23 (about 1905), No. 21 (about 1902) and No. 14 (about 1905), all of July
//   2000, and the garden side of No. 23 on the website of the college.
//   http://www.cambridge2000.com/cambridge2000/html/0007/P7201770.html
//   http://www.cambridge2000.com/cambridge2000/html/0007/P7201771.html
//   http://www.cambridge2000.com/cambridge2000/html/0007/P7201776.html
//   https://www.corpus.cam.ac.uk/postgraduate-study/postgraduate-accommodation
// - No. 16, the last house on the north side, August 2020. A sale notice of 2019
//   calls it a detached house of the 1950s in buff brick with a flat roof.
//   https://www.geograph.org.uk/photo/6570600
// The map of Leckhampton (2024) gives the numbers 15 to 23 and draws their roofs,
// wings and porches from above.
// https://www.corpus.cam.ac.uk/sites/default/files/downloads/leckhampton_map2024.pdf
// The conservation area appraisal (2011) names red brick and tile hanging as the
// usual finish of these streets.
//
// Nos. 21 and 23 turn their best sides to the gardens of Leckhampton, and only
// those are in the photographs. They are the fronts here. Their street sides, the
// fronts of Nos. 9 to 19 and of the other houses on the north side, their doors,
// colours and garden edges are estimates in the manner of the houses which are
// documented. So is the number 14 for its outline.
const red = 'brick:#a87058',
  dark = 'brick:#94634f',
  dash = 'dash:#94897a',
  hung = 'tile:#8f4b37',
  brown = 'plain:#66483a',
  warm = 'plain:#76493b',
  white = '#efede5'

export default {
  tarmac: true,
  homes: [
    // Houses of Corpus Christi College with their fronts to the garden.
    {
      type: 'roughcastVilla',
      garden: 'none',
      doorStyle: 'none',
      porch: 'none',
      glazing: 'bars',
      wall: red,
      stackWall: red,
      gutter: '#3a3533',
      lower: [],
      homes: [
        // No. 23: two white bow bays under roughcast gables.
        [
          'w148617050',
          'C',
          {
            edge: 11,
            fill: true,
            main: [0, 12.1],
            side: false,
            rear: false,
            depth: 11.4,
            eaves: 5.6,
            ridge: 10.7,
            cover: warm,
            upper: dash,
            split: 2.9,
            stack: 'both',
            stackIn: 0.9,
            tall: [2.5, 1.5],
            heads: [2.8, 5.2],
            bay: {
              shape: 'bow',
              storeys: 2,
              wide: 3.4,
              out: 0.85,
              at: 0.225,
              twin: true,
              lights: 5,
              top: 'flat',
              skirt: false,
              base: 'board:#efede5',
              apron: 'board:#efede5',
            },
            gables: [{ wide: 5, top: 9.3, wall: dash, window: [1.7, 3, 0.95, 0.5] }],
            upperWindows: [[0.475, 1.15, 2]],
            walls: {
              rear: { door: 0.48, lower: [[0.37, 0.7, 1]], upper: [[0.48, 1.3, 2]] },
              left: { lower: [[0.7, 1.6, 3]], upper: [[0.3, 1.1, 2]] },
            },
            add: [
              // Kitchen wing and the low range of stores towards the street.
              {
                at: [0.1, 4.7, 11.4, 17],
                wing: {
                  eaves: 3.7,
                  ridge: 5.4,
                  roof: 'hip',
                  wall: red,
                  walls: { rear: { lower: [[0.5, 1.5, 3]] }, left: { lower: [[0.5, 1.1, 2]] }, right: {} },
                },
              },
              {
                at: [8, 12.1, 11.4, 13.6],
                wing: {
                  eaves: 5.5,
                  ridge: 7.3,
                  roof: 'hip',
                  wall: dash,
                  walls: { rear: { upper: [[0.5, 1.2, 2]] }, left: {}, right: {} },
                },
              },
              {
                at: [8, 20.2, 13.6, 17],
                wing: {
                  eaves: 2.7,
                  ridge: 4.3,
                  roof: 'cross',
                  wall: red,
                  walls: {
                    rear: {
                      lower: [
                        [0.2, 1, 2],
                        [0.45, 1, 2],
                        [0.8, 1, 2],
                      ],
                    },
                    front: {},
                    left: { lower: [[0.5, 0.8, 1]] },
                    right: {},
                  },
                },
              },
            ],
          },
        ],
        // No. 21: brick bays, one below a gable, and a glazed garden porch.
        [
          'w148617049',
          'C',
          {
            edge: 1,
            fill: true,
            main: [0, 13.7],
            side: false,
            rear: false,
            depth: 10.5,
            eaves: 7,
            ridge: 11.1,
            cover: brown,
            wall: dark,
            upper: dark,
            stackWall: red,
            stack: 'both',
            tall: [2, 1.75],
            heads: [2.75, 6.1],
            bay: {
              shape: 'canted',
              storeys: 2,
              wide: 3.7,
              out: 1,
              at: 0.255,
              twin: true,
              lights: 2,
              top: 'hip',
              skirt: false,
              walls: red,
            },
            gables: [{ at: 0.745, wide: 5.4, top: 9.9, wall: dark, window: [1, 2, 1.1, 0.7] }],
            dormers: [
              { at: 0.29, wide: 4, lights: 6, high: 0.95, roof: 'flat', up: 0.5, wall: 'board:#efede5' },
            ],
            upperWindows: [[0.5, 1.2, 2, 6.1, 1.8]],
            walls: {
              rear: {
                door: 0.31,
                lower: [[0.2, 0.7, 1]],
                upper: [
                  [0.12, 1.1, 2],
                  [0.31, 1.3, 2],
                ],
              },
              left: {
                lower: [[0.35, 1.3, 2]],
                upper: [
                  [0.35, 1.2, 2],
                  [0.7, 0.9, 1],
                ],
                gable: [[0.5, 0.9, 2]],
              },
              right: { gable: [[0.5, 0.9, 2]] },
            },
            add: [
              {
                at: [5.5, 8.4, -1.9, 0],
                wing: { eaves: 2.45, ridge: 3.3, roof: 'lean', glazed: true },
              },
              {
                at: [-4.9, 6.8, 12.2, 15.6],
                wing: {
                  eaves: 3.1,
                  ridge: 4.9,
                  roof: 'cross',
                  wall: dark,
                  walls: {
                    rear: {
                      lower: [
                        [0.18, 1.1, 2],
                        [0.45, 1.1, 2],
                        [0.82, 1.1, 2],
                      ],
                    },
                    front: {},
                    left: {},
                    right: { lower: [[0.5, 0.9, 1]] },
                  },
                },
              },
              {
                at: [2.4, 7.2, 10.5, 12.2],
                wing: {
                  eaves: 6.3,
                  ridge: 8.4,
                  roof: 'gable',
                  wall: hung,
                  walls: { rear: { upper: [[0.5, 1.4, 3]] }, left: {}, right: {} },
                },
              },
              { at: [8.4, 10.6, 10.5, 11.9], wing: { eaves: 2.65, open: 2.4, posts: true, trim: white } },
              {
                at: [13.7, 15.1, 4.6, 10],
                wing: {
                  eaves: 6.1,
                  ridge: 6.8,
                  roof: 'lean',
                  wall: dark,
                  walls: { right: { upper: [[0.5, 1, 2]] } },
                },
              },
            ],
          },
        ],
      ],
    },

    // Nos. 19, 17 and 15: one plan three times, with a wing towards the street and
    // the door in the corner beside it.
    {
      type: 'roughcastVilla',
      fill: true,
      side: false,
      rear: false,
      bay: false,
      gables: [],
      wall: red,
      upper: red,
      stackWall: red,
      cover: brown,
      glazing: 'sash',
      panes: [2, 1],
      gutter: '#3a3533',
      eaves: 6.5,
      roof: 'hip',
      stack: 'both',
      tall: [1.9, 1.6],
      heads: [2.6, 5.7],
      porch: 'gable',
      hood: brown,
      garden: 'hedge',
      drive: 'none',
      paving: 'gravel',
      homes: [
        [
          'w148617048',
          'L',
          {
            edge: [5, 9],
            stretch: [-3.3, 0],
            setBack: 2.9,
            depth: 9.7,
            ridge: 10.8,
            roof: ['gable', 'hip'],
            cover: warm,
            upper: hung,
            split: 3,
            door: 1.6,
            lower: [[0.33, 1.7, 3]],
            upperWindows: [
              [0.12, 1, 2],
              [0.33, 1.5, 3],
            ],
            paint: '#2f4238',
            add: [
              {
                at: [6.9, 13, -2.8, 0],
                wing: {
                  eaves: 6.2,
                  ridge: 9.2,
                  roof: 'gable',
                  wall: hung,
                  walls: {
                    front: { lower: [[0.5, 2.4, 4]], upper: [[0.5, 2, 3]], gable: [[0.5, 1, 2]] },
                    left: {},
                    right: { upper: [[0.5, 0.8, 1]] },
                  },
                },
              },
              {
                at: [-3.3, 0, -1.8, 6.4],
                wing: {
                  eaves: 3.7,
                  ridge: 6.1,
                  roof: 'lean',
                  wall: red,
                  walls: { front: { lower: [[0.5, 1.2, 2]] } },
                },
              },
            ],
          },
        ],
        [
          'w148617047',
          'L',
          {
            drive: 'garage',
            edge: [3, 9],
            stretch: [-7.6, 0],
            setBack: 3,
            depth: 10,
            ridge: 10.6,
            door: 1.7,
            lower: [[0.34, 1.7, 2]],
            upperWindows: [
              [0.125, 0.9, 1],
              [0.34, 1.6, 2],
            ],
            dormers: [{ at: 0.27, wide: 1.5, lights: 2, roof: 'hip' }],
            paint: '#23375a',
            add: [
              {
                at: [7.1, 13.6, -2.9, 0],
                wing: {
                  eaves: 6.4,
                  ridge: 8.8,
                  roof: 'hip',
                  wall: red,
                  walls: {
                    front: {
                      lower: [
                        [0.27, 1.2, 1],
                        [0.73, 1.2, 1],
                      ],
                      upper: [
                        [0.27, 1.1, 1],
                        [0.73, 1.1, 1],
                      ],
                    },
                    left: {},
                    right: {},
                  },
                },
              },
              {
                at: [-7.4, 0, 1.8, 5],
                wing: { eaves: 2.6, wall: red, garage: true, paint: '#4b5a4a', walls: { left: {}, rear: {} } },
              },
            ],
          },
        ],
        [
          'w148617046',
          'L',
          {
            edge: [3, 7],
            stretch: [0, -4.2],
            setBack: 2.3,
            depth: 10.8,
            ridge: 10.6,
            door: 1.7,
            lower: [[0.34, 1.7, 2]],
            upperWindows: [
              [0.125, 0.9, 1],
              [0.34, 1.6, 2],
            ],
            dormers: [{ at: 0.27, wide: 1.5, lights: 2, roof: 'hip' }],
            paint: '#6a2b2a',
            add: [
              {
                at: [7.1, 13.4, -2.2, 0],
                wing: {
                  eaves: 6.4,
                  ridge: 8.8,
                  roof: 'hip',
                  wall: red,
                  walls: {
                    front: {
                      lower: [[0.5, 2.4, 3]],
                      upper: [
                        [0.27, 1.1, 1],
                        [0.73, 1.1, 1],
                      ],
                    },
                    left: {},
                    right: {},
                  },
                },
              },
              {
                at: [13.4, 17.5, 0.1, 6.2],
                wing: {
                  eaves: 2.7,
                  ridge: 4.2,
                  roof: 'cross',
                  wall: red,
                  walls: { front: { lower: [[0.5, 1.4, 2]] }, right: {}, rear: {} },
                },
              },
            ],
          },
        ],
      ],
    },

    // Nos. 11 and 13 under one roof. The flat part beside No. 11 is newer.
    {
      type: 'roughcastVilla',
      setBack: 1.1,
      depth: 10.1,
      eaves: 7,
      ridge: 11.4,
      roof: 'hip',
      rear: false,
      side: false,
      gables: [],
      wall: red,
      upper: red,
      stackWall: red,
      cover: brown,
      glazing: 'sash',
      panes: [2, 1],
      gutter: '#3a3533',
      stack: 'far',
      band: dark,
      bandAt: [3.5],
      lintel: 'render:#ddd0b0',
      tall: [2, 1.75],
      heads: [2.8, 6.1],
      porch: 'gable',
      hood: brown,
      garden: 'privet',
      drive: 'none',
      paving: 'gravel',
      bay: {
        shape: 'canted',
        storeys: 1,
        wide: 3.2,
        out: 1,
        at: 0.78,
        lights: 3,
        top: 'hip',
        skirt: false,
        base: red,
      },
      homes: [
        [
          'w148617065',
          'L',
          {
            edge: 5,
            fill: true,
            stretch: [-10.8, 0],
            door: 5.6,
            bay: { at: 0.8, twin: true },
            lower: [[0.53, 1.2, 1]],
            upperWindows: [
              [0.14, 1.2, 1],
              [0.35, 1, 1],
              [0.55, 1.2, 1],
              [0.74, 1.1, 1],
              [0.87, 1.1, 1],
            ],
            dormers: [
              { at: 0.2, wide: 1.6, lights: 2, roof: 'gable' },
              { at: 0.8, wide: 1.6, lights: 2, roof: 'gable' },
            ],
            paint: '#2f4238',
            add: [
              {
                at: [-10.3, 0, 1.2, 8.8],
                wing: {
                  eaves: 5.7,
                  wall: red,
                  trim: '#5d5f60',
                  walls: {
                    front: {
                      lower: [
                        [0.2, 2, 3],
                        [0.62, 2, 3],
                      ],
                      upper: [
                        [0.2, 1.4, 2],
                        [0.62, 1.4, 2],
                      ],
                    },
                    left: {},
                    rear: {},
                  },
                },
              },
            ],
          },
        ],
        [
          'w148617067',
          'R',
          {
            edge: 2,
            fill: true,
            main: [0, 12.9],
            door: 1.9,
            bay: { at: 0.76 },
            lower: [[0.42, 1.2, 1]],
            upperWindows: [
              [0.15, 1, 1],
              [0.42, 1.2, 1],
              [0.69, 1.1, 1],
              [0.84, 1.1, 1],
            ],
            dormers: [{ at: 0.3, wide: 1.6, lights: 2, roof: 'gable' }],
            paint: '#23375a',
            add: [
              {
                at: [12.9, 18.4, 6.2, 11.2],
                wing: {
                  eaves: 6.3,
                  ridge: 8.2,
                  roof: 'hip',
                  wall: red,
                  walls: { front: { lower: [[0.6, 1.4, 2]], upper: [[0.6, 1.2, 2]] }, right: {}, rear: {} },
                },
              },
            ],
          },
        ],
      ],
    },

    // No. 9 and the later house against its west side.
    {
      type: 'roughcastVilla',
      bay: false,
      gables: [],
      wall: red,
      stackWall: red,
      cover: brown,
      gutter: '#3a3533',
      garden: 'hedge',
      drive: 'front',
      paving: 'gravel',
      homes: [
        [
          'w148617072',
          'L',
          {
            edge: [1, 3],
            upper: red,
            eaves: 7,
            ridge: 9.6,
            crown: 2.7,
            depth: 11.4,
            roof: 'hip',
            glazing: 'sash',
            panes: [2, 1],
            tall: [2, 1.75],
            heads: [2.8, 6.1],
            door: 8,
            porch: 'hood',
            lower: [[0.8, 1.6, 2]],
            upperWindows: [
              [0.58, 1, 1],
              [0.8, 1.5, 2],
            ],
            paint: '#6a2b2a',
            // The hedge ends at the path of the house against its west side.
            garden: 'open',
            fences: [
              ['hedge', [-1.5, -11.55], [6.7, -11.65], 1.3],
              ['hedge', [9.9, -11.7], [13.8, -11.75], 1.3],
              ['hedge', [-1.44, -11.2], [-1.44, -0.9], 1.3],
            ],
            front: {
              eaves: 7,
              ridge: 9.5,
              roof: 'gable',
              wall: red,
              walls: {
                front: {
                  lower: [[0.5, 2.4, 3]],
                  upper: [
                    [0.3, 1.1, 1],
                    [0.7, 1.1, 1],
                  ],
                  gable: [[0.5, 0.9, 1]],
                },
              },
            },
          },
        ],
        [
          'w1302851208',
          'L',
          {
            drive: 'garage',
            edge: [3, 5],
            upper: red,
            eaves: 5.9,
            ridge: 8.7,
            depth: 6.6,
            roof: 'gable',
            glazing: 'plain',
            stack: 'none',
            tall: [1.4, 1.25],
            heads: [2.3, 5.2],
            door: 1.6,
            porch: 'gable',
            doorStyle: 'half',
            lower: [[0.38, 2, 3]],
            upperWindows: [
              [0.13, 0.9, 1],
              [0.38, 1.6, 3],
              [0.8, 1.6, 3],
            ],
            front: { eaves: 2.5, ridge: 3.7, roof: 'lean', wall: red, garage: true, paint: '#e6e2d6' },
            rear: { eaves: 5.9, ridge: 7.9, roof: 'gable', wall: red, walls: { rear: {}, right: {} } },
          },
        ],
      ],
    },

    // North side, from the west. No. 16: buff brick in two boxes with glass between them.
    {
      type: 'infill',
      eaves: 5.6,
      ridge: 5.6,
      cover: 'felt',
      wall: 'gault:#c3a066',
      trim: '#e8e6de',
      frame: '#efeee8',
      glazing: 'plain',
      gutter: '#e8e6de',
      overhang: 0.12,
      lintel: 'gault:#c3a066',
      tall: [1.5, 1.05],
      heads: [2.35, 4.95],
      stack: 'middle',
      stackWall: 'gault:#c3a066',
      pots: 2,
      garden: 'hedge',
      drive: 'front',
      paving: 'gravel',
      porch: 'canopy',
      doorStyle: 'half',
      homes: [
        [
          'w148617069',
          'R',
          {
            edge: [1, 3],
            fill: true,
            main: [0, 12.9],
            side: 2.4,
            depth: 9.9,
            door: 9.3,
            paint: '#a8392f',
            lower: [
              [0.42, 2.4, 4],
              [0.76, 2.4, 4],
            ],
            upperWindows: [
              [0.28, 0.8, 1, 5.3, 2.3],
              [0.47, 1.2, 2],
              [0.66, 1.2, 2],
              [0.86, 1.2, 2],
            ],
          },
        ],
      ],
    },
    // Nos. 14 and 12: gabled at the street end, with the door in the side.
    {
      type: 'roughcastVilla',
      setBack: 0.9,
      depth: 10.2,
      eaves: 6.9,
      ridge: 10.9,
      rear: false,
      gables: [],
      wall: dark,
      upper: dark,
      stackWall: red,
      cover: 'plain:#5f4c41',
      crest: '#6d4a3c',
      glazing: 'sash',
      panes: [1, 1],
      gutter: '#efede5',
      tall: [2, 1.75],
      heads: [2.75, 5.95],
      garden: 'hedge',
      drive: 'front',
      paving: 'gravel',
      homes: [
        [
          'w148617068',
          'L',
          {
            edge: 3,
            roof: ['gable', 'hip'],
            door: -0.9,
            doorStyle: 'none',
            porch: 'none',
            stack: 'none',
            bay: false,
            lower: [[0.8, 1.1, 2, 2.6, 2.5]],
            upperWindows: [
              [0.24, 1.05, 1],
              [0.6, 0.9, 1],
              [0.84, 0.9, 1],
            ],
            dormers: [
              { at: 0.33, wide: 1.6, lights: 3, roof: 'hip' },
              { at: 0.78, wide: 1.6, lights: 3, roof: 'hip' },
            ],
            walls: {
              left: {
                door: 0.56,
                lower: [[0.74, 1, 1]],
                upper: [[0.8, 0.9, 1]],
                gable: [
                  [0.42, 0.6, 1],
                  [0.54, 0.6, 1],
                ],
              },
            },
            add: [
              {
                at: [0.25, 4.6, -1, 0],
                wing: {
                  eaves: 3.1,
                  ridge: 4,
                  roof: 'lean',
                  wall: dark,
                  walls: {
                    front: {
                      lower: [
                        [0.3, 1, 1],
                        [0.7, 1, 1],
                      ],
                    },
                    left: {},
                    right: {},
                  },
                },
              },
              {
                at: [-2.6, 0, 7.2, 11.6],
                wing: {
                  eaves: 5.7,
                  ridge: 7.6,
                  roof: 'gable',
                  wall: dark,
                  walls: {
                    front: {
                      lower: [[0.4, 0.5, 1]],
                      upper: [[0.4, 0.45, 1]],
                    },
                    left: {},
                  },
                },
              },
              // The great stack on the west gable.
              {
                at: [-0.9, 0, 5.4, 7.1],
                wing: { eaves: 11.8, wall: red, walls: { front: {}, left: {}, rear: {} } },
              },
              {
                at: [10.4, 15.8, 5.2, 10.8],
                wing: {
                  eaves: 5.8,
                  ridge: 8,
                  roof: 'hip',
                  wall: dark,
                  walls: { front: { lower: [[0.5, 1.3, 2]], upper: [[0.5, 1.2, 2]] }, right: {}, rear: {} },
                },
              },
            ],
          },
        ],
        [
          'w148617066',
          'R',
          {
            edge: 3,
            roof: 'gable',
            porch: 'round',
            lintel: 'render:#ddd0b0',
            stack: 'both',
            bay: {
              shape: 'canted',
              storeys: 2,
              wide: 2.8,
              out: 0.85,
              at: 0.76,
              lights: 2,
              top: 'hip',
              skirt: false,
              walls: red,
            },
            lower: [[0.42, 1.1, 1]],
            upperWindows: [
              [0.13, 0.95, 1],
              [0.42, 1, 1],
            ],
            dormers: [
              { at: 0.27, wide: 1.6, lights: 3, roof: 'hip' },
              { at: 0.76, wide: 1.6, lights: 3, roof: 'hip' },
            ],
            paint: '#2f4238',
            add: [
              {
                at: [-2.4, 0, 7, 11.3],
                wing: {
                  eaves: 5.7,
                  ridge: 7.6,
                  roof: 'gable',
                  wall: dark,
                  walls: { front: { lower: [[0.5, 0.7, 1]], upper: [[0.5, 0.7, 1]] }, left: {} },
                },
              },
            ],
          },
        ],
      ],
    },
    // A broad house with a gable at either end of its front, and a garage beside it.
    {
      type: 'roughcastVilla',
      setBack: 0.9,
      rear: false,
      roof: 'hip',
      wall: red,
      stackWall: red,
      gutter: '#3a3533',
      garden: 'hedge',
      drive: 'front',
      paving: 'gravel',
      homes: [
        [
          'w148617064',
          'C',
          {
            drive: 'none',
            edge: 1,
            fill: true,
            main: [0, 13.3],
            side: false,
            depth: 11.6,
            eaves: 6.6,
            ridge: 9.4,
            crown: 2.9,
            cover: warm,
            upper: hung,
            split: 3,
            stack: 'both',
            tall: [1.7, 1.45],
            heads: [2.5, 5.7],
            porch: 'hood',
            bay: {
              shape: 'square',
              storeys: 1,
              wide: 3,
              out: 0.8,
              at: 0.2,
              twin: true,
              lights: 4,
              top: 'hip',
              skirt: false,
              base: red,
            },
            gables: [{ wide: 4.4, top: 9.2, wall: hung, window: [1.2, 3, 0.95, 0.5] }],
            upperWindows: [
              [0.2, 1.9, 3],
              [0.5, 1.1, 2],
              [0.8, 1.9, 3],
            ],
            paint: '#23375a',
            add: [
              {
                at: [-4.9, 0, 6.2, 13.4],
                wing: {
                  eaves: 2.5,
                  ridge: 3.6,
                  roof: 'cross',
                  wall: red,
                  walls: { front: { lower: [[0.5, 1.6, 3]] }, left: {}, rear: {} },
                },
              },
              {
                at: [13.3, 16.5, 4.8, 8.2],
                wing: {
                  eaves: 3.2,
                  ridge: 5,
                  roof: 'gable',
                  wall: red,
                  walls: { front: { lower: [[0.5, 1.2, 2]] }, right: {}, rear: {} },
                },
              },
            ],
          },
        ],
        // The large house beside the sports ground.
        [
          'w148617071',
          'C',
          {
            edge: 13,
            fill: true,
            main: [0, 19.5],
            side: false,
            depth: 11.2,
            eaves: 6.3,
            ridge: 11.3,
            cover: brown,
            upper: dash,
            split: 3,
            stack: 'both',
            stackIn: 5,
            tall: [1.8, 1.5],
            heads: [2.6, 5.6],
            porch: 'gable',
            bay: {
              shape: 'canted',
              storeys: 2,
              wide: 3.2,
              out: 0.85,
              at: 0.22,
              twin: true,
              lights: 3,
              top: 'flat',
              skirt: false,
              base: red,
              apron: 'board:#efede5',
            },
            gables: [{ wide: 4.8, top: 9.8, wall: dash, timber: '#4a3c33', window: [1.4, 3, 0.95, 0.5] }],
            lower: [
              [0.38, 1.3, 2],
              [0.62, 1.3, 2],
            ],
            upperWindows: [
              [0.38, 1.3, 2],
              [0.5, 1.1, 2],
              [0.62, 1.3, 2],
            ],
            paint: '#2f4238',
            add: [
              {
                at: [19.5, 28.1, 7.2, 12.8],
                wing: {
                  eaves: 5,
                  ridge: 7.3,
                  roof: 'hip',
                  wall: red,
                  walls: {
                    front: {
                      lower: [
                        [0.3, 1.2, 2],
                        [0.7, 1.2, 2],
                      ],
                      upper: [
                        [0.3, 1.1, 2],
                        [0.7, 1.1, 2],
                      ],
                    },
                    right: {},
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
  // Stores along the drive of Cripps Court. Heights are measured, the doors are estimates.
  blocks: [
    [
      'w138996687',
      'store',
      {
        eaves: 2.7,
        ridge: 2.7,
        front: 0,
        wall: 'brick:#a5694c',
        trim: '#d9d6cc',
        door: '#5b6468',
        pitch: 3.2,
        walls: { 0: ['G'], 3: ['.'] },
      },
    ],
    [
      'w138996686',
      'store',
      {
        eaves: 2.7,
        ridge: 2.7,
        front: 0,
        wall: 'brick:#a5694c',
        trim: '#d9d6cc',
        door: '#5b6468',
        walls: { 0: ['LL'] },
      },
    ],
  ],
} satisfies StreetStudy
