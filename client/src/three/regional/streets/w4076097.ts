import type { StreetStudy } from '../streetStudies'

// Priory Street at Westfield Lane: the short row on the south-east corner, the
// zinc-roofed flats opposite and the garages behind them.
//
// Castle and Victoria Road Conservation Area Appraisal, June 2012, page 29. Its
// photograph of the flats, by AC Architects of Cambridge, shows cream brick, a
// steep zinc roof from the ground-floor ceiling over a room in the roof, two
// roof lights, a window round the corner of Priory Street and two doors in a
// boarded recess behind railings. The map does not name the building. It is the
// only outline whose corner, length, depth and surroundings agree with the view.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Measured: eaves and ridges, Environment Agency 1 m height survey of 11 December
// 2019. The bend of the zinc roof stands at the eaves of the survey, 5 m.
// Estimates: the back of the flats, the fronts of the row and the garages, for
// which the survey has no height.

export default {
  homes: [
    {
      type: 'lintelRow',
      edge: 2,
      eaves: 6.1,
      ridge: 7.9,
      depth: 6.2,
      wall: 'gault:#a59572',
      stackWall: 'gault:#a59572',
      gardenWall: 'gault:#a59572',
      outrigger: false,
      garden: 'wall',
      homes: [
        [
          'w161768110',
          'RLR',
          {
            each: {
              0: { paint: '#33413c' },
              1: { coat: 'painted:#e4ded0', paint: '#7a2f2b' },
              2: { paint: '#2b3d57', walls: { right: { upper: [[0.5, 0.9, 1]] } } },
            },
          },
        ],
      ],
    },
    {
      type: 'infill',
      road: 'w108508527',
      edge: 1,
      floors: 2,
      eaves: 2.75,
      ridge: 6.7,
      knee: [2.35, 0.95],
      depth: 6.9,
      overhang: 0.14,
      wall: 'gault:#cfb789',
      cover: 'zinc:#84888a',
      crest: '#777c7f',
      trim: '#777c7f',
      gutter: '#777c7f',
      glazing: 'plain',
      frame: '#e9e9e6',
      sill: '#8f9496',
      porch: 'recess',
      doorStyle: 'tall',
      paint: '#59676a',
      stack: 'none',
      heads: [2.25, 4.8],
      tall: [1.45, 1.2],
      upperWindows: [],
      dormers: [],
      loft: ['light'],
      garden: 'paved',
      homes: [
        [
          'w161764281',
          'RL',
          {
            each: {
              0: {
                lower: [
                  [0.86, 1.75, 1],
                  [0.32, 0.5, 1],
                ],
                roofLights: [0.66],
              },
              1: { lower: [[0.32, 0.5, 1]], roofLights: [0.62] },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w161768123',
      'store',
      { front: 0, eaves: 2.45, wall: 'gault:#a59572', walls: { 0: ['GGG'] }, garageDoor: '#d9d7cf' },
    ],
  ],
} satisfies StreetStudy
