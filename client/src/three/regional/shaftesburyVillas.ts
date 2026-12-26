import type { Feature, Vec2 } from '../../geo'
import { plainSash, sashWindow } from '../blocks/sashWindow'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { panel } from '../wallPanel'
import { deck, opening } from './accordiaParts'
import { pierced, type Opening } from './ironworksParts'
import { sheet, stack, threshold, walls, type P3 } from './placeParts'

// Brooklands Avenue Conservation Area Appraisal, 2013, pp.18–19, 43–44.
// https://www.greatercambridgeplanning.org/media/1614/brooklands-avenue-conservation-area-appraisal-2013.pdf
// The descriptions distinguish the arches, one- and two-storey canted
// bays and the roof forms of individual villas. OSM sets the footprints.
// EA 2022 composite for heights. Return windows, wing junctions, stacks,
// mouldings, stair counts, bay projections and colours are estimates.
const gault = 'stock:#e1d5bb',
  grey = 'stock:#cfcbc3',
  stone = 'stone:#e5dfd0',
  slate = 'slate:#78838b',
  white = '#f0ede4',
  iron = 'metal:#333b3b',
  red = 'brick:#e6a387',
  tiles = 'slate:#d79370'

export function mix(a: Vec2, b: Vec2, t: number): Vec2 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

// Straight ridge parallel to the first wall. Zero hip leaves a party gable.
export function hip(
  k: Kit,
  [a, b, c, d]: Vec2[],
  eaves: number,
  top: number,
  finish = slate,
  l = 0.24,
  r = 0.24,
  wall = gault
) {
  const at = (p: Vec2, h: number): P3 => [p[0], h, p[1]]
  const [p, q, m, n] = [a, b, c, d].map((v) => at(v, eaves))
  const left = mix(a, d, 0.5),
    right = mix(b, c, 0.5)
  const u = at(mix(left, right, l), top),
    v = at(mix(left, right, 1 - r), top)
  sheet(k, [p, q, v, u], finish)
  sheet(k, [m, n, u, v], finish)
  sheet(k, [q, m, v], r ? finish : wall)
  sheet(k, [n, p, u], l ? finish : wall)
  k.rod(...u, ...v, 0.089, finish, 6)
  if (l) for (const start of [p, n]) k.rod(...start, ...u, 0.063, finish, 5)
  if (r) for (const start of [q, m]) k.rod(...start, ...v, 0.063, finish, 5)
}

function fan(k: Kit, x: number, y: number, r: number, paint = stone) {
  const cut = (angle: number, rad: number, z: number): P3 => [
    x + Math.cos(angle) * rad,
    y + Math.sin(angle) * rad,
    z,
  ]
  const count = 14
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI) / count,
      b = ((i + 1) * Math.PI) / count
    k.tri([x, y, 0.046], cut(a, r, 0.046), cut(b, r, 0.046), 'glass:#475760')
    sheet(k, [cut(a, r, 0.072), cut(a, r + 0.152, 0.072), cut(b, r + 0.152, 0.072), cut(b, r, 0.072)], paint)
    if (i > 0 && i % 2 === 0) k.tri([x, y, 0.052], cut(a - 0.014, r, 0.052), cut(a + 0.014, r, 0.052), white)
  }
  k.box(x, y + r + 0.069, 0.077, 0.17, 0.23, 0.091, stone)
}

export function sash(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  ornate = false,
  lights: 1 | 2 | 3 = 1
): Opening {
  k.box(x, y - 0.065, 0.035, w + 0.29, 0.13, 0.28, stone)
  if (ornate) {
    for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.061), y + h / 2, 0.03, 0.122, h, 0.147, stone)
    k.box(x, y + h + 0.075, 0.042, w + 0.33, 0.15, 0.18, stone)
  } else panel(k, x, y + h + 0.065, 0.012, w + 0.17, 0.13, stone)
  return opening(
    x,
    y,
    w,
    h,
    (k, w, h) => {
      if (ornate || lights > 1) sashWindow(k, 0, h / 2, 0.014, w, h, lights, white)
      else plainSash(k, 0, h / 2, 0.012, w, h)
    },
    0.155,
    stone
  )
}

export function doorway(k: Kit, x: number, base: number, step: number, paint: string, columns = false) {
  const h = 2.21
  const w = 1.32
  for (const s of [-1, 1]) {
    k.box(x + s * 0.764, step + h / 2, 0.057, 0.21, h, 0.2, stone)
    k.box(x + s * 0.765, step + h, 0.074, 0.3, 0.13, 0.24, stone)
  }
  fan(k, x, step + h, w / 2)
  for (let j = 0; j < 3; j++)
    k.box(
      x,
      (step + base - j * 0.145) / 2,
      0.19 + j * 0.245,
      1.93 + j * 0.18,
      Math.max(0.08, step - j * 0.145 - base),
      0.42,
      stone
    )
  if (columns) {
    for (const s of [-1, 1]) {
      k.cyl(x + s * 1.15, step + 1.62, 1.06, 0.129, 0.18, 3.22, stone, 10)
      for (const y of [step + 0.16, step + 3.11]) k.box(x + s * 1.15, y, 1.06, 0.43, 0.23, 0.43, stone)
      k.box(x + s * 1.15, step + 1.58, 0.08, 0.36, 3.16, 0.21, stone)
    }
    k.box(x, step + 0.006, 0.64, 2.91, 0.115, 1.42, stone)
    k.box(x, step + 3.26, 0.69, 3.08, 0.21, 1.55, stone)
    k.box(x, step + 3.46, 0.69, 3.32, 0.19, 1.66, stone)
  }
  return opening(
    x,
    step,
    w,
    h,
    (k, w, h, d) => {
      k.box(0, h / 2, 0.021, w, h, 0.06, paint)
      for (const s of [-1, 1]) {
        k.box(s * 0.337, h / 2, 0.079, 0.054, h, 0.073, paint)
        for (let j = 0; j < 2; j++) {
          panel(k, s * 0.299, 0.508 + 0.996 * j, 0.063, 0.43, 0.76, j ? 'glass:#3c4952' : '#303734')
          k.box(s * 0.299, 0.11 + 0.996 * j, 0.079, 0.52, 0.051, 0.051, paint)
        }
      }
      k.box(0.49, 1, 0.117, 0.092, 0.092, 0.081, 'metal:#be9e63')
      k.box(0, 0.011, d / 2, w, 0.05, d + 0.04, stone)
    },
    0.31,
    stone
  )
}

/** Canted bay with sash windows on the two splays as well as the front. */
function bay(
  k: Kit,
  x: number,
  w: number,
  storey: number,
  levels: 1 | 2,
  finish: string,
  foot: number,
  arched = false
) {
  const top = storey * levels
  const ring: Vec2[] = [
    [-w / 2, 0],
    [-w * 0.294, 0.96],
    [w * 0.294, 0.96],
    [w / 2, 0],
  ]
  k.at(x, 0, 0, 0, () => {
    for (let i = 0; i < 3; i++) {
      const a = ring[i],
        b = ring[i + 1],
        d = length(a, b),
        u = mix(a, b, 0.5)
      k.at(u[0], 0, u[1], yawOf(a, b), () => {
        panel(k, 0, (top + foot) / 2, 0, d, top - foot, finish)
        for (let f = 0; f < levels; f++) {
          const sill = storey * f + storey * 0.25,
            h = storey * (arched ? 0.47 : 0.57)
          const width = d - 0.32
          if (i === 1) sashWindow(k, 0, sill + h / 2, 0.017, width, h, 2, white)
          else plainSash(k, 0, sill + h / 2, 0.017, width, h)
          for (const s of [-1, 1]) panel(k, s * (d / 2 - 0.078), sill + h / 2, 0.045, 0.14, h, stone)
          for (const y of [sill - 0.047, sill + h + 0.061]) k.box(0, y, 0.048, d + 0.05, 0.11, 0.18, stone)
          if (arched) fan(k, 0, sill + h, 0.33 * width)
        }
        k.box(0, top - 0.13, 0.09, d + 0.07, 0.19, 0.21, stone)
      })
      sheet(
        k,
        [
          [a[0], top, a[1]],
          [b[0], top, b[1]],
          [0, top + 0.48, -0.07],
        ],
        slate
      )
    }
  })
}

function frontGable(k: Kit, x: number, y: number, half: number, h: number, wall: string) {
  const corners: P3[] = [
    [x - half, y, 0.136],
    [x + half, y, 0.136],
    [x, y + h, 0.136],
  ]
  sheet(k, corners, wall)
  for (const p of corners.slice(0, 2)) k.rod(...p, ...corners[2], 0.114, stone, 5)
  k.box(x, y, 0.117, half * 2 + 0.13, 0.148, 0.24, stone)
  k.box(x, y + h * 0.19, 0.179, 0.66, h * 0.36, 0.061, 'glass:#455864')
  k.at(0, 0, 0.16, 0, () => fan(k, x, y + h * 0.37, 0.33))
}

// Nos. 2, 3 and 4, in order from Brooklands Avenue. Only No. 4 has
// projecting bays to both floors and the porch on two columns.
function italianate(no: 2 | 3 | 4) {
  return (k: Kit, site: Feature) => {
    const front = no === 2 ? 5 : 3,
      h = no === 2 ? 6.52 : no === 3 ? 7.8 : 8.98
    const brick = no === 4 ? grey : gault
    const cut = h / 2
    walls(k, site, h, (face, base, i) => {
      const { w } = face
      const cuts: Opening[] = []
      if (i === front) {
        const step = threshold(k, site, face, 0) + 0.44
        cuts.push(doorway(k, 0, base, step, no === 3 ? '#563a32' : '#293c39', no === 4))
        cuts.push(sash(k, 0, cut + 0.62, 1.49, cut - 0.98, true))
        for (const s of [-1, 1]) {
          const x = w * 0.279 * s
          bay(k, x, 3.73, cut, no === 4 ? 2 : 1, brick, base)
          if (no !== 4) cuts.push(sash(k, x, cut + 0.62, 1.62, cut - 0.98, true))
          if (no === 2) cuts.push(sash(k, s * (w / 2 - 1.46), cut + 0.83, 1.23, 1.88))
        }
        if (no !== 3) frontGable(k, 0, h - 0.14, 2.16, no === 4 ? 2.1 : 1.84, brick)
        for (const s of [-1, 1]) k.box(s * (w / 2 - 0.19), h / 2, 0.075, 0.28, h, 0.16, stone)
      } else if (w > 3) {
        const n = w > 14 ? 4 : w > 8 ? 3 : 1
        for (let j = 0; j < n; j++) {
          const x = w * ((j + 0.5) / n - 0.5)
          for (let f = 0; f < 2; f++) cuts.push(sash(k, x, cut * f + 0.91, 1.25, Math.min(2.03, cut - 1.32)))
        }
      }
      pierced(k, [-w / 2, w / 2], [base, h], brick, cuts)
      k.box(0, 0.24, 0.056, w, 0.33, 0.126, gault)
      k.box(0, cut, 0.034, w, 0.126, 0.117, stone)
      k.box(0, h - 0.09, 0.07, w + 0.12, 0.21, 0.186, stone)
      if (i !== front && w > 6) k.box(w / 2 - 0.18, h / 2, 0.124, 0.088, h + 0.23, 0.088, iron)
    })
    const p = site.points
    if (no === 2) {
      const mid = mix(p[0], p[1], 0.48)
      hip(k, [p[5], p[0], mid, p[4]], h, 9.2)
      hip(k, [mid, p[1], p[2], p[3]], h, 8.84)
    } else hip(k, [p[3], p[0], p[1], p[2]], h, no === 3 ? 10.1 : 11.2)
    const a = p[front],
      b = p[0],
      middle = mix(a, b, 0.5)
    k.at(middle[0], 0, middle[1], yawOf(a, b), () => {
      for (const s of [-1, 1]) stack(k, s * length(a, b) * 0.32, -5.1, h - 0.15, h + 3.24, brick, 3)
      if (no === 4) stack(k, 0, -6.9, h, 12.37, grey, 2)
    })
  }
}

// No. 1 Shaftesbury Road. White roughcast and dark applied timbers over
// a red plinth. The shallow mapped step separates the door and bay.
function artsAndCrafts(k: Kit, site: Feature) {
  const h = 5.44,
    wall = 'plaster:#ece7d9',
    timber = 'matte:#483b30'
  walls(k, site, h, (face, base, i) => {
    const { w } = face,
      cuts: Opening[] = []
    if (i === 3) {
      const x = w * 0.23,
        step = threshold(k, site, face, x) + 0.36
      cuts.push(doorway(k, x, base, step, timber))
      cuts.push(sash(k, -x, 0.84, 1.94, 1.51, true, 3))
      for (const u of [-x, x]) cuts.push(sash(k, u, 3.33, 1.84, 1.55, true, 3))
      for (const u of [-w / 2 + 0.18, 0, w / 2 - 0.17]) k.box(u, 4.04, 0.087, 0.143, 2.71, 0.16, timber)
      for (const s of [-1, 1]) k.box(s * 0.83, 4, 0.08, 0.138, 2.84, 0.12, timber, 0, 0, -s * 0.43)
      k.box(0, 2.7, 0.091, w, 0.16, 0.16, timber)
    } else if (i === 5) {
      bay(k, 0, 3.54, 2.77, 1, red, base)
      cuts.push(sash(k, 0, 3.37, 2.22, 1.46, true, 3))
    } else if (i !== 4) {
      for (const s of [-1, 1]) {
        const x = s * w * 0.238
        cuts.push(sash(k, x, 0.87, 1.5, 1.5, false, 2), sash(k, x, 3.45, 1.4, 1.42, false, 2))
      }
    }
    pierced(k, [-w / 2, w / 2], [base, h], wall, cuts)
    panel(k, 0, (0.62 + base) / 2, 0.017, w, 0.62 - base, red)
    k.box(0, h - 0.05, 0.074, w + 0.1, 0.16, 0.184, timber)
  })
  const p = site.points,
    q = mix(p[0], p[1], 0.247)
  hip(k, [p[3], q, p[1], p[2]], h, 7.72, tiles, 0.08, 0.14)
  hip(k, [p[5], p[0], q, p[4]], h, 6.88, tiles, 0.24, 0.19)
  stack(k, 902.2, 1404, h, 8.42, red, 3)
  stack(k, 907.6, 1412, h, 8.56, red, 2)
}

// The two halves of 20–22 Brooklands share a ridge across the party line.
function brooklandsPair(east: boolean) {
  return (k: Kit, site: Feature) => {
    const h = 9.18,
      front = east ? 4 : 2,
      party = east ? 5 : 1,
      s = east ? 1 : -1
    walls(k, site, h, (face, base, i) => {
      const { w } = face,
        cuts: Opening[] = []
      if (i === front) {
        const x = w * 0.249 * s
        cuts.push(doorway(k, x, base, 0.78, east ? '#313e3f' : '#4c3b32'))
        bay(k, -x * 0.81, 3.98, 4.04, 1, gault, base, true)
        for (let j = -1; j <= 1; j++) cuts.push(sash(k, j * w * 0.316, 4.93, 1.26, 2.21, true, east ? 2 : 1))
        for (const side of [-1, 1]) cuts.push(sash(k, side * w * 0.215, 7.74, 1.13, 0.98))
        k.box(0, 4.34, 0.07, w, 0.19, 0.183, stone)
      } else if (i !== party && w > 3.6) {
        const n = w > 7 ? 3 : 1
        for (let j = 0; j < n; j++) {
          const x = ((j + 0.5) / n - 0.5) * w
          for (let f = 0; f < 2; f++)
            cuts.push(sash(k, x, 1.46 + f * 3.6, 1.21, 1.94, false, east && i === 0 ? 3 : 1))
        }
      }
      pierced(k, [-w / 2, w / 2], [base, h], gault, cuts)
      if (i !== party) {
        k.box(0, h - 0.08, 0.13, w + 0.07, 0.22, 0.34, stone)
        const n = Math.ceil(w / 0.83)
        for (let j = 0; j < n; j++)
          k.box(w * ((j + 0.5) / n - 0.5), h - 0.32, 0.134, 0.127, 0.29, 0.26, 'matte:#ddd4c3')
      }
    })
    const p = site.points
    const roof = east ? [p[4], p[5], p[0], p[1]] : [p[2], p[3], p[0], p[1]]
    hip(k, roof, h, 11.36, slate, east ? 0.26 : 0, east ? 0 : 0.26)
    if (east) deck(k, [p[4], p[1], p[2], p[3]], h - 0.05)
    const m = mix(roof[0], roof[1], 0.5)
    k.at(m[0], 0, m[1], yawOf(roof[0], roof[1]), () => {
      stack(k, -s * 2.31, -4.32, h, 12.06, gault, 3)
      k.box(0, 9.71, -1.63, 1.78, 1.21, 2.31, grey)
      plainSash(k, 0, 9.75, -0.477, 1.28, 0.85)
      k.box(0, 10.35, -1.61, 1.98, 0.172, 2.46, slate)
    })
  }
}

function dutchGable(k: Kit, x: number, y: number, width: number) {
  const shape: Vec2[] = [
    [-0.5, 0],
    [-0.5, 0.16],
    [-0.39, 0.16],
    [-0.34, 0.31],
    [-0.3, 0.43],
    [-0.23, 0.43],
    [-0.23, 0.53],
    [0, 0.635],
    [0.23, 0.53],
    [0.23, 0.43],
    [0.3, 0.43],
    [0.34, 0.31],
    [0.39, 0.16],
    [0.5, 0.16],
    [0.5, 0],
  ]
  const at = (p: Vec2): P3 => [x + width * p[0], y + width * p[1], 0.086]
  for (let j = 1; j < shape.length; j++) {
    const a = at(shape[j - 1]),
      b = at(shape[j])
    if (b[0] > a[0]) sheet(k, [[a[0], y, 0.086], [b[0], y, 0.086], b, a], red)
    k.box(
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      0.1,
      Math.hypot(a[0] - b[0], a[1] - b[1]) + 0.05,
      0.139,
      0.22,
      stone,
      0,
      0,
      Math.atan2(b[1] - a[1], b[0] - a[0])
    )
  }
  sashWindow(k, x, y + width * 0.245, 0.11, 1.32, 1.28, 3)
  k.box(x, y + width * 0.245 - 0.681, 0.16, 1.6, 0.11, 0.29, stone)
}

// Elmhurst, No. 22a. The Dutch gables and the corner tower stand
// above the rectangular map outline. Use the tile height for the main
// roof and let the finial rise above the EA percentile.
function elmhurst(k: Kit, site: Feature) {
  const h = 8.2
  walls(k, site, h, (face, base, i) => {
    const { w } = face,
      cuts: Opening[] = []
    if (i === 2) {
      const entry = 0.065 * w
      cuts.push(doorway(k, entry, base, 0.69, '#5e392e', true))
      for (const x of [-w * 0.34, -w * 0.184, w * 0.26, w * 0.386])
        cuts.push(sash(k, x, 1.28, 1.35, 2.2, true, 3))
      for (const x of [-w * 0.34, -w * 0.184, entry, w * 0.26, w * 0.386])
        cuts.push(sash(k, x, 4.86, 1.29, 2.13, true, 3))
      dutchGable(k, -w * 0.26, h - 0.11, 5.8)
      dutchGable(k, w * 0.245, h - 0.11, 4.85)
    } else if (i === 0) {
      for (const s of [-1, 1]) bay(k, s * 4.81, 3.97, 3.75, 2, red, base)
      for (const y of [1.33, 4.85]) cuts.push(sash(k, 0, y, 1.34, 1.98, true, 3))
      dutchGable(k, -4.81, h, 4.36)
    } else {
      for (const x of [-3.3, 0, 3.37]) for (const y of [1.33, 4.88]) cuts.push(sash(k, x, y, 1.18, 1.89))
      if (i === 3) dutchGable(k, 0, h, 4.64)
    }
    pierced(k, [-w / 2, w / 2], [base, h], red, cuts)
    for (const y of [0.67, 4.46, h - 0.23]) k.box(0, y, 0.073, w + 0.082, 0.156, 0.21, stone)
  })
  hip(k, site.points, h, 10.35, tiles, 0.28, 0.24, red)
  stack(k, 899.2, 1359.5, h, 11.44, red, 4)
  stack(k, 907.6, 1358.7, h, 11.04, red, 3)
  const [x, z] = site.points[3]
  k.cyl(x + 0.94, 5.03, z + 0.75, 1.47, 1.47, 10.3, red, 8)
  for (const y of [4.32, 8.04, 10.14]) k.cyl(x + 0.94, y, z + 0.75, 1.57, 1.57, 0.173, stone, 8)
  for (let j = 3; j < 7; j++) {
    const angle = ((j + 0.5) * Math.PI) / 4
    k.at(x + 0.94, 0, z + 0.75, angle, () => {
      for (const y of [2.55, 5.99, 9.14]) plainSash(k, 0, y, 1.37, 0.67, 1.36)
    })
  }
  k.cyl(x + 0.94, 11.59, z + 0.75, 0.034, 1.72, 3.02, slate, 8)
  k.box(x + 0.94, 13.57, z + 0.75, 0.053, 1.16, 0.053, iron)
  k.box(x + 0.94, 13.89, z + 0.75, 0.72, 0.071, 0.056, iron)
}

export const villas = {
  w171043450: artsAndCrafts,
  w171043444: italianate(2),
  w171043443: italianate(3),
  w171043446: italianate(4),
  w171042097: elmhurst,
  w171042098: brooklandsPair(false),
  w171042094: brooklandsPair(true),
}
