import type { StreetStudy } from '../streetStudies'

// The rear house has a Hartington Grove address in the December 2026 map.
// Its access follows this lane, ending just south of edge 4. Mapped plan
// only. The roof height, age, garden depth, doors and outbuilding use are
// estimates. Keep the end of the lane clear of walls and hedges.
export default {
  homes: [
    {
      type: 'infill',
      edge: 4,
      eaves: 5.24,
      ridge: 7.26,
      side: [5.17, 6.94, 'cross'],
      wall: 'gault:#bba278',
      garden: 'open',
      drive: 'none',
      plot: 2.54,
      paving: 'flags',
      homes: [['w222505476', 'R', { paint: '#4a605f' }]],
    },
  ],
  blocks: [
    [
      'w1464095033',
      'store',
      {
        front: 1,
        eaves: 2.58,
        wall: 'plank:#755b41',
        roof: 'gable',
        ridge: 3.37,
        cover: 'felt',
        walls: { 1: ['G'], 2: ['s.'] },
      },
    ],
    [
      'w1464095034',
      'store',
      {
        front: 4,
        eaves: 2.61,
        wall: 'brick:#916755',
        garageDoor: '#c3c7c0',
        walls: { 4: ['GG'], 1: ['sL'], 6: ['..'] },
      },
    ],
  ],
} satisfies StreetStudy
