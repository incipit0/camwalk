import type { BuildingDetail } from './types'

// The three projected shopfronts share the same upper storeys. Their
// measurements, image crops and trim live together in trinityWest.ts.
export default {
  id: 'w1288738592',
  name: '35–37 Trinity Street',
  aliases: ['Aesop', 'Up & Running', 'Rohan', '35 Trinity Street', '36 Trinity Street', '37 Trinity Street'],
  view: [51.28, -265.52, 44.9, -267.34, 3.025],
  wall: 'brick:#ad7354',
  facade(_k, { x, yaw }) {
    return Math.sin(yaw) > 0.8 && x > 40
  },
} satisfies BuildingDetail
