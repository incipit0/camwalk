import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { cheek, pane, shelf } from '../regional/lasdunRange'
import { walls } from '../regional/placeParts'
import { pierced, type Hole } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// New Court of Fitzwilliam College, west range and south wing, MacCormac,
// Jamieson, Prichard and Wright, 1985. Court side: Cambridge 2000 (31 March 2000
// and 4 June 2023) and Geograph 7209863 (25 June 2022). Studio glazing towards the
// car park: Cambridge 2000 (22 August 2000) and the photographic survey of 6 April
// 2016. Roof: 1 m lidar, December 2019. The west side was not seen: its windows
// are an estimate, as are the exact places of the bays.
// https://www.cambridge2000.com/cambridge2000/html/0003/P3310396.html
// https://www.geograph.org.uk/photo/7209863
const brick = 'stock:#877c80',
  cream = 'portland:#f1ebe0',
  black = '#24262a',
  cap = 'metal:#2f3338',
  lead = 'metal:#8b949a',
  seam = 'metal:#7a838a'
const panes = ['glass:#4c5a62', 'glass:#58666c', 'glass:#424e55']
const floors = [0.42, 3.05, 5.75],
  tall = 2.38,
  eaves = 8.5,
  ridge = 10.1

/** Panes behind black bars, `lights` wide, with a small light above. */
function window(k: Kit, l: number, r: number, y: number, Y: number, z: number, lights: number, seed: number) {
  pane(k, l, r, y, Y, z, panes[seed % 3])
  const w = (r - l) / lights
  if (seed % 3 === 0) pane(k, l + 0.05, l + 0.05 + w * 0.55, y, Y, z + 0.006, 'glass:#b9b8ac')
  for (let i = 0; i <= lights; i++)
    k.box(l + i * w + (i ? (i === lights ? -0.03 : 0) : 0.03), (y + Y) / 2, z + 0.03, 0.07, Y - y, 0.07, black)
  for (const v of [y + 0.035, Y - 0.035, y + (Y - y) * 0.36])
    k.box((l + r) / 2, v, z + 0.03, r - l, 0.07, 0.07, black)
}

/** Square bay in a stone frame, 0.6 m proud, below a flat black cap. */
function bay(k: Kit, x: number, y: number, seed: number, w = 2.1) {
  const [l, r, d, Y] = [x - w / 2, x + w / 2, 0.6, y + tall]
  k.box(x, y + 0.02, d / 2, w + 0.04, 0.24, d + 0.02, cream)
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 - 0.08), (y + Y) / 2 + 0.05, d - 0.08, 0.17, tall - 0.12, 0.17, cream)
  window(k, l + 0.16, r - 0.16, y + 0.14, Y, d - 0.07, 2, seed)
  for (const s of [-1, 1]) {
    const X = s < 0 ? l + 0.04 : r - 0.04
    cheek(k, X, y + 0.14, Y, d - 0.1, 0, s, panes[2])
    k.box(X, (y + 0.14 + Y) / 2, 0.05, 0.06, tall - 0.14, 0.09, cream)
    k.box(X, y + 1, 0.28, 0.05, 0.06, 0.42, black)
  }
  k.box(x, Y + 0.05, d / 2 + 0.1, w + 0.5, 0.13, d + 0.42, cap)
  k.box(x, Y - 0.04, d / 2 + 0.04, w + 0.16, 0.08, d + 0.2, black)
}

/** Recessed doors with a wide window above. */
function stair(k: Kit, x: number, foot: number) {
  const [l, r] = [x - 1.25, x + 1.25]
  pane(k, l, r, foot - 0.3, 2.86, -0.7, black)
  for (const s of [-1, 1]) {
    pane(k, x + s * 0.62 - 0.42, x + s * 0.62 + 0.42, foot + 0.35, foot + 2.02, -0.68, panes[1])
    k.box(x + s * 0.1, foot + 1.05, -0.64, 0.04, 0.5, 0.05, 'metal:#a9adac')
    k.box(x + s * 0.62, foot + 1.05, -0.65, 0.86, 0.09, 0.05, black)
    k.box(x + s * 1.36, (foot + 2.86) / 2, 0.02, 0.2, 2.86 - foot, 0.1, cream)
  }
  shelf(k, l, r, foot, 0.02, -0.7, 1, 'flags:#cfc6b4')
  k.box(x, 2.66, -0.1, 2.5, 0.4, 0.3, black)
  // Balcony-like window between two stone posts
  window(k, l, r, 3.2, 5.5, -0.12, 4, 1)
  k.box(x, 3.62, 0.1, 2.5, 0.07, 0.07, black)
  for (let i = 0; i <= 10; i++) k.box(l + 0.03 + i * 0.244, 3.35, 0.1, 0.03, 0.5, 0.03, black)
  k.box(x, 3.1, 0.06, 2.6, 0.1, 0.24, black)
}

type Item = [at: number, kind: 'bay' | 'stair']
/** Court front: bays that shift a little from floor to floor, with a dark slit beside each. */
function court(k: Kit, w: number, base: number, items: Item[], foot: (x: number) => number) {
  const holes: Hole[] = [],
    slits: Hole[] = []
  for (const [i, [x, kind]] of items.entries())
    if (kind === 'stair') {
      holes.push({ l: x - 1.25, r: x + 1.25, y: base, Y: 2.86, deep: 0.7 })
      holes.push({ l: x - 1.25, r: x + 1.25, y: 3.2, Y: 5.5, deep: 0.12 })
      slits.push({ l: x - 0.9, r: x - 0.45, y: 6.05, Y: 8.05 }, { l: x + 0.45, r: x + 0.9, y: 6.05, Y: 8.05 })
    } else
      floors.forEach((y, j) => {
        const at = x + (i % 2 ? 1 : -1) * (j === 1 ? -1.75 : 1.6)
        if (at < 0.5 || at > w - 0.5) return
        slits.push({ l: at - 0.22, r: at + 0.22, y: y + 0.2, Y: y + tall - 0.1 })
      })
  pierced(k, [0, w], [base, eaves], [...holes, ...slits], brick, 0.16)
  for (const { l, r, y, Y } of slits) {
    pane(k, l, r, y, Y, -0.16, black)
    pane(k, l + 0.05, r - 0.05, y + 0.05, Y - 0.05, -0.145, panes[2])
  }
  for (const [i, [x, kind]] of items.entries())
    if (kind === 'stair') stair(k, x, foot(x))
    else
      floors.forEach((y, j) =>
        bay(k, x + (i % 2 ? 1 : -1) * [0.25, -0.3, 0.1][j], y, i * 2 + j, j === 1 ? 1.9 : 2.1)
      )
}

const model: BuildingDetail = {
  id: 'w112374506',
  name: 'New Court, Fitzwilliam College',
  view: [-856, -1213, -869.5, -1211.5, 4],
  wall: brick,
  roof: lead,
  eaves,
  mass(k, site) {
    const p = site.points
    if (p.length !== 14) return false
    const level = foundationLevel(site)
    // Along the west range from its north end, then west of its back wall.
    const [o, q] = [p[12], p[13]],
      d = Math.hypot(q[0] - o[0], q[1] - o[1]),
      [c, e] = [(q[0] - o[0]) / d, (q[1] - o[1]) / d]
    const local = ([x, z]: Vec2): Vec2 => [(x - o[0]) * c + (z - o[1]) * e, (z - o[1]) * c - (x - o[0]) * e]
    const west = (t: number) => eaves - 0.2388 * t,
      garden = (t: number) => ridge + 0.2388 * (t + 6.7),
      inner = (s: number) => eaves + (s - 62.3) * 0.2807,
      street = (s: number) => ridge - (s - 68) * 0.2143
    /** Height of the roof over a corner of the plan. */
    const over = ([s, t]: Vec2) =>
      t > -6.7
        ? Math.min(west(t), s > 68 ? street(s) : ridge)
        : s > 68
          ? street(s)
          : s < 62
            ? garden(t)
            : Math.max(inner(s), garden(t))
    /** Paint in a frame that runs along edge i from its left end. */
    walls(k, site, eaves, ({ a, b, w }, base, i) => {
      const [from, to] = [over(local(a)), over(local(b))]
      k.at(-w / 2, 0, 0, 0, () => {
        const foot = (x: number) => (k.scope === 'building' ? 0 : k.ground(x, 0.25) - level - 0.015)
        const courses = (l: number, r: number, list = [0.22, 2.86, 5.52]) => {
          for (const y of list) k.box((l + r) / 2, y + 0.1, -0.08, r - l + 0.04, 0.2, 0.22, cream)
        }
        /** Brick above the eaves line, up to a sloping top. */
        const rake = (l: number, r: number, y: number, Y: number) => {
          if (y > eaves + 0.02) k.tri([l, eaves, 0], [r, eaves, 0], [l, y, 0], brick)
          if (Y > eaves + 0.02) k.tri([r, eaves, 0], [r, Y, 0], [l, Math.max(y, eaves), 0], brick)
        }
        if (i === 11) {
          // The brick range next door covers this end up to its own roof.
          const m = w / 2
          k.tri([0, 8.3, 0], [w, 8.3, 0], [w, eaves, 0], brick)
          k.tri([0, 8.3, 0], [w, eaves, 0], [0, eaves, 0], brick)
          k.tri([0, eaves, 0], [w, eaves, 0], [m, ridge, 0], brick)
        } else if (i === 6) {
          // Gatehouse Court stands against this side.
          pane(k, 0, w, 7.4, eaves, 0, brick)
          const m = local(p[6])[0] - 68
          k.tri([0, eaves, 0], [m, eaves, 0], [m, ridge, 0], brick)
          k.tri([0, eaves, 0], [m, ridge, 0], [0, street(73), 0], brick)
          k.tri([m, eaves, 0], [w, eaves, 0], [w, inner(64.34), 0], brick)
          k.tri([m, eaves, 0], [w, inner(64.34), 0], [m, ridge, 0], brick)
        } else if (i === 10) {
          // Three staircases among nine pairs of bays
          const pitch = w / 12
          court(
            k,
            w,
            base,
            Array.from({ length: 12 }, (_, j): Item => [(j + 0.5) * pitch, j % 4 === 1 ? 'stair' : 'bay']),
            foot
          )
          courses(0, w)
          k.box(w / 2, eaves - 0.16, 0, w, 0.2, 0.06, cream)
        } else if (i === 9) {
          court(
            k,
            w,
            base,
            [
              [2.6, 'bay'],
              [6.5, 'bay'],
              [10.2, 'stair'],
              [13.9, 'bay'],
              [17.3, 'bay'],
            ],
            foot
          )
          courses(0, w)
          k.box(w / 2, eaves - 0.16, 0, w, 0.2, 0.06, cream)
        } else if (i === 12) {
          const n = 13,
            pitch = w / n
          const holes = floors.flatMap((y, j) =>
            Array.from({ length: n }, (_, m) => {
              const x = (m + 0.5) * pitch,
                half = (m + j) % 4 === 3 ? 0.35 : 0.8
              return { l: x - half, r: x + half, y: y + 0.45, Y: y + 1.95 }
            })
          )
          pierced(k, [0, w], [base, eaves], holes, brick, 0.14)
          holes.forEach(({ l, r, y, Y }, j) => {
            pane(k, l, r, y, Y, -0.14, panes[j % 3])
            const x = (l + r) / 2
            for (const u of r - l > 1 ? [l + 0.03, x, r - 0.03] : [l + 0.03, r - 0.03])
              pane(k, u - 0.035, u + 0.035, y, Y, -0.12, black)
            for (const v of [y + 0.035, Y - 0.035]) pane(k, l, r, v - 0.035, v + 0.035, -0.115, black)
          })
          courses(0, w)
        } else if (i === 3) {
          // Studio glazing on the top floor, over plain brick
          const holes: Hole[] = [
            { l: 0.7, r: 8.3, y: 5.55, Y: 8.35, deep: 0.1 },
            { l: 9.9, r: 11.1, y: 6.1, Y: 7.8 },
            { l: 1.4, r: 3, y: 3.5, Y: 5 },
            { l: 5.8, r: 7.4, y: 3.5, Y: 5 },
            { l: 9.9, r: 11.1, y: 3.5, Y: 5 },
            { l: 2, r: 3, y: 0.4, Y: 2.4 },
            { l: 6, r: 7.2, y: 0.9, Y: 2.3 },
          ]
          pierced(k, [0, w], [base, eaves], holes, brick, 0.14)
          pane(k, 0.7, 8.3, 5.55, 6.1, -0.1, black)
          pane(k, 0.7, 8.3, 6.1, 8.35, -0.1, panes[0])
          for (let j = 0; j <= 7; j++) k.box(0.74 + j * 1.074, 7.2, -0.04, 0.08, 2.3, 0.12, black)
          for (const y of [6.1, 7.35, 8.3]) k.box(4.5, y, -0.04, 7.6, 0.09, 0.12, black)
          for (const [j, { l, r, y, Y }] of holes.slice(1).entries())
            if (j === 4) {
              pane(k, l, r, y - 0.6, Y, -0.13, black)
              pane(k, l + 0.2, r - 0.2, 1.3, 2.2, -0.115, panes[2])
            } else window(k, l, r, y, Y, -0.13, r - l > 1.3 ? 2 : 1, j + 1)
          courses(8.3, w)
          courses(0, 8.3, [2.86])
          k.box(4.5, 8.42, 0.1, 7.9, 0.12, 0.4, cap)
          rake(0, w, from, to)
        } else {
          const holes: Hole[] =
            i === 1
              ? floors.flatMap((y) => [1.3, 4.3].map((l) => ({ l, r: l + 1.3, y: y + 0.45, Y: y + 1.95 })))
              : []
          pierced(k, [0, w], [base, eaves], holes, brick, 0.14)
          holes.forEach(({ l, r, y, Y }, j) => window(k, l, r, y, Y, -0.13, 2, j))
          if (i === 13) {
            // The end of the main ridge
            const m = 6.7
            k.tri([0, eaves, 0], [w, eaves, 0], [m, street(69), 0], brick)
            k.tri([w, eaves, 0], [w, street(69), 0], [m, street(69), 0], brick)
          } else rake(0, w, from, to)
          // Short returns carry the middle band only.
          courses(0, w, w < 2.5 ? [2.86] : undefined)
        }
      })
    })
    k.at(o[0], 0, o[1], Math.atan2(-e, c), () => {
      const slope = (ring: Vec2[], height: (s: number, t: number) => number) => {
        for (const face of ShapeUtils.triangulateShape(
          ring.map(([s, t]) => new Vector2(s, t)),
          []
        )) {
          const [a, b, c] = face.map((i) => ring[i])
          const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
          const at = ([s, t]: Vec2): [number, number, number] => [s, height(s, t), t]
          const [u, v, w] = (down ? [a, c, b] : [a, b, c]).map(at)
          k.tri(u, v, w, lead)
        }
      }
      const y = 0.06 // Thickness over the walls
      slope(
        [
          [0, 0.4],
          [69.2, 0.4],
          [69.2, -6.7],
          [68, -6.7],
          [0, -6.7],
        ],
        (s, t) => y + Math.min(west(t), s > 68 ? Math.max(street(s), eaves) : ridge)
      )
      slope(
        [
          [0, -13.8],
          [62, -13.8],
          [68, -6.7],
          [0, -6.7],
        ],
        (_, t) => y + garden(t)
      )
      slope(
        [
          [62, -13.8],
          [68, -6.7],
          [68, -34.93],
          [64.2, -34.93],
          [64.2, -33.45],
          [62, -33.45],
        ],
        (s) => y + inner(s)
      )
      slope(
        [
          [68, -6.7],
          [69.2, -6.7],
          [69.2, -12.7],
          [70.4, -12.7],
          [70.4, -19.7],
          [75.3, -19.7],
          [75.3, -33.3],
          [73.1, -33.3],
          [73.1, -34.93],
          [68, -34.93],
        ],
        (s) => y + street(s)
      )
      // Thin dark eaves with their soffits
      const edge = (l: number, r: number, t: number, h: number, side: number) => {
        k.box((l + r) / 2, h, t, r - l, 0.12, 0.1, cap)
        shelf(k, l, r, h - 0.05, side > 0 ? t : t + 0.42, side > 0 ? t - 0.42 : t, -1, black)
      }
      edge(0, 69.2, 0.4, west(0.4), 1)
      edge(0, 62, -13.8, garden(-13.8), -1)
      const turned = (s: number, from: number, to: number, h: number, side: number) => {
        k.box(s, h, (from + to) / 2, 0.1, 0.12, from - to, cap)
        shelf(k, Math.min(s, s - side * 0.42), Math.max(s, s - side * 0.42), h - 0.05, from, to, -1, black)
      }
      turned(62, -13.8, -33.45, inner(62), -1)
      turned(75.3, -19.7, -33.3, street(75.3), 1)
      turned(70.4, -12.7, -19.7, street(70.4), 1)
      k.box(34, ridge + 0.09, -6.7, 68, 0.1, 0.3, seam)
      k.box(68, ridge + 0.09, -20.8, 0.3, 0.1, 28.2, seam)
      // Standing seams
      for (let s = 1.6; s < 68; s += 1.6) {
        k.rod(s, west(0.3) + y, 0.3, s, ridge + y, -6.7, 0.025, seam, 4)
        if (s < 62) k.rod(s, garden(-13.7) + y, -13.7, s, ridge + y, -6.7, 0.025, seam, 4)
      }
      for (let t = -15; t > -34; t -= 1.6) {
        k.rod(t > -33.4 ? 62.1 : 64.3, inner(62.1) + y, t, 68, ridge + y, t, 0.025, seam, 4)
        const far = t > -19.6 ? 70.3 : t > -33.2 ? 75.2 : 73
        k.rod(far, street(far) + y, t, 68, ridge + y, t, 0.025, seam, 4)
      }
      // Roof lights near the ridge on the court side
      for (let s = 4; s < 60; s += 6.4) {
        const [t, T] = [-9.2, -7.3]
        k.tri([s + 4, garden(t) + 0.12, t], [s, garden(t) + 0.12, t], [s, garden(T) + 0.12, T], 'glass:#39454e')
        k.tri(
          [s + 4, garden(t) + 0.12, t],
          [s, garden(T) + 0.12, T],
          [s + 4, garden(T) + 0.12, T],
          'glass:#39454e'
        )
        k.box(s + 2, garden(t) + 0.1, t, 4.1, 0.1, 0.08, black)
      }
    })
    return true
  },
}
export default model
