import { terrain, type Kit } from '../kit'
import { boarded, creeper, onWall, pitch, solid, type Point2, type Point3 } from '../regional/emmanuelPlanes'
import type { BuildingDetail } from './types'

// The bowls club pavilion on Christ’s Pieces. Lapped boards, white joinery and
// a slate roof that sweeps out at the eaves. A small tiled block stands to the
// north behind a strip of high windows.
// https://www.geograph.org.uk/photo/5391540 (17 February 2017, lime green paint)
// https://www.geograph.org.uk/photo/7866477 (28 July 2023, mint paint, shown here)
// In both views the low glazed link crosses the inner corner of the mapped
// outline. Here it follows the outline, so that nobody can walk into it.
// The two sides towards the toilets have no photograph.
const paint = '#a6dcb3',
  lap = '#6d9f80',
  pale = '#b9e6c6',
  joinery = '#f4f1e8',
  band = '#3c4643',
  pipe = 'metal:#33393a'
const slates = 'slate:#c3bcc2',
  leads = 'metal:#868d96',
  tiles = 'slate:#a17a63'
const foot = -0.3,
  eaves = 2.32
const origin: Point2 = [509.3, -124.9],
  yaw = 1.892
// Local X runs along the front to the green, from left to right.
export const plan: Point2[] = [
  [0, 0],
  [8.22, 0],
  [8.28, -5.25],
  [10.85, -3.13],
  [12.93, -5.6],
  [8.26, -9.58],
  [6.04, -6.74],
  [0.06, -6.83],
]
/** Distance out from the wall, then height, up the swept roof to its ridge. */
export const sweepLine: Point2[] = [
  [0.46, 2.3],
  [-0.35, 2.49],
  [-1.35, 2.94],
  [-3.4, 4.3],
]
const smallLine: Point2[] = [
  [0.3, 2.36],
  [-0.4, 2.68],
  [-1.6, 3.72],
]
const link = 2.6

/** A swept hipped roof over a rectangle. The last ring closes on the ridge. */
export function sweptRoof(k: Kit, w: number, d: number, line: Point2[], finish: string) {
  const ring = ([out, y]: Point2): Point3[] => {
    const x0 = Math.min(-out, w / 2),
      x1 = Math.max(w + out, w / 2),
      z0 = Math.min(out, -d / 2 + Math.max(0, d / 2 + out)),
      z1 = Math.min(z0, -d - out)
    return [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ]
  }
  const same = (a: Point3, b: Point3) => Math.hypot(a[0] - b[0], a[2] - b[2]) < 1e-3
  for (let i = 1; i < line.length; i++) {
    const low = ring(line[i - 1]),
      high = ring(line[i])
    for (let j = 0; j < 4; j++) {
      const n = (j + 1) % 4
      const face = [low[j], low[n], high[n], high[j]]
      if (same(high[n], high[j])) face.pop()
      pitch(k, face, finish)
      k.rod(
        low[j][0],
        low[j][1] + 0.012,
        low[j][2],
        high[j][0],
        high[j][1] + 0.012,
        high[j][2],
        0.055,
        leads,
        6
      )
    }
  }
  const [a, b, , c] = ring(line[line.length - 1])
  if (!same(a, b)) k.rod(a[0], a[1] + 0.01, a[2], b[0], b[1] + 0.01, b[2], 0.06, leads, 6)
  else if (!same(a, c)) k.rod(a[0], a[1] + 0.01, a[2], c[0], c[1] + 0.01, c[2], 0.06, leads, 6)
  // Gutter round the edge and a boarded soffit below.
  const [out, y] = line[0]
  k.box(w / 2, y - 0.09, -d / 2, w + 2 * out - 0.04, 0.05, d + 2 * out - 0.04, pale)
  for (const z of [out, -d - out]) k.box(w / 2, y - 0.035, z, w + 2 * out + 0.1, 0.09, 0.1, band)
  for (const x of [-out, w + out]) k.box(x, y - 0.035, -d / 2, 0.1, 0.09, d + 2 * out + 0.1, band)
}

/** White sash of two panes by three, with a board under the sill. */
function sash(k: Kit, x: number, sill: number, w: number, h: number) {
  const y = sill + h / 2
  k.box(x, y, 0.025, w - 0.06, h - 0.06, 0.03, 'glass:#39454c')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.045), y, 0.04, 0.09, h, 0.07, joinery)
    k.box(x, y + s * (h / 2 - 0.04), 0.04, w, 0.08, 0.07, joinery)
  }
  k.box(x, y, 0.042, 0.04, h, 0.05, joinery)
  for (const v of [1 / 3, 2 / 3]) k.box(x, sill + h * v, 0.042, w, 0.035, 0.05, joinery)
  k.box(x, sill - 0.03, 0.07, w + 0.1, 0.06, 0.13, joinery)
}

function front(k: Kit, w: number) {
  boarded(k, w, foot, eaves, paint, lap)
  const at = (x: number) => x - w / 2
  sash(k, at(1.6), 0.94, 1.08, 1.02)
  sash(k, at(6.4), 0.94, 1.08, 1.02)
  // Double doors, glazed in the top half.
  const x = at(4.07),
    h = 2.02
  k.box(x, h / 2 + 0.03, 0.03, 1.64, h + 0.06, 0.06, joinery)
  for (const s of [-1, 1]) {
    const u = x + s * 0.375
    k.box(u, h / 2 + 0.02, 0.055, 0.72, h - 0.02, 0.04, joinery)
    k.box(u, 1.5, 0.078, 0.54, 0.8, 0.012, 'glass:#2f3a40')
    k.box(u, 1.5, 0.088, 0.03, 0.8, 0.018, joinery)
    k.box(u, 0.56, 0.078, 0.5, 0.72, 0.012, '#e6e2d6')
  }
  k.box(x, h / 2, 0.082, 0.02, h, 0.012, '#c9c6bc')
  k.box(x + 0.08, 1, 0.1, 0.03, 0.14, 0.04, '#3a3d3c')
  k.box(x, 0.03, 0.12, 1.7, 0.06, 0.3, 'stone:#a49c90')
  // Notice case and a small plate between the doors and the right-hand sash.
  k.box(at(5.33), 1.46, 0.035, 0.24, 0.34, 0.03, '#dfe9f0')
  k.box(at(5.33), 1.46, 0.052, 0.17, 0.26, 0.006, '#b9cbd8')
  k.box(at(5.08), 1.12, 0.03, 0.1, 0.12, 0.02, '#e9e4d4')
}

// The board carries the club name in the view of 2017.
function signed(k: Kit, w: number) {
  boarded(k, w, foot, eaves, paint, lap)
  const at = (x: number) => x - w / 2
  k.box(at(0.62), 1.72, 0.03, 0.82, 0.6, 0.03, '#f3f1ea')
  const lines = ['CITY OF', 'CAMBRIDGE', 'BOWLS', 'CLUB']
  lines.forEach((text, i) =>
    k.sign(
      at([0.56, 0.62, 0.53, 0.72][i]),
      1.93 - i * 0.14,
      0.048,
      text.length * 0.077,
      0.125,
      text,
      'transparent',
      '#9c2b2f',
      0,
      {
        font: 'Arial, sans-serif',
        weight: 800,
        pixelsPerMetre: 900,
      }
    )
  )
  // Six high windows over plain boards mark the lobby in the second half.
  const from = 2.52,
    to = 5.08,
    x = at((from + to) / 2),
    s = to - from
  k.box(x, 0.86, 0.035, s, 1.18, 0.03, paint)
  k.box(x, 0.2, 0.05, s, 0.16, 0.09, band)
  for (let i = 0; i <= 2; i++) k.box(x + (i / 2 - 0.5) * s, 0.86, 0.055, 0.05, 1.18, 0.03, pale)
  k.box(x, 1.44, 0.05, s + 0.06, 0.09, 0.08, band)
  k.box(x, 1.82, 0.03, s, 0.68, 0.06, joinery)
  for (let i = 0; i < 6; i++) {
    const u = x + ((i + 0.5) / 6 - 0.5) * (s - 0.1)
    k.box(u, 1.82, 0.066, 0.2, 0.46, 0.012, 'glass:#39454c')
    for (const e of [-1, 1]) {
      k.box(u + e * 0.14, 1.82, 0.072, 0.075, 0.58, 0.035, joinery)
      k.box(u, 1.82 + e * 0.265, 0.072, 0.34, 0.06, 0.035, joinery)
    }
    k.box(u - 0.05, 2.22, 0.12, 0.07, 0.12, 0.26, pale)
  }
  k.box(at(2.36), 1.1, 0.07, 0.085, 2.3, 0.085, pipe)
  k.box(at(2.36), 2.2, 0.16, 0.14, 0.14, 0.2, pipe)
  // A thin climbing plant has taken hold of the downpipe.
  k.at(at(2.42), 0, 0.03, 0, () => creeper(k, 0.2, 0.2, 1.75, 31))
}

// The small block leaves the main one at an angle, as mapped.
function smallBlock(k: Kit) {
  const [, , inner, a, b, c, d] = plan
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  onWall(k, inner, a, (s) => boarded(k, s, foot, eaves + 0.04, paint, lap))
  onWall(k, a, b, (s) => {
    boarded(k, s, foot, eaves + 0.04, paint, lap)
    // The maroon notice cannot be read, so it has bands but no wording.
    k.box(-0.05, 1.86, 0.035, 0.84, 0.36, 0.03, '#7a2230')
    k.box(-0.05, 1.99, 0.053, 0.78, 0.09, 0.006, '#e6ddd0')
    for (const y of [1.87, 1.76]) k.box(-0.08, y, 0.053, 0.6, 0.022, 0.006, '#c9a9a4')
    for (let i = 0; i < 7; i++) k.box(((i + 0.5) / 7 - 0.5) * s, 2.2, 0.11, 0.06, 0.12, 0.2, pale)
    k.box(s / 2 - 0.24, 1.1, 0.07, 0.07, 2.3, 0.07, '#e9ebe7')
  })
  onWall(k, b, c, (s) => boarded(k, s, foot, eaves + 0.04, paint, lap))
  onWall(k, c, d, (s) => boarded(k, s, foot, eaves + 0.04, paint, lap))
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0])
  k.at(a[0], 0, a[1], turn, () => {
    sweptRoof(k, w, 3.2, smallLine, tiles)
    // Low flat roof between the two blocks.
    solid(k, [-0.02, w + 0.1], [eaves - 0.06, link], [-6.16, -3.1], pale)
    solid(k, [0, w + 0.14], [link, link + 0.03], [-6.2, -3], 'metal:#767b7e')
  })
}

const model: BuildingDetail = {
  id: 'w1541291997',
  name: 'City of Cambridge Bowls Club',
  view: [513, -141, 506.3, -130.5, 2],
  wall: paint,
  roof: slates,
  eaves,
  roofRise: 4.3 - eaves,
  mass(k) {
    k.at(origin[0], 0, origin[1], yaw, () => {
      const at = (i: number) => plan[i % plan.length]
      onWall(k, at(0), at(1), (w) => front(k, w))
      onWall(k, at(1), at(2), (w) => signed(k, w))
      onWall(k, at(6), at(7), (w) => boarded(k, w, foot, eaves, paint, lap))
      onWall(k, at(7), at(0), (w) => boarded(k, w, foot, eaves, paint, lap))
      k.at(0, 0, 0, 0, () => sweptRoof(k, 8.22, 6.8, sweepLine, slates))
      smallBlock(k)
      if (k.scope === 'building') return
      // Old slabs run along the front and round to the sign.
      terrain(k, () => {
        const slab = (x0: number, x1: number, z0: number, z1: number) => {
          const y = 0.014
          k.tri([x0, y, z0], [x0, y, z1], [x1, y, z1], 'flags:#d2ccb6')
          k.tri([x0, y, z0], [x1, y, z1], [x1, y, z0], 'flags:#d2ccb6')
        }
        slab(-0.4, 9.9, 0.05, 1.45)
        slab(8.3, 9.9, -4.2, 0.05)
      })
    })
    return true
  },
}
export default model
