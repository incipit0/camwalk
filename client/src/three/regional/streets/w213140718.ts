import type { StreetStudy } from '../streetStudies'

// Two small yard buildings at the elbow of the service lane behind the
// west end of Rathmore Road. December 2026 OSM identifies the western
// garage. The matching store use, heights and finishes are estimates.
export default {
  blocks: [
    [
      'w213140740',
      'store',
      { front: 0, eaves: 2.61, wall: 'gault:#a68f6d', garageDoor: '#5e635b', walls: { 0: ['GGG'] } },
    ],
    [
      'w213140725',
      'store',
      {
        front: 3,
        eaves: 2.69,
        ridge: 3.61,
        roof: 'gable',
        cover: 'slate:#555657',
        wall: 'brick:#9c6652',
        walls: { 3: ['GL'], 0: ['s.s'] },
      },
    ],
  ],
} satisfies StreetStudy
