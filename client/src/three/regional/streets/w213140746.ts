import type { StreetStudy } from '../streetStudies'

// Hartington Court garages. OSM garages and drive, 16 December 2026.
// The 17 m wall faces the dogleg in the drive. Door count and roof are
// estimates. The drive already provides the hardstanding.
export default {
  blocks: [
    [
      'w213140733',
      'store',
      { front: 2, eaves: 2.61, garageDoor: '#7b8888', wall: 'brick:#9e795f', walls: { 2: ['GGGGGG'] } },
    ],
  ],
} satisfies StreetStudy
