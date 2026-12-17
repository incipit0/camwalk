import type { BuildingDetail } from './types'
import { front, upper, soot, iron, brass, cream } from '../GreenSouth'

// https://capturingcambridge.org/centre/green-street/37-green-street/
// Residential door with a barred gate to the side alley.
export default {
  id: 'w1288648580',
  name: '37 Green Street',
  aliases: [],
  view: [136.92, -314.02, 139.92, -309.09, 3.41],
  wall: soot,

  facade(k, face) {
    const { w } = face
    if (!front(face)) return false
    upper(k, face, [-0.329, 0.067, 0.334])
    const doorX = -w * 0.297
    k.box(doorX, 1.286, 0.045, 1.336, 2.599, 0.085, '#212029')
    k.box(doorX, 0.138, 0.119, 1.493, 0.221, 0.278, 'stone:#a79c8e')
    for (const s of [-1, 1])
      for (const y of [0.67, 1.533]) k.box(doorX + s * 0.296, y, 0.101, 0.478, 0.689, 0.049, '#17181e')
    k.box(doorX, 1.02, 0.137, 0.438, 0.073, 0.03, brass)
    k.sign(doorX, 1.948, 0.12, 0.213, 0.149, '37', 'transparent', cream)
    k.box(doorX, 2.26, 0.115, 1.015, 0.244, 0.045, 'glass:#85837d')
    for (const y of [2.66, 2.873]) k.box(0, y, 0.106, w - 0.177, 0.205, 0.202, 'stone:#988570')
    const gate = 0.897,
      span = w * 0.468,
      green = 'metal:#2f5746'
    k.box(gate, 1.295, 0.048, span, 2.59, 0.069, '#3b3932')
    for (let i = 0; i <= 20; i++)
      k.rod(
        gate - span / 2 + (span * i) / 20,
        0.106,
        0.154,
        gate - span / 2 + (span * i) / 20,
        2.535,
        0.154,
        0.018,
        green,
        6
      )
    for (const y of [0.15, 1.026, 2.28]) k.box(gate, y, 0.171, span, 0.05, 0.069, green)
    k.rod(gate - span / 2, 2.334, 0.176, gate + span / 2, 0.16, 0.176, 0.04, green)
    k.cyl(-0.958, face.h / 2, 0.205, 0.056, 0.056, face.h, iron)
    for (const y of [0.41, 2.616, 5.829, 9.318]) k.cyl(-0.958, y, 0.205, 0.081, 0.081, 0.092, iron)
    return true
  },
} satisfies BuildingDetail
