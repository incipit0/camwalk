import type { StreetStudy } from '../streetStudies'

// Garlic Row, between Oyster Row and the bend by Mercers Row. The council
// housing history dates the street, not necessarily today's pairs. Guillebaud,
// PCAS 2008. Camcycle, Autumn 2026, p 21, gives context for the trade junction.
// https://capturingcambridge.org/wp-content/uploads/2015/11/West-Cambridge.-4.-Two-World-Wars-and-the-inter-war-lull.-PCAS.-2008.-P-Guillebaud.pdf#page=6
// https://www.camcycle.org.uk/images/blog/Camcycle-Autumn2026.pdf#page=21
// Two and three bed semis with parking and brick walls, listings seen Dec 2026.
// https://www.rightmove.co.uk/properties/174296696
// https://www.rightmove.co.uk/properties/94283664
// EA 2022 composite. Treat each 14 m house outline as a pair. Door positions,
// finishes and garden boundaries estimated. The stepped house on the north
// side has a smaller plan and opens to the separate asphalt footpath.
export default {
  tarmac: true,
  homes: [
    {
      type: 'councilPlain',
      edge: 1,
      wall: 'brick:#ab795b',
      roof: 'hip',
      cover: 'plain:#5c4e46',
      stackWall: 'brick:#a47558',
      stack: 'door',
      gutter: '#363538',
      trim: '#e2e0d8',
      frame: '#e9e6df',
      garden: 'hedge',
      drive: 'front',
      divider: 'picket',
      paving: 'flags',
      homes: [
        [
          'w137342724',
          'RL',
          {
            eaves: 5.7,
            ridge: 7.4,
            each: {
              0: { paint: '#3e5357', porch: 'lean', garden: 'beds' },
              1: { paint: '#6d4833', drive: 'none' },
            },
          },
        ],
        [
          'w137342725',
          'RL',
          {
            eaves: 5.5,
            ridge: 7.5,
            wall: 'brick:#9f6d52',
            each: {
              0: { paint: '#47352c', garden: 'wall', paving: 'block' },
              1: { paint: '#4a5647', porch: 'hood', garden: 'open' },
            },
          },
        ],
        [
          'w137342728',
          'RL',
          {
            road: 'w51285821',
            eaves: 5.8,
            ridge: 7.4,
            cover: 'slate:#504f4f',
            each: {
              0: { paint: '#43595e', garden: 'beds' },
              1: { paint: '#723b33', porch: 'lean', drive: 'none' },
            },
          },
        ],
        [
          'w137342726',
          'RL',
          {
            road: 'w51285821',
            eaves: 5.3,
            ridge: 7.4,
            each: {
              0: { paint: '#614235', garden: 'open', wall: 'render:#d9cdbc' },
              1: { paint: '#343c39', garden: 'wall', porch: 'hood' },
            },
          },
        ],
      ],
    },
    {
      type: 'infill',
      road: 'w939073433',
      // Run the last flags over the 28 cm garden margin to the asphalt.
      crossing: 0.77,
      edge: [5, 1],
      eaves: 5.1,
      ridge: 6.9,
      wall: 'gault:#bd9d74',
      cover: 'concrete:#60574e',
      front: {
        eaves: 5.1,
        ridge: 6.62,
        roof: 'gable',
        walls: { front: { lower: [[0.5, 2.12, 3]], upper: [[0.5, 1.88, 3]] } },
      },
      porch: 'hood',
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      paint: '#354c4e',
      homes: [['w137344393', 'R']],
    },
  ],
} satisfies StreetStudy
