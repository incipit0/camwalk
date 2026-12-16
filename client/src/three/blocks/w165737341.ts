import type { BuildingDetail } from './types'

// Low glazed pavilion in the bend, to the west of the music room.
export default {
  id: 'w165737341',
  name: 'Trinity Hall · Garret Hostel Lane return',
  view: [-184.92, -241.99, -177.88, -240.48, 3.43],
  wall: 'stock:#c89c73',
  roof: 'slate:#b08b71',
  eaves: 5.093,
  facade(k, { w, h, z }) {
    if (z > -236.91) return false
    k.box(0, 0.174, 0.05, w, 0.356, 0.142, 'stock:#946b49')
    k.box(0, h - 0.916, 0.06, w - 0.38, 1.429, 0.144, 'glass:#786854')
    k.box(0, h - 0.146, 0.127, w, 0.196, 0.377, '#653722')
    k.box(0, h - 1.681, 0.12, w, 0.117, 0.283, 'stone:#b7a07d')
    for (let i = -2; i <= 2; i++) k.box(((w - 0.385) * i) / 4, h - 0.916, 0.14, 0.093, 1.506, 0.154, '#743f2d')
    return true
  },
} satisfies BuildingDetail
