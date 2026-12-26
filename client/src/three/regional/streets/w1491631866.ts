import type { StreetStudy } from '../streetStudies'

// West of the short footpath from Hartington Grove to Blinco Grove.
// The unlabelled 3.5 m square store abuts the path. Keep its face flush.
// Eaves, felt cover and the ventilated opening are estimates.
export default {
  blocks: [
    [
      'w1419250743',
      'store',
      {
        front: 1,
        eaves: 2.62,
        ridge: 2.62,
        wall: 'brick:#986449',
        overhang: 0,
        cover: 'felt:#68696a',
        street: ['L'],
        door: '#45514c',
      },
    ],
  ],
} satisfies StreetStudy
