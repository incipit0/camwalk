import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import {
  downpipe,
  lead,
  leaf,
  light,
  mottledBrick,
  pier,
  pierced,
  quad,
  tiledSlope,
  type Opening,
} from '../regional/stEdmundsHomes'
import { walls, type P3, type Wall } from '../regional/stEdmundsShell'
import type { BuildingDetail } from './types'

// Three studio flats over the laundry. The lawn front is measured from a
// photograph of March 2024. The other sides are estimates, itemised in
// tools/buildings/sites/w147318782.json.
const slates = 'slate:#7d8288',
  white = '#eeece6',
  timber = 'matte:#40302a'
// Height of the single slope at a distance from the north wall.
const north = 4.5,
  pitch = 0.31
const roof = (v: number) => north + pitch * v

function lawnFront(k: Kit, { w, low }: Wall, main: number) {
  const at = (u: number, y: number, a: number, b: number): Opening => ({ x: u - w / 2, y, w: a, h: b })
  const rooms = [0.93, 4.7, 6.33, 10.2, 11.8, 15.7].map((u) => at(u, 3.74, 1.33, 1.34))
  const lofts = [2.84, 8.23, 13.8].map((u) => at(u, 5, 0.92, 0.62))
  const stores = [8.25, 13.77].map((u) => at(u, 1.0, 1.64, 2.06))
  const top = roof(main)
  pierced(k, w, low, () => top, [...rooms, ...lofts, ...stores])
  for (const o of rooms) light(k, o, white, { transom: 0.2, pane: 'glass:#8c979c', rail: 0.095 })
  for (const o of lofts) light(k, o, white, { pane: 'glass:#5e6a70', rail: 0.085 })
  for (const o of stores) leaf(k, o, timber, 'matte:#2b211d', { leaves: 2, boards: 5, foot: 0.3 })
  // Brick casings carry the two lead hoppers between the paired windows.
  for (const [u, foot] of [
    [5.52, 2.96],
    [11, 2.35],
  ]) {
    const x = u - w / 2
    pier(k, x, foot, 4.62, 0.27, 0.12)
    k.box(x, 4.7, 0.1, 0.24, 0.18, 0.2, lead)
    k.box(x, 4.83, 0.11, 0.38, 0.1, 0.25, lead)
  }
  // The right casing steps back to the wall in its last three courses.
  for (const d of [0.04, 0.08, 0.12]) k.box(11 - w / 2, 2.085 + d * 1.875, d / 2, 0.27, 0.075, d, mottledBrick)
  // Thin black conduit over both store doors, with a riser above the left end of each.
  k.box(11.4 - w / 2, 2.06, 0.025, 8.2, 0.04, 0.04, downpipe)
  for (const u of [7.7, 13.2]) k.cyl(u - w / 2, 2.36, 0.025, 0.018, 0.018, 0.6, downpipe, 6)
  for (const [u, y] of [
    [7.7, 2.66],
    [10.1, 2.06],
    [13.2, 2.66],
  ])
    k.cyl(u - w / 2, y, 0.03, 0.045, 0.045, 0.06, downpipe, 8, Math.PI / 2)
  // Plain blue-grey tiles on edge, about 60 cm apart.
  const n = 28
  for (let i = 0; i < n; i++)
    k.box(
      ((i + 0.5) / n - 0.5) * (w + 0.08),
      top + 0.07,
      -0.08,
      (w + 0.08) / n - 0.012,
      0.18,
      0.27,
      'matte:#4d5057'
    )
}

function stairEnd(k: Kit, { w, low }: Wall) {
  // The mapped flight rises along this wall and turns in at its north end.
  const door: Opening = { x: w / 2 - 1.56, y: 3.71, w: 0.9, h: 1.98 }
  pierced(k, w, low, (x) => roof(w / 2 - x), [door])
  leaf(k, door, timber, white, { foot: 0 })
  verge(k, w, 1)
}

/** Dark cover tiles along a raking end wall, falling to the right for s = 1. */
function verge(k: Kit, w: number, s: number) {
  const a = Math.atan(pitch)
  k.box(0.1 * s, roof(w / 2 - 0.1) + 0.02, 0.01, (w + 0.2) / Math.cos(a), 0.09, 0.13, slates, 0, 0, -s * a)
}

function rear(k: Kit, { w, low }: Wall) {
  const at = (u: number, y: number, a: number, b: number): Opening => ({ x: w / 2 - u, y, w: a, h: b })
  const upper = [1.4, 6.55, 9.25, 14.9].map((u) => at(u, 3.6, 1, 0.8)),
    lower = [3.95, 11.95].map((u) => at(u, 1.7, 0.9, 0.6))
  const store = at(9.25, 1.05, 0.9, 2.06)
  pierced(k, w, low, () => roof(0), [...upper, ...lower, store])
  for (const o of [...upper, ...lower]) light(k, o, white, { pane: 'glass:#66727a', rail: 0.085 })
  leaf(k, store, timber, 'matte:#2b211d', { boards: 5, foot: 0.3 })
  // The 2026 college map draws short fins along this side.
  for (const u of [2.7, 5.2, 7.9, 10.6, 13.3]) pier(k, w / 2 - u, low, 4.05, 0.225, 0.3)
  k.box(0, roof(0) - 0.13, 0.2, w + 0.1, 0.1, 0.12, downpipe)
  k.cyl(-w / 2 + 0.2, (low + 4.2) / 2, 0.06, 0.038, 0.038, 4.2 - low, downpipe, 6)
}

// One-storey tiled lean-to, possibly the laundry extension permitted in 2000:
// an open porch, then a white window over a red dado.
const eave = 2.36,
  porch = 1.75
function leanTo(k: Kit, { i, w, low }: Wall, back: number) {
  const rake = (x: number) => eave + 0.02 + (0.56 * (i ? 1 : 0.5) * (x + w / 2)) / w
  if (i === 0) {
    pierced(k, w, low, rake)
    k.box(-w / 2 + 0.05, 1.1, 0.03, 0.12, 2.3, 0.08, white)
    return
  }
  if (i !== 5) return
  const x = porch - w / 2
  const dado = 0.86,
    length = w - porch,
    mid = x + length / 2
  k.at(mid, 0, 0, 0, () => {
    k.box(0, (dado + low) / 2, -0.06, length, dado - low, 0.12, 'brick:#f0bfb0')
    k.box(0, dado + 0.03, 0, length + 0.06, 0.06, 0.24, white)
    const bay: Opening = { x: 0, y: 1.5, w: length, h: 1.24 }
    light(k, bay, white, {
      transom: 0,
      mullions: [-length / 2 + 0.62, 0.32],
      pane: 'glass:#8b979c',
      sill: false,
    })
    for (const e of [-1, 1]) k.box((e * (length - 0.13)) / 2, 1.5, -0.05, 0.13, 1.26, 0.13, white)
  })
  // Return beside the porch with the laundry door. No photograph shows this leaf.
  k.at(x, 0, -back / 2, -Math.PI / 2, () => {
    const door: Opening = { x: -0.12, y: 1.02, w: 0.92, h: 2.04 }
    pierced(k, back, low, () => eave, [door])
    leaf(k, door, timber, white, { foot: 0.22 })
  })
  // The path's paving carries on into the porch. The only step is at the door.
  terrain(k, () =>
    k.convexGround(
      [
        [-w / 2, -back],
        [-w / 2, 0.2],
        [x, 0.2],
        [x, -back],
      ],
      -0.012,
      'asphalt:#c1bcb1'
    )
  )
  k.box(-w / 2 + 0.07, (eave + low) / 2, -0.05, 0.12, eave - low, 0.12, white)
  k.box(0, eave - 0.06, 0.02, w + 0.1, 0.17, 0.09, white)
  for (let j = 0; j <= 11; j++)
    k.box((j / 11 - 0.5) * (w - 0.1), eave - 0.03, 0.16, 0.055, 0.1, 0.24, white, 0.27)
  k.box(0.04, eave - 0.02, 0.32, w + 0.2, 0.09, 0.1, downpipe)
  k.cyl(w / 2 - 0.05, (eave + low) / 2 - 0.05, 0.09, 0.035, 0.035, eave - low - 0.1, downpipe, 6)
}

const model: BuildingDetail = {
  id: 'w147318782',
  name: 'The Flats, St Edmund’s College',
  aliases: ['The Flats', 'Studio Flats', 'St Edmund’s College Flats', 'College laundry'],
  view: [-605.5, -1033, -597.5, -1043.2, 3],
  wall: mottledBrick,
  roof: slates,
  eaves: north,
  roofRise: 2.4,
  mass(k, site) {
    const [, inner, se, ne, nw, porchCorner] = site.points
    if (site.points.length !== 6) return false
    // Continue the lawn front behind the lean-to to the west wall.
    const d = [se[0] - inner[0], se[1] - inner[1]],
      e = [porchCorner[0] - nw[0], porchCorner[1] - nw[1]]
    const t = ((inner[0] - nw[0]) * d[1] - (inner[1] - nw[1]) * d[0]) / (e[0] * d[1] - e[1] * d[0])
    const sw: Vec2 = [nw[0] + t * e[0], nw[1] + t * e[1]]
    const main = Math.hypot(sw[0] - nw[0], sw[1] - nw[1]),
      back = Math.hypot(e[0], e[1]) - main
    walls(
      k,
      site,
      roof(main),
      (face) => {
        if (face.i === 0) lawnFront(k, face, main)
        else if (face.i === 1) stairEnd(k, face)
        else if (face.i === 2) rear(k, face)
        else {
          pierced(k, face.w, face.low, (x) => roof(face.w / 2 + x))
          verge(k, face.w, -1)
        }
      },
      [sw, se, ne, nw]
    )
    walls(k, site, eave, (face) => leanTo(k, face, back))
    const edge = (a: Vec2, b: Vec2, s: number, y: number): P3 => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [a[0] + ((b[0] - a[0]) * s) / l, y, a[1] + ((b[1] - a[1]) * s) / l]
    }
    tiledSlope(
      k,
      edge(ne, se, -0.24, roof(-0.24)),
      edge(nw, sw, -0.24, roof(-0.24)),
      edge(nw, sw, main - 0.1, roof(main - 0.1)),
      edge(ne, se, main - 0.1, roof(main - 0.1)),
      slates
    )
    // Two small flues on the slope, as in the 2019 aerial.
    for (const [s, u] of [
      [0.42, 3],
      [0.55, 11.5],
    ]) {
      const c = edge(nw, ne, u, 0)
      const q: Vec2 = [c[0] + (sw[0] - nw[0]) * s, c[2] + (sw[1] - nw[1]) * s]
      k.cyl(q[0], roof(main * s) + 0.14, q[1], 0.06, 0.06, 0.36, lead, 8)
      k.cyl(q[0], roof(main * s) + 0.34, q[1], 0.02, 0.1, 0.07, lead, 8)
    }
    const fall = 0.6 / back,
      out = back + 0.3
    const a = edge(sw, porchCorner, out, eave + 0.6 - fall * out),
      b = edge(inner, site.points[0], out, eave + 0.6 - fall * out)
    const c: P3 = [inner[0], eave + 0.6, inner[1]],
      f: P3 = [sw[0], eave + 0.6, sw[1]]
    tiledSlope(k, a, b, c, f, 'slate:#8b7f78')
    const drop = ([x, y, z]: P3): P3 => [x, y - 0.07, z]
    quad(k, drop(b), drop(a), drop(f), drop(c), white)
    return true
  },
}
export default model
