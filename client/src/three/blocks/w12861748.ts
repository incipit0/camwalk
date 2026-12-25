import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  arc,
  clear,
  concrete,
  dark,
  edge,
  foot,
  glass,
  ground,
  hoop,
  panel,
  quad,
  rail,
  steel,
  stone,
  zinc,
} from '../regional/mathsCentreParts'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Common room and lecture rooms in the middle of the Centre for Mathematical
// Sciences (Pavilion A), by Edward Cullinan Architects, 2000. A vault under grass
// that opens to the lawn in a wave of zinc over a glass wall.
// Measured: roof heights, Environment Agency 1 m lidar, December 2019.
// Front, drums, blinds, grass and rails: CMS_Central_Core_01.jpg, Wikimedia Commons,
// and the photographs on cullinanstudio.com/project-cms.
// Estimated: the glass along both sides, which only the sunk gardens see. The survey
// ground at the door lies about 1.8 m lower than the real terrace, so the glass is
// taller than in fact.
const front: [number, number] = [-1046.95, -679.1],
  yaw = 1.283,
  long = 48
// Along the axis from the front, u runs back towards Wilberforce Road and s from -1 to 1 across.
const lip = (s: number) => -1.1 + 6.8 * s * s,
  end = (s: number) => long + 6.9 * Math.sqrt(Math.max(0, 1 - s * s)),
  half = (u: number) => Math.max(6.9, 14.3 - 0.175 * (u - 5.7)),
  roof = (s: number, u: number) =>
    9.35 + 3.2 * Math.max(0, 1 - (Math.max(0, u) / 50) ** 1.6) * (0.5 + 0.5 * Math.cos(Math.PI * s))
const at = (s: number, u: number, y = roof(s, u)): P3 => [s * half(u), y, -u]
const across = 20,
  s = (i: number) => (2 * i) / across - 1

function face(k: Kit, p: P3[], finish: string) {
  sheet(k, p.slice(0, 3), finish)
  sheet(k, [p[0], p[2], p[3]], finish)
}

/** Grass over the vault, with zinc along the wave at the front and along the gutters. */
function vault(k: Kit) {
  const rows = [0, 0.055, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 1]
  for (let i = 0; i < across; i++) {
    const [a, b] = [s(i), s(i + 1)],
      u = (t: number, q: number) => lip(q) + (end(q) - lip(q)) * t
    for (let j = 1; j < rows.length; j++) {
      const [t, T] = [rows[j - 1], rows[j]],
        green = j > 1 && i > 0 && i < across - 1
      face(k, [at(a, u(t, a)), at(b, u(t, b)), at(b, u(T, b)), at(a, u(T, a))], green ? 'grass:#7d9a52' : zinc)
    }
    // Rounded nose, then the soffit back to the glass
    const nose: [out: number, down: number][] = [
      [0, 0],
      [-0.28, 0.14],
      [-0.36, 0.42],
      [-0.2, 0.7],
      [0.9, 0.98],
      [2.7, 1.25],
    ]
    for (let j = 1; j < nose.length; j++) {
      const p = (q: number, [out, down]: [number, number]) => at(q, lip(q) + out, roof(q, lip(q)) - down)
      face(k, [p(a, nose[j]), p(b, nose[j]), p(b, nose[j - 1]), p(a, nose[j - 1])], j > 3 ? edge : zinc)
    }
  }
  // Paved walk with roof lights along the ridge, between handrails
  const step = 3.4
  for (let u = 2.4; u < long + 3; u += step) {
    const U = u + step - 0.12
    face(
      k,
      [
        [-0.75, roof(0, u) + 0.07, -u],
        [0.75, roof(0, u) + 0.07, -u],
        [0.75, roof(0, U) + 0.07, -U],
        [-0.75, roof(0, U) + 0.07, -U],
      ],
      stone
    )
    face(
      k,
      [
        [-0.4, roof(0, u) + 0.13, -u - 0.7],
        [0.4, roof(0, u) + 0.13, -u - 0.7],
        [0.4, roof(0, U) + 0.13, -U + 0.7],
        [-0.4, roof(0, U) + 0.13, -U + 0.7],
      ],
      dark
    )
  }
  for (const x of [-0.95, 0.95])
    rail(
      k,
      [
        [x, 0.4],
        [x, -long - 2],
      ],
      (_, z) => roof(0, -z) + 0.03,
      1
    )
}

/** Glass wall behind the wave, with blinds, a canopy and a drum of concrete at each side of the doors. */
function entrance(k: Kit) {
  const set = 2.75,
    door = ground(front[0] - 1.6, front[1] - 0.5),
    head = door + 3.45,
    n = 16,
    t = (i: number) => -0.94 + (1.88 * i) / n
  for (let i = 0; i <= n; i++) {
    const [a, b] = [t(i), t(Math.min(n, i + 1))],
      p = (q: number, y: number) => at(q, lip(q) + set, y),
      top = (q: number) => roof(q, lip(q)) - 1.22
    const [x, , z] = p(a, 0)
    const low = foot(k, x - 0.5, x + 0.5, z) - 0.3
    k.box(x, (low + top(a)) / 2, z + 0.05, 0.09, top(a) - low, 0.14, steel)
    if (i === n) break
    face(k, [p(a, low - 0.3), p(b, low - 0.3), p(b, top(b)), p(a, top(a))], glass)
    // Beam at the first floor
    const [X, , Z] = p(b, 0)
    k.rod(x, head + 0.1, z + 0.1, X, head + 0.1, Z + 0.1, 0.13, edge, 6)
    if (i > 2 && i < n - 3) {
      // Outside blinds, pulled halfway down
      const blind = (q: number, y: number): P3 => [p(q, 0)[0], y, p(q, 0)[2] + 0.45]
      const gap = (b - a) * 0.04
      face(
        k,
        [
          blind(a + gap, head + 1.05),
          blind(b - gap, head + 1.05),
          blind(b - gap, head + 2.9),
          blind(a + gap, head + 2.9),
        ],
        'matte:#d9d8d2'
      )
      k.rod(x, head + 2.95, z + 0.45, X, head + 2.95, Z + 0.45, 0.06, steel, 6)
    }
  }
  // Glass lobby on a curve between the drums
  k.at(0, 0, -6.9, 0, () => {
    arc(k, 7.2, -0.62, 0.62, door - 0.3, head - 0.25, clear)
    hoop(k, 5, 7.6, -0.66, 0.66, head - 0.25, head, edge)
    for (let a = -0.6; a < 0.61; a += 0.2)
      k.box(
        7.22 * Math.sin(a),
        (door + head) / 2 - 0.12,
        7.22 * Math.cos(a),
        0.06,
        head - door - 0.25,
        0.06,
        steel
      )
    k.sign(0, door + 2.05, 7.34, 4.6, 0.34, 'Centre for Mathematical Sciences', 'transparent', '#e9ecec', 0, {
      border: false,
      weight: 500,
    })
  })
  for (const m of [-1, 1])
    k.at(m * 7.1, 0, -3, m * 0.16, () => {
      const low = Math.min(foot(k, -2.4, 2.4, -2), foot(k, -2.4, 2.4, 2)) - 0.3,
        y = k.ground(0, 2.5)
      k.cyl(0, (low + head - 0.1) / 2, 0, 2.45, 2.45, head - 0.1 - low, concrete, 28)
      k.cyl(0, head, 0, 2.6, 2.6, 0.12, edge, 28)
      // Curved window with an opening light
      arc(k, 2.47, -0.62, 0.42, y + 0.15, y + 2.6, dark, 0.2)
      arc(k, 2.48, 0.46, 0.8, y + 0.15, y + 2.6, panel, 0.2)
      for (const a of [-0.64, 0.44, 0.82])
        k.box(2.48 * Math.sin(a), y + 1.38, 2.48 * Math.cos(a), 0.08, 2.5, 0.08, steel, 0, a)
    })
}

/** Two floors of glass between concrete posts, along the sunk gardens. */
function sides(k: Kit) {
  const line: [number, number][] = []
  for (let u = 8.5; u < long; u += 3) line.push([half(u) - 1, -u])
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI / 2 - (i * Math.PI) / 8
    line.push([5.9 * Math.sin(a), -long - 5.9 * Math.cos(a)])
  }
  const all = [
    ...line,
    ...line
      .slice(0, -9)
      .reverse()
      .map(([x, z]): [number, number] => [-x, z]),
  ]
  for (let i = 1; i < all.length; i++) {
    const [a, b] = [all[i - 1], all[i]],
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (w < 0.1) continue
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      const low = foot(k, -w / 2, w / 2, 0.3) - 0.4
      quad(k, -w / 2, w / 2, low, 9.1, 0, glass)
      k.box(0, 5.75, 0.04, w + 0.04, 0.4, 0.24, concrete)
      k.box(-w / 2, (low + 9.1) / 2, 0.05, 0.3, 9.1 - low, 0.3, concrete)
      k.box(0, (low + 9.1) / 2, 0.03, 0.07, 9.1 - low, 0.1, steel)
    })
  }
  // Gutter board under the eaves
  const n = 14
  for (const m of [-1, 1])
    for (let i = 0; i < n; i++) {
      const u = (j: number) => 5.7 + ((long - 5.7) * j) / n
      const [p, q] = m > 0 ? [u(i), u(i + 1)] : [u(i + 1), u(i)]
      face(k, [at(m, p, 8.95), at(m, q, 8.95), at(m, q, 9.36), at(m, p, 9.36)], edge)
      const inner = (v: number): P3 => [m * (half(v) - 1.1), 9, -v]
      face(k, [inner(p), inner(q), at(m, q, 8.95), at(m, p, 8.95)], edge)
    }
  k.at(0, 0, -long, Math.PI, () => {
    arc(k, 6.9, -Math.PI / 2, Math.PI / 2, 8.95, 9.36, edge)
  })
}

const model: BuildingDetail = {
  id: 'w12861748',
  name: 'Centre for Mathematical Sciences',
  aliases: ['Department of Applied Mathematics and Theoretical Physics', 'Faculty of Mathematics', 'DAMTP'],
  view: [-1022, -672, -1048, -680, 5],
  wall: concrete,
  eaves: 6,
  roofRise: 0,
  mass(k, site) {
    k.at(front[0], -foundationLevel(site), front[1], yaw, () => {
      vault(k)
      entrance(k)
      sides(k)
    })
    return true
  },
}
export default model
