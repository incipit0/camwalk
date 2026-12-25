import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { plate, tileSlope, type Pt } from '../regional/bodleyMasonry'
import { flatsGarden } from '../regional/jesusLanePlan'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { masonry, mix, opening, panel, type Opening, type Point } from './botolphMasonry'
import type { BuildingDetail } from './types'

// All Saints Flats, Westcott House’s 1980s range on Manor Street. Heights
// and the lopsided roof follow the 2019 surface: a long slope towards the
// street, a shorter one behind and a nearly flat strip above the court.
// Bay widths are read in perspective from the photographs. Two of the nine
// rooflights in those views belong to the vicarage roof beyond.
// https://www.greatercambridgeplanning.org/media/j3gpyk2g/manor-street.pdf
// https://www.geograph.org.uk/photo/5945363 (May 2018)
// https://www.geograph.org.uk/photo/5277531 (October 2016)
// The court side has not been photographed. Its three plain storeys are an
// estimate from the measured eaves.
const brick = 'stock:#cb9c86',
  course = 'stock:#b98a75',
  tile = 'slate:#b08370',
  timber = '#5b4033',
  board = 'matte:#6d4a36',
  iron = 'metal:#242322',
  // A broad flat in the metal finish mirrors the sky.
  lead = '#83888a',
  felt = '#5b5c5e'
const lining = '#7a5347'

// Distances run north from the south-east corner. Each upper opening fills
// its bay between the brick strips. Lights are measured in the same way.
type Bay = { from: number; to: number; window: [number, number]; lights: number }
export const bays: Bay[] = [
  { from: 0.32, to: 3.5, window: [0.86, 2.24], lights: 2 },
  { from: 4.03, to: 5.36, window: [4.03, 5.36], lights: 2 },
  { from: 6.04, to: 9.58, window: [6.55, 8.2], lights: 2 },
  { from: 10.28, to: 13.6, window: [10.52, 12.24], lights: 2 },
  { from: 14.28, to: 17.82, window: [16.58, 17.82], lights: 1 },
  { from: 18.72, to: 22.1, window: [18.95, 21.88], lights: 4 },
]
const ground: [number, number, number][] = [
  [1.48, 1.62, 2],
  [4.36, 0.92, 1],
  [7.36, 1.6, 2],
  [11.52, 1.62, 2],
  [14.62, 0.8, 1],
  [17.14, 0.92, 1],
  [20.12, 1.5, 2],
]
const strips = [3.77, 5.7, 9.93, 13.94, 18.27, 22.36]
export const rooflights: [number, number][] = [
  [1.55, 1.14],
  [4.7, 0.78],
  [7.4, 1.14],
  [11.4, 1.14],
  [14.6, 0.78],
  [17.2, 0.78],
  [20.5, 0.94],
]
const sill = 4.42,
  head = 5.64
/** Depth from the street, and height, along each end wall. */
export const profile: Pt[] = [
  [0, 6],
  [5.9, 11.8],
  [9.7, 8.8],
  [13.2, 8.3],
]

/** The low wall by the pavement, along and out from the middle of the front. */

function joinery(k: Kit, o: Opening, lights: number, tint = 0) {
  const h = o.head - o.sill,
    y = (o.sill + o.head) / 2,
    z = -o.depth
  panel(k, o.x, y, z, o.w, h, 'glass:#4b545a', 0.95, 0.72)
  const pitch = o.w / lights
  for (let i = 0; i < lights; i++) {
    const x = o.x + (i + 0.5 - lights / 2) * pitch
    // Pale curtains sit behind some of the panes.
    if ((i + tint) % 3 === 1)
      panel(k, x + pitch * 0.12, y, z + 0.006, pitch * 0.62, h - 0.1, 'glass:#a9aca8', 0.95, 0.72)
    for (const s of [-1, 1]) {
      k.box(x + s * (pitch / 2 - 0.045), y, z + 0.035, 0.07, h, 0.075, timber)
      k.box(x, y + s * (h / 2 - 0.045), z + 0.035, pitch - 0.1, 0.07, 0.075, timber)
    }
  }
}

// Vertical boards beside the upper windows.
function boarding(k: Kit, a: number, b: number) {
  if (b - a < 0.12) return
  const n = Math.max(1, Math.round((b - a) / 0.16)),
    w = (b - a) / n
  for (let i = 0; i < n; i++)
    k.box(a + (i + 0.5) * w, (sill + head) / 2, -0.075, w - 0.012, head - sill, 0.05, board)
}

function streetFront(k: Kit, w: number, base: number, threshold: number) {
  const at = (u: number) => u - w / 2
  const upper = bays.map((b) => opening(at((b.from + b.to) / 2), b.to - b.from, sill, head, 0.12))
  const lower = ground.map(([u, l]) => opening(at(u), l, 1.32, 2.82, 0.11))
  const door = opening(at(23.05), 0.96, threshold, threshold + 2.14, 0.24)
  masonry(k, w, base, 6, brick, [...upper, ...lower, door], lining)
  bays.forEach((b, i) => {
    const [l, r] = b.window
    joinery(k, opening(at((l + r) / 2), r - l, sill, head, 0.1), b.lights, i)
    // Dark timber closes the bay behind the boards.
    panel(k, upper[i].x, (sill + head) / 2, -0.12, upper[i].w, head - sill, timber, 0.7, 0.5)
    boarding(k, at(b.from), at(l))
    boarding(k, at(r), at(b.to))
    k.box(upper[i].x, sill - 0.03, 0.005, upper[i].w, 0.07, 0.11, timber)
  })
  lower.forEach((o, i) => {
    joinery(k, o, ground[i][2], i + 1)
    k.box(o.x, 1.29, 0.01, o.w + 0.02, 0.075, 0.13, timber)
    // A course of upright bricks over each opening.
    k.box(o.x, 2.935, -0.02, o.w + 0.24, 0.215, 0.066, course)
  })
  for (const u of strips) k.box(at(u), (6 + base) / 2 - 0.13, -0.02, 0.43, 5.72 - base, 0.15, brick)
  k.box(door.x, threshold + 1.06, -0.2, 0.96, 2.12, 0.05, '#3f2f28')
  k.box(door.x, threshold + 1.42, -0.165, 0.5, 0.95, 0.02, 'glass:#4b545a')
  k.box(door.x + 0.36, threshold + 1.02, -0.15, 0.04, 0.2, 0.05, 'metal:#a3a6a7')
  k.box(door.x, threshold - 0.05, 0.02, 1.15, 0.1, 0.6, 'flags:#b9b0a2')
  // Black gutter and four downpipes.
  k.box(0, 5.62, 0.33, w + 0.1, 0.1, 0.12, iron)
  k.box(0, 5.7, 0.14, w, 0.06, 0.32, timber)
  for (const u of [0.13, 10.05, 18.42, 22.6]) {
    k.cyl(at(u), (5.5 + base) / 2, 0.13, 0.042, 0.042, 5.5 - base, iron, 7)
    k.rod(at(u), 5.48, 0.13, at(u), 5.58, 0.32, 0.042, iron, 7)
  }
}

const rakeAngle = Math.atan2(profile[1][1] - profile[0][1], profile[1][0])
function rooflight(k: Kit, x: number, w: number) {
  // Centre each light 1.95 m above the eaves, flush with the tiles.
  const depth = 1.92,
    y = profile[0][1] + depth * Math.tan(rakeAngle)
  const lift = (n: number): [number, number] => [y + n * Math.cos(rakeAngle), -depth + n * Math.sin(rakeAngle)]
  const l = 1.36
  const [a, b] = lift(0.045)
  k.box(x, a, b, w, 0.12, l, 'metal:#4a4c4d', rakeAngle)
  const [c, d] = lift(0.096)
  k.box(x, c, d, w - 0.17, 0.03, l - 0.18, 'glass:#8fa0ab', rakeAngle)
  const down = l / 2 + 0.09
  k.box(
    x,
    a - down * Math.sin(rakeAngle) - 0.02,
    b + down * Math.cos(rakeAngle),
    w + 0.12,
    0.03,
    0.2,
    lead,
    rakeAngle
  )
}

function courtSide(k: Kit, w: number, base: number) {
  const n = 7,
    pitch = w / n
  const holes: Opening[] = []
  for (let i = 0; i < n; i++)
    for (const y of [1.05, 3.85, 6.5]) holes.push(opening((i + 0.5 - n / 2) * pitch, 1.5, y, y + 1.25, 0.11))
  masonry(k, w, base, 8.3, brick, holes, lining)
  holes.forEach((o, i) => {
    joinery(k, o, 2, i)
    k.box(o.x, o.sill - 0.03, 0.01, 1.54, 0.075, 0.13, timber)
    k.box(o.x, o.head + 0.11, -0.02, 1.74, 0.215, 0.066, course)
  })
  k.box(0, 8.24, 0.08, w + 0.1, 0.13, 0.2, iron)
  for (const s of [-1, 1])
    k.cyl((s * w) / 2 - s * 0.24, (8.1 + base) / 2, 0.09, 0.042, 0.042, 8.1 - base, iron, 7)
}

function gable(k: Kit, w: number, base: number, street: 1 | -1) {
  // The street lies at the right-hand end of the south wall.
  const u = (d: number) => street * (w / 2 - (d * w) / 13.2)
  const top = profile.map(([d, y]): Pt => [u(d), y])
  plate(k, [[u(0), base], ...top, [u(13.2), base]], [], 0, brick)
  for (let i = 1; i < top.length; i++) {
    const [a, b] = top[i - 1],
      [c, d] = top[i]
    k.box(
      (a + c) / 2,
      (b + d) / 2 - 0.05,
      0.03,
      Math.hypot(c - a, d - b) + 0.03,
      0.12,
      0.1,
      'matte:#6e4a3c',
      0,
      0,
      Math.atan2(d - b, c - a)
    )
  }
}

export default {
  id: 'w172315107',
  name: 'All Saints Flats',
  view: [424.8, -427, 410.8, -429.2, 4.6],
  wall: brick,
  roof: tile,
  mass(k, site) {
    const [se, ne, nw, sw] = site.points
    const level = foundationLevel(site)
    const inStreet = k.scope !== 'building'
    const wall = (a: Vec2, b: Vec2, paint: (w: number, base: number) => void) => {
      const [x, z] = mix(a, b, 0.5)
      const base = inStreet ? wallProfile(a, b, level, -0.12).base : -0.12
      k.at(x, 0, z, yawOf(a, b), () => paint(length(a, b), base))
    }
    const entry = mix(se, ne, 23.05 / length(se, ne))
    const step = inStreet ? walkHeight(entry[0] + 0.4, entry[1]) - level + 0.09 : 0.09
    wall(se, ne, (w, base) => {
      streetFront(k, w, base, step)
      for (const [u, l] of rooflights) rooflight(k, u - w / 2, l)
    })
    wall(nw, sw, (w, base) => courtSide(k, w, base))
    wall(sw, se, (w, base) => gable(k, w, base, 1))
    wall(ne, nw, (w, base) => gable(k, w, base, -1))
    // The street slope oversails the wall as far as the gutter.
    const point = (d: number, y: number, south: boolean): Point => {
      const [x, z] = south ? mix(se, sw, d / 13.2) : mix(ne, nw, d / 13.2)
      return [x, y, z]
    }
    const drop = 0.34
    const edges: Pt[] = [[-drop, 6 - drop * Math.tan(rakeAngle)], ...profile.slice(1)]
    tileSlope(
      k,
      point(...edges[0], true),
      point(...edges[0], false),
      point(...edges[1], false),
      point(...edges[1], true),
      tile
    )
    tileSlope(
      k,
      point(...edges[2], false),
      point(...edges[2], true),
      point(...edges[1], true),
      point(...edges[1], false),
      tile
    )
    tileSlope(
      k,
      point(...edges[3], false),
      point(...edges[3], true),
      point(...edges[2], true),
      point(...edges[2], false),
      lead
    )
    // Raised ventilators interrupt the ridge tiles.
    const [r, s] = [point(5.9, 11.82, true), point(5.9, 11.82, false)]
    k.rod(...r, ...s, 0.1, 'slate:#a87a66', 6)
    const yaw = yawOf(se, ne)
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.6) / 14.2
      k.box(
        r[0] + (s[0] - r[0]) * t,
        11.92,
        r[2] + (s[2] - r[2]) * t,
        0.46,
        0.12,
        0.24,
        'matte:#5d4238',
        0,
        yaw
      )
    }
    if (!inStreet) return true
    // A low garden wall follows the back of the pavement. It stays clear of
    // the path past the south gable and stops at the vicarage hedge.
    const [mx, mz] = mix(se, ne, 0.5)
    k.at(mx, 0, mz, yaw, () =>
      terrain(k, () => {
        const { from, to, out } = flatsGarden
        const n = 6,
          l = (to - from) / n
        for (let i = 0; i < n; i++) {
          const x = from + (i + 0.5) * l
          k.box(x, 0.28, out, l + 0.02, 0.9, 0.24, 'stock:#cbb79c')
          k.box(x, 0.76, out, l + 0.04, 0.08, 0.3, 'stock:#a08f78')
        }
        for (const x of [from, to]) k.box(x, 0.36, out, 0.36, 1.14, 0.36, 'stock:#cbb79c')
        k.convexGround(
          [
            [-11.2, 0.04],
            [-11.2, 5.1],
            [11.8, 5.1],
            [11.8, 0.04],
          ],
          0.01,
          'pavers:#cdb09c'
        )
      })
    )
    return true
  },
} satisfies BuildingDetail
