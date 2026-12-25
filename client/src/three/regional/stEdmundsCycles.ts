import { rigid, terrain, type Kit } from '../kit'
import { quad, tiledSlope } from './stEdmundsHomes'
import type { P3 } from './stEdmundsShell'

// Cycle parking for St Edmund's College: Sheffield hoops, bicycles and the
// gabled shelters by the north car park. Local metres with +Y up.
const galvanised = 'metal:#9aa0a3',
  black = 'enamel:#1d1f20',
  white = '#e8e6df',
  rubber = '#1b1c1d'
const paints = [
  '#26292c',
  '#1f3f73',
  '#7a2325',
  '#d8d9d6',
  '#2d4a3a',
  '#33363a',
  '#8a8d90',
  '#2a6f97',
  '#b4552c',
]

/** About 300 triangles. Wheels stand on y = 0 and the front points along +X. */
export function lightBicycle(k: Kit, seed: number) {
  const paint = 'enamel:' + paints[seed % paints.length]
  const radius = 0.335,
    n = 16
  for (const x of [-0.52, 0.53]) {
    const at = (i: number, r: number, z: number): P3 => {
      const t = (i / n) * Math.PI * 2 + seed
      return [x + Math.cos(t) * r, radius + Math.sin(t) * r, z]
    }
    for (let i = 0; i < n; i++) {
      quad(
        k,
        at(i, radius - 0.045, 0),
        at(i, radius, 0),
        at(i + 1, radius, 0),
        at(i + 1, radius - 0.045, 0),
        rubber
      )
      quad(
        k,
        at(i, radius, 0.019),
        at(i, radius, -0.019),
        at(i + 1, radius, -0.019),
        at(i + 1, radius, 0.019),
        rubber
      )
    }
    for (let i = 0; i < 3; i++)
      quad(
        k,
        at((i / 6) * n, 0.31, 0.004),
        at((i / 6) * n, 0.31, -0.004),
        at((i / 6 + 0.5) * n, 0.31, -0.004),
        at((i / 6 + 0.5) * n, 0.31, 0.004),
        '#9b9d9e'
      )
  }
  const crank: P3 = [-0.09, 0.29, 0],
    seat: P3 = [-0.255, 0.85, 0],
    bar: P3 = [0.303, 0.97, 0],
    rear: P3 = [-0.52, radius, 0]
  const tube = (a: P3, b: P3, r = 0.015, finish = paint) => k.rod(...a, ...b, r, finish, 4)
  tube(crank, seat)
  if (seed % 4 === 1) tube([-0.13, 0.43, 0], [0.36, 0.76, 0])
  else tube([-0.22, 0.75, 0], [0.36, 0.8, 0])
  tube(crank, [0.37, 0.72, 0], 0.018)
  tube(rear, [-0.22, 0.74, 0], 0.011)
  tube(rear, crank, 0.011)
  tube([0.53, radius, 0], bar, 0.013)
  tube([bar[0], bar[1], -0.27], [bar[0], bar[1], 0.27], 0.012, black)
  k.box(-0.27, 0.87, 0, 0.25, 0.055, 0.13, black)
  k.box(-0.09, 0.29, 0.03, 0.17, 0.17, 0.012, '#77797a', 0, 0, 0.6)
  // The rack meets the seat stays. The basket hangs from the handlebar.
  if (seed % 3 === 0) k.box(-0.47, 0.73, 0, 0.5, 0.025, 0.13, black)
  if (seed % 7 === 2) k.box(0.462, 0.86, 0, 0.295, 0.2, 0.32, '#6b5038')
}

/** One hoop, with up to two bicycles leaning against it, along local X. */
export function cycleStand(k: Kit, seed: number, bikes: number) {
  const r = 0.024,
    w = 0.36,
    h = 0.76
  k.cyl(-w, h / 2 - 0.05, 0, r, r, h + 0.1, galvanised, 6)
  k.cyl(w, h / 2 - 0.05, 0, r, r, h + 0.1, galvanised, 6)
  k.rod(-w - r, h, 0, w + r, h, 0, r, galvanised, 6)
  for (let i = 0; i < bikes; i++)
    k.at((((seed * 7 + i * 3) % 5) - 2) * 0.05, 0, i ? -0.19 : 0.19, i ? Math.PI : 0, () =>
      lightBicycle(k, seed + i * 4)
    )
}

/** Hoops across the local X axis. Each one stands on its own ground level. */
export function cycleRow(
  k: Kit,
  x: number,
  from: number,
  to: number,
  spacing: number,
  parked: (i: number) => number,
  yaw = 0
) {
  const n = Math.floor((to - from) / spacing)
  for (let i = 0; i <= n; i++) {
    const z = from + ((to - from) * i) / Math.max(1, n)
    rigid(k, k.ground(x, z), () =>
      k.at(x, 0.02, z, yaw, () => cycleStand(k, i * 5 + Math.abs(Math.round(x * 3)), parked(i)))
    )
  }
}

/** Black vertical-bar fence between two points in the local ground plane. */
export function barFence(k: Kit, x: number, z: number, X: number, Z: number, top = 2.05, gap = 0.145) {
  const d = Math.hypot(X - x, Z - z),
    yaw = Math.atan2(z - Z, X - x)
  terrain(k, () =>
    k.at((x + X) / 2, 0, (z + Z) / 2, yaw, () => {
      const n = Math.round(d / gap)
      for (const y of [0.14, top - 0.16]) k.box(0, y, 0, d, 0.045, 0.02, black)
      for (let i = 0; i < n; i++)
        k.box(((i + 0.5) / n - 0.5) * d, top / 2 + 0.03, 0, 0.018, top - 0.06, 0.018, black)
      const posts = Math.max(1, Math.round(d / 2.7))
      for (let i = 0; i <= posts; i++)
        k.box((i / posts - 0.5) * d, top / 2 - 0.1, 0, 0.075, top + 0.26, 0.075, black)
    })
  )
}

/** Open tiled shelter. The ridge runs along local Z from 0 to l, midway across x = 0..w. */
export function gabledShelter(k: Kit, w: number, l: number, { eave = 2.12, ridge = 2.98, bays = 4 } = {}) {
  const m = w / 2,
    over = 0.12,
    pitch = (ridge - eave) / m,
    a = Math.atan(pitch),
    slope = (m + over) / Math.cos(a),
    low = eave - over * pitch
  const tiles = 'slate:#85796f'
  k.at(m, 0, 0, 0, () => {
    const X = m + over
    tiledSlope(k, [X, low, l], [X, low, 0], [0, ridge, 0], [0, ridge, l], tiles)
    tiledSlope(k, [-X, low, 0], [-X, low, l], [0, ridge, l], [0, ridge, 0], tiles)
    // Pale boarding under the tiles, carried on close white rafters.
    const y = 0.06
    quad(k, [X, low - y, 0], [X, low - y, l], [0, ridge - y, l], [0, ridge - y, 0], white)
    quad(k, [-X, low - y, l], [-X, low - y, 0], [0, ridge - y, 0], [0, ridge - y, l], white)
    const n = Math.round(l / 0.62)
    for (let i = 0; i <= n; i++)
      for (const s of [-1, 1])
        k.box(
          (s * X) / 2,
          (low + ridge) / 2 - 0.115,
          0.06 + ((l - 0.12) * i) / n,
          slope,
          0.1,
          0.05,
          white,
          0,
          0,
          -s * a
        )
    k.box(0, ridge - 0.17, l / 2, 0.06, 0.2, l - 0.1, white)
    // Terracotta ridge with its low crest.
    for (const s of [-1, 1])
      k.box(s * 0.075, ridge + 0.012, l / 2, 0.17, 0.03, l + 0.06, 'matte:#a4573d', 0, 0, -s * (a + 0.1))
    const crests = Math.round(l / 0.3)
    for (let i = 0; i < crests; i++)
      k.box(0, ridge + 0.055, ((i + 0.5) / crests) * l, 0.03, 0.085, 0.2, 'matte:#ad5f43')
    const post = m - 1.02
    for (const s of [-1, 1]) {
      k.box(s * post, eave + 0.16, l / 2, 0.11, 0.2, l + 0.3, white)
      for (const z of [-0.155, l + 0.155]) k.box(s * post, eave + 0.16, z, 0.13, 0.22, 0.02, '#4b4e52')
      k.box(s * (X + 0.05), low - 0.02, l / 2, 0.11, 0.09, l, black)
      k.cyl(s * (X - 0.12), low / 2 - 0.12, 0.42, 0.034, 0.034, low + 0.1, black, 6)
      for (let i = 0; i <= bays; i++) {
        const z = 0.3 + ((l - 0.6) * i) / bays
        k.box(s * post, eave / 2 - 0.12, z, 0.1, eave + 0.36, 0.1, galvanised)
      }
    }
    for (let i = 0; i <= bays; i++) {
      // A cranked white tie arches between the two post lines.
      const z = 0.3 + ((l - 0.6) * i) / bays
      const lift = (eave + 0.2 + ridge - 0.42) / 2
      k.box(0, ridge - 0.42, z, 1.32, 0.17, 0.055, white)
      const run = post - 0.62,
        rise = ridge - 0.42 - eave - 0.2
      for (const s of [-1, 1])
        k.box(
          s * (0.62 + run / 2),
          lift,
          z,
          Math.hypot(run, rise) + 0.1,
          0.17,
          0.05,
          white,
          0,
          0,
          -s * Math.atan2(rise, run)
        )
    }
    for (const [z, out] of [
      [0, -1],
      [l, 1],
    ])
      for (const s of [-1, 1])
        k.box(
          (s * X) / 2,
          (low + ridge) / 2 - 0.07,
          z + out * 0.03,
          slope + 0.02,
          0.17,
          0.045,
          white,
          0,
          0,
          -s * a
        )
    k.cyl(0, ridge - 0.56, l * 0.3, 0.13, 0.16, 0.08, '#d7d8d2', 10)
  })
}
