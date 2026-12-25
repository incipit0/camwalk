import type { BuildingDetail } from './types'

// A range with a rounded south end behind the houses. The map gives the outline, and the Environment Agency 1 m
// height survey of 11 December 2019 its roof, 7.8 m high. The walls and windows are estimates.
// The row in regional/streets/w4066407.ts draws it.
export default {
  id: 'w129101968',
  name: "School hall, St Paul's Road",
  partOf: 'w129101967',
  view: [836, 667, 841, 660, 3],
  wall: 'gault:#8b8069',
  eaves: 4.2,
} satisfies BuildingDetail
