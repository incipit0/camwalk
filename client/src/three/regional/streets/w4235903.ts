import type { StreetStudy } from '../streetStudies'

// Magnolia Close. The City Council's 18 December 2008 site description,
// sections 1.1–1.3, gives six bungalows of the late 1950s to early 1960s,
// ridge directions and the two rear dormers behind the planting at no. 6.
// The east pair stand well beyond the end of the mapped turning head.
// https://democracy.cambridge.gov.uk/Data/South%20Area%20Committee/20081218/Agenda/Item%2010.2%20-%205%20Magnolia%20Close.pdf
// No. 5 has since been replaced. See places/magnoliaGarden. Heights follow
// EA ranges, except for the low garage behind no. 4. Colours, annex uses,
// porch and window divisions estimated. One roof box groups the rear lights.
const lightBrick = 'gault:#bda37a'
const tile = 'concrete:#675751'
export default {
  homes: [
    {
      type: 'lowBungalow',
      edge: 2,
      wall: lightBrick,
      cover: tile,
      eaves: 3.42,
      ridge: 5.48,
      depth: 8.63,
      lower: [
        [0.18, 2.36, 3],
        [0.78, 2.81, 4],
      ],
      garden: 'beds',
      drive: 'front',
      plot: 9.67,
      homes: [
        ['w172265184', 'C', { paint: '#365044', ridge: 5.32, porch: 'canopy', paving: 'gravel' }],
        [
          'w172265159',
          'C',
          {
            depth: 9.09,
            paint: '#374552',
            ridge: 5.59,
            roofLights: [0.21, 0.75],
            loft: ['lights'],
            garden: 'open',
          },
        ],
      ],
    },
    {
      type: 'lowBungalow',
      wall: 'brick:#b28864',
      cover: 'concrete:#765746',
      eaves: 3.13,
      ridge: 5.39,
      depth: 9.8,
      garden: 'wall',
      drive: 'front',
      homes: [
        [
          'w172265140',
          'R',
          {
            edge: 3,
            lower: [
              [0.37, 1.68, 2],
              [0.73, 3.1, 4],
            ],
            rear: 2.65,
            paint: '#663932',
            porch: 'hood',
          },
        ],
        [
          'w172265152',
          'C',
          {
            edge: 1,
            depth: 9.62,
            wall: lightBrick,
            eaves: 3.54,
            ridge: 5.58,
            garden: 'beds',
            lower: [
              [0.19, 2.52, 3],
              [0.79, 2.6, 3],
            ],
            dormers: [
              [0.25, 1.62, 2, 5.05, 1.19],
              [0.75, 1.62, 2, 5.05, 1.19],
            ],
            dormerRoof: 'flat',
            dormerWall: 'board:#827a6e',
            paint: '#334343',
          },
        ],
      ],
    },
    {
      type: 'lowBungalow',
      road: 'w176968141',
      edge: 6,
      depth: 9.45,
      eaves: 3.17,
      ridge: 5.32,
      wall: lightBrick,
      cover: tile,
      lower: [
        [0.35, 1.69, 2],
        [0.73, 3.14, 4],
      ],
      loft: ['box'],
      side: 2.76,
      rear: 2.74,
      plot: 5.13,
      drive: 'front',
      garden: 'hedge',
      homes: [['w172265141', 'L', { paint: '#4b3931', paving: 'gravel' }]],
    },
  ],
  blocks: [
    [
      'w172265175',
      'store',
      {
        front: 1,
        eaves: 2.65,
        ridge: 2.65,
        wall: 'brick:#ac825e',
        street: ['G'],
        garageDoor: '#d8d2ba',
        walls: { 2: ['s.s'] },
      },
    ],
    [
      'w172265167',
      'store',
      {
        front: 2,
        eaves: 4.46,
        ridge: 6.17,
        roof: 'gable',
        wall: lightBrick,
        cover: tile,
        garageDoor: '#756559',
        head: 2.31,
        glazing: 'top',
        bands: [[2.54, 0.13, 'board:#755d4b']],
        walls: { 0: ['wsw'], 1: ['n', 's'], 2: ['GGn'], 3: ['n', 's'] },
      },
    ],
  ],
} satisfies StreetStudy
