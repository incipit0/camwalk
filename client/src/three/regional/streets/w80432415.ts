import type { StreetStudy } from '../streetStudies'

// The top of Mowbray Road. These homes stand 57 to 125 m beyond the walk and are
// only seen across the roundabout, so they have no gardens or small parts.
//
// Rooflines come from the Environment Agency 1 m height survey of 2022, except
// for the new flats. Outlines on the map lie 2 to 4 m north of the survey, so
// extensions are placed from the houses. Colours and bays follow
// https://www.geograph.org.uk/photo/998663 (9 October 2008, east side) and
// https://www.geograph.org.uk/photo/7321153 (25 October 2022, west side).
// Door sides follow the pairs. Rear windows and doors are estimates.
export default {
  homes: [
    // New flats, one block over two outlines on the site of an older pair.
    // https://www.geograph.org.uk/photo/7649535 (12 November 2023). Heights and
    // the depth of 9 m are from the council report on 17/1615/FUL (25 April
    // 2018). The survey still shows the old pair. The outlines run 2 m deeper,
    // which is drawn as a low terrace. Each half has half of the small gable.
    {
      type: 'newGabled',
      edge: 0,
      eaves: 5.1,
      ridge: 9.5,
      depth: 9,
      rear: { eaves: 0.55, roof: 'flat', cover: 'felt:#8f8b83', walls: { rear: {} } },
      cover: 'slate:#50545c',
      crest: '#4b5058',
      wall: 'gault:#c0b196',
      trim: '#33363a',
      gutter: '#2c2f32',
      porch: 'none',
      doorStyle: 'tall',
      paint: '#33373b',
      lower: [[0.72, 1.55, 2]],
      upperWindows: [[0.72, 1.55, 2]],
      homes: [
        [
          'w177351283',
          'R',
          {
            add: [
              {
                at: [5.07, 6.67, -0.25, 0],
                wing: {
                  eaves: 5.1,
                  ridge: 6.35,
                  roof: 'shed',
                  walls: { front: { upper: [[0.55, 0.72, 1]], door: 0.55 } },
                },
              },
            ],
          },
        ],
        [
          'w172667454',
          'L',
          {
            add: [
              {
                at: [0, 1.6, -0.25, 0],
                wing: {
                  eaves: 5.1,
                  ridge: 6.35,
                  roof: 'shed',
                  walls: { front: { upper: [[0.45, 0.72, 1]], lower: [[0.4, 1, 1]] } },
                },
              },
            ],
          },
        ],
      ],
    },
    // Pair with red pantiles, pebbledash and one tiled canopy on brick ends.
    // https://www.geograph.org.uk/photo/7425841 (7 March 2023)
    {
      type: 'paleSemi',
      edge: 0,
      eaves: 5.4,
      ridge: 8.3,
      depth: 8.8,
      cover: 'pantile:#7d4837',
      crest: '#74412f',
      hood: 'pantile:#85503f',
      wall: 'brick:#7f5143',
      upper: 'dash:#a5916f',
      sides: 'dash:#a5916f',
      quoins: 'brick:#7f5143',
      porch: 'lean',
      stackWall: 'brick:#7a4c3f',
      paint: '#eceae4',
      bay: { wide: 2.1 },
      upperWindows: [
        [0.2, 0.75, 1],
        [0.66, 1.4, 3],
      ],
      homes: [
        ['w177351262', 'L'],
        ['w172667510', 'R'],
      ],
    },
    // Large white house. The survey shows a slope to the road, a flat top at
    // ridge level and a lower two-storey wing behind. Windows are estimates.
    {
      type: 'detached',
      edge: 2,
      eaves: 5.6,
      ridge: 8.5,
      depth: 11.6,
      ridgeAt: 5.2,
      rearEaves: 8.4,
      roof: 'half',
      wall: 'render:#e9e7df',
      cover: 'plain:#4d423b',
      crest: '#463b35',
      rear: [5.5, 6.9, 'hip'],
      porch: 'arch',
      bay: { storeys: 2, wide: 2.8 },
      lower: [[0.45, 2.1, 3]],
      upperWindows: [
        [0.1, 0.9, 1],
        [0.45, 2.1, 3],
      ],
      homes: [['w172667480', 'L']],
    },
    // White pair with a cream side wall. The south half ends in a gable with a
    // box dormer at the back. Bay form is an estimate.
    {
      type: 'tallBaySemi',
      eaves: 5.5,
      ridge: 8.1,
      depth: 8.5,
      sides: 'render:#d9cba6',
      crest: '#5c463b',
      homes: [
        ['w177303050', 'L', { edge: 2, add: [{ at: [0.4, 4.8, 8.5, 11.5], wing: 2.9 }] }],
        [
          'w177303049',
          'R',
          {
            edge: 4,
            roof: 'gable',
            loft: ['box'],
            lower: [[0.44, 1.2, 2]],
            upperWindows: [
              [0.15, 0.95, 1],
              [0.44, 1.2, 2],
            ],
            rear: [5.2, 6.4, 'hip'],
            add: [{ at: [2.4, 8.6, 12, 15.4], wing: 2.9 }],
          },
        ],
      ],
    },
    // Pair with a small gable over each bay.
    {
      type: 'tallBaySemi',
      edge: 2,
      eaves: 5.3,
      ridge: 7.8,
      depth: 7.7,
      bay: { top: 'gable' },
      crest: '#5c463b',
      homes: [
        ['w177303051', 'L', { rear: [4.5, 5.7, 'hip'] }],
        ['w177303052', 'R', { add: [{ at: [4.4, 7.2, 7.7, 10.6], wing: [5.1, 6.4, 'hip'] }] }],
      ],
    },
    // White over brick, with a hipped wing towards the road. The survey carries
    // the back 4 m further west than the outline.
    {
      type: 'detached',
      edge: [0, 2],
      eaves: 5.4,
      ridge: 7.2,
      depth: 5.7,
      front: [5.4, 7.2, 'hip'],
      wall: 'brick:#80574a',
      upper: 'render:#ebe9e2',
      split: 2.5,
      sides: 'render:#ebe9e2',
      cover: 'plain:#453d38',
      crest: '#443a35',
      door: 5.1,
      porch: 'hood',
      bay: false,
      homes: [['w172667552', 'L', { add: [{ at: [0, 6.6, 5.7, 9.6], wing: [5.4, 7, 'hip'] }] }]],
    },
    // North half of a pair with w177351258 in the next batch. No photograph
    // shows it, so the finish is an estimate by type.
    {
      type: 'paleSemi',
      edge: 0,
      eaves: 5.5,
      ridge: 8.1,
      depth: 7.4,
      homes: [
        [
          'w172667456',
          'R',
          {
            add: [
              { at: [6.4, 8.9, 1.4, 7], wing: 2.6 },
              { at: [0.3, 6.2, 7.4, 10], wing: 2.7 },
            ],
          },
        ],
      ],
    },
    // Bungalow and outbuildings in the back gardens. Only the survey shows
    // them. Walls, doors and windows are estimates.
    {
      type: 'bungalow',
      edge: 3,
      eaves: 3.3,
      ridge: 6.4,
      roof: 'gable',
      garden: 'none',
      homes: [['w172667490', 'C', { add: [{ at: [0.4, 4.6, -1.6, 0], wing: [2.3, 2.8, 'lean'] }] }]],
    },
    {
      type: 'garage',
      edge: 0,
      doorStyle: 'plank',
      homes: [
        ['w172667532', 'L', { eaves: 3.2, ridge: 3.4 }],
        ['w172667459', 'C', { eaves: 2.9, ridge: 2.9, doorStyle: 'garage' }],
      ],
    },
  ],
} satisfies StreetStudy
