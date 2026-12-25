import type { StreetStudy } from '../streetStudies'

// Mander Way, a close of buff brick homes off Mowbray Road, late twentieth
// century by its look. It lies about 150 m beyond the walk.
//
// Roofs, garages and the large porch come from the Environment Agency 1 m height
// survey flown on 11 December 2019. The bands, brown frames and tiled roofs are in
// https://www.geograph.org.uk/photo/6674527 (November 2020), with that porch at
// the first house on the left. Another house there has a small gabled porch,
// drawn here as a hood. Which of the others have one is an estimate. Door sides
// follow the pairs, and the garden sides are estimates.
export default {
  homes: [
    // Pair across the ridge, with one broad gable to the road.
    {
      type: 'buffHouse',
      cover: 'pantile:#80604b',
      edge: 0,
      eaves: 5.3,
      ridge: 8.1,
      ridges: 'across',
      depth: 8.5,
      homes: [
        ['w177303727', 'L'],
        ['w174291173', 'R'],
      ],
    },
    // Pairs along the road with plain gable ends.
    {
      type: 'buffHouse',
      cover: 'pantile:#80604b',
      edge: 2,
      eaves: 5.4,
      ridge: 8.2,
      depth: 8.7,
      homes: [
        ['w174291186', 'L'],
        ['w177303725', 'R'],
        ['w174291214', 'L'],
        // The south strip is a tiled garage.
        ['w177303730', 'R', { edge: 4, main: [-1, 4.2], side: [2.4, 3.7, 'gable'] }],
        // Brick porch with the door in its south side, under a steep tiled roof of
        // its own. Its gable to the road has dark timbers on cream.
        [
          'w177303726',
          'L',
          {
            edge: 0,
            porch: 'none',
            add: [
              {
                at: [0.4, 2.9, -1.9, 0],
                wing: {
                  eaves: 2.2,
                  walls: { left: { door: 0.42 }, front: { lower: [[0.62, 0.35, 1]] }, right: {} },
                },
              },
              {
                at: [0.33, 2.97, -1.97, 0],
                wing: {
                  eaves: 2.25,
                  ridge: 3.75,
                  roof: 'gable',
                  open: 2.15,
                  wall: 'render:#e6e1d3',
                  timber: '#40332b',
                  walls: { left: {}, front: {}, right: {} },
                },
              },
            ],
          },
        ],
        // Only the south third is a house. The rest is a double garage.
        [
          'w174291162',
          'R',
          {
            edge: 0,
            main: [-1, 2.9],
            door: 6.1,
            porch: 'hood',
            hood: '#4d3f35',
            lower: [],
            upperWindows: [[0.8, 1.2, 2]],
            side: { eaves: 2.4, ridge: 3.8, roof: 'gable', garage: true },
          },
        ],
      ],
    },
    // The homes round the head of the close are of red brick with buff bands.
    // This one has its eaves to the road. Its colour follows its neighbours.
    {
      type: 'buffHouse',
      cover: 'pantile:#80604b',
      edge: 3,
      eaves: 5.4,
      ridge: 7.3,
      depth: 6.1,
      wall: 'brick:#b06c4e',
      band: 'gault:#c9ae7c',
      lintel: 'gault:#c9ae7c',
      homes: [['w174291196', 'R']],
    },
    // Bungalow or garage block, in the finish of the close.
    {
      type: 'lowBungalow',
      edge: 1,
      eaves: 2.9,
      ridge: 5,
      depth: 8.8,
      wall: 'gault:#c9ae7c',
      cover: 'pantile:#80604b',
      frame: '#4a3a30',
      trim: '#4d3f35',
      gutter: '#3a302a',
      homes: [
        [
          'w174291205',
          'C',
          {
            lower: [
              [0.2, 1.8, 3],
              [0.78, 1.8, 3],
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
