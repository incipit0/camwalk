import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { deck, onEdge, pane, pierced, lining, type Hole } from '../regional/regentRoad'
import { length } from '../streetPlan'
import type { BuildingDetail } from './types'

// Janus House, 1964 to 1966 by Fitzroy Robinson, reclad in 2012. Panels, fins,
// shopfronts and the glazed top: geograph.org.uk/photo/7061696 (2021) and
// 7135391 (April 2022), history: cambridge2000.com/cambridge2000/html/0010/
// PA042658.html. Heights: 1 m survey of the Environment Agency. The rear, the
// podium and the split into shops are estimates, and the shops stay unnamed.
const panel = 'matte:#e6e7e7',
  fin = 'matte:#3e434a',
  rail = 'matte:#8f9599',
  dark = 'matte:#2b2e32',
  render = 'plaster:#d9d7d3',
  glass = 'glass:#33414a',
  felt = 'matte:#75777a'
const foot = -0.6,
  shop = 4,
  top = 13,
  band = 11.9,
  loft = 16
// Fascia and door position of each bay, from north to south
const bays: [fascia: string, door: number, poster?: string][] = [
  ['matte:#2f3337', 3.6],
  ['matte:#1f5f66', 0.9],
  ['matte:#2f3337', 3.4],
  ['matte:#8d2f31', 1.7, 'matte:#98343a'],
  ['matte:#c4622d', 3.5, 'matte:#98343a'],
]

/** One tooth of the street front, white on the left and finned glass on the right. */
function tooth(k: Kit, w: number, i: number) {
  // White panels with dark joints that step from bay to bay
  const joints = [shop + 0.12, 6.9 + (i % 2) * 0.35, 9.9 - (i % 2) * 0.3, band - 0.05]
  k.box(0.9, (shop + top) / 2, -0.12, 1.8, top - shop, 0.24, dark)
  for (let j = 1; j < joints.length; j++) {
    const [y, Y] = [joints[j - 1] + 0.03, joints[j] - 0.03]
    k.box(0.88, (y + Y) / 2, 0.05, 1.68, Y - y, 0.16, panel)
  }
  k.box(w / 2, (band + top) / 2 + 0.1, -0.02, w, top - band + 0.2, 0.3, panel)
  k.at(0, 0, -0.16, 0, () => pierced(k, [1.75, w], [shop, band], [], glass))
  for (const y of [7, 10]) {
    k.box((w + 1.8) / 2, y, -0.1, w - 1.8, 0.5, 0.1, fin)
    k.box((w + 1.8) / 2, y + 0.28, -0.02, w - 1.8, 0.07, 0.22, rail)
  }
  const n = 4
  for (let j = 0; j < n; j++) {
    const x = 1.95 + (j * (w - 2.1)) / (n - 1)
    k.box(x, (shop + band) / 2, 0.06, 0.13, band - shop, 0.46, fin)
    k.box(x - 0.075, (shop + band) / 2, 0.06, 0.02, band - shop, 0.42, rail)
  }
  k.box(w / 2, shop - 0.04, 0.02, w + 0.02, 0.22, 0.4, dark)

  const [fascia, door, poster] = bays[i]
  k.box(w / 2, (foot + 3) / 2, -0.6, w, 3 - foot, 0.1, 'matte:#514f4c')
  for (const x of [0.2, w - 0.2]) k.box(x, (foot + 3) / 2, -0.25, 0.4, 3 - foot, 0.6, dark)
  k.box(w / 2, 3.44, -0.02, w, 0.9, 0.24, fascia)
  // Windows either side of a doorway that is set back behind them
  const spans: Vec2[] = [
    [0.4, door - 0.55],
    [door + 0.55, w - 0.4],
  ]
  spans.forEach(([l, r], j) => {
    if (r - l < 0.3) return
    k.box((l + r) / 2, (foot + 0.35) / 2, -0.12, r - l, 0.35 - foot, 0.2, dark)
    k.at(0, 0, -0.06, 0, () => pierced(k, [l, r], [0.35, 2.98], [], j && poster ? poster : 'glass:#5c6a70'))
    for (const x of [l, (l + r) / 2, r]) k.box(x, 1.65, -0.03, 0.06, 2.7, 0.09, dark)
    if (j && poster) k.box((l + r) / 2, 1.75, -0.03, (r - l) * 0.55, 1.5, 0.03, 'glass:#6f7d82')
    k.box((l + r) / 2, 2.6, -0.03, r - l, 0.05, 0.07, dark)
  })
  k.box(door, 1.4, -0.5, 1.1, 3.1, 0.06, 'glass:#4a565c')
  k.box(door, 2.3, -0.45, 1.1, 0.07, 0.06, dark)
  k.box(door + 0.36, 1.15, -0.43, 0.03, 0.7, 0.05, 'metal:#b6baba')
}

/** Side wall: white at the street corner, then dark glass between grey panels. */
function side(k: Kit, w: number, corner: 'left' | 'right', depth: number) {
  const [a, b] = corner === 'left' ? [1.8, depth - 0.6] : [w - depth + 0.6, w - 1.8]
  const holes = [4.9, 7.9, 10.75].map((y): Hole => ({ x: a, y, w: b - a, h: y > 10 ? 1.4 : 1.7 }))
  pierced(k, [w - (corner === 'left' ? w : depth), corner === 'left' ? depth : w], [foot, top], holes, fin)
  for (const hole of holes) {
    lining(k, hole, 0.12, fin)
    pane(k, hole, 0.12, fin, glass, 0.05)
    const n = Math.round(hole.w / 1.6)
    for (let i = 1; i < n; i++)
      k.box(hole.x + (i * hole.w) / n, hole.y + hole.h / 2, -0.07, 0.07, hole.h, 0.1, fin)
    k.box((a + b) / 2, hole.y - 0.65, 0.03, b - a, 0.9, 0.06, 'matte:#7d8388')
  }
  const x = corner === 'left' ? 0.88 : w - 0.88
  for (const [y, Y] of [
    [4.15, 7],
    [7.06, 9.9],
    [9.96, 13.2],
  ])
    k.box(x, (y + Y) / 2, 0.05, 1.74, Y - y, 0.14, panel)
  k.box((a + b) / 2, 12.75, 0.05, b - a + 0.1, 0.9, 0.12, panel)
}

const model: BuildingDetail = {
  id: 'w148828383',
  name: 'Janus House',
  view: [468, 155, 478.8, 152.7, 6.5],
  wall: panel,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 16) return false
    const edge = (i: number, paint: (w: number) => void) => onEdge(k, p[i], p[(i + 1) % 16], paint)
    for (const [i, e] of [15, 1, 3, 5, 7].entries()) edge(e, (w) => tooth(k, w, i))
    for (const e of [0, 2, 4, 6])
      edge(e, (w) => {
        k.box(w / 2, (shop + top) / 2 + 0.1, -0.06, w + 0.1, top - shop + 0.2, 0.2, panel)
        k.box(w / 2, (foot + shop) / 2, -0.1, w + 0.04, shop - foot, 0.2, dark)
      })
    edge(8, (w) => {
      side(k, w, 'left', w)
      // Empty black frame for a poster at the foot of the wall
      k.box(4.2, 1.7, 0.05, 2.6, 1.7, 0.1, dark)
      k.box(4.2, 1.7, 0.105, 2.35, 1.45, 0.01, 'matte:#6d7478')
    })
    edge(14, (w) => side(k, w, 'right', w))
    // Rear of the slab above the podium
    onEdge(k, p[9], p[14], (w) => {
      const holes = [4.95, 7.95, 10.8].map((y): Hole => ({ x: 0.8, y, w: w - 1.6, h: 1.5 }))
      pierced(k, [0, w], [4.2, top + 0.2], holes, render)
      for (const hole of holes) {
        lining(k, hole, 0.12, render)
        pane(k, hole, 0.12, fin, glass)
        for (let x = 2.6; x < w - 1; x += 1.8) k.box(x, hole.y + 0.75, -0.08, 0.07, 1.5, 0.08, fin)
      }
    })
    const slab = [p[15], ...p.slice(0, 10), p[14]]
    deck(k, slab, top + 0.02, felt)

    // The glazed top stands back from every side under a thin pale roof.
    const along: Vec2 = [(p[8][0] - p[15][0]) / 25.25, (p[8][1] - p[15][1]) / 25.25],
      into: Vec2 = [0.8, -0.6]
    const spot = (s: number, d: number): Vec2 => [
      p[15][0] + along[0] * s + into[0] * d,
      p[15][1] + along[1] * s + into[1] * d,
    ]
    const box = (s: number, S: number, d: number, D: number) => [spot(s, d), spot(S, d), spot(S, D), spot(s, D)]
    const walls = box(1.6, 23.4, 4.4, 12.4)
    walls.forEach((a, i) =>
      onEdge(k, a, walls[(i + 1) % 4], (w) => {
        pierced(k, [0, w], [top, loft - 0.3], [], 'glass:#3a4a55')
        const n = Math.round(w / 1.5)
        for (let j = 0; j <= n; j++) k.box((j * w) / n, 14.4, 0.03, 0.09, 2.8, 0.12, fin)
        k.box(w / 2, top + 0.2, 0.03, w, 0.4, 0.1, fin)
      })
    )
    const roof = box(0.9, 24.1, 3.6, 13.2)
    deck(k, roof, loft, felt)
    roof.forEach((a, i) =>
      onEdge(k, a, roof[(i + 1) % 4], (w) => {
        k.box(w / 2, loft - 0.12, -0.05, w + 0.04, 0.26, 0.14, 'matte:#c9cccd')
        k.box(w / 2, loft - 0.26, -0.55, w, 0.03, 1, 'matte:#b9bcbd')
      })
    )
    const guard = box(0.6, 24.4, 1.8, 14.6)
    guard.forEach((a, i) =>
      onEdge(k, a, guard[(i + 1) % 4], (w) => {
        for (const y of [0.6, 1.1]) k.box(w / 2, top + y, 0, w, 0.035, 0.035, 'metal:#9aa0a2')
        const n = Math.round(w / 2)
        for (let j = 0; j < n; j++) k.box((j * w) / n, top + 0.55, 0, 0.04, 1.1, 0.04, 'metal:#9aa0a2')
      })
    )

    // Podium behind, with high strip windows on the lane
    const podium = [p[9], p[10], p[11], p[12], p[13], p[14]]
    for (const e of [9, 10, 11, 12, 13])
      edge(e, (w) => {
        const holes: Hole[] = e === 9 || e === 11 ? [{ x: 1, y: 2.3, w: w - 2, h: 1 }] : []
        pierced(k, [0, w], [foot, 4.5], holes, render)
        for (const hole of holes) {
          lining(k, hole, 0.12, render)
          pane(k, hole, 0.12, fin, glass)
        }
        k.box(w / 2, 4.52, -0.1, w + 0.1, 0.08, 0.3, rail)
      })
    edge(9, () => {
      k.box(3.2, 1.05, 0.03, 2.4, 2.1, 0.08, 'matte:#5b6266')
      k.box(3.2, 1.05, 0.075, 0.03, 2.1, 0.01, dark)
    })
    deck(k, podium, 4.3, felt)
    if (length(p[15], p[8]) < 20) return false
    return true
  },
}
export default model
