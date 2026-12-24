// The Press displays continue north along the bend at No. 2. The two
// parts of this painted frontage have unequal numbers of upper windows.
// See docs/places/press-corner.md for the 23 May 2026 view.
import type { Kit } from '../kit'
import {
  at,
  elevation,
  masonry,
  mix,
  opening,
  panel,
  sash,
  stroke,
  type Opening,
  type Point,
} from './botolphMasonry'
import { books } from './pressDisplay'
import { basket, chalk, gault, threshold } from './pressWindows'
import { BookPrints } from './pressPrints'
import { pitchedRoof } from './roofPitches'
import type { BuildingDetail } from './types'

const ivory = '#f0eee8',
  plinth = '#282a2c'
const parapet = 11.841

function bracket(k: Kit, x: number, y: number) {
  k.box(x, y, 0.064, 0.136, 0.288, 0.172, chalk)
  k.box(x, y + 0.081, 0.128, 0.191, 0.127, 0.251, '#e4e1d6')
  k.box(x, y - 0.042, 0.146, 0.093, 0.214, 0.09, '#c9c5bd', 0.69)
}

function upper(k: Kit, x: number, tint: string) {
  // Moulded pediment above the planted first-floor guard.
  const peak = 6.613
  k.tri([x - 0.844, peak - 0.363, 0.061], [x + 0.844, peak - 0.363, 0.061], [x, peak, 0.061], tint)
  k.tri([x - 0.608, peak - 0.312, 0.07], [x + 0.608, peak - 0.312, 0.07], [x, peak - 0.086, 0.07], '#c6c2b9')
  k.box(x, peak - 0.357, 0.087, 1.804, 0.099, 0.243, chalk)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.429, peak - 0.154, 0.113, 0.978, 0.082, 0.233, chalk, 0, 0, -0.407 * s)
    bracket(k, x + 0.778 * s, peak - 0.547)
    k.box(x + 0.621 * s, 5.09, 0.021, 0.113, 1.998, 0.095, '#f5f1e9')
  }
  const y = 6.935
  for (const s of [-1, 1]) {
    k.box(x + s * 0.655, y + 0.215, 0.155, 0.029, 0.432, 0.328, '#b7ac96')
    k.box(x, y + 0.213 + s * 0.208, 0.331, 1.33, 0.034, 0.034, '#bbb29f')
  }
  for (let j = -6; j <= 6; j++) panel(k, x + j * 0.104, y + 0.211, 0.328, 0.018, 0.412, '#a69983')
}

function lattice(k: Kit, { x, w, sill, head, depth }: Opening) {
  const z = -depth
  const l = x - w / 2,
    r = x + w / 2
  k.box(x, (sill + head) / 2, z + 0.037, w, head - sill, 0.074, chalk)
  panel(k, x, sill + 0.398, z + 0.078, w - 0.224, 0.594, '#cccac6')
  panel(k, x, sill + 0.398, z + 0.081, w - 0.294, 0.522, chalk)
  const y = sill + 1.474
  panel(k, x, y, z + 0.078, w - 0.207, 1.218, 'glass:#453c37')
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 - 0.106)
    for (const i of [-1, 1]) {
      stroke(k, x, y + i * 0.395, u, y, z + 0.106, 0.044, chalk)
      stroke(k, x + s * 0.22, y + i * 0.605, u, y + i * 0.387, z + 0.112, 0.047, chalk)
    }
  }
  panel(k, x, head - 0.287, z + 0.081, w - 0.196, 0.419, 'glass:#3a3836')
  for (const s of [-1, 1]) {
    const u = x + s * 0.204
    stroke(k, u - 0.185, head - 0.522, u + 0.185, head - 0.068, z + 0.116, 0.027, chalk)
    stroke(k, u + 0.185, head - 0.522, u - 0.185, head - 0.068, z + 0.118, 0.027, chalk)
  }
  for (const u of [l, r]) k.box(u, 1.317, -0.036, 0.126, 2.81, 0.169, chalk)
  threshold(k, x, sill, w + 0.079, -0.044, 0.337, 'stone:#b8ad97')
}

function front(k: Kit, w: number, base: number, grade: (u: number) => number, north: boolean) {
  const centres = north ? [-0.941, 1.447] : [1.059]
  const door = opening(1.187, 1.167, grade(1.187), 2.74, 0.261)
  const displays = north
    ? [opening(-0.966, 2.239, 0.574, 2.763, 0.84)]
    : [opening(-1.191, 2.392, 0.533, 2.773, 0.926), opening(1.581, 1.337, 0.533, 2.773, 0.874)]
  const ground = north ? [...displays, door] : displays
  const upper1 = centres.map((x) => opening(x, 1.14, 4.143, 6.047, 0.185))
  const upper2 = centres.map((x) => opening(x, 1.14, 6.936, 8.691, 0.169))
  const upper3 = centres.map((x) => opening(x, 1.14, 9.487, 11.147, 0.167))
  masonry(k, w, base, parapet, ivory, [...ground, ...upper1, ...upper2, ...upper3], chalk)
  for (const o of [...upper1, ...upper2, ...upper3]) sash(k, o, north ? '#5d5c56' : '#444546')
  upper1.forEach((o, i) => {
    basket(k, o, 2 + i, true)
    upper(k, o.x, '#e7e2db')
  })
  if (north) lattice(k, door)
  const end = north ? door.x - door.w / 2 : w / 2
  k.box((end - w / 2) / 2, (0.415 + base) / 2, 0.018, end + w / 2, 0.415 - base, 0.065, plinth)
  if (north)
    k.box(
      (w / 2 + door.x + door.w / 2) / 2,
      (base + 0.415) / 2,
      0.017,
      w / 2 - door.x - door.w / 2,
      0.415 - base,
      0.057,
      plinth
    )
  const prints = new BookPrints()
  displays.forEach((o, i) => {
    books(k, prints, o, north ? 17 : 21 + i, 3)
    k.box(o.x, o.sill - 0.047, 0.025, o.w + 0.194, 0.094, 0.132, chalk)
    prints.panel(o.x, 2.231, -0.054, 1.088, 0.27)
  })
  prints.hang(k)
  for (const y of [3.041, 3.389, 9.037, parapet]) k.box(0, y, 0.053, w + 0.025, 0.104, 0.203, chalk)
  for (const x of north ? [-w / 2 + 0.155, 0.4] : [-w / 2 + 0.113, 0.384, w / 2 - 0.159]) {
    bracket(k, x, 3.138)
    k.box(x, 2.741, 0.059, 0.166, 0.357, 0.153, '#e1dbd2')
  }
  if (!north) {
    const x = w / 2 - 0.017
    k.cyl(x, 5.986, 0.093, 0.06, 0.06, 11.671, chalk, 8)
    k.box(x, 0.188, 0.077, 0.147, 0.121, 0.19, plinth)
    for (const y of [0.781, 3.355, 6.144, 9.047]) k.box(x, y, 0.07, 0.151, 0.061, 0.193, '#b7b1a8')
  }
}

export default {
  id: 'w1099847937',
  name: '2 Trinity Street',
  view: [27.017, -182.655, 33.963, -182.602, 4.539],
  eaves: parapet,
  roofRise: 1.359,
  mass(k, site) {
    const p = site.points
    if (p.length !== 8 || p[1][0] !== 33.83 || p[2][1] !== -177.24) return false
    for (const i of [0, 1]) elevation(k, site, p[i], p[i + 1], (w, b, g) => front(k, w, b, g, i === 0))
    for (let i = 2; i < 8; i++)
      elevation(k, site, p[i], p[(i + 1) % 8], (w, b) => masonry(k, w, b, 8.886, gault))

    // A short high range follows Trinity Street. Over the rear of the
    // footprint the returns are lower, stepping down to the back lane.
    const [a, b, c] = p.map((q) => at(q, parapet))
    const [, , s, d, e, f, g, h] = p.map((q) => at(q, 8.886))
    const u = at(mix(p[0], p[7], 0.232), 13.217)
    const v: Point = [36.821, 13.192, -182.756]
    const t = at(mix(p[2], p[3], 0.515), 13.125)
    const n = at(mix(p[0], p[7], 0.477), 9.831)
    pitchedRoof(k, site, [
      [a, b, v],
      [a, v, u],
      [b, c, t],
      [b, t, v],
      [u, v, e],
      [u, e, n],
      [v, t, d],
      [v, d, e],
      [e, f, g],
      [e, g, n],
      [n, g, h],
    ])
    k.tri(s, c, t, ivory)
    k.tri(s, t, d, gault)
    const low = at(p[0], 8.886)
    k.tri(low, a, u, ivory)
    k.tri(low, u, n, gault)
    k.tri(low, n, h, gault)
    return true
  },
} satisfies BuildingDetail
