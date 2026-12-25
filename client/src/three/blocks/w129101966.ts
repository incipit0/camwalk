import type { BuildingDetail } from './types'

// A low classroom range at the back of the grounds. The map gives the outline, and the Environment Agency 1 m
// height survey of 11 December 2019 its roof, 4.7 m high. The walls, windows and doors are estimates.
// The row in regional/streets/w4066407.ts draws it.
export default {
  id: 'w129101966',
  name: "School classrooms, St Paul's Road",
  partOf: 'w129101967',
  view: [846, 646, 842, 637, 2.5],
  wall: 'gault:#8b8069',
  eaves: 3.4,
} satisfies BuildingDetail
