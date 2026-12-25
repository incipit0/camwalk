import type { Kit } from '../kit'
import { coat, face, panel } from '../regional/homeFinish'
import type { P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Arbury Fast-Fit, 33-35 Histon Road. The hall behind is described in
// regional/streets/w4076093.ts. This file draws its shaped brick front.
//
// Front, signs, shutter and windows: photograph of 27 April 2024, measured against the
// houses beside it. https://www.geograph.org.uk/photo/7796845
// Still trading under the name in October 2025:
// https://uk.trustpilot.com/review/fast-fit.co.uk/location/arbury-cambridge
// It was once a corn merchant's store: https://www.geograph.org.uk/photo/842978
// Eaves and ridge: Environment Agency 1 m height survey, 11 December 2019.
// Estimated: the side and rear walls, and the roof covering.
const wall = coat('brick:#80574a'),
  dark = coat('brick:#6b483d').tint,
  concrete = 'stone:#b8b1a2',
  steel = 'metal:#9aa1a4',
  amber = '#e9a21f',
  crimson = '#a3242c'
const width = 18.3
/** The left half of the gable, from the corner to the middle: from, to and height. */
const steps = [
  [0, 2.35, 6.2],
  [2.35, 2.8, 6.5],
  [4.25, 6, 7.65],
  [6, width / 2, 8.1],
]

function front(k: Kit) {
  const base = 4.93
  const slab = (u: number, U: number, top: number) => {
    k.box((u + U) / 2, (base + top) / 2, -0.15, U - u, top - base, 0.36, wall.tint)
    panel(k, u, U, base, top, 0.045, wall)
    k.box((u + U) / 2, top + 0.03, -0.13, U - u + 0.04, 0.09, 0.48, dark)
  }
  for (const [u, U, top] of steps) {
    slab(u, U, top)
    slab(width - U, width - u, top)
  }
  // The concave sweep on each side, in five chords below a coping.
  const sweep = (t: number): [number, number] => {
    const a = (t * Math.PI) / 2
    return [2.8 + 1.45 * Math.sin(a), 6.5 + 0.85 * (1 - Math.cos(a))]
  }
  for (const side of [0, 1])
    for (let i = 0; i < 5; i++) {
      const pair = [sweep(i / 5), sweep((i + 1) / 5)].map(([u, y]) => [side ? width - u : u, y])
      const [[u, y], [U, Y]] = side ? pair.reverse() : pair
      const ring: [number, number][] = [
        [u, base],
        [U, base],
        [U, Y],
        [u, y],
      ]
      const at = (z: number) => ring.map(([a, b]): P3 => [a, b, z])
      face(k, at(0.045), wall, ring)
      face(k, at(-0.33).reverse(), wall, ring.slice().reverse())
      const long = Math.hypot(U - u, Y - y) + 0.03
      k.box((u + U) / 2, (y + Y) / 2 + 0.03, -0.13, long, 0.09, 0.48, concrete, 0, 0, Math.atan2(Y - y, U - u))
    }
  // Steel shutter in a deep opening under a concrete lintel, with a small door at its side.
  k.box(8.9, 2.36, 0.012, 4.8, 4.72, 0.03, '#2b2826')
  k.box(8.8, 2.3, 0.032, 4.5, 4.6, 0.03, steel)
  for (let i = 1; i < 23; i++) k.box(8.8, i * 0.2, 0.05, 4.5, 0.03, 0.012, 'metal:#838b8e')
  k.box(8.9, 4.92, 0.03, 5.2, 0.44, 0.08, concrete)
  k.box(10.75, 1.05, 0.056, 0.8, 2.1, 0.03, 'metal:#8b9396')
  // Steel windows of small panes.
  for (const [u, w, y, Y, across, down] of [
    [1.85, 0.75, 1.2, 3.95, 3, 6],
    [16.15, 1, 1.7, 4, 3, 4],
  ]) {
    k.box(u, (y + Y) / 2, 0.012, w, Y - y, 0.03, 'glass:#5d686c')
    for (let i = 0; i <= across; i++)
      k.box(u + (i / across - 0.5) * w, (y + Y) / 2, 0.03, 0.035, Y - y, 0.03, '#c9cbc4')
    for (let i = 0; i <= down; i++) k.box(u, y + ((Y - y) * i) / down, 0.03, w, 0.035, 0.03, '#c9cbc4')
    k.box(u, Y + 0.09, 0.02, w + 0.3, 0.16, 0.05, concrete)
  }
  // Main board, and the posters around the door without their small print.
  k.box(8.9, 5.82, 0.06, 7.6, 1.24, 0.07, '#d8d3c4')
  k.box(8.9, 5.82, 0.085, 7.46, 1.12, 0.04, amber)
  k.sign(8.9, 6.04, 0.11, 7.1, 0.62, 'ARBURY FAST-FIT', 'transparent', crimson, 0, {
    height: 0.86,
    weight: 900,
    border: false,
  })
  k.sign(8.9, 5.47, 0.11, 6.6, 0.32, 'TYRES·EXHAUSTS·BATTERIES', 'transparent', '#26231f', 0, {
    font: 'Arial,sans-serif',
    height: 0.8,
    weight: 800,
  })
  for (const [u, y, w, h, tint] of [
    [4, 3.3, 2, 0.75, '#e4e2dc'],
    [3.2, 1.95, 0.65, 1.15, '#d9a12c'],
    [4.35, 1.95, 0.75, 1.15, crimson],
    [12.4, 2.6, 0.5, 0.6, '#e4e2dc'],
    [13.1, 1.75, 0.85, 1.25, '#2f3e78'],
    [14.3, 2.75, 1.7, 0.6, '#6fb2d4'],
  ] as const)
    k.box(u, y, 0.03, w, h, 0.03, tint)
  k.box(0.12, 2.6, 0.06, 0.1, 5.2, 0.1, steel)
}

const model: BuildingDetail = {
  id: 'w136196111',
  name: 'Arbury Fast-Fit',
  view: [-446.4, -1268, -455.7, -1276.4, 4],
  extra(k, site) {
    const [a, b] = [site.points[2], site.points[3]]
    k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => front(k))
  },
}
export default model
