import type { Kit } from '../kit'
import { brick, edge, felt, frame, wall, weathered, white, type Part } from '../regional/newHallRanges'
import { glass, hole, level, quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Range along the forecourt of Murray Edwards College, by Austin-Smith:Lord,
// 1995. Plan from OpenStreetMap, roof heights from Environment Agency 1 m
// lidar. Road end, concrete band, corner lamp and the white plant room in front:
// N Chadwick, 24 September 2019, https://www.geograph.org.uk/photo/6674885, and
// Keith Edkins, 20 June 2008, https://www.geograph.org.uk/photo/851687
// The map leaves out the plant room. Its length and the windows in the middle of
// the range are estimated.
const rim = 3.73,
  band = 2.68,
  render = 'matte:#e9e9e4'

const triple = (x: number): Part => {
  const h = hole(x, 1.5, 0.95, 1.5)
  return {
    hole: h,
    paint(k) {
      glass(k, h, -0.17, { frame: '#e6e5df', lights: 3, bars: [0.7], bar: 0.07 })
      k.box(x, 0.88, 0.04, 1.76, 0.12, 0.24, weathered)
    },
  }
}
const slot = (x: number, w: number, y: number, h: number): Part => {
  const o = hole(x, w, y, h)
  return { hole: o, paint: (k) => glass(k, o, -0.17, { frame, bars: [0.34, 0.68], bar: 0.06 }) }
}

/** White rendered box in front of the road end. Louvres face the gate. */
function plantRoom(k: Kit) {
  const [l, r, out, top] = [1.7, 9.1, 2.6, 3.05]
  k.at(l, 0, 0, -Math.PI / 2, () => {
    // X runs towards the wall of the range from the front corner.
    const w = out
    quad(k, 0, w, -0.2, top, 0, render)
    k.box(w / 2, 1.25, 0.01, w - 0.5, 2.5, 0.04, 'matte:#4d5152')
    for (let i = 0; i < 19; i++)
      k.box(w / 2, 0.14 + i * 0.125, 0.05, w - 0.56, 0.018, 0.09, 'metal:#a5a9a8', -0.6)
  })
  quad(k, l, r, -0.2, top, out, render)
  k.at(r, 0, out, Math.PI / 2, () => quad(k, 0, out + 1.3, -0.2, top, 0, render))
  k.at(r, 0, -1.3, Math.PI, () => quad(k, 0, r - 7, -0.2, top, 0, render))
  k.box((l + r) / 2, top + 0.05, out / 2, r - l + 0.12, 0.12, out + 0.12, 'metal:#8f9595')
  k.box((7 + r) / 2, top + 0.05, -0.65, r - 7 + 0.06, 0.12, 1.42, 'metal:#8f9595')
}

const model: BuildingDetail = {
  id: 'w139485554',
  name: 'Forecourt Range, Murray Edwards College',
  partOf: 'w155165980',
  view: [-558.5, -1152.5, -566, -1153.4, 2.5],
  wall: brick,
  eaves: rim,
  roofRise: 0,
  mass(k, { points: p }) {
    if (p.length !== 8) return false
    const face = (i: number, base: number, parts: Part[] = []) =>
      edge(k, p[i], p[(i + 1) % 8], (w) => {
        wall(k, [0, w], [k.scope === 'building' ? -0.12 : base, band], parts)
        k.box(w / 2, (band + rim) / 2, -0.12, w + 0.1, rim - band, 0.34, weathered)
        k.box(w / 2, rim + 0.03, -0.12, w + 0.16, 0.06, 0.42, 'metal:#8f9595')
      })
    face(0, -0.88, [...[6.4, 9.8, 13.2, 18.4, 21.8, 25.2].map(triple), slot(31.2, 0.42, 0.2, 2.42)])
    edge(k, p[0], p[1], () => {
      const y = k.scope === 'building' ? 0 : -0.04
      k.box(15.8, y + 1.12, 0.02, 1.16, 2.28, 0.08, frame)
      k.box(15.8, y + 1.1, 0.05, 0.96, 2.14, 0.05, 'glass:#4a585c')
      k.rod(16.12, y + 0.7, 0.12, 16.12, y + 1.6, 0.12, 0.018, 'metal:#c3c6c4', 6)
      // Lamp, plaque and warning sign beside the lodge
      k.box(2.1, 2.1, 0.08, 0.2, 0.2, 0.14, 'metal:#8a7a50')
      k.box(4.2, 1.35, 0.02, 0.95, 0.52, 0.04, 'plaster:#ddd6c8')
      k.tri([1.98, 1.32, 0.02], [2.22, 1.32, 0.02], [2.1, 1.52, 0.02], '#1f1f1e')
    })
    face(1, -0.16)
    edge(k, p[1], p[2], () => {
      k.rod(0.35, 2.62, 0, 0.35, 2.62, 0.26, 0.025, 'metal:#c9ccca', 6)
      k.cyl(0.35, 2.52, 0.3, 0.09, 0.15, 0.18, 'metal:#c9ccca', 10)
      k.cyl(0.35, 2.36, 0.3, 0.12, 0.1, 0.16, '#e9dfb9', 10)
      plantRoom(k)
    })
    face(2, -0.16)
    face(3, -0.16)
    face(4, -0.21, [slot(2.2, 1.2, 1, 1.3), slot(5, 1.2, 1, 1.3)])
    face(5, -0.22)
    face(
      6,
      -0.85,
      [3, 6.5, 10, 13.5, 17, 20.5].map((x) => slot(x, 1.2, 1, 1.4))
    )
    level(k, p, 3.33, felt)
    // Vents of the plant below
    edge(k, p[0], p[1], () => {
      for (const x of [9, 20]) k.box(x, 3.52, -3.4, 1.6, 0.36, 1.1, white)
    })
    return true
  },
}
export default model
