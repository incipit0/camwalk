import type { StreetStudy } from '../streetStudies'

// St Margaret's Road, Girton, from Girton Road to the bend before Bandon.
// OSM outlines and EA 1 m roof ranges at 60b48e4c. See places/margaretRoad
// for the December 2019 and February 2023 verge survey and crossover stations.
// The garden line sits 25 cm behind the back of that 6.2 m section.
// The planning appraisal of 17 St Margaret's Road, drawings of 29 Nov 2010,
// describes the estate's brick, render, concrete tiles and paired hips.
// https://scambs.moderngov.co.uk/documents/s50276/1848.10%20-%20Girton.pdf#page=5
// A 1930s detached house near the bend, with a wide rear extension:
// https://www.onthemarket.com/details/17156692/ (checked 26 Dec 2026).
// Paired roofs share a range. Unfitted heights, garage uses, door positions,
// bays, garden finishes and the divisions of the rear wings are estimates.
// Leave the walls behind the walk. The paving crosses the last 10 to
// 35 cm where the surveyed verge tapers around the two bends.
const brick = 'brick:#945e48'
const plaster = 'render:#e5dfce'
const dark = 'concrete:#5c5049'
const behindWalk = 6.45

export default {
  homes: [
    // North side. The broad front near Girton Road has measured eaves
    // parallel to the road. On the bungalow both front rooms project.
    {
      type: 'detached',
      footway: behindWalk,
      edge: 3,
      eaves: 5.3,
      ridge: 7.1,
      wall: brick,
      upper: plaster,
      cover: dark,
      porch: 'hood',
      doorStyle: 'panel',
      bay: { shape: 'square', twin: true, at: 0.8, wide: 2.85, out: 0.6, top: 'hip' },
      upperWindows: [
        [0.2, 2.3, 3],
        [0.5, 1.2, 2],
        [0.8, 2.3, 3],
      ],
      homes: [['w172912829', 'C', { garden: 'open', drive: 'full', paving: 'gravel', paint: '#364a49' }]],
    },
    {
      type: 'bungalow',
      footway: behindWalk,
      edge: [9, 3],
      eaves: 3.3,
      ridge: 4.8,
      depth: 6.55,
      front: [3.1, 4.2, 'hip'],
      rear: [2.6, 3.4, 'lean'],
      wall: 'brick:#a8775a',
      porch: 'hood',
      cover: 'plain:#795441',
      lower: [],
      drive: 'front',
      homes: [['w172912755', 'C', { door: 7.8, paint: '#526558', garden: 'beds', paving: 'block' }]],
    },
    // The western half of this pair has a return on Wilderspin Close.
    {
      type: 'paleSemi',
      footway: behindWalk,
      edge: 3,
      eaves: 5.5,
      ridge: 7.4,
      depth: 9.8,
      wall: brick,
      upper: 'render:#e6e1d7',
      cover: 'concrete:#675248',
      bay: { wide: 2.7, at: 0.71, top: 'hip' },
      stack: 'far',
      porch: 'lean',
      homes: [
        [
          'w172912788',
          'L',
          {
            door: 2.2,
            paint: '#374f58',
            garden: 'open',
            drive: 'front',
            paving: 'concrete',
            walls: {
              left: {
                lower: [
                  [0.32, 1.5, 2],
                  [0.75, 0.8, 1],
                ],
                upper: [[0.47, 0.85, 1]],
              },
            },
          },
        ],
        [
          'w172912809',
          'R',
          {
            crossing: 6.1,
            paint: '#762f26',
            garden: 'privet',
            gardenWall: brick,
            paving: 'gravel',
            rear: [2.4, 3.2, 'lean'],
          },
        ],
      ],
    },
    {
      type: 'baySemi',
      footway: behindWalk,
      eaves: 5.9,
      ridge: 8.1,
      depth: 9,
      wall: brick,
      upper: plaster,
      quoins: false,
      sides: brick,
      cover: dark,
      bay: { at: 0.73, wide: 2.9, apron: plaster, top: 'hip' },
      drive: 'front',
      paving: 'block',
      rear: [2.6, 3.55, 'lean'],
      homes: [
        [
          'w172912758',
          'L',
          {
            edge: 5,
            door: 1.75,
            garden: 'hedge',
            paint: '#293d49',
            rear: [
              [3, [5.1, 6, 'hip']],
              [4.1, 2.8],
            ],
          },
        ],
        [
          'w172912767',
          'R',
          {
            crossing: 6.1,
            edge: 3,
            door: 2.45,
            upperWindows: [[0.33, 1, 2]],
            garden: 'open',
            paint: '#425946',
            paving: 'gravel',
          },
        ],
      ],
    },
    {
      type: 'paleSemi',
      edge: 3,
      footway: behindWalk,
      eaves: 5.5,
      ridge: 7.7,
      depth: 9.15,
      wall: plaster,
      cover: 'concrete:#705c4f',
      porch: 'arch',
      bay: { base: brick, wide: 3, at: 0.74 },
      lower: [[0.41, 1.05, 2]],
      upperWindows: [
        [0.24, 1.15, 2],
        [0.72, 1.95, 3],
      ],
      drive: 'front',
      paving: 'gravel',
      homes: [
        ['w172912784', 'L', { crossing: 6.2, door: 1.8, garden: 'beds', paint: '#637064' }],
        [
          'w172912771',
          'R',
          { door: 2.45, garden: 'hedge', paint: '#892f28', paving: 'block', wall: 'render:#ded9c8' },
        ],
      ],
    },

    // South side. Two set well back with a separate outbuilding near the
    // verge. The next four fronts form two much shallower garden courts.
    {
      type: 'detached',
      footway: behindWalk,
      eaves: 6.6,
      ridge: 8.6,
      edge: 1,
      wall: 'brick:#874d3f',
      upper: plaster,
      cover: 'plain:#604737',
      porch: 'round',
      bay: { storeys: 2, at: 0.74, wide: 3.1, top: 'hip' },
      upperWindows: [[0.23, 1.3, 2]],
      lower: [[0.42, 1.05, 2]],
      glazing: 'bars',
      homes: [
        ['w918489020', 'R', { door: 1.8, garden: 'hedge', drive: 'front', paving: 'gravel', paint: '#354c3c' }],
      ],
    },
    {
      type: 'detached',
      footway: behindWalk,
      eaves: 5.4,
      ridge: 7.6,
      edge: 3,
      depth: 7.6,
      wall: 'brick:#a16e55',
      cover: dark,
      bay: { at: 0.78, wide: 3.3, top: 'hip' },
      lower: [[0.2, 2.4, 3]],
      upperWindows: [
        [0.2, 1.95, 3],
        [0.5, 1.1, 2],
        [0.78, 2.3, 3],
      ],
      rear: [2.8, 3.6, 'hip'],
      porch: 'glazed',
      homes: [
        [
          'w172912807',
          'C',
          { crossing: 6.35, garden: 'beds', drive: 'none', paving: 'gravel', paint: '#ece6d7' },
        ],
      ],
    },
    {
      type: 'paleSemi',
      footway: behindWalk,
      eaves: 5.4,
      ridge: 7.6,
      depth: 8.85,
      wall: 'render:#e6dfcf',
      cover: 'plain:#685145',
      bay: { at: 0.73, wide: 3, top: 'hip', base: brick },
      lower: [[0.42, 1.1, 2]],
      upperWindows: [
        [0.2, 1.1, 2],
        [0.47, 0.8, 1],
        [0.73, 2.1, 3],
      ],
      homes: [
        [
          'w172912808',
          'R',
          {
            edge: 1,
            garden: 'open',
            drive: 'full',
            paving: 'block',
            paint: '#364346',
            rear: [2.45, 3.1, 'lean'],
          },
        ],
        [
          'w172912817',
          'L',
          {
            crossing: 6.2,
            edge: 5,
            door: 1.85,
            garden: 'beds',
            drive: 'none',
            paving: 'flags',
            paint: '#8b4131',
            rear: [2.55, 3.4, 'hip'],
          },
        ],
      ],
    },
    {
      type: 'baySemi',
      footway: behindWalk,
      edge: 1,
      eaves: 5.5,
      ridge: 8,
      depth: 9,
      wall: brick,
      upper: plaster,
      sides: brick,
      quoins: false,
      cover: dark,
      bay: { at: 0.76, wide: 3.05, apron: 'tile:#875640', top: 'hip' },
      lower: [[0.43, 1.25, 2]],
      upperWindows: [
        [0.2, 1.3, 2],
        [0.45, 0.88, 1],
      ],
      homes: [
        [
          'w172912778',
          'R',
          { crossing: 6.35, door: 1.7, garden: 'open', drive: 'full', paving: 'gravel', paint: '#365548' },
        ],
        ['w172912816', 'L', { door: 2.05, garden: 'hedge', drive: 'none', paint: '#303d4a', porch: 'hood' }],
      ],
    },
    {
      type: 'detached',
      footway: behindWalk,
      edge: 3,
      depth: 9.3,
      eaves: 5.6,
      ridge: 8.05,
      wall: brick,
      upper: plaster,
      cover: 'plain:#6a473a',
      porch: 'arch',
      bay: { at: 0.73, wide: 3, top: 'hip' },
      rear: [2.7, 3.6, 'lean'],
      lower: [[0.4, 0.95, 1]],
      glazing: 'bars',
      homes: [
        [
          'w172912797',
          'R',
          { crossing: 6.1, door: 1.68, garden: 'beds', paving: 'gravel', drive: 'side', paint: '#2e4649' },
        ],
      ],
    },
  ],
  // Unlabelled small detached buildings by the two longest front gardens.
  blocks: [
    [
      'w238449224',
      'store',
      {
        front: 3,
        eaves: 2.4,
        ridge: 3.7,
        roof: 'gable',
        ridges: 'across',
        cover: 'plain:#765444',
        wall: brick,
        walls: { 3: ['G'], 1: ['s'] },
        garageDoor: '#535d5b',
      },
    ],
    [
      'w918489021',
      'store',
      {
        front: 1,
        eaves: 2.5,
        ridge: 3.5,
        roof: 'hip',
        cover: dark,
        wall: 'brick:#855744',
        walls: { 1: ['GG'], 2: ['s'] },
        garageDoor: '#d6d5ca',
      },
    ],
  ],
} satisfies StreetStudy
