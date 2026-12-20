import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { walks } from '../coveredWalks'
import { bicycle } from '../furniture'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { mcgrathEdge } from './mcgrathEdge'
import type { BuildingDetail } from './types'

// The college footprint spans both the tall range over the walkway and
// the low service wing. TL4055 DSM − DTM places these at ~12–13 and ~5 m.
// https://rhpartnership.co.uk/projects/mcgrath-centre
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=52.2034779%2C0.1165124&heading=84&pitch=-4&fov=84
const pale = 'plaster:#cbc9c0'
const ink = 'metal:#373a3a'
const brick = 'brick:#b58b73'
const glass = ['#727f88', '#526171', '#85909b', '#6a737d', '#43505e']
function laneWall(k: Kit) {
  for (let i = 1; i < mcgrathEdge.length; i++) {
    const a = mcgrathEdge[i - 1],
      b = mcgrathEdge[i],
      w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      k.box(w / 2, 0.294, 0.115, w + 0.04, 0.61, 0.23, 'stone:#b29c7c')
      k.box(w / 2, 0.625, 0.103, w + 0.05, 0.077, 0.283, 'portland:#9a8b77')
      for (const y of [0.764, 0.966]) k.rod(0, y, 0.012, w, y, 0.012, 0.028, ink)
      const n = Math.ceil(w / 1.93)
      for (let j = 0; j < n; j++) k.cyl((w * j) / n, 0.797, 0.012, 0.024, 0.024, 0.403, ink, 7)
      if (i === 1) k.at(5.72, 0.059, -0.243, -Math.PI / 2, () => bicycle(k, '#4e4744', false))
    })
  }
}

// Upper lights over continuous dark steel ribbon glazing.
// Keep the bottom open. The planner and physics share the passage section.
function overLane(k: Kit, w: number, bays: 1 | 3) {
  const panes = 4 * bays
  k.box(w / 2, 7.5, 0.049, w, 9.38, 0.123, pale)
  k.box(w / 2, 2.867, 0.117, w, 0.175, 0.254, 'plaster:#767164')
  for (const y of [4.42, 6.81]) {
    k.box(w / 2, y, 0.135, w, 1.206, 0.083, ink)
    const pitch = w / panes
    for (let i = 0; i < panes; i++) {
      const x = (i + 0.5) * pitch
      k.box(x, y, 0.185, pitch - 0.035, 1.105, 0.039, 'glass:' + glass[(i + Math.round(y)) % 5])
      if (i % 3 === 0) k.box(x, y, 0.209, 0.031, 1.137, 0.059, ink)
    }
    k.box(w / 2, y - 0.609, 0.184, w, 0.053, 0.285, ink)
  }
  for (let i = 0; i < bays; i++) {
    const x = ((i + 0.5) * w) / bays
    k.box(x, 9.18, 0.145, 1.29, 1.657, 0.083, ink)
    k.box(x, 9.18, 0.193, 1.18, 1.522, 0.03, 'glass:' + glass[i + 1])
    k.box(x, 8.315, 0.257, 1.419, 0.191, 0.459, 'portland:#aca698')
    const cheek = (w / bays - 1.29) / 2
    for (const s of [-1, 1]) k.box(x + s * (0.645 + cheek / 2), 9.41, 0.217, cheek - 0.012, 3.99, 0.236, pale)
    k.box(x, 10.69, 0.295, 1.29, 1.393, 0.089, pale)
  }
  const panels = bays === 3 ? 10 : 4
  for (let i = 0; i < panels; i++) {
    const h = bays === 3 && i < 6 ? 2.221 : 1.47
    k.box(((i + 0.5) * w) / panels, 11.383 + h / 2, 0.025, w / panels - 0.011, h, 0.223, 'metal:#a6abad')
  }
}

// The two walls diverge from 2.8 m at Queens’ Lane to 3.9 m at the
// eastern opening. Fit the lining to the actual lower range and the
// adjoining college wall, keeping the mapped centre line clear.
function laneLining(k: Kit, p: Vec2[]) {
  const h = walks.w157588872.clearance
  const soffit = (i: number): [number, number, number] => [p[i][0], h - 0.02, p[i][1]]
  for (const [a, b] of [
    [10, 11],
    [11, 12],
    [12, 14],
  ])
    k.tri(soffit(8), soffit(a), soffit(b), '#bfbab1')
  for (const [a, b] of [
    [10, 11],
    [11, 12],
    [14, 8],
  ]) {
    const d = length(p[a], p[b])
    k.at(p[a][0], 0, p[a][1], yawOf(p[a], p[b]), () => {
      k.box(d / 2, h / 2, 0.026, d + 0.01, h, 0.093, 'plaster:#9d9484')
      k.box(d / 2, 0.132, 0.074, d, 0.271, 0.049, '#3e3b35')
      k.box(d / 2, h - 0.143, 0.079, d, 0.163, 0.082, 'stone:#b1a288')
      const panels = Math.max(1, Math.round(d / 3.1))
      for (let i = 0; i <= panels; i++) {
        k.box(0.092 + ((d - 0.184) * i) / panels, h / 2, 0.081, 0.158, h, 0.039, 'plaster:#aaa190')
      }
    })
  }
  const at = (a: number, b: number, f: number): Vec2 => [
    p[a][0] + (p[b][0] - p[a][0]) * f,
    p[a][1] + (p[b][1] - p[a][1]) * f,
  ]
  const bend = length(p[10], p[11]) / (length(p[10], p[11]) + length(p[11], p[12]))
  for (let i = 0; i < 9; i++) {
    const f = (i + 0.5) / 9
    const a = f < bend ? at(10, 11, f / bend) : at(11, 12, (f - bend) / (1 - bend)),
      b = at(8, 14, f)
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    k.box(x, h - 0.031, z, length(a, b), 0.018, 0.088, '#928e87', 0, yawOf(a, b))
    k.cyl(x, h - 0.049, z, 0.087, 0.087, 0.02, '!#ffebcb', 10)
  }
}

export default {
  id: 'w157588872',
  name: 'St Catharine’s College · McGrath Centre',
  view: [-80.03, 60.47, -63.1, 57.97, 4.274],
  wall: pale,
  roof: 'metal:#787c80',
  shell(b) {
    return { ...b, points: b.points.slice(8, 38) }
  },
  facade(_k, { x, z }) {
    return x < -58 || z < 57.06
  },
  extra(k, b) {
    laneWall(k)
    const p = b.points
    const low = [...p.slice(0, 9), ...p.slice(37)]
    const corners = low.map(([x, z]) => new Vector2(x, z))
    const roof = (i: number): [number, number, number] => [low[i][0], 5.01, low[i][1]]
    for (const [i, j, l] of ShapeUtils.triangulateShape(corners, []))
      k.tri(roof(i), roof(l), roof(j), 'metal:#757777')
    for (let i = 0; i < low.length; i++) {
      const a = low[i],
        v = low[(i + 1) % low.length],
        w = length(a, v)
      if (i === 8) continue
      k.at(a[0], 0, a[1], yawOf(a, v), () => {
        k.box(w / 2, 2.491, 0, w + 0.039, 5.03, 0.149, i < 5 ? 'plaster:#b99f7c' : brick)
        k.box(w / 2, 5.013, 0, w + 0.066, 0.117, 0.213, ink)
        k.box(w / 2, 0.361, -0.054, w, 0.788, 0.132, 'plaster:#a59983')
        if (i === 6 || i === 7) {
          if (i === 7) {
            k.box(w / 2, 2.463, -0.104, w - 0.558, 3.074, 0.095, ink)
            for (let j = 0; j < 18; j++)
              k.box(w / 2, 1.087 + j * 0.161, -0.174, w - 0.653, 0.063, 0.076, 'metal:#525153')
          }
          for (const y of [5.1, 5.783]) k.rod(0, y, 0, w, y, 0, 0.022, ink)
          for (let j = 0; j <= 3; j++) k.cyl((j * w) / 3, 5.422, 0, 0.023, 0.023, 0.781, ink, 7)
        }
      })
    }
    // Screen at the western end of the service yard, behind the cobbled strip.
    k.at(-84.45, 0, 64.52, 0.143, () => {
      k.box(3.834, 4.622, 0.217, 7.669, 9.276, 0.37, 'plaster:#c0a888')
      k.box(3.834, 9.285, 0.217, 7.69, 0.09, 0.451, ink)
      for (let i = 1; i < 5; i++) k.box(i * 1.533, 4.621, 0.021, 0.016, 9.24, 0.023, '#766754')
      k.box(7.469, 4.622, 2.996, 0.366, 9.263, 5.951, 'plaster:#c0a888')
      k.box(0.161, 4.622, 4.785, 0.349, 9.263, 9.342, 'plaster:#b59d7e')
      k.box(3.833, 9.214, 4.43, 7.669, 0.117, 8.788, 'metal:#77716a')
    })
    laneLining(k, p)
    // The eastern bay is an estimate using the west range’s glazing
    // rhythm. The through route and portal width come from the footprint.
    k.at(p[14][0], 0, p[14][1], yawOf(p[14], p[12]), () => overLane(k, length(p[14], p[12]), 1))
    k.at(p[10][0], 0, p[10][1], yawOf(p[10], p[8]), () => {
      overLane(k, 10.86, 3)
      k.box(4.358, 1.39, 0.16, 1.681, 2.769, 0.206, 'metal:#777779')
      k.box(4.36, 1.542, 0.271, 0.382, 0.213, 0.028, '#cac6b3')
      k.box(3.765, 1.311, 0.29, 0.051, 0.652, 0.072, ink)
      k.box(1.451, 2.632, 0.117, 0.402, 0.21, 0.028, '#baaf55')
    })
  },
} satisfies BuildingDetail
