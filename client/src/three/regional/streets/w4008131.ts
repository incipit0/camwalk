import type { StreetStudy } from '../streetStudies'

// Camside behind Pye Terrace. One floor on the corner of Church Street,
// then the mapped lock-ups. OSM and EA 2022 composite. The bungalow sits
// close to the road. Roof material, brick tones and door side estimated.
export default {
  posts: [
    [1, 1, 14.83, 'lamp'],
    [2, -1, 24.29, 'lamp'],
  ],
  blocks: [
    [
      'w135697402',
      'councilFlats',
      {
        front: 1,
        eaves: 3,
        ridge: 3.9,
        floors: 1,
        roof: 'hip',
        wall: 'gault:#b99c76',
        frame: '#eeeae1',
        canopy: 'none',
        cover: 'concrete:#674f43',
        gutter: '#524c47',
        walls: { 1: ['WdsW'], 2: ['sW'], 3: ['WwW'], 0: ['ws'] },
        paths: false,
      },
    ],
    [
      'w1038236612',
      'store',
      {
        front: 1,
        eaves: 2.45,
        ridge: 2.58,
        roof: 'mono',
        street: ['GG'],
        wall: 'gault:#b49c7b',
        garageDoor: '#778181',
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
