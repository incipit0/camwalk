import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  coursed,
  dark,
  edge,
  foot,
  glass,
  lantern,
  panel,
  quad,
  ribbon,
  seam,
  steel,
  timber,
  zinc,
} from './mathsCentreParts'
import { sheet, type P3 } from './placeParts'

// Pavilion B of the Centre for Mathematical Sciences, the Märit and Hans Rausing Pavilion by Edward
// Cullinan Architects, 2000. Two of the square pavilions are joined by a curved middle.
//
// Measured: the plan from the mapped outline, both lanterns, the two eaves and the raised strip between
//   the towers from the 1 m height survey of 11 December 2019.
// Seen: https://www.cms.cam.ac.uk/marit-and-hans-rausing-pavilion (during construction) has the south
//   end and the outer curve, https://www.cullinanstudio.com/project-cms (about 2003) the roofs and the
//   court side from the air.
// Estimates: the sizes of single windows, both entrances and the side of the strip away from the court.
//
// Heights are metres above the Cam. S runs along the middle line from the north end and U from it
// towards the court in the east.
const start: Vec2 = [-1116.55, -726.7],
  first = 0.042,
  turn = 0.527,
  radius = 55,
  straight = 10.5,
  total = 2 * straight + radius * turn
const out = 12.55,
  over = 1.3,
  notch = 2.9,
  face = out - over,
  half = face - notch

function line(s: number) {
  const pivot: Vec2 = [
    start[0] - Math.sin(first) * straight - Math.cos(first) * radius,
    start[1] + Math.cos(first) * straight - Math.sin(first) * radius,
  ]
  const a = first + Math.min(turn, Math.max(0, (s - straight) / radius)),
    // On along the tangent, before the bend and behind it
    on = s < straight ? s - straight : Math.max(0, s - straight - radius * turn)
  return {
    a,
    x: pivot[0] + Math.cos(a) * radius - Math.sin(a) * on,
    z: pivot[1] + Math.sin(a) * radius + Math.cos(a) * on,
  }
}
function at(u: number, s: number, y = 0): P3 {
  const { a, x, z } = line(s)
  return [x + u * Math.cos(a), y, z + u * Math.sin(a)]
}
/** Places along one side with its bends in the middle. */
function nodes(from: number, bays: number) {
  const list = [from, straight]
  for (let i = 1; i <= bays; i++) list.push(straight + (radius * turn * i) / bays)
  return [...list, total - from]
}
/** Visit the straight pieces of a wall at distance `u`. +X runs to the right as seen from outside. */
function along(k: Kit, u: number, list: number[], paint: (w: number, i: number) => void) {
  list.slice(1).forEach((s, i) => {
    const [p, q] = u > 0 ? [at(u, s), at(u, list[i])] : [at(u, list[i]), at(u, s)]
    const w = Math.hypot(q[0] - p[0], q[2] - p[2])
    k.at((p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2, Math.atan2(p[2] - q[2], q[0] - p[0]), () => paint(w, i))
  })
}
const upward = (ring: P3[]) => {
  const turned = ring.reduce((sum, [x, , z], i) => {
    const [X, , Z] = ring[(i + 1) % ring.length]
    return sum + x * Z - X * z
  }, 0)
  return turned > 0 ? ring.slice().reverse() : ring
}

type Tier = { out: number; notch: number; within: number; low: number; high: number; over: number }
/** Zinc roof with timber under its edge, over both curves and both ends. */
function tier(k: Kit, t: Tier, ends: number[], bays: [outer: number, inner: number]) {
  const a = t.out - t.notch,
    fall = (t.high - t.low) / (t.out - t.within),
    y = (u: number) => t.low + (t.out - Math.abs(u)) * fall
  for (const m of [1, -1]) {
    // The hip starts at the notch and ends where the upper floor stands
    const list = nodes(out - a, bays[m > 0 ? 0 : 1]),
      hip = out - t.within
    const inner = (s: number) => (s === list[0] || s === list.at(-1) ? a : t.within)
    list.splice(1, 0, hip)
    list.splice(-1, 0, total - hip)
    list.slice(1).forEach((s, i) => {
      const r = list[i],
        [b, c] = [inner(r), inner(s)]
      const top = [at(m * t.out, r, t.low), at(m * t.out, s, t.low), at(m * c, s, y(c)), at(m * b, r, y(b))]
      sheet(k, upward(top), zinc)
      const wall = t.out - t.over
      sheet(
        k,
        upward([
          at(m * t.out, r, t.low - 0.15),
          at(m * t.out, s, t.low - 0.15),
          at(m * wall, s, y(wall) - 0.15),
          at(m * wall, r, y(wall) - 0.15),
        ]).reverse(),
        timber
      )
    })
    along(k, m * t.out, list, (w) => {
      k.box(0, t.low - 0.08, 0, w + 0.02, 0.17, 0.06, edge)
      const n = Math.max(1, Math.round(w / 1.4))
      for (let i = 0; i < n; i++)
        k.box(
          ((i + 0.5) / n - 0.5) * w,
          y(t.out - t.over / 2) - 0.27,
          -t.over / 2,
          0.06,
          0.15,
          t.over,
          steel,
          Math.atan(fall)
        )
    })
    const n = Math.round((total - 2 * hip) / 1.4)
    for (let i = 0; i <= n; i++) {
      const s = hip + ((total - 2 * hip) * i) / n
      const ring = [
        at(m * t.out, s - 0.03, t.low + 0.03),
        at(m * t.out, s + 0.03, t.low + 0.03),
        at(m * t.within, s + 0.03, t.high + 0.03),
        at(m * t.within, s - 0.03, t.high + 0.03),
      ]
      sheet(k, upward(ring), seam)
    }
  }
  for (const s of ends)
    end(k, s, () => {
      const shape = (drop: number, b: number): P3[] => [
        [-a, t.low - drop, t.out],
        [a, t.low - drop, t.out],
        [a, y(a) - drop, a],
        [b, y(b) - drop, b],
        [-b, y(b) - drop, b],
        [-a, y(a) - drop, a],
      ]
      sheet(k, upward(shape(0, t.within)), zinc)
      sheet(k, upward(shape(0.15, a - t.over)).reverse(), timber)
      k.box(0, t.low - 0.08, t.out, 2 * a + 0.04, 0.17, 0.06, edge)
      for (const m of [1, -1]) {
        k.box(m * a, (t.low + y(a)) / 2 - 0.08, (t.out + a) / 2, 0.05, 0.2, t.notch, edge, Math.atan(fall))
        k.box(
          m * (a + t.notch / 2),
          (t.low + y(a)) / 2 - 0.08,
          a,
          t.notch,
          0.2,
          0.05,
          edge,
          0,
          0,
          -m * Math.atan(fall)
        )
      }
      const n = Math.round((2 * a) / 1.4)
      for (let i = 1; i < n; i++) {
        const x = -a + (2 * a * i) / n,
          z = Math.max(Math.abs(x), t.within)
        const ring: P3[] = [
          [x - 0.03, t.low + 0.03, t.out],
          [x + 0.03, t.low + 0.03, t.out],
          [x + 0.03, y(z) + 0.03, z],
          [x - 0.03, y(z) + 0.03, z],
        ]
        sheet(k, upward(ring), seam)
        if (Math.abs(x) < a - 0.2)
          k.box(x, y(t.out - t.over / 2) - 0.27, t.out - t.over / 2, 0.06, 0.15, t.over, steel, Math.atan(fall))
      }
    })
}
/** Frame in the middle of the square at one end. +Z looks out of the building. */
function end(k: Kit, s: number, paint: () => void) {
  const { a, x, z } = line(s)
  k.at(x, 0, z, s < total / 2 ? Math.PI - a : -a, paint)
}

/** The two legs of a notch in a corner, looking out along Z and along X. */
function corner(k: Kit, near: number, deep: number, paint: (m: number, turned: boolean) => void) {
  for (const m of [-1, 1]) {
    k.at(m * near, 0, near + deep / 2, (m * Math.PI) / 2, () => paint(m, true))
    k.at(m * (near + deep / 2), 0, near, 0, () => paint(m, false))
  }
}
const post = (w: number) => [0.23 - w / 2]

function brickFloors(k: Kit, w: number, open: Vec2[]) {
  coursed(k, -w / 2, w / 2, open, foot(k, -w / 2, w / 2, 0.4) - 0.1)
  ribbon(k, -w / 2, w / 2, 9.8, 11.3, post(w))
  quad(k, -w / 2, w / 2, 11.3, 11.95, -0.06, panel)
}
function topFloor(k: Kit, w: number, lights: boolean) {
  quad(k, -w / 2, w / 2, 12.2, 13.3, 0, panel)
  ribbon(k, -w / 2, w / 2, 13.3, 14.75, lights ? post(w) : [])
  quad(k, -w / 2, w / 2, 14.75, 15.4, -0.04, steel)
  // Lower lights open outwards
  if (lights) k.box(0.2, 13, 0.14, w - 0.8, 0.62, 0.05, panel, -0.3)
}

/** Glass doors under a flat hood on the ground outside, in the frame of a wall. */
function doors(k: Kit) {
  const y = k.ground(0, 1),
    high = 2.7
  k.box(0, y + high / 2 - 0.2, 0.45, 2.7, high + 0.4, 0.9, steel)
  quad(k, -1.15, 1.15, y + 0.06, y + 2.45, 0.92, glass)
  for (const x of [-1.15, 0, 1.15]) k.box(x, y + 1.25, 0.95, 0.07, 2.4, 0.06, edge)
  for (const x of [-0.14, 0.14]) k.box(x, y + 1.15, 1, 0.03, 0.8, 0.04, dark)
  k.box(0, y + high + 0.06, 0.8, 3.4, 0.14, 2, zinc)
}

/** Plant room and glass lantern above the stair of one half. */
function tower(k: Kit) {
  for (let s = 0; s < 4; s++)
    k.at(0, 0, 0, (s * Math.PI) / 2, () => {
      quad(k, -2.55, 2.55, 15.9, 18.4, 2.55, panel)
      k.box(0, 17.75, 2.57, 4.7, 0.75, 0.06, steel)
      for (const x of [-1.55, 0, 1.55]) k.box(x, 17.2, 2.58, 0.1, 2.2, 0.08, edge)
    })
  for (const [w, d] of [
    [6.8, 5.8],
    [5.8, 6.8],
  ]) {
    k.box(0, 18.5, 0, w, 0.16, d, zinc)
    k.box(0, 18.38, 0, w - 0.1, 0.06, d - 0.1, timber)
  }
  lantern(k, 18.6)
}

/** Strip of high windows towards the court, under one slope between the towers. */
function clerestory(k: Kit) {
  const list = nodes(straight + 6, 7).slice(2, -2),
    [low, high, back, front, lip] = [16.2, 17.6, -2.2, 3.4, 4.1]
  along(k, front, list, (w) => {
    quad(k, -w / 2, w / 2, 15.9, 16.6, 0, panel)
    ribbon(k, -w / 2, w / 2, 16.6, high, [])
  })
  along(k, lip, list, (w) => k.box(0, high + 0.12, 0, w + 0.02, 0.17, 0.06, edge))
  const slope = (u: number) => low + ((u - back) / (front - back)) * (high - low) + 0.05
  list.slice(1).forEach((s, i) => {
    const r = list[i]
    const ring = [
      at(lip, r, slope(lip)),
      at(lip, s, slope(lip)),
      at(back, s, slope(back)),
      at(back, r, slope(back)),
    ]
    sheet(k, upward(ring), zinc)
    const under = [at(lip, r, high + 0.02), at(lip, s, high + 0.02), at(front, s, high), at(front, r, high)]
    sheet(k, upward(under).reverse(), timber)
  })
  for (const s of [list[0], list.at(-1)!]) {
    const cheek = [at(back, s, 15.9), at(front, s, 15.9), at(front, s, slope(front)), at(back, s, slope(back))]
    sheet(k, s < total / 2 ? cheek.reverse() : cheek, panel)
  }
}

export function twinPavilion(k: Kit, site: Feature) {
  const ends = [out, total - out]
  k.at(0, -foundationLevel(site), 0, 0, () => {
    for (const m of [1, -1]) {
      const list = nodes(out - half, m > 0 ? 13 : 8),
        middle = m > 0 ? Math.floor((list.length - 1) / 2) : -1
      along(k, m * face, list, (w, i) => {
        if (i === middle) {
          // Tall glass behind the bridge from the court
          const low = foot(k, -w / 2, w / 2, 0.4) - 0.1
          quad(k, -w / 2, w / 2, low - 0.3, 11.3, -0.1, glass)
          for (const x of [-w / 2 + 0.06, 0, w / 2 - 0.06])
            k.box(x, (low + 11.3) / 2, -0.04, 0.12, 11.3 - low, 0.14, steel)
          for (const y of [6.23, 9.6]) k.box(0, y, -0.04, w, 0.3, 0.16, steel)
          quad(k, -w / 2, w / 2, 11.3, 11.95, -0.06, panel)
          return doors(k)
        }
        // The corner windows run on round the return
        if (i && i < list.length - 2) return brickFloors(k, w, [[0.45 - w / 2, w / 2 - 0.45]])
        const left = (i === 0) === m < 0
        const open: Vec2[] = [
          [-w / 2, 2.05 - w / 2],
          [3 - w / 2, w / 2 - 0.9],
        ]
        brickFloors(k, w, left ? open : open.map(([a, b]): Vec2 => [-b, -a]).reverse())
      })
      along(k, m * 7.15, nodes(out - 5.05, m > 0 ? 9 : 6), (w) => topFloor(k, w, true))
    }
    for (const s of ends)
      end(k, s, () => {
        k.at(0, 0, face, 0, () => {
          const inner = half - 3,
            n = 4,
            step = (2 * inner + 0.95) / n
          const open: Vec2[] = [[-half, 2.05 - half]]
          for (let i = 0; i < n; i++) open.push([i * step - inner, (i + 1) * step - 0.95 - inner])
          open.push([half - 2.05, half])
          coursed(k, -half, half, open, foot(k, -half, half, 0.4) - 0.1)
          ribbon(
            k,
            -half,
            half,
            9.8,
            11.3,
            open.slice(1).map(([a]) => a - 0.475)
          )
          quad(k, -half, half, 11.3, 11.95, -0.06, panel)
          if (s < total / 2) doors(k)
        })
        corner(k, half, notch, (m, turned) => {
          // Glass at the outer end of each leg, brick in the angle
          const right = turned ? m < 0 : m > 0
          brickFloors(k, notch, [right ? [notch / 2 - 1.1, notch / 2] : [-notch / 2, 1.1 - notch / 2]])
        })
        k.at(0, 0, 7.15, 0, () => topFloor(k, 10.1, true))
        corner(k, 5.05, 2.1, () => topFloor(k, 2.1, false))
        // The lower roof fills the notches of the floor above
        for (const m of [-1, 1]) {
          const [x, X] = [m * 5, m * 7.15]
          sheet(
            k,
            upward([
              [x, 12.44, 5],
              [X, 12.44, 5],
              [X, 12.44, 7.15],
              [x, 12.44, 7.15],
            ]),
            zinc
          )
        }
        tower(k)
      })
    tier(k, { out, notch, within: 7.1, low: 11.85, high: 12.45, over }, ends, [13, 8])
    tier(k, { out: 8.45, notch: 2.1, within: 2.5, low: 15.2, high: 16.25, over }, ends, [9, 6])
    // Level zinc between the slopes
    const list = nodes(out - 2.5, 6)
    list.slice(1).forEach((s, i) => {
      const r = list[i]
      sheet(k, upward([at(2.5, r, 16.25), at(2.5, s, 16.25), at(-2.5, s, 16.25), at(-2.5, r, 16.25)]), zinc)
    })
    clerestory(k)
  })
}
