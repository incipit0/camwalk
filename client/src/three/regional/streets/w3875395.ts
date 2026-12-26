import type { StreetStudy } from '../streetStudies'

// Oyster Row. Cambridge East Area Committee, 15 January 2009, describes the
// two blocks at Stanley Road and the surrounding semis and terraces. Follow
// the two footprints and low roof survey here. The report's proposed dormers
// and link do not establish what was built.
// https://democracy.cambridge.gov.uk/Data/East%20Area%20Committee/20090115/Agenda/Item%208.4%20-%202%20%E2%80%93%2014%20Oyster%20Row.pdf#page=1
// EA 1 m composite 2022. Estimate the small block from its neighbour, plus
// openings, brick colours, garden edges, lamp stations and the stepped plots.
export default {
  tarmac: true,
  posts: [
    [0, 1, 33.7, 'lamp'],
    [0, -1, 54.5, 'lamp'],
    [1, 1, 9.4, 'lamp'],
  ],
  blocks: [
    [
      'w137335966',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        eaves: 6,
        ridge: 7.5,
        wall: 'gault:#bd9f73',
        cover: 'concrete:#5d4e43',
        glazing: 'top',
        door: '#3b4a4a',
        canopy: 'hood',
        walls: { 2: ['WwwW', 'WDdW'], 3: ['Ws'], 1: ['.'], 0: ['WWww'] },
        fences: [
          ['beds', [0.47, -0.47], [3.34, -0.47], 0.63],
          ['beds', [8.67, -0.45], [11.7, -0.45], 0.64],
        ],
      },
    ],
    [
      'w137335974',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.98,
        ridge: 7.48,
        wall: 'gault:#b99c71',
        cover: 'concrete:#5d4e43',
        glazing: 'top',
        door: '#374245',
        canopy: 'hood',
        walls: { 2: ['Ww', 'WD'], 0: ['wW'], 1: ['ss'], 3: ['.'] },
      },
    ],
  ],
  homes: [
    {
      type: 'postWarSemi',
      edge: 2,
      eaves: 6.3,
      ridge: 8,
      cover: 'concrete:#604c42',
      wall: 'brick:#a76b4e',
      stack: 'none',
      garden: 'hedge',
      divider: 'wall',
      drive: 'front',
      paving: 'block',
      porch: 'lean',
      hood: 'concrete:#634e40',
      homes: [
        ['w137335973', 'RL', { each: { 0: { paint: '#345049' }, 1: { paint: '#774434', garden: 'wall' } } }],
      ],
    },
    {
      type: 'steppedRow',
      edge: 2,
      eaves: 5.8,
      ridge: 7.1,
      wall: 'gault:#baa074',
      cover: 'concrete:#574938',
      frame: '#664638',
      panels: 'board:#ebe1cf',
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      homes: [
        [
          'w137335965',
          'RLLR',
          {
            each: {
              0: { paint: '#3e484c', garden: 'beds' },
              1: { paint: '#703d35', crossing: 4.58 },
              2: { paint: '#51423e' },
              3: { paint: '#455740', garden: 'hedge' },
            },
          },
        ],
      ],
    },
    // The three narrow houses step around the outside of the bend. The
    // gravel spur is at the back of the plots.
    {
      type: 'leanPorch',
      edge: 2,
      eaves: 5.8,
      ridge: 7.2,
      wall: 'gault:#c4a97b',
      cover: 'concrete:#5e5047',
      garden: 'beds',
      drive: 'none',
      paving: 'block',
      homes: [
        ['w137335964', 'R', { paint: '#583b32', plot: 6.6, crossing: 4.58 }],
        // The verge fans out around the bend. Estimate the offset at the
        // near end of each plot. Keep the beds on the same line and run
        // the paths 3.56 m and 5.65 m farther to the mapped pavement.
        ['w137335967', 'L', { paint: '#3c4b47', plot: 7.3, footway: 7.2, crossing: 3.64, eaves: 5.7 }],
        [
          'w137335971',
          'L',
          { paint: '#5c4939', plot: 8.1, footway: 8.75, crossing: 3.1, eaves: 6, ridge: 7.1 },
        ],
      ],
    },
    {
      type: 'leanPorch',
      edge: 0,
      eaves: 6.1,
      ridge: 7.5,
      wall: 'gault:#bca073',
      frame: '#553c32',
      garden: 'open',
      drive: 'none',
      paving: 'block',
      homes: [
        [
          'w137334535',
          'RL',
          { crossing: 4.08, each: { 0: { paint: '#4f382b', garden: 'beds' }, 1: { paint: '#383c35' } } },
        ],
        [
          'w137334534',
          'LR',
          {
            eaves: 6,
            ridge: 7.6,
            road: 'w1315459856',

            // The second path meets the spur at an angle. Its far corner
            // is 7.56 m from the wall. Leave this corner plot open.
            each: { 0: { paint: '#465543', plot: 10.1 }, 1: { paint: '#583834', plot: 7.37, bins: false } },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
