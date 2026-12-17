import type { Kit } from '../kit'
import { bicycle } from '../furniture'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The unnamed rectangular footprint in front of r8388 is the tensile
// cycle shelter. The roof of the ordinary shell supplies the low plinth.
// https://www.cam.ac.uk/news/computer-lab-wins-national-award
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/1757-133m.jpg
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/cl6.jpg
// https://www.cst.cam.ac.uk/maps/gates1.pdf
type Point = [number, number, number]
const steel = 'metal:#9ca5a5',
  canvas = '#f3f1e7'

// Join a round tension ring to a scalloped rectangular edge. The shared
// edge of any two bays has the same height on both sides of the seam.
function sail(k: Kit, x: number, z: number, span: number) {
  const corner = [
    [-span, -2.545],
    [span, -2.545],
    [span, 2.545],
    [-span, 2.545],
  ]
  const ring = (side: number, t: number, r: number): Point => {
    const [a, b] = corner[side],
      [u, v] = corner[(side + 1) % 4]
    const dx = a + (u - a) * t,
      dz = b + (v - b) * t
    const ratio = r + ((1 - r) * 0.267) / Math.hypot(dx, dz)
    return [x + dx * ratio, 2.26 + 0.49 * Math.sin(Math.PI * t) * r + 2.87 * (1 - r) ** 2, z + dz * ratio]
  }
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++) {
        const a = ring(side, i / 6, j / 4),
          b = ring(side, (i + 1) / 6, j / 4)
        const c = ring(side, i / 6, (j + 1) / 4),
          d = ring(side, (i + 1) / 6, (j + 1) / 4)
        k.tri(a, c, b, canvas)
        k.tri(b, c, d, canvas)
      }
  k.cyl(x, 5.14, z, 0.286, 0.29, 0.096, steel, 20)
  k.cyl(x, 2.603, z, 0.059, 0.073, 5.09, steel, 8)
}

const model: BuildingDetail = {
  id: 'w1104719928',
  name: 'William Gates Building cycle park',
  view: [-1804, -743, -1796.6, -758, 2.85],
  eaves: 0.054,
  roofRise: 0,
  wall: 'stone:#766e68',
  roof: 'pavers:#c4bdb3',
  facade(k, { a, w }) {
    k.box(0, 0.075, -0.093, w, 0.08, 0.183, 'stone:#938f86')
    if (!near(a, -1787.5, -790.8)) return true
    const step = w / 6
    for (let i = 0; i < 6; i++) for (const z of [-2.69, -7.78]) sail(k, (i - 2.5) * step, z, step / 2)
    for (let i = 0; i <= 6; i++) {
      const x = (i - 3) * step
      for (const z of [-0.145, -5.235, -10.325]) k.rod(x * 0.988, 0.05, z, x, 2.28, z, 0.045, steel)
    }
    // Keep the rails and all parked bikes inside the mapped compound.
    for (const z of [-1.08, -9.08]) {
      for (let i = 0; i < 29; i++) {
        const x = (i - 14) * 1.288
        k.rod(x, 0.834, z - 0.35, x, 0.834, z + 0.35, 0.027, steel)
        for (const s of [-1, 1]) k.rod(x, 0.056, z + s * 0.35, x, 0.834, z + s * 0.35, 0.027, steel)
        if (i === 3 || i === 14 || i === 23)
          k.at(x + 0.144, 0.06, z, 0.068, () => bicycle(k, i === 14 ? '#ba5636' : '#31546b', false))
      }
    }
    return true
  },
}
export default model
