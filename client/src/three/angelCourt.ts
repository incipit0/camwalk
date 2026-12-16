import type { Vec2 } from '../geo'
import { Panels } from './MarketPhoto'

// No 26 turns the corner. Project the entrance and stone tower onto the
// first 3.8 metres of Trinity Lane, avoiding pedestrians further up it.
const front26: [Vec2, Vec2] = [
  [43.34, -323.6],
  [39.29, -336.13],
]
const lane26: [Vec2, Vec2] = [front26[1], [35.48, -335.68]]
function archWindows() {
  const p = new Panels(960, 639)
  // A separate chart for the carved shield beside the chimney.
  p.patch(front26, 0.508, 0.614, 4.02, 6.31, [263, 302, 305, 293, 306, 373, 255, 379], 0.132)
  // Split at each pier instead of stretching one photograph over the
  // arcade. Use clear glass in the obstructed end bay.
  p.patch(front26, 0.015, 0.175, 0, 3.87, [390, 387, 492, 348, 494, 611, 384, 584], 0.074)
  p.patch(front26, 0.175, 0.392, 0.571, 3.87, [146, 412, 210, 400, 211, 526, 142, 522], 0.081)
  p.patch(front26, 0.392, 0.609, 0.571, 3.87, [209, 400, 283, 387, 284, 533, 209, 524], 0.081)
  p.patch(front26, 0.609, 0.826, 0.571, 3.87, [283, 387, 381, 368, 376, 540, 284, 533], 0.081)
  return p.geometry()
}
function angel() {
  const p = new Panels(960, 1440)
  p.patch(lane26, 0, 1, 3.87, 10.5, [345, 315, 575, 384, 556, 923, 355, 907], 0.185)
  p.patch(lane26, 0.003, 0.989, 0.017, 3.874, [345, 908, 536, 920, 530, 1218, 351, 1226], 0.106)
  // Turn the projecting three-light bay around the corner. The side
  // photograph here is nearly edge-on, so use the matching north face.
  p.patch(front26, 0.783, 1, 3.87, 10.5, [345, 315, 575, 384, 556, 923, 355, 907], 0.185)
  p.patch(front26, 0.826, 0.983, 0.016, 3.91, [344, 915, 543, 920, 528, 1219, 353, 1224], 0.091)
  // Retain the garment rails visible inside the open doorway behind
  // the displays, rather than projecting the old sale lettering.
  p.patch(front26, 0.175, 0.392, 0.657, 2.49, [419, 1062, 482, 1061, 482, 1173, 416, 1172], 0.096)
  p.patch(front26, 0.392, 0.609, 0.657, 2.49, [406, 1052, 486, 1052, 486, 1139, 406, 1139], 0.096)
  p.patch(front26, 0.609, 0.826, 0.657, 2.49, [422, 1082, 483, 1082, 483, 1176, 421, 1176], 0.096)
  return p.geometry()
}
export const angelCourt = [
  { file: 'reiss', create: archWindows, strength: 1.28 },
  { file: 'angel', create: angel, strength: 1.09 },
]
