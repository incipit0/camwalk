import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel, type P3 } from './stEdmundsShell'
import {
  dressing,
  downpipe,
  fill,
  glows,
  openWall,
  rect,
  ridge,
  sash,
  stroke,
  tone,
  type Hole,
} from './stEdmundsNorfolkParts'

// The 1880s hostel along the drive. Local X runs east from its south-west
// corner and Z south. Gables, window rhythm and heights come from the
// photographs and survey listed in tools/buildings/sites/w60375445.json.
export const front = 44.9,
  rear = 34.55
const middle = (front + rear) / 2,
  east = 57.7,
  gutter = 7.4,
  crown = 11.7,
  pitch = (crown - gutter) / (front - middle),
  spring = 8.85,
  footing = -0.65,
  /** Upper string course. The east half has duller brick above it. */
  course = 6.56,
  /** The main slope starts this far back, clear of the second-floor sashes. */
  eave = 0.2
const single = 0.7,
  double = 1.63
const floors = [
  { s: 0.7, h: 1.8 },
  { s: 3.7, h: 1.8 },
  { s: 6.75, h: 1.7 },
]
// A two-centred head over a 1.3 m doorway, two steps above the drive.
const door = { half: 0.65, sill: 0.1, spring: 1.55, rise: 0.8 }
const doorRadius = (door.rise ** 2 + door.half ** 2) / (2 * door.half)
const archWidth = 1.45,
  archSpring = spring - 0.12

// A number is a single sash, [u] a mullioned pair, { arch } a tall round head.
type Light = number | [number] | { arch: number }
type Gable = {
  from: number
  to: number
  /** Peaks and valleys between the two springings. */
  line: Vec2[]
  /** Ground, first and second floors. */
  lights: [Light[], Light[], Light[]]
  door?: { u: number; letter: string }
  barred?: boolean
}
const small = (from: number, u: number, to: number, y: number, barred = false): Gable => ({
  from,
  to,
  line: [[u, y]],
  lights: [[[u]], [[u]], [[u]]],
  barred,
})
const large = (from: number, to: number, west: number, u: number, other: number, letter: string): Gable => ({
  from,
  to,
  line: [[u, crown]],
  lights: [
    [west, other],
    [west, [u], other],
    [west, [u], other],
  ],
  door: { u, letter },
  barred: true,
})
const gables: Gable[] = [
  small(1, 2.8, 4.4, 10.3, true),
  large(4.4, 12.1, 5.6, 8.3, 10.75, 'A'),
  small(12.7, 14.25, 15.9, 10.4),
  small(16.7, 18.25, 19.9, 10.4),
  large(20.1, 27.9, 21.25, 23.95, 26.3, 'B'),
  small(28.2, 29.75, 31.4, 10.3, true),
  small(32.3, 33.8, 35.3, 10.4),
  {
    from: 35.6,
    to: 46.85,
    line: [
      [39.75, crown],
      [41.12, 10.65],
      [42.55, crown],
    ],
    lights: [
      [[36.75], [39.55], 42.25, 45.2],
      [37.1, [39.6], 42.25, 45.2],
      [37.15, { arch: 39.85 }, { arch: 42.65 }, 45.3],
    ],
  },
  small(47.1, 48.45, 49.85, 10.5),
]

const centre = (l: Light) => (typeof l === 'number' ? l : 'arch' in l ? l.arch : l[0])
const isArch = (l: Light) => typeof l === 'object' && 'arch' in l
const width = (l: Light) => (typeof l === 'number' ? single : isArch(l) ? archWidth : double)
const flip = (l: Light): Light => (typeof l === 'number' ? -l : 'arch' in l ? { arch: -l.arch } : [-l[0]])
const mirror = ({ from, to, line, lights, ...rest }: Gable): Gable => ({
  from: -to,
  to: -from,
  line: line.map(([u, y]): Vec2 => [-u, y]).reverse(),
  lights: [lights[0].map(flip), lights[1].map(flip), lights[2].map(flip)],
  barred: rest.barred,
  door: rest.door && { ...rest.door, u: -rest.door.u },
})
const peaks = (line: Vec2[]) =>
  line.filter(([, y], i) => i > 0 && i < line.length - 1 && y > line[i - 1][1] && y > line[i + 1][1])

/** Depth at which the main slope reaches a given height. */
const back = (y: number) => -Math.max(0, y - gutter) / pitch
const height = (line: Vec2[], x: number) => {
  const i = Math.max(
    1,
    line.findIndex(([u]) => u >= x - 1e-6)
  )
  const [a, p] = line[i - 1],
    [b, q] = line[i]
  return p + ((q - p) * (x - a)) / (b - a)
}

function light(k: Kit, l: Light, floor: number, bars: boolean) {
  const { s, h } = floors[floor],
    x = centre(l),
    w = width(l)
  if (isArch(l)) return archedSash(k, x, s)
  const paint = (u: number) => sash(k, u, s, single, h, bars, glows(x, s))
  if (typeof l === 'number') paint(x)
  else for (const side of [-1, 1]) paint(x + side * (w - single) * 0.5)
  dressing(k, x, s, w, h, typeof l !== 'number')
}

const arc = (n: number, r: number, from = 1, to = 0) =>
  Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const a = Math.PI * (from + ((to - from) * i) / n)
    return [Math.cos(a) * r, Math.sin(a) * r]
  })

/** Stone ring over an arch, with its soffit and thin outer edge. */
function ring(k: Kit, x: number, y: number, inner: Vec2[], outer: Vec2[], deep: number, out = 0.04) {
  const p = ([u, v]: Vec2, z: number): P3 => [x + u, y + v, z]
  for (let i = 1; i < inner.length; i++) {
    const [a, b, c, d] = [inner[i - 1], inner[i], outer[i], outer[i - 1]]
    panel(k, [p(a, out), p(b, out), p(c, out), p(d, out)], tone.stone)
    panel(k, [p(a, -deep), p(b, -deep), p(b, out), p(a, out)], tone.stone)
    panel(k, [p(d, out), p(c, out), p(c, 0), p(d, 0)], tone.stone)
  }
}

function archedSash(k: Kit, x: number, s: number) {
  const r = archWidth / 2,
    y = archSpring,
    h = y - s,
    edge = 0.1,
    pane = r - edge
  k.box(x, s + h / 2, -0.11, 2 * r, h, 0.06, tone.white)
  k.box(x, s + (h + edge) / 2, -0.08, 2 * pane, h - edge, 0.03, tone.glass)
  const inner = arc(12, r),
    glass = arc(12, pane)
  for (let i = 1; i < inner.length; i++) {
    const p = ([u, v]: Vec2, z: number): P3 => [x + u, y + v, z]
    k.tri(p([0, 0], -0.08), p(inner[i], -0.08), p(inner[i - 1], -0.08), tone.white)
    k.tri(p([0, 0], -0.065), p(glass[i], -0.065), p(glass[i - 1], -0.065), tone.glass)
  }
  ring(k, x, y, inner, arc(12, r + 0.24), 0.1)
  // A thick mullion and two deep transoms make three tiers. Thin bars divide each one.
  k.box(x, s + (h + pane) / 2, -0.05, 0.12, h + pane, 0.05, tone.white)
  for (const v of [1.02, 1.74]) k.box(x, s + v, -0.05, 2 * pane, 0.1, 0.05, tone.white)
  const chord = (d: number) => Math.sqrt(pane * pane - d * d)
  for (const side of [-1, 1]) {
    const u = pane / 2 + 0.03,
      top = h + chord(u)
    k.box(x + side * u, s + top / 2, -0.052, 0.03, top, 0.035, tone.white)
  }
  for (const v of [0.39, 0.68, 1.38, 2.18])
    k.box(x, s + v, -0.054, 2 * chord(Math.max(0, v - h)), 0.028, 0.034, tone.white)
  k.box(x, s - 0.045, 0.02, 2 * r + 0.24, 0.09, 0.19, tone.stone)
}

/** Raking moulded courses, corbel table, kneelers and scroll finial. */
function verge(k: Kit, line: Vec2[], near: boolean, finial: boolean, z = 0) {
  for (let i = 1; i < line.length; i++) {
    const [a, p] = line[i - 1],
      [b, q] = line[i]
    const d = Math.hypot(b - a, q - p),
      turn = Math.atan2(q - p, b - a),
      s = Math.sin(turn),
      c = Math.cos(turn)
    const rake = (t: number, drop: number, out: number, w: number, h: number, deep: number, finish: string) =>
      k.box(a + (b - a) * t + s * drop, p + (q - p) * t - c * drop, z + out, w, h, deep, finish, 0, 0, turn)
    rake(0.5, -0.02, 0.09, d + 0.05, 0.07, 0.24, tone.slate)
    rake(0.5, 0.1, 0.07, d, 0.17, 0.18, tone.verge)
    rake(0.5, 0.33, 0.025, d - 0.15, 0.05, 0.07, tone.moulding)
    const n = Math.floor((d - 0.3) / 0.22)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      if (near) rake(t, 0.24, 0.045, 0.11, 0.11, 0.11, tone.verge)
      else {
        // One face is enough high above the court.
        const u = a + (b - a) * t + s * 0.24,
          v = p + (q - p) * t - c * 0.24
        stroke(
          k,
          [
            [u - c * 0.055, v - s * 0.055],
            [u + c * 0.055, v + s * 0.055],
          ],
          0.11,
          z + 0.09,
          tone.verge
        )
      }
    }
  }
  for (const [u, side] of [
    [line[0][0], 1],
    [line[line.length - 1][0], -1],
  ]) {
    k.box(u + side * 0.19, spring - 0.06, z + 0.075, 0.38, 0.2, 0.19, tone.verge)
    k.box(u + side * 0.15, spring - 0.23, z + 0.045, 0.3, 0.15, 0.12, tone.moulding)
  }
  if (finial)
    for (const [u, y] of peaks(line)) {
      k.cyl(u, y + 0.28, z + 0.06, 0.035, 0.09, 0.42, tone.ridge, 6)
      k.box(u, y + 0.5, z + 0.12, 0.09, 0.1, 0.22, tone.ridge, -0.5)
    }
}

function gableRoof(k: Kit, line: Vec2[], behind: (y: number) => number) {
  for (let i = 1; i < line.length; i++) {
    const [a, p] = line[i - 1],
      [b, q] = line[i]
    panel(
      k,
      [
        [a, p, 0.16],
        [b, q, 0.16],
        [b, q, behind(q)],
        [a, p, behind(p)],
      ],
      tone.slate
    )
  }
  for (const [u, y] of peaks(line)) if (behind(y) < -0.5) ridge(k, [u, y, 0.14], [u, y, behind(y)])
}

/** Roof outline, carried 12 cm past each springing. */
const outline = ({ from, to, line }: Gable): Vec2[] => {
  const reach = (x: number, [u, y]: Vec2): Vec2 => {
    const f = 0.12 / Math.abs(u - x)
    return [x - (u - x) * f, spring - (y - spring) * f]
  }
  return [reach(from, line[0]), ...line, reach(to, line[line.length - 1])]
}

function doorway(k: Kit, x: number, letter: string, brick: string) {
  const { half, sill, spring: base, rise } = door,
    R = doorRadius
  const curve = (r: number) => {
    const top = Math.acos((R - half) / r)
    const left = Array.from({ length: 7 }, (_, i): Vec2 => {
      const a = (top * i) / 6
      return [R - half - Math.cos(a) * r, Math.sin(a) * r]
    })
    return [
      ...left,
      ...left
        .slice(0, -1)
        .map(([u, v]): Vec2 => [-u, v])
        .reverse(),
    ]
  }
  ring(k, x, base, curve(R), curve(R + 0.24), 0.3)
  for (const side of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const w = i % 2 ? 0.24 : 0.36
      k.box(x + side * (half + w / 2), sill + 0.145 + i * 0.29, -0.13, w, 0.29, 0.34, tone.stone)
    }
  // Brick spandrels between the square opening and the pointed head.
  fill(
    k,
    Array.from({ length: 13 }, (_, i): [number, number, number] => {
      const u = -half + (half * i) / 6
      const reach = Math.abs(u) + R - half
      return [x + u, base + Math.sqrt(Math.max(0, R * R - reach * reach)), base + rise]
    }),
    brick
  )
  // Thin relieving arch. The tablet or painted arms sit just above it.
  const low = arc(10, 1.3, 0.8, 0.2),
    high = arc(10, 1.38, 0.8, 0.2)
  for (let i = 1; i < low.length; i++)
    panel(
      k,
      [low[i - 1], low[i], high[i], high[i - 1]].map(([u, v]): P3 => [x + u, 1.42 + v, 0.03]),
      tone.moulding
    )
  k.box(x, sill + 1.12, -0.29, 1.3, 2.26, 0.06, '#33221f')
  for (let i = -4; i <= 4; i++)
    k.box(x + i * 0.145, sill + 1.1, -0.257, i ? 0.012 : 0.022, 2.2, 0.01, '#1c1513')
  k.box(x, sill + 0.14, -0.25, 1.26, 0.24, 0.02, tone.iron)
  for (const side of [-1, 1])
    for (const y of [0.55, 1.55]) {
      k.box(x + side * 0.39, sill + y, -0.25, 0.46, 0.035, 0.02, tone.iron)
      k.box(x + side * 0.18, sill + y, -0.25, 0.07, 0.13, 0.02, tone.iron)
    }
  k.box(x + 0.12, sill + 0.98, -0.24, 0.08, 0.08, 0.04, tone.iron)
  // Two stone steps reach the drive, about 30 cm below the floor.
  k.box(x, sill - 0.35, 0.02, 1.9, 0.7, 0.68, tone.stone)
  k.box(x, sill - 0.45, 0.4, 2.2, 0.5, 0.76, tone.stone)
  k.box(x, 2.8, 0.1, 0.04, 0.05, 0.2, tone.iron)
  k.cyl(x, 2.63, 0.17, 0.09, 0.055, 0.22, 'glass:#8c8a78', 8)
  k.cyl(x, 2.78, 0.17, 0.02, 0.12, 0.1, tone.iron, 8)
  k.sign(x, 2.46, 0.051, 0.2, 0.19, letter, 'transparent', '#191919', 0, { height: 0.7 })
  if (letter === 'A') k.box(x, 3.24, 0.02, 1.32, 0.42, 0.08, tone.stone)
  else {
    k.box(x, 3.2, 0.03, 1.02, 0.8, 0.12, 'portland:#d5dade')
    k.at(x, 3.22, 0.09, 0, () => arms(k, 0.63, 0.74))
  }
}

/** Quartered shield over Door B, painted on a white-edged board. The two lions
 * passant, their label and the lion rampant are reduced to a few strokes. */
function arms(k: Kit, w: number, h: number) {
  const red = '#b52a2c',
    blue = '#243767',
    buff = '#cdb27a',
    pale = '#ece8dc'
  const q = w / 2,
    top = h / 2,
    bar = h * 0.1,
    reach = top + bar
  /** Height of the curved lower edge. */
  const edge = (u: number, r = q) => bar - reach * Math.sqrt(Math.max(0, 1 - (u / r) ** 2))
  const cell = (a: number, b: number, low: number, high: number, z: number, finish: string, n = 2) =>
    fill(
      k,
      Array.from({ length: n + 1 }, (_, i): [number, number, number] => {
        const u = a + ((b - a) * i) / n
        return [u, Math.max(low, edge(u)), Math.max(high, edge(u))]
      }),
      finish,
      z
    )
  // The white edge shows all round the painted face.
  const rim = q + 0.018
  fill(
    k,
    Array.from({ length: 17 }, (_, i): [number, number, number] => {
      const u = -rim + (rim * i) / 8
      return [u, edge(u, rim) - 0.018, top + 0.018]
    }),
    pale,
    0.02
  )
  cell(-q, 0, bar, top, 0.035, red)
  cell(0, q, -top, top, 0.035, red, 8)
  cell(-q, 0, -top, bar, 0.035, buff, 8)
  const n = 5,
    side = q / n,
    rise = reach / 6
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 6; j++) {
      const a = -q + i * side,
        high = bar - j * rise
      if ((i + j) % 2 === 0) cell(a, a + side, high - rise, high, 0.045, blue)
    }
  stroke(
    k,
    [
      [-q * 0.9, top - 0.035],
      [-q * 0.12, bar + 0.045],
    ],
    0.085,
    0.045,
    pale
  )
  for (const [u, v] of [
    [-0.87, 0.36],
    [-0.87, 0.16],
    [-0.62, 0.16],
    [-0.14, 0.84],
    [-0.14, 0.56],
  ]) {
    const x = u * q,
      y = bar + v * (top - bar)
    stroke(
      k,
      [
        [x, y - 0.03],
        [x, y + 0.03],
      ],
      0.012,
      0.045,
      pale
    )
    stroke(
      k,
      [
        [x - 0.022, y + 0.008],
        [x + 0.022, y + 0.008],
      ],
      0.012,
      0.045,
      pale
    )
  }
  // Strokes are given in quarter widths from the middle of the shield.
  const draw = (line: Vec2[], y: number, width: number) =>
    stroke(
      k,
      line.map(([u, v]): Vec2 => [u * q, y + v * q]),
      width,
      0.045,
      buff
    )
  for (const y of [bar + 0.17, bar + 0.075]) {
    draw(
      [
        [0.12, 0.04],
        [0.36, 0.02],
        [0.74, 0],
      ],
      y,
      0.042
    )
    draw(
      [
        [0.72, 0.02],
        [0.88, 0.1],
        [0.66, 0.13],
      ],
      y,
      0.012
    )
    for (const u of [0.2, 0.4, 0.66])
      draw(
        [
          [u, -0.02],
          [u - 0.06, -0.13],
        ],
        y,
        0.016
      )
  }
  stroke(
    k,
    [
      [q * 0.1, top - 0.03],
      [q * 0.92, top - 0.03],
    ],
    0.024,
    0.05,
    pale
  )
  for (const u of [0.2, 0.51, 0.82])
    stroke(
      k,
      [
        [q * u, top - 0.035],
        [q * u, top - 0.085],
      ],
      0.03,
      0.05,
      pale
    )
  draw(
    [
      [0.56, -0.12],
      [0.48, -0.42],
      [0.56, -0.72],
    ],
    bar,
    0.06
  )
  for (const limb of [
    [
      [0.48, -0.3],
      [0.18, -0.16],
    ],
    [
      [0.46, -0.5],
      [0.14, -0.52],
    ],
    [
      [0.52, -0.72],
      [0.22, -0.86],
    ],
    [
      [0.54, -0.72],
      [0.42, -1.06],
    ],
    [
      [0.6, -0.62],
      [0.8, -0.42],
      [0.72, -0.14],
    ],
  ] as Vec2[][])
    draw(limb, bar, 0.022)
}

/** One long elevation. The gables stand flush with the wall between them. */
function elevation(
  k: Kit,
  list: Gable[],
  ends: Vec2,
  near: boolean,
  /** Finish of the wall at `x`, below or above the upper string course. */
  brick: (x: number, above?: boolean) => string,
  covered?: Vec2
) {
  const slots: Vec2[] = []
  let x = ends[0]
  list.forEach((g, n) => {
    if (g.from > x + 0.01) slots.push([x, g.from])
    const room = [g.from - x, (list[n + 1]?.from ?? ends[1]) - g.to]
    x = g.to
    const mid = (g.from + g.to) / 2,
      paint = brick(mid),
      upper = brick(mid, true)
    const entry = near ? g.door : undefined
    // No rear door is recorded. Repeat the paired sash there instead.
    const rows = g.lights.map((row, i): Light[] => (i === 0 && g.door && !entry ? [...row, [g.door.u]] : row))
    const holes: Hole[] = []
    rows.forEach((row, floor) => {
      for (const l of row) {
        const u = centre(l),
          { s, h } = floors[floor]
        if (!floor && covered && u > covered[0] && u < covered[1]) continue
        const arched = isArch(l)
        holes.push({ x: u, s, w: width(l), h: arched ? archSpring - s : h, arched })
        light(k, l, floor, near && !floor && !!g.barred)
      }
    })
    if (entry) {
      holes.push({
        x: entry.u,
        s: door.sill,
        w: 2 * door.half,
        h: door.spring + door.rise - door.sill,
        bare: true,
      })
      doorway(k, entry.u, entry.letter, paint)
    }
    const arches = g.lights[2].filter(isArch).map(centre)
    const cap = arches.length ? archSpring : spring
    openWall(k, g.from, g.to, footing, course, holes, paint)
    openWall(k, g.from, g.to, course, cap, holes, upper)
    // Gable above the springing, cut around the round-headed windows.
    const line: Vec2[] = [[g.from, spring], ...g.line, [g.to, spring]],
      r = archWidth / 2
    const us = [...line.map(([u]) => u), ...arches.flatMap((a) => arc(12, r).map(([u]) => a + u))]
    fill(
      k,
      us
        .sort((a, b) => a - b)
        .map((u): [number, number, number] => {
          const a = arches.find((a) => Math.abs(u - a) < r)
          return [u, a === undefined ? cap : cap + Math.sqrt(r * r - (u - a) ** 2), height(line, u)]
        }),
      upper
    )
    verge(k, line, near, line.length > 3 || g.to - g.from > 5)
    gableRoof(k, outline(g), back)
    ;[g.from, g.to].forEach((u, i) => {
      if (room[i] > 0.1) cheek(k, u, i ? 1 : -1, upper)
    })
    // Flush label course at the foot of the lintels, stepped up and over each one.
    const strip = (a: number, b: number, low: number, high: number) => {
      if (near) k.box((a + b) / 2, (low + high) / 2, 0.012, b - a, high - low, 0.035, tone.moulding)
      else rect(k, a, b, low, high, tone.moulding, 0.02)
    }
    floors.slice(0, 2).forEach(({ s, h }) => {
      const y = s + h - 0.33,
        top = s + h + 0.3
      let u = g.from
      for (const o of holes.filter((o) => o.s <= y && o.s + o.h > y).sort((a, b) => a.x - b.x)) {
        const arch = entry && o.x === entry.u && s < 1,
          half = o.w / 2 + (arch ? 0.36 : 0.23)
        if (o.x - half - u > 0.15) strip(u, o.x - half, y - 0.025, y + 0.025)
        u = o.x + half
        if (arch) continue
        for (const [a, b] of [
          [o.x - half - 0.05, o.x - half],
          [u, u + 0.05],
        ])
          strip(a, b, y - 0.025, top)
        strip(o.x - half - 0.05, u + 0.05, top, top + 0.05)
      }
      if (g.to - u > 0.15) strip(u, g.to, y - 0.025, y + 0.025)
    })
  })
  if (ends[1] > x + 0.01) slots.push([x, ends[1]])
  for (const [a, b] of slots) {
    rect(k, a, b, footing, course, brick((a + b) / 2))
    rect(k, a, b, course, gutter, brick((a + b) / 2, true))
    k.box((a + b) / 2, gutter - 0.02, 0.1, b - a, 0.14, 0.2, tone.iron)
    // Slates run down to the gutter only here. They oversail the west gable.
    const west = a || -0.08,
      far = b || 0.08
    panel(
      k,
      [
        [west, gutter, 0],
        [far, gutter, 0],
        [far, gutter + eave * pitch, -eave],
        [west, gutter + eave * pitch, -eave],
      ],
      tone.slate
    )
  }
}

/** Side of a gable above the eaves: a brick return, then lead back to the slates. */
function cheek(k: Kit, u: number, side: number, brick: string) {
  const deep = 0.5
  const face = (ring: Vec2[], finish: string) => {
    const p = (side > 0 ? ring : [...ring].reverse()).map(([z, y]): P3 => [u, y, z])
    const uv = p.map(([, y, z]): Vec2 => [-side * z, y])
    for (let i = 2; i < p.length; i++) k.tri(p[0], p[i - 1], p[i], finish, [uv[0], uv[i - 1], uv[i]])
  }
  const foot = gutter + deep * pitch
  face(
    [
      [0, gutter],
      [-deep, foot],
      [-deep, spring],
      [0, spring],
    ],
    brick
  )
  face(
    [
      [-deep, foot],
      [back(spring), spring],
      [-deep, spring],
    ],
    tone.lead
  )
  // The kneeler moulding turns the corner.
  k.box(u + side * 0.03, spring - 0.06, -0.165, 0.06, 0.2, deep + 0.17, tone.verge)
  k.box(u + side * 0.02, spring - 0.23, -0.2, 0.04, 0.15, deep + 0.1, tone.moulding)
}

/** Tile-hung end gable. Brown brick begins at its middle downpipe. */
function eastGable(k: Kit) {
  const from = 50.1,
    seam = 54.05,
    peak = 12.65,
    tiles = 6.6
  const holes: Hole[] = []
  floors.forEach(({ s, h }, floor) => {
    for (const [x, wide] of [
      [51.95, single],
      [55.85, 0.86],
    ]) {
      const w = floor === 2 ? single : wide,
        whole = 2 * w + 0.23
      holes.push({ x, s, w: whole, h })
      for (const sign of [-1, 1]) sash(k, x + (sign * (whole - w)) / 2, s, w, h)
      if (floor < 2) dressing(k, x, s, whole, h, true)
      else {
        // The tiles run up to the frames. Only the sill and mullion are stone.
        k.box(x, s - 0.045, 0.06, whole + 0.2, 0.09, 0.24, tone.stone)
        k.box(x, s + h / 2, -0.02, 0.23, h, 0.18, tone.stone)
      }
    }
  })
  openWall(k, from, seam, footing, tiles, holes, tone.orange)
  openWall(k, seam, east, footing, tiles, holes, tone.hostelBrown)
  const line: Vec2[] = [
    [from, spring],
    [seam, peak],
    [east, spring],
  ]
  k.at(0, 0, 0.06, 0, () => {
    // Slates cut on the slant begin in the scan just below the springing. Stop
    // short of them and start a fresh sheet.
    const joint = spring - 0.06,
      uv = ([x, y]: Vec2): Vec2 => [x, 9 + y - joint]
    openWall(k, from, east, tiles, joint, holes, tone.tile, 0.2)
    const sheet: Vec2[] = [[from, joint], [east, joint], ...[...line].reverse()]
    for (let i = 2; i < sheet.length; i++) {
      const [a, b, c] = [sheet[0], sheet[i - 1], sheet[i]]
      k.tri([...a, 0], [...b, 0], [...c, 0], tone.tile, [uv(a), uv(b), uv(c)])
    }
  })
  k.box((from + east) / 2, tiles - 0.02, 0.05, east - from, 0.09, 0.16, tone.tile)
  verge(k, line, true, true, 0.06)
  // Lead strip with a finely stepped foot below the corbelled verge.
  const lead = '#8f9aa1'
  for (let j = 1; j < 3; j++) {
    const [a, p] = line[j - 1],
      [b, q] = line[j]
    const d = Math.hypot(b - a, q - p),
      c = (b - a) / d,
      s = (q - p) / d
    const at = (u: number, drop: number): P3 => [a + c * u + s * drop, p + s * u - c * drop, 0.078]
    const n = 24,
      step = (d - 0.75) / n
    for (let i = 0; i < n; i++) {
      const u = (j === 1 ? 0.45 : 0.3) + i * step
      k.tri(at(u, 0.58), at(u + step, 0.58), at(u + step, 0.38), lead)
      k.tri(at(u, 0.58), at(u + step, 0.38), at(u, 0.38), lead)
      k.tri(at(u, 0.58), at(u + step / 2, 0.61), at(u + step, 0.58), lead)
    }
  }
  gableRoof(k, outline({ from, to: east, line: [[seam, peak]], lights: [[], [], []] }), () => -7.2)
  cheek(k, from, -1, tone.umber)
}

function chimney(k: Kit, u: number) {
  k.at(u, 0, middle, 0, () => {
    k.box(0, 11.7, 0, 0.98, 2.6, 2.5, tone.plum)
    k.box(0, 13.03, 0, 1.06, 0.09, 2.58, tone.verge)
    k.box(0, 13.34, 0, 0.86, 0.6, 2.36, tone.plum)
    for (const [y, w, finish] of [
      [13.66, 0.96, tone.plum],
      [13.76, 1.08, tone.plum],
      [13.88, 1.2, tone.verge],
      [14, 1.06, tone.plum],
    ] as const)
      k.box(0, y, 0, w, 0.12, w + 1.5, finish)
    for (let i = 0; i < 6; i++) k.cyl(0, 14.27, (i - 2.5) * 0.37, 0.11, 0.14, 0.44, '#d6a271', 8)
  })
}

export function hostelRange(k: Kit) {
  k.at(0, 0, front, 0, () => {
    elevation(k, gables, [0, 50.1], true, (x, above) =>
      x < 32 ? tone.plum : x < 35.6 ? tone.russet : above ? tone.umber : tone.orange
    )
    eastGable(k)
    // Moulded string courses. The upper one stops at the hanging tiles.
    for (const [y, end] of [
      [3.52, east],
      [course, 50.1],
    ]) {
      k.box(end / 2, y, 0.02, end, 0.07, 0.09, tone.moulding)
      k.box(end / 2, y - 0.1, 0.012, end, 0.06, 0.055, tone.moulding)
    }
    for (const u of [0.55, 12.4, 16.3, 20, 28.05, 31.85, 35.45, 46.97, 49.97])
      downpipe(k, [
        [u, gutter - 0.2],
        [u, -0.35],
      ])
    downpipe(k, [
      [41.12, 10.2],
      [41.12, -0.35],
    ])
    downpipe(k, [
      [seamPipe, 6.2],
      [seamPipe, -0.35],
    ])
    // Second-floor wastes kink clear of the ground-floor windows.
    for (const [a, b] of [
      [6.65, 4.85],
      [22.45, 20.1],
      [25.35, 28],
    ])
      downpipe(k, [
        [a, 6.1],
        [a, 3.15],
        [b, b > a ? 2.35 : 2.45],
        [b, -0.35],
      ])
    for (const y of [6.1, 3.15])
      downpipe(k, [
        [38.05, y],
        [35.5, y - 0.95],
      ])
    downpipe(k, [
      [9.8, 6.1],
      [9.85, 5.95],
      [12.4, 5.3],
    ])
    directionBoard(k)
  })
  k.at(0, 0, rear, Math.PI, () => {
    const list = gables.slice(0, -1).map(mirror).reverse()
    const brick = (x: number, above?: boolean) => (x > -35.6 ? tone.russet : above ? tone.umber : tone.orange)
    elevation(k, list, [-46.85, 0], false, brick, [-47, -30.8])
    for (const y of [3.52, course]) k.box(-22.2, y, 0.02, 44.4, 0.12, 0.06, tone.moulding)
    for (const u of [0.55, 6.75, 12.4, 16.3, 20, 25.35, 28.05, 31.85, 35.45, 41.12])
      downpipe(k, [
        [-u, u > 41 ? 10.2 : u === 6.75 || u === 25.35 ? 6.1 : gutter - 0.2],
        [-u, u > 30.8 ? 3.2 : -0.1],
      ])
  })
  eastReturn(k)
  westGable(k)
  const foot = gutter + eave * pitch
  const slope = (z: number): P3[] => [
    [-0.08, foot, z],
    [53, foot, z],
    [53, crown, middle],
    [-0.08, crown, middle],
  ]
  panel(k, slope(front - eave), tone.slate)
  const [a, b, c, d] = slope(rear + eave)
  panel(k, [b, a, d, c], tone.slate)
  ridge(k, [1.1, crown, middle], [53, crown, middle])
  for (const u of [0.55, 16.1, 32]) chimney(k, u)
}
const seamPipe = 54.05

/** College board between the ground-floor pairs. Its entries are too small to
 * read in the photographs, so they stay as plain strokes. */
function directionBoard(k: Kit) {
  const x = 38.05
  k.box(x, 1.72, 0.03, 0.85, 0.8, 0.05, '#2d3033')
  k.box(x, 2, 0.058, 0.85, 0.24, 0.012, '#1c5fae')
  k.box(x - 0.33, 2, 0.067, 0.1, 0.15, 0.01, '#d9dde2')
  k.sign(x + 0.08, 2, 0.068, 0.66, 0.18, 'St Edmund’s College', 'transparent', '#ffffff', 0, { height: 0.42 })
  for (const y of [1.78, 1.68, 1.58, 1.48])
    for (const [side, w] of [
      [-1, 0.22],
      [1, 0.17],
    ])
      k.box(x + side * 0.2 - 0.03, y, 0.057, w, 0.026, 0.01, '#c9cccb')
}

/** East return, brown brick below more hanging tiles. */
function eastReturn(k: Kit) {
  k.at(east, 0, 43.25, Math.PI / 2, () => {
    const holes: Hole[] = []
    for (const { s, h } of floors.slice(0, 2)) {
      holes.push({ x: 0, s, w: 1.95, h })
      for (const sign of [-1, 1]) sash(k, sign * 0.545, s, 0.86, h)
      dressing(k, 0, s, 1.95, h, true)
    }
    openWall(k, -1.65, 1.65, footing, 6.6, holes, tone.hostelBrown)
    rect(k, -1.71, 1.65, 6.6, spring, tone.tile, 0.05)
    k.box(0, 6.58, 0.04, 3.4, 0.09, 0.14, tone.tile)
    k.box(0, 3.52, 0.02, 3.3, 0.07, 0.09, tone.moulding)
    k.box(0, spring - 0.14, 0.14, 3.3, 0.14, 0.2, tone.iron)
  })
}

/** West gable, grey render above the chapel aisle. */
function westGable(k: Kit) {
  k.at(0, 0, middle, -Math.PI / 2, () => {
    const half = front - middle,
      shoulder = gutter + 0.9,
      u = half - 0.9 / pitch
    const window = { x: 1.9, s: 6.7, w: 0.7, h: 0.95 }
    const render = 'plaster:#a9a39d'
    openWall(k, -half, half, footing, gutter, [window], render)
    openWall(k, -u, u, gutter, shoulder, [window], render)
    k.tri([-half, gutter, 0], [-u, gutter, 0], [-u, shoulder, 0], render)
    k.tri([u, gutter, 0], [half, gutter, 0], [u, shoulder, 0], render)
    k.tri([-u, shoulder, 0], [u, shoulder, 0], [0, crown, 0], render)
    sash(k, window.x, window.s, window.w, window.h)
    k.box(window.x, window.s - 0.05, 0.02, 0.86, 0.08, 0.18, tone.stone)
    downpipe(
      k,
      [
        [3.4, 8],
        [0.8, 6],
        [0.8, 3.8],
      ],
      false
    )
  })
}
