import type { Feature, Vec2 } from '../../../geo'
import type { Elevation } from '../../blocks/types'
import { plainSash } from '../../blocks/sashWindow'
import { rigid, type Kit } from '../../kit'
import { foliage, leafyShrub } from '../../plants'
import { yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { glazed, houseDoor, pave, sheet, stack, threshold, walls, type P3 } from '../placeParts'
import { bar, between, cut, gabledRoof, ironGate, jambs, opening, quad, type V2 } from '../stoneYardParts'
import { planters, planterYaw } from './plans/stoneYard'

// No. 40 St Andrew's Street, the passages on both sides of it, and the yard
// behind The Hobson with the buildings around it.
// No. 40: Geograph 6947615 (about 2020), https://www.geograph.org.uk/photo/6947615
// and 7199941 by N Chadwick (2021), https://www.geograph.org.uk/photo/7199941
// Brick passage and planters: Geograph 5970168 by David Smith (2018),
// https://www.geograph.org.uk/photo/5970168
// Drill hall, the zinc and brick buildings of 2019 to 2025 and No. 7 Downing Place:
// planning report of 17 June 2019, which describes them without giving sizes,
// https://democracy.cambridge.gov.uk/documents/s46352/181877LBC%20-%20Report.pdf
// Eaves and ridges of No. 40 and the drill hall: Environment Agency 1 m lidar.
// Heights of the three new buildings: the stored survey, which is older than they are.
// Estimated: every window and door behind the street, the depth of the zinc stair,
// the setts and the slabs. No photograph of the yard was found.
const right = Math.PI / 2
const buff = 'stock:#fff6d6',
  red = 'brick:#d8b2a4',
  brown = '#3a2320',
  cream = '#e8dcae',
  zinc = 'metal:#777f86',
  seam = 'metal:#666e75',
  slate = 'slate:#777c80',
  glass = 'glass:#3a474e',
  stone = 'portland:#ded3bf',
  dark = '#33373a',
  iron = '#1f2122'

/** Brown-framed window with a mullion, flush in the brick. */
function brownWindow(k: Kit, x: number, y: number, w: number, h: number, lights = 1) {
  k.box(x, y + h / 2, 0.01, w, h, 0.05, brown)
  const pane = w / lights
  for (let i = 0; i < lights; i++)
    k.box(x + (i + 0.5 - lights / 2) * pane, y + h / 2, 0.025, pane - 0.1, h - 0.12, 0.04, glass)
  k.box(x, y - 0.06, 0.04, w + 0.1, 0.1, 0.12, red)
}

function no40(k: Kit, site: Feature) {
  const [, a, b, c0] = site.points,
    w = 7.42,
    long = 30.1,
    c = w / 2,
    eaves = 7.3,
    ridge = 10.5
  // Y starts at the pavement in front. The rear yard lies 80 cm lower. The long
  // sides set the direction, since the front is not quite square to them.
  k.at(a[0], 0.38, a[1], yawOf(b, c0) - right, () => {
    const arches = [1.42, 3.8, 6.14],
      hole = (x: number, r = 0.8) => opening(x, x < 2 ? 0 : 0.2, 2 * r, 2.25, r, 4, true),
      ports = [1.2, 6.3]
    const circle = (x: number, y: number, r: number): V2[] =>
      Array.from({ length: 16 }, (_, i) => [
        x + r * Math.cos((i * Math.PI) / 8),
        y + r * Math.sin((i * Math.PI) / 8),
      ])
    cut(
      k,
      [
        [0, -0.6],
        [w, -0.6],
        [w, eaves],
        [c, ridge],
        [0, eaves],
      ],
      [...arches.map((x) => hole(x)), ...ports.map((x) => circle(x, 5.55, 0.45))],
      0,
      buff
    )
    const course = (y: number, h: number, l = 0, r = w) => quad(k, l, y - h / 2, r, y + h / 2, 0.014, red)
    course(3.62, 0.18)
    course(6.55, 0.1)
    course(7.08, 0.3)
    k.box(0.12, 7.12, 0.03, 0.3, 0.42, 0.1, red)
    k.box(w - 0.12, 7.12, 0.03, 0.3, 0.42, 0.1, red)
    for (const [l, r] of [
      [0, 0.36],
      [2.48, 2.74],
      [4.86, 5.08],
      [7.2, w],
    ])
      course(2.2, 0.12, l, r)
    for (const x of arches) {
      const ring = hole(x),
        porch = x < 2
      bar(k, hole(x, 0.94).slice(2), 0.28, 0.03, 0.03, red)
      jambs(k, ring, 0, porch ? -1.4 : -0.24, buff)
      if (porch) {
        cut(k, ring, [], -1.38, 'matte:#4c4640')
        k.box(x, 1.05, -1.3, 0.95, 2.1, 0.08, brown)
        k.at(x, 0, -0.3, 0, () => ironGate(k, 0, 1.56, 2.2))
        continue
      }
      cut(k, ring, [], -0.2, glass)
      cut(k, hole(x).slice(2), [], -0.17, 'matte:#b9ab7c')
      bar(k, ring, 0.12, -0.12, 0.1, brown, true)
      for (const [y, h] of [
        [2.2, 0.12],
        [0.55, 0.08],
      ])
        k.box(x, y, -0.15, 1.6, h, 0.08, brown)
      k.box(x + 0.35, 1.3, -0.15, 0.07, 1.9, 0.08, brown)
    }
    for (const x of ports) {
      jambs(k, circle(x, 5.55, 0.45), 0, -0.16, red)
      cut(k, circle(x, 5.55, 0.45), [], -0.14, glass)
      bar(k, circle(x, 5.55, 0.57), 0.25, 0.03, 0.03, red, true)
      bar(k, circle(x, 5.55, 0.41), 0.07, -0.06, 0.06, brown, true)
    }
    // Oriel in dark frames, with a barrel of lead on top
    k.at(3.76, 0, 0, 0, () => {
      const half = 0.84,
        out = 0.52
      const rows: [y: number, Y: number, pane: boolean][] = [
        [3.36, 4.34, false],
        [4.42, 5.6, true],
        [5.68, 6.96, false],
        [7.04, 8.2, true],
      ]
      k.box(0, 5.78, out / 2 - 0.02, 2 * half - 0.06, 5, out - 0.06, brown)
      for (const s of [-1, 1]) k.box(s * (half - 0.08), 5.75, out - 0.06, 0.16, 5, 0.16, brown)
      for (const y of [3.28, 4.38, 5.64, 7, 8.24])
        k.box(0, y, out / 2 + 0.01, 2 * half + 0.02, 0.12, out + 0.04, brown)
      for (const [y, Y, pane] of rows) {
        const m = (y + Y) / 2,
          h = Y - y
        k.box(0, m, out - 0.015, 1.36, h, 0.03, pane ? glass : cream)
        for (const s of [-1, 1]) k.box(s * (half - 0.02), m, 0.23, 0.03, h, 0.32, pane ? glass : cream)
        if (!pane) continue
        k.box(0, m, out + 0.005, 0.07, h, 0.05, brown)
        k.box(0, m + 0.04, out + 0.005, 1.36, 0.06, 0.05, brown)
      }
      const lid = opening(0, 8.3, 2 * half, 8.31, half * 0.94, 6, true)
      cut(k, lid, [], out - 0.03, glass)
      const rim = lid.slice(2)
      bar(k, rim, 0.13, out + 0.04, 0.12, brown)
      // Lead, back to the brick
      rim.slice(1).forEach((q, i) => {
        const p = rim[i]
        sheet(
          k,
          [
            [p[0] * 1.08, p[1] + 0.06, 0],
            [p[0] * 1.08, p[1] + 0.06, out + 0.03],
            [q[0] * 1.08, q[1] + 0.06, out + 0.03],
            [q[0] * 1.08, q[1] + 0.06, 0],
          ],
          'metal:#8b9294'
        )
      })
    })
    for (const s of [-1, 1]) {
      // Tiled verge on brick, rising with the gable
      const e: V2[] = [
        [c + s * (c + 0.1), eaves - 0.04],
        [c, ridge + 0.06],
      ]
      bar(k, s > 0 ? e : e.reverse(), 0.16, 0.07, 0.3, 'matte:#6a3b2c')
    }
    gabledRoof(k, [0, w, 0.02], [0, w, -long], eaves, ridge, slate)
    // Blank sign on a teal bracket, and the entry panel
    k.box(0.05, 4.95, 0.45, 0.05, 0.06, 0.95, '#2b8f96')
    k.box(0.05, 4.3, 0.5, 0.06, 1.15, 0.72, '#2b8f96')
    k.box(0.05, 4.32, 0.5, 0.075, 0.98, 0.62, '#eceae4')
    k.sign(0.3, 1.75, 0.02, 0.24, 0.2, '40', 'transparent', '#2e2a26', 0, { border: false, height: 0.8 })
    k.box(0.28, 1.35, 0.02, 0.2, 0.3, 0.03, '#d9d8d2')

    // North side, along the mapped passage. X runs back from the street.
    k.at(w, 0, 0, right, () => {
      quad(k, 0, -1.4, long, eaves, 0, buff)
      for (const [y, h] of [
        [2.2, 0.12],
        [3.62, 0.18],
        [6.55, 0.1],
        [7.08, 0.26],
      ])
        quad(k, 0, y - h / 2, long, y + h / 2, 0.014, red)
      brownWindow(k, 2.75, 0.75, 3.4, 1.9, 3)
      for (const x of [2, 3.5]) brownWindow(k, x, 4.4, 0.95, 1.5)
      for (let i = 0; i < 7; i++) {
        const x = 6.6 + i * 3.5
        brownWindow(k, x, 0.75, 1.5, 1.5, 2)
        brownWindow(k, x, 4.4, 1.5, 1.4, 2)
      }
      k.box(long / 2, eaves - 0.03, 0.2, long, 0.11, 0.13, brown)
      for (const x of [0.6, 14.9, 29.6]) k.rod(x, -1, 0.09, x, eaves - 0.05, 0.09, 0.045, iron, 6)
    })
    // South side, along the brick passage. X runs towards the street.
    k.at(0, 0, -long, -right, () => {
      quad(k, 0, -1.4, long, eaves, 0, buff)
      for (const [y, h] of [
        [0.7, 0.12],
        [3.62, 0.18],
        [6.55, 0.1],
        [7.08, 0.26],
      ])
        quad(k, 0, y - h / 2, long, y + h / 2, 0.014, red)
      for (const [x, W, n] of [
        [4, 2.6, 3],
        [8.2, 2.6, 3],
        [12.4, 2.6, 3],
        [16.6, 2.6, 3],
        [20.6, 1.9, 2],
      ]) {
        brownWindow(k, x, 0.75, W, 1.95, n)
        brownWindow(k, x, 4.4, W > 2 ? 1.7 : 1, 1.5, 2)
      }
      k.box(long / 2, eaves - 0.03, 0.2, long, 0.11, 0.13, brown)
      k.rod(23.2, -1, 0.09, 23.2, eaves, 0.09, 0.045, iron, 6)
    })
    // Rooflights on both slopes
    for (const [d, s] of [
      [6, 1],
      [11, 1],
      [16, 1],
      [21, 1],
      [14, -1],
      [20, -1],
    ]) {
      const slope = Math.atan2(ridge - eaves, c)
      k.box(
        c + s * c * 0.52,
        eaves + (ridge - eaves) * 0.48 + 0.07,
        -d,
        0.95,
        0.09,
        0.75,
        'metal:#5f6568',
        0,
        0,
        -s * slope
      )
      k.box(
        c + s * c * 0.52,
        eaves + (ridge - eaves) * 0.48 + 0.115,
        -d,
        0.8,
        0.02,
        0.6,
        'glass:#71818a',
        0,
        0,
        -s * slope
      )
    }
    // Zinc stair over the mouth of the brick passage. It clears 2.9 m.
    const block = (u: number, U: number, y: number, Y: number, d: number, D: number) => {
      k.box((u + U) / 2, (y + Y) / 2, -(d + D) / 2, U - u, Y - y, D - d, zinc)
      for (let x = u + 0.45; x < U - 0.2; x += 0.45) k.box(x, (y + Y) / 2, -d + 0.012, 0.025, Y - y, 0.03, seam)
      for (let z = d + 0.45; z < D - 0.2; z += 0.45) k.box(u - 0.012, (y + Y) / 2, -z, 0.03, Y - y, 0.025, seam)
      k.box((u + U) / 2, Y + 0.03, -(d + D) / 2, U - u + 0.1, 0.07, D - d + 0.1, 'metal:#8b9398')
    }
    block(-1.5, 0, 2.95, 8, 2.5, 6.9)
    block(-2.05, -1.5, 2.95, 5.6, 2.9, 6.4)
    block(-0.35, 1.9, 7.2, 9.75, 3, 6.5)
    k.box(-0.52, 5.05, -2.48, 0.8, 1.55, 0.06, brown)
    k.box(-0.52, 5.05, -2.44, 0.62, 1.36, 0.03, glass)
    k.box(-1.51, 5.1, -3.9, 0.06, 1.5, 0.9, brown)
    k.box(-1.54, 5.1, -3.9, 0.03, 1.3, 0.72, glass)
    k.box(0.85, 8.85, -2.98, 1.5, 1.1, 0.06, brown)
    k.box(0.85, 8.85, -2.94, 1.32, 0.94, 0.03, glass)
    // An iron gate stands open against the wall below it.
    k.at(-0.12, 0, -3.3, right, () => ironGate(k, 0, 1.4, 2.1))
    // Rear gable
    k.at(w + 0.2, 0, -long, Math.PI, () => {
      cut(
        k,
        [
          [0, -1.4],
          [w + 0.2, -1.4],
          [w + 0.2, eaves],
          [c + 0.1, ridge],
          [0, eaves],
        ],
        [],
        0,
        buff
      )
      for (const y of [0.4, 4.4]) for (const x of [2.2, 5.4]) brownWindow(k, x, y, 1.5, 1.4, 2)
      brownWindow(k, c + 0.1, 7.9, 1, 1.2)
    })
  })
}

/** Plain brick walls with evenly spaced windows. */
function shell(k: Kit, site: Feature, h: number, finish: string, paint: (face: Elevation, i: number) => void) {
  walls(k, site, h, (face, base, i) => {
    quad(k, -face.w / 2, base, face.w / 2, h, 0, finish)
    paint(face, i)
  })
}
function grey(k: Kit, x: number, y: number, w = 1.1, h = 1.6) {
  k.box(x, y + h / 2, 0.012, w, h, 0.03, dark)
  k.box(x, y + h / 2, 0.022, w - 0.1, h - 0.1, 0.03, glass)
  k.box(x + w * 0.16, y + h / 2, 0.03, 0.045, h, 0.03, dark)
  k.box(x, y - 0.04, 0.04, w + 0.06, 0.07, 0.1, 'metal:#5a5f63')
}
/** Plain pair of steel service doors. */
function service(k: Kit, x: number, y: number, w: number, h: number, paint = '#575d61') {
  k.box(x, y + h / 2, 0.02, w + 0.14, h + 0.08, 0.05, dark)
  for (const s of [-1, 1]) k.box(x + (s * w) / 4, y + h / 2, 0.05, w / 2 - 0.02, h - 0.03, 0.03, paint)
  for (const s of [-1, 1]) k.box(x + s * 0.09, y + h * 0.48, 0.075, 0.03, 0.26, 0.04, 'metal:#a9adad')
}

/** Zinc slopes above a wall, with a flat top and small dormers. */
function mansard(k: Kit, ring: Vec2[], base: number, top: number, inset: number) {
  const n = ring.length,
    dir = (i: number): Vec2 => {
      const a = ring[(i + n) % n],
        b = ring[(i + 1) % n],
        d = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    }
  const up = ring.map(([x, z], i): P3 => {
    // Region rings turn so that the inside is on the left of (dx, dz).
    const [p, q] = [dir(i - 1), dir(i)],
      s = inset / Math.max(0.3, 1 + p[0] * q[0] + p[1] * q[1])
    return [x + s * (p[1] + q[1]), top, z - s * (p[0] + q[0])]
  })
  sheet(k, up, 'metal:#6c7377')
  ring.forEach((a, i) => {
    const j = (i + 1) % n,
      b = ring[j],
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    sheet(k, [[a[0], base, a[1]], [b[0], base, b[1]], up[j], up[i]], zinc)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, base + 0.03, -0.02, w + 0.06, 0.16, 0.16, 'metal:#8b9398')
      const count = Math.floor(w / 3),
        rise = top - base
      for (let m = 0; m < count; m++) {
        const x = ((m + 0.5) / count - 0.5) * (w - 1.4),
          y = base + rise * 0.48
        k.box(x, y, -inset * 0.42, 1.15, rise * 0.62, inset * 0.84, zinc)
        k.box(x, y, -0.012, 0.95, rise * 0.48, 0.04, dark)
        k.box(x, y, 0.004, 0.82, rise * 0.4, 0.03, glass)
      }
      const seams = Math.floor(w / 0.9),
        tilt = Math.atan2(inset, rise)
      for (let m = 1; m < seams; m++)
        k.box(
          (m / seams - 0.5) * (w - inset),
          base + rise / 2,
          -inset / 2 + 0.01,
          0.03,
          Math.hypot(rise, inset),
          0.03,
          seam,
          -tilt
        )
    })
  })
}

function drillHall(k: Kit, site: Feature) {
  const wall = 'brick:#d6bcb0',
    p = site.points,
    w = 19.9,
    long = 17.7,
    eaves = 8.5,
    ridge = 11.6
  k.at(p[3][0], 0, p[3][1], yawOf(p[3], p[0]), () => {
    // Stepped west gable, with a round light over three tall windows
    const steps = 5,
      side: V2[] = []
    for (let i = 0; i < steps; i++) {
      const y = 9.2 + i * 0.66
      side.push([(i * (w / 2 - 1)) / steps, y], [((i + 1) * (w / 2 - 1)) / steps, y])
    }
    const top: V2[] = [...side, ...side.map(([x, y]): V2 => [w - x, y]).reverse()]
    const round = Array.from(
      { length: 18 },
      (_, i): V2 => [w / 2 + 0.9 * Math.cos((i * Math.PI) / 9), 8.6 + 0.9 * Math.sin((i * Math.PI) / 9)]
    )
    const tall = [-3.2, 0, 3.2].map((u) => opening(w / 2 + u, 2, 1.7, 5.4, 0.85, 4, true))
    const face: V2[] = [[0, -0.5], [w, -0.5], ...[...top].reverse()]
    cut(k, face, [round, ...tall], 0, wall)
    k.at(w, 0, -0.4, Math.PI, () => cut(k, [[0, 8], [w, 8], ...[...top].reverse()], [], 0, wall))
    for (let i = 0; i < steps; i++)
      for (const s of [0, 1]) {
        const run = (w / 2 - 1) / steps,
          x = (i + 0.5) * run,
          y = 9.2 + i * 0.66
        k.box(s ? w - x : x, y + 0.06, -0.2, run + 0.1, 0.12, 0.56, stone)
        k.at(s ? w - i * run : i * run, 0, -0.2, s ? right : -right, () =>
          quad(k, -0.2, i ? y - 0.66 : 8, 0.2, y, 0, wall)
        )
      }
    k.box(w / 2, 9.2 + (steps - 1) * 0.66 + 0.06, -0.2, 2.1, 0.12, 0.56, stone)
    for (const r of [round, ...tall]) {
      jambs(k, r, 0, -0.24, wall)
      cut(k, r, [], -0.2, glass)
      bar(k, r, 0.2, 0.04, 0.04, stone, true)
    }
    for (const u of [-3.2, 0, 3.2]) {
      k.box(w / 2 + u, 4, -0.15, 0.07, 4.2, 0.06, '#dcd8cc')
      for (const y of [3.1, 4.2, 5.35]) k.box(w / 2 + u, y, -0.15, 1.66, 0.05, 0.05, '#dcd8cc')
    }
    for (const a of [0, right]) k.box(w / 2, 8.6, -0.15, 1.76, 0.06, 0.05, '#dcd8cc', 0, 0, a)
    for (const x of [2.2, w - 2.2]) glazed(k, x, 2, 1.2, 1.8, { lights: 2, transom: 0.6 })
    k.box(w / 2, 1.2, 0.02, w, 0.16, 0.08, stone)
    // Slate at both ends of the roof, glass on steel between them. The plan leans north.
    const c = w / 2,
      end = (z: number): P3 => [-0.093 * z, w - 0.065 * z, z],
      [from, to] = [-4.6, -13.2]
    gabledRoof(k, end(-0.3), end(from), eaves, ridge, slate)
    gabledRoof(k, end(to), end(-long - 0.1), eaves, ridge, slate)
    gabledRoof(k, end(from), end(to), eaves + 0.1, ridge + 0.1, 'glass:#6f8790', 0, '#4a5053')
    const slope = Math.atan2(ridge - eaves, c),
      run = Math.hypot(ridge - eaves, c)
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 6; i++) {
        const z = from + (i * (to - from)) / 6,
          [l, r] = end(z)
        k.box(
          (l + r) / 2 + (s * (r - l)) / 4,
          (eaves + ridge) / 2 + 0.14,
          z,
          run,
          0.1,
          0.09,
          '#4a5053',
          0,
          0,
          -s * slope
        )
      }
      const [l, r] = [end(from), end(to)].map((e) => (s < 0 ? e[0] : e[1]))
      k.rod(l, eaves + 0.12, from, r, eaves + 0.12, to, 0.07, '#4a5053', 6)
    }
    const east: V2 = [21.05, -17.82],
      north: V2 = [1.64, -17.64]
    for (const [a, b] of [
      [north, [0, 0]],
      [[w, 0], east],
    ] as [V2, V2][])
      between(k, a, b, (d) => {
        quad(k, 0, -0.5, d, eaves, 0, wall)
        for (let i = 0; i < 4; i++) {
          const u = 2.2 + i * 4.4
          if (i < 3) k.box(u + 2.2, 3.95, 0.1, 0.5, 8.9, 0.24, wall)
          glazed(k, u, 3.2, 1.5, 2.6, { lights: 3, transom: 0.6 })
        }
        k.box(d / 2, eaves - 0.04, 0.14, d, 0.12, 0.14, iron)
      })
    between(k, east, north, (d) => {
      cut(
        k,
        [
          [0, -0.5],
          [d, -0.5],
          [d, eaves],
          [d / 2, ridge],
          [0, eaves],
        ],
        [],
        0,
        wall
      )
      for (const u of [-4, 4]) glazed(k, d / 2 + u, 3.2, 1.5, 2.6, { lights: 3, transom: 0.6 })
      service(k, d / 2, 0, 2.2, 2.5, '#5a2f28')
    })
  })
}

function northRear(k: Kit, site: Feature) {
  const p = site.points,
    h = 6.2
  shell(k, site, h, 'brick:#d0b4aa', (face, i) => {
    if (face.w < 3) return
    if (i === 4 || i === 5) return // Against its neighbours
    const n = Math.floor(face.w / 2.4)
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) / n - 0.5) * (face.w - 0.6)
      grey(k, x, 3.9)
      if (i === 3 && j) continue
      grey(k, x, 0.95)
    }
    if (i === 3) {
      const x = 0.9
      service(k, x, threshold(k, site, face, x), 2.6, 2.6)
    }
    k.box(0, 3.35, 0.012, face.w, 0.2, 0.03, stone)
  })
  sheet(
    k,
    p.map(([x, z]): P3 => [x, h, z]),
    'metal:#6c7377'
  )
  // The small corner faces stop at the gutter.
  mansard(k, [p[2], p[4], p[5], p[6], p[7]], h, 9.7, 1.5)
}

function westRear(k: Kit, site: Feature) {
  const h = 4.1
  shell(k, site, h, 'brick:#d0b4aa', (face, i) => {
    const n = Math.floor(face.w / 2.6)
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) / n - 0.5) * (face.w - 0.6)
      if (i !== 3 || j !== 1) grey(k, x, 1, 1.1, 1.7)
      else service(k, x, threshold(k, site, face, x), 1.9, 2.4)
    }
    k.box(0, 3.4, 0.012, face.w, 0.2, 0.03, stone)
  })
  mansard(k, site.points, h, 6.2, 1.1)
}

function link(k: Kit, site: Feature) {
  const h = 4.5
  shell(k, site, h, 'brick:#d0b4aa', (face, i) => {
    k.box(0, h + 0.04, -0.08, face.w + 0.08, 0.14, 0.34, stone)
    if (i !== 0) return
    const y = threshold(k, site, face, 0)
    k.box(0, y + 1.42, 0.02, 3.2, 3.21, 0.06, dark)
    for (const s of [-1, 1]) {
      k.box(s * 0.76, y + 1.4, 0.06, 1.46, 3.02, 0.05, '#4a5054')
      for (let j = 0; j < 7; j++) k.box(s * 0.76 + (j - 3) * 0.2, y + 1.46, 0.09, 0.03, 2.8, 0.03, '#3a3f42')
    }
  })
  sheet(
    k,
    site.points.map(([x, z]): P3 => [x, h - 0.05, z]),
    'matte:#6b6c6a'
  )
}

function no7(k: Kit, site: Feature) {
  const p = site.points,
    wall = 'stock:#f6e4c0',
    head = 'brick:#d0a698',
    w = 7.72,
    eaves = 5,
    ridge = 7.2
  shell(k, site, eaves, wall, (face, i) => {
    if (i === 5) {
      const y = threshold(k, site, face, 0)
      for (const x of [-2.55, 2.55]) for (const v of [1, 3.3]) sash(k, x, v)
      sash(k, 0, 3.3)
      houseDoor(k, 0, y, '#27332f', '#eceae3', false)
      for (const s of [-1, 1]) k.box(s * 0.68, y + 1.12, 0.06, 0.2, 2.4, 0.12, stone)
      k.box(0, y + 2.42, 0.1, 1.8, 0.24, 0.28, stone)
      k.box(0, 2.95, 0.012, face.w, 0.14, 0.03, head)
      return
    }
    if (i !== 3 && i !== 4) return
    for (const x of i === 3 ? [0] : [-2.4, 2.4]) for (const v of [1, 3.3]) sash(k, x, v)
  })
  function sash(k: Kit, x: number, y: number) {
    plainSash(k, x, y + 0.72, 0, 0.95, 1.44)
    k.box(x, y + 1.56, 0.012, 1.2, 0.24, 0.03, head)
    k.box(x, y - 0.05, 0.05, 1.12, 0.1, 0.14, stone)
  }
  // Main range along Downing Place, 6 m deep, and a lower wing behind it
  k.at(p[5][0], 0, p[5][1], yawOf(p[5], p[0]), () => {
    const d = 6.05,
      over = 0.25,
      drop = eaves - (over * (ridge - eaves)) / (d / 2)
    sheet(
      k,
      [
        [-0.12, drop, over],
        [w + 0.12, drop, over],
        [w + 0.12, ridge, -d / 2],
        [-0.12, ridge, -d / 2],
      ],
      slate
    )
    sheet(
      k,
      [
        [w + 0.12, drop, -d - over],
        [-0.12, drop, -d - over],
        [-0.12, ridge, -d / 2],
        [w + 0.12, ridge, -d / 2],
      ],
      slate
    )
    k.rod(-0.1, ridge + 0.02, -d / 2, w + 0.1, ridge + 0.02, -d / 2, 0.08, 'matte:#8a5644', 6)
    k.box(w / 2, drop - 0.02, over + 0.02, w + 0.2, 0.12, 0.12, '#e6e2d8')
    for (const s of [0, 1])
      k.at(s ? w : 0, 0, -d / 2, s ? right : -right, () =>
        cut(
          k,
          [
            [-d / 2, eaves],
            [d / 2, eaves],
            [0, ridge],
          ],
          [],
          0,
          wall
        )
      )
    for (const x of [0.4, w - 0.4]) k.at(x, 0, -d / 2, right, () => stack(k, 0, 0, 6.6, 8.5, wall, 2))
    // Wing: X from 0 to 4.35, with its ridge running back
    const low = 6.6,
      a = 4.35
    sheet(
      k,
      [
        [a + 0.2, eaves - 0.12, -d + 0.4],
        [a + 0.2, eaves - 0.12, -9.4],
        [a / 2, low, -9.4],
        [a / 2, low, -d + 1.2],
      ],
      slate
    )
    sheet(
      k,
      [
        [-0.2, eaves - 0.12, -9.4],
        [-0.2, eaves - 0.12, -d + 0.4],
        [a / 2, low, -d + 1.2],
        [a / 2, low, -9.4],
      ],
      slate
    )
    k.at(a, 0, -9.28, Math.PI, () =>
      cut(
        k,
        [
          [0, eaves],
          [a, eaves],
          [a / 2, low],
        ],
        [],
        0,
        wall
      )
    )
  })
}

const place: Place = {
  *paint(k) {
    // Brick passage from the street to the doors of the Stone Yard Centre
    pave(
      k,
      [
        [446.2, 136.4],
        [423.3, 148.3],
        [424.8, 151.1],
        [422.1, 152.5],
        [418.4, 146.4],
        [419.3, 147.3],
        [446.3, 133.8],
      ],
      -0.03,
      'herringbone:#d58a6c'
    )
    yield
    for (const [i, [x, z]] of planters.entries()) {
      rigid(k, k.ground(x, z), () =>
        k.at(x, 0, z, planterYaw, () => {
          k.box(0, 0.22, 0, 0.46, 0.5, 0.46, '#232526')
          k.box(0, 0.45, 0, 0.52, 0.06, 0.52, '#2b2d2e')
        })
      )
      rigid(k, k.ground(x, z) + 0.44, () =>
        leafyShrub(k, [x, 0, z], 0.72, 0.5, foliage(i === 1 ? '#7d9a52' : '#5f8046'), { seed: i * 2 })
      )
      yield
    }
    // Slabs from wall to wall below the mapped passage
    const slabs = 'flags:#b3afa6'
    pave(
      k,
      [
        [442.9, 127.2],
        [444.1, 123.7],
        [412.4, 140.9],
        [412.5, 143.3],
        [416, 140.6],
      ],
      -0.034,
      slabs
    )
    yield
    pave(
      k,
      [
        [416, 140.6],
        [412.5, 143.3],
        [400.8, 149.4],
        [396.9, 152.9],
        [396.9, 160.6],
        [412.3, 148],
        [414, 150],
        [418.4, 146.4],
        [419.3, 147.3],
      ],
      -0.034,
      slabs
    )
    yield
    // Setts in the yard of The Hobson
    const setts = 'setts:#e2d3b2'
    pave(
      k,
      [
        [453.8, 151.1],
        [424.8, 166],
        [428.9, 174.3],
        [444.6, 166.1],
        [455.3, 182.3],
        [463.1, 178.6],
        [450, 154.1],
        [456.2, 150.9],
      ],
      -0.032,
      setts
    )
    yield
    pave(
      k,
      [
        [420.1, 157],
        [424.8, 166],
        [428.9, 174.3],
        [430.5, 176.8],
        [424.8, 168.2],
        [412, 177.6],
        [416, 173.1],
        [413.5, 170.8],
        [415.6, 168.4],
        [412.3, 165.5],
        [406.2, 172.5],
        [404, 169],
      ],
      -0.032,
      setts
    )
    pave(
      k,
      [
        [430.5, 176.8],
        [419.2, 184.4],
        [422.1, 186.4],
        [432.1, 179.3],
      ],
      -0.032,
      setts
    )
    yield
    // Service strip at the end of Downing Place, from the steel gate to the shutter
    // of Mandela House. It stops short of the mapped tree. Estimated.
    pave(
      k,
      [
        [434.97, 200.22],
        [439.37, 204.42],
        [454.86, 221.02],
        [452.56, 223.17],
        [436.88, 206.36],
        [431.4, 206.3],
        [430.8, 204.7],
      ],
      -0.034,
      'asphalt:#bab6ad'
    )
    // Corner of the Combined Facility, where a lawn would show through
    pave(
      k,
      [
        [430.6, 205.4],
        [431.4, 206.5],
        [433.6, 205],
        [433.4, 204],
      ],
      -0.012,
      'asphalt:#bab6ad'
    )
  },
  homes: {
    w191546278: no40,
    w227825140: drillHall,
    w1184548043: northRear,
    w1184548044: westRear,
    w1184548045: link,
    w227825139: no7,
  },
}
export default place
