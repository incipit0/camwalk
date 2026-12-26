import type { StreetStudy } from '../streetStudies'

// Homerton. The 2012 appraisal describes two gault and slate lodges,
// one gable end on with bargeboards, the other hipped with three bays.
// East House appears on the 2013 college plan. Regular room windows on
// both long elevations and a stair by the western path are estimates.
// https://www.greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf
// https://cam-pgmc.ac.uk/storage/files/pages/05437da5e900b3a0c2eaab45cde0796451336091.pdf
// 16 December 2026 OSM footprints, surveyed EA range for East House.
// Lodge heights and assignment of the two roof shapes are estimates.
// Keep the mapped approach clear. The first path crosses the estimated
// verge to the cycle strip. The second meets the approach directly.
export default {
  homes: [
    {
      type: 'flatFront',
      road: 'w566807933',
      footway: 9.32,
      cover: 'slate:#636360',
      wall: 'gault:#bea87f',
      lintel: 'gault:#c8b794',
      glazing: 'sash',
      panes: [3, 2],
      trim: '#f0ebe0',
      porch: 'hood',
      doorStyle: 'panel',
      stack: 'far',
      stackWall: 'gault:#b29a71',
      stackHead: 'corbel',
      garden: 'open',
      drive: 'none',
      paving: 'gravel',
      eaves: 5.69,
      ridge: 8.31,
      homes: [
        [
          'w148113979',
          'L',
          {
            edge: 1,
            crossing: 7.06,
            ridges: 'across',
            roof: 'gable',
            paint: '#334847',
            overhang: 0.34,
            finial: '#eee3cf',
            gableWindows: [[0.5, 0.81, 1]],
            lower: [[0.677, 1.51, 2]],
            upperWindows: [
              [0.244, 1.12, 1],
              [0.69, 1.42, 2],
            ],
          },
        ],
        [
          'w148113983',
          'C',
          {
            edge: 5,
            roof: 'hip',
            paint: '#684539',
            side: [4.91, 6.26, 'cross'],
            lower: [
              [0.18, 0.92, 1],
              [0.82, 0.92, 1],
            ],
            upperWindows: [
              [0.18, 0.92, 1],
              [0.5, 0.92, 1],
              [0.82, 0.92, 1],
            ],
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w148113985',
      'studentRooms',
      {
        front: 0,
        roof: 'gable',
        ridges: 'along',
        cover: 'concrete:#605348',
        floors: 4,
        eaves: 10.8,
        ridge: 12,
        parapet: 0,
        wall: 'brick:#ae775a',
        frame: '#e3e2d9',
        panel: 'board:#6a5546',
        trim: '#655d54',
        sill: '#d2ccc0',
        glazing: 'top',
        pitch: 2.94,
        usual: ['P'],
        canopy: 'slab',
        walls: { 0: ['PPPPPPPP'], 1: ['.ww.'], 2: ['PPPPPPPP'], 3: ['.g.', '.D.'] },
        sizes: { P: [1.38, 1.56, 2], g: [2.41, 2.16, 3], D: [2.34, 2.26, 2] },
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
