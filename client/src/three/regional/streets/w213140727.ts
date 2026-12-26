import type { StreetStudy } from '../streetStudies'

// Concrete back lane behind the Edwardian terrace on Rathmore Road.
// OSM 16 December 2026 supplies the service route and the small yard
// outlines. The garage/workshop at the south end of a garden is described
// at https://alto-live.s3.amazonaws.com/y8NNX3Sxxyr-jDfHgAdfX2ng9KQ/IPFz5lqyQdSHuClSFK3aOEcTHio/Brochure/%5B0%5D/p16NFEOFPUW56de7RToVvg.pdf
// Door counts, workshop glazing, colours and all heights are estimates.
export default {
  blocks: [
    [
      'w1319843858',
      'store',
      { front: 0, eaves: 2.61, wall: 'gault:#b39871', garageDoor: '#626459', walls: { 0: ['GGL'], 4: ['s'] } },
    ],
    [
      'w1319843862',
      'store',
      { front: 0, eaves: 2.61, garageDoor: '#cac6b8', wall: 'brick:#986753', walls: { 0: ['GG'] } },
    ],
    [
      'w1319843859',
      'store',
      {
        front: 0,
        eaves: 2.65,
        garageDoor: '#7c8683',
        wall: 'brick:#9a785e',
        walls: { 0: ['GGLGGGG'], 6: ['s.s'] },
      },
    ],
    [
      'w1319843860',
      'store',
      { front: 0, eaves: 2.65, garageDoor: '#535e60', wall: 'plank:#817467', walls: { 0: ['GG'] } },
    ],
    [
      'w1319843861',
      'store',
      {
        front: 0,
        eaves: 2.72,
        ridge: 3.59,
        roof: 'gable',
        cover: 'concrete:#60564d',
        garageDoor: '#575e5b',
        wall: 'brick:#a67861',
        walls: { 0: ['GLG'], 2: ['s'], 4: ['s'] },
      },
    ],
  ],
} satisfies StreetStudy
