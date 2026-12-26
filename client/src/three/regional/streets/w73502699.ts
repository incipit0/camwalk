import type { StreetStudy } from '../streetStudies'

// Service lane off Priory Road. The EA 1 m regional survey (2022 composite)
// gives a low profile of 3.5 to 4.9 m for the house across its end.
// Only the mapped footprints and height range are known. Openings and
// materials are estimated, including the possible timber store to the north.
export default {
  homes: [
    {
      type: 'lowBungalow',
      edge: 1,
      eaves: 3.5,
      ridge: 4.9,
      depth: 8.2,
      roof: 'hip',
      wall: 'gault:#b6a587',
      cover: 'slate:#676768',
      trim: '#474546',
      garden: 'open',
      plot: 1.5,
      porch: 'hood',
      paving: 'flags',
      rear: [2.84, 3.75, 'lean'],
      lower: [
        [0.4, 1.21, 2],
        [0.76, 2.15, 3],
      ],
      homes: [['w73502705', 'L', { paint: '#354854' }]],
    },
    {
      type: 'shed',
      road: 'w3875507',
      edge: 0,
      eaves: 2.05,
      ridge: 2.56,
      wall: 'plank:#766558',
      homes: [['w882979292', 'R', { lower: [[0.69, 0.86, 1]] }]],
    },
  ],
} satisfies StreetStudy
