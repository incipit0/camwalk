import type { Kit } from '../kit'
import { queensCentre, queensTurn } from './emmanuelWalls'

// The Queen’s Building, Emmanuel College. Michael and Patty Hopkins, 1993–95.
// The published ground floor and long section carry a scale bar. They give
// 28 bays around a stadium, the piers, the inner wall and every level here.
// Levels are 0.2 m below the section, which draws the paving, not the gravel.
// The radius is 13 cm larger than on the plan to stay near the mapped ring.
// https://hopkins.co.uk/projects/education/queens-building-emmanuel-college-cambridge/
// https://c20society.org.uk/coming-of-age/queens-building-emannuel-college-cambridge
type Vec = [number, number, number]
type UV = [number, number]
export const queens = {
  centre: queensCentre,
  yaw: queensTurn,
  /** Half the straight side, then the radius of the outer face. */
  half: 9.54,
  radius: 5.9,
  floor: 0.24,
  lintel: 2.49,
  soffit: 2.83,
  cornice: 8.93,
  top: 9.42,
  ridge: 11.93,
} as const
const { half: H, radius: R, floor, lintel, soffit } = queens
/** Half a pier, its depth, and the oak wall behind the walk. */
export const pier = 0.39
const depth = 0.38,
  inner = -1.55
const steps = 8

// Face vertices in order from the street end of the courtyard side, so that
// the distance along them runs left to right as seen from outdoors.
type Node = { s: number; x: number; z: number; u: number; v: number }
const nodes: Node[] = []
/** Distance along the face of each pier's centre line. The last closes the loop. */
export const piers: number[] = []
function node(x: number, z: number, u: number, v: number, isPier: boolean) {
  const last = nodes.at(-1)
  const s = last ? last.s + Math.hypot(x + R * u - last.x - R * last.u, z + R * v - last.z - R * last.v) : 0
  nodes.push({ s, x, z, u, v })
  if (isPier) piers.push(s)
}
for (const side of [1, -1]) {
  for (let i = 0; i < 7; i++) node(side * H * ((2 * i) / 7 - 1), 0, 0, side, true)
  for (let i = 0; i < 7 * steps; i++) {
    const a = (i * Math.PI) / (7 * steps)
    node(side * H, 0, side * Math.sin(a), side * Math.cos(a), i % steps === 0)
  }
}
node(-H, 0, 0, 1, true)
export const around = nodes.at(-1)!.s

/** A point on the faceted face, `out` metres in front of it. */
export function facePoint(s: number, out: number, y: number): Vec {
  const t = ((s % around) + around) % around
  let i = 1
  while (i < nodes.length - 1 && nodes[i].s < t) i++
  const a = nodes[i - 1],
    b = nodes[i],
    f = (t - a.s) / (b.s - a.s),
    r = R + out
  const at = (p: 'x' | 'z', q: 'u' | 'v') => a[p] + r * a[q] + f * (b[p] + r * b[q] - a[p] - r * a[q])
  return [at('x', 'u'), y, at('z', 'v')]
}

// Folds between two distances, so every course bends at the same facets.
function folds(from: number, to: number) {
  const out = [from]
  for (const lap of [-around, 0, around])
    for (const n of nodes) if (n.s + lap > from + 1e-4 && n.s + lap < to - 1e-4) out.push(n.s + lap)
  out.sort((a, b) => a - b)
  out.push(to)
  return out.filter((s, i) => !i || s - out[i - 1] > 1e-5)
}

/** Carry a section around the face. Travel from the foot outwards, then up and back in. */
export function sweep(
  k: Kit,
  section: [out: number, y: number][],
  finish: string,
  from = 0,
  to = around,
  ground = false
) {
  const cuts = folds(from, to)
  let v = 0
  for (let j = 1; j < section.length; j++) {
    const [o, y] = section[j - 1],
      [p, h] = section[j]
    const w = v + Math.hypot(p - o, h - y)
    for (let i = 1; i < cuts.length; i++) {
      const a = facePoint(cuts[i - 1], o, y),
        b = facePoint(cuts[i], o, y),
        c = facePoint(cuts[i], p, h),
        d = facePoint(cuts[i - 1], p, h)
      const uv = (q: number, r: number): UV => [q, r]
      const [s, t] = [cuts[i - 1], cuts[i]]
      // Around an end the ridge closes on a single point.
      if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 1e-4)
        k.tri(a, b, c, finish, ground ? undefined : [uv(s, v), uv(t, v), uv(t, w)])
      if (Math.hypot(c[0] - d[0], c[2] - d[2]) > 1e-4)
        k.tri(a, c, d, finish, ground ? undefined : [uv(s, v), uv(t, w), uv(s, w)])
    }
    v = w
  }
}

// Whole stones on the shared sandstone scan, in metres from its lower left
// corner. Lay each block inside one of them, away from the scanned joints.
const quarry: [x: number, y: number, w: number][] = [
  [0.6, 2.42, 0.85],
  [1.5, 2.42, 0.84],
  [0.16, 1.82, 0.84],
  [1.06, 1.82, 0.82],
  [1.94, 1.82, 1.03],
  [0.83, 1.22, 0.84],
  [1.74, 1.22, 0.83],
  [0.38, 0.62, 0.63],
  [2.2, 0.62, 0.77],
  [0.04, 0.02, 0.81],
  [0.91, 0.02, 0.83],
  [1.8, 0.02, 1.16],
]
const panelStone = ['#ddcaab', '#d8c4a4', '#e1d0b4', '#d6c09d', '#dfccaf', '#d3bd9a']
const pierStone = ['#e0cfb2', '#dac8aa', '#e4d5bb', '#d7c4a3', '#deccae']
const beamStone = ['#dfceb1', '#d9c6a7', '#e3d3b8', '#d5c19f', '#ddcbad']
const pale = '#eae0ca'
const noise = (i: number) => {
  const v = Math.sin(i * 127.1 + 31.7) * 43758.5453
  return v - Math.floor(v)
}
const pick = (tints: string[], i: number) => 'portland:' + tints[Math.floor(noise(i) * tints.length)]

function patch(seed: number, w: number) {
  const fits = quarry.filter((q) => q[2] >= w)
  const [x, y, span] = fits[Math.floor(noise(seed + 0.37) * fits.length)] ?? quarry[11]
  return { x: x + noise(seed + 0.71) * Math.max(0, span - w), y }
}

/** One upright block on the outer face. */
export function block(k: Kit, s0: number, s1: number, y0: number, y1: number, tint: string, seed: number) {
  const at = patch(seed, s1 - s0)
  const cuts = folds(s0, s1)
  for (let i = 1; i < cuts.length; i++) {
    const [p, q] = [cuts[i - 1], cuts[i]]
    const u = at.x + p - s0,
      v = at.x + q - s0,
      h = at.y + Math.min(y1 - y0, 0.57)
    const a = facePoint(p, 0, y0),
      b = facePoint(q, 0, y0),
      c = facePoint(q, 0, y1),
      d = facePoint(p, 0, y1)
    k.tri(a, b, c, tint, [
      [u, at.y],
      [v, at.y],
      [v, h],
    ])
    k.tri(a, c, d, tint, [
      [u, at.y],
      [v, h],
      [u, h],
    ])
  }
}

function courses(
  k: Kit,
  s0: number,
  s1: number,
  y0: number,
  y1: number,
  rise: number,
  tints: string[],
  seed: number
) {
  const rows = Math.max(1, Math.round((y1 - y0) / rise)),
    h = (y1 - y0) / rows,
    w = s1 - s0
  for (let r = 0; r < rows; r++) {
    // A pier alternates one stone and two. A panel has two or three.
    const cuts = w < 1 ? (r % 2 ? [0.42 + 0.16 * noise(seed + r)] : []) : r % 2 ? [0.31, 0.71] : [0.38, 0.64]
    const jog = w < 1 ? 0 : (noise(seed + 7 * r) - 0.5) * 0.16
    const x = [0, ...cuts.map((c) => c + jog), 1]
    for (let i = 1; i < x.length; i++)
      block(
        k,
        s0 + w * x[i - 1],
        s0 + w * x[i],
        y0 + r * h,
        y0 + (r + 1) * h,
        pick(tints, seed + 5 * r + i),
        seed + 11 * r + i
      )
  }
}

// The pale block on each pier has a round hole for the steel tie. Cut the
// stone around it, then line the hole and close it 9 cm inside.
export const roundel = 0.135
function capital(
  k: Kit,
  s: number,
  y0: number,
  y1: number,
  y: number,
  foot: number,
  head: number,
  seed: number
) {
  const fold = 0.33
  const rim: UV[] = []
  // Sixteen points on the block, turning anticlockwise from its right side.
  const side = (h: number) => foot + ((h - y0) / (y1 - y0)) * (head - foot)
  const third = (y1 - y0) / 4
  rim.push([side(y), y], [side(y1 - third), y1 - third], [head, y1])
  rim.push([Math.min(fold, head - 0.01), y1], [0, y1], [-Math.min(fold, head - 0.01), y1], [-head, y1])
  rim.push([-side(y1 - third), y1 - third], [-side(y), y], [-side(y0 + third), y0 + third], [-foot, y0])
  rim.push([-fold, y0], [0, y0], [fold, y0], [foot, y0], [side(y0 + third), y0 + third])
  const at = patch(seed, 2 * foot)
  const tint = 'portland:' + pale
  const uv = ([x, h]: UV): UV => [at.x + x + foot, at.y + Math.min(h - y0, 0.57)]
  const spot = (x: number, h: number, out: number) => facePoint(s + x, out, h)
  const circle = (i: number, r: number): UV => {
    const a = (i * Math.PI) / 8
    return [r * Math.cos(a), y + r * Math.sin(a)]
  }
  for (let i = 0; i < 16; i++) {
    const j = (i + 1) % 16
    const p = circle(i, roundel),
      q = circle(j, roundel)
    const a = spot(...p, 0),
      b = spot(...rim[i], 0),
      c = spot(...rim[j], 0),
      d = spot(...q, 0)
    k.tri(a, b, c, tint, [uv(p), uv(rim[i]), uv(rim[j])])
    k.tri(a, c, d, tint, [uv(p), uv(rim[j]), uv(q)])
    // A bright steel collar, then the dark bore behind it.
    const rings: [number, number, string][] = [
      [roundel, 0.004, ''],
      [0.104, -0.012, 'metal:#a9afae'],
      [0.098, -0.09, 'metal:#2b2f2e'],
    ]
    for (let n = 1; n < rings.length; n++) {
      const [r, o] = rings[n - 1],
        [t, e, steel] = rings[n]
      const u = spot(...circle(i, r), o),
        v = spot(...circle(j, r), o),
        w = spot(...circle(j, t), e),
        x = spot(...circle(i, t), e)
      k.tri(u, v, w, steel)
      k.tri(u, w, x, steel)
    }
    k.tri(
      spot(0, y, -0.09),
      spot(...circle(i, 0.098), -0.09),
      spot(...circle(j, 0.098), -0.09),
      'metal:#1b1e1e'
    )
  }
}

// Flat arches of wedge stones between the pale blocks.
function beam(
  k: Kit,
  s0: number,
  s1: number,
  y0: number,
  y1: number,
  foot: number,
  head: number,
  seed: number
) {
  const n = 5
  const at = (i: number, inset: number) => s0 + inset + ((s1 - s0 - 2 * inset) * i) / n
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(i, foot), at(i + 1, foot), at(i + 1, head), at(i, head)]
    const tint = pick(beamStone, seed + i)
    const q = patch(seed + i, 0.6)
    const uv = (s: number, y: number): UV => [q.x + s - Math.min(a, d), q.y + Math.min(y - y0, 0.57)]
    const p = facePoint(a, 0, y0),
      u = facePoint(b, 0, y0),
      v = facePoint(c, 0, y1),
      w = facePoint(d, 0, y1)
    k.tri(p, u, v, tint, [uv(a, y0), uv(b, y0), uv(c, y1)])
    k.tri(p, v, w, tint, [uv(a, y0), uv(c, y1), uv(d, y1)])
  }
}

/** Work in wall space between two distances along the face. */
export function facet(k: Kit, s0: number, s1: number, out: number, paint: (w: number) => void) {
  const a = facePoint(s0, out, 0),
    b = facePoint(s1, out, 0)
  k.at((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, Math.atan2(a[2] - b[2], b[0] - a[0]), () =>
    paint(Math.hypot(b[0] - a[0], b[2] - a[2]))
  )
}

const steel = 'metal:#3d4443'
function lights(k: Kit, s0: number, s1: number, y0: number, y1: number, n: number, seed: number) {
  for (let i = 0; i < n; i++)
    facet(k, s0 + ((s1 - s0) * i) / n, s0 + ((s1 - s0) * (i + 1)) / n, 0, (w) => {
      const y = (y0 + y1) / 2,
        h = y1 - y0
      k.box(0, y, -0.035, w, h, 0.02, noise(seed + i) > 0.55 ? 'glass:#43525e' : 'glass:#37434e')
      k.box(0, y1 - 0.024, -0.008, w, 0.048, 0.07, steel)
      k.box(0, y0 + 0.028, -0.008, w, 0.056, 0.07, steel)
      // A folded metal sill throws the line of shadow under each window.
      k.box(0, y0 - 0.004, 0.028, w + (n > 1 ? 0 : 0.05), 0.028, 0.088, steel)
      for (const side of [-1, 1]) {
        const end = (side < 0 && !i) || (side > 0 && i === n - 1)
        const t = end ? 0.046 : 0.017
        k.box(side * (w / 2 - t / 2), y, -0.008, t, h, 0.07, steel)
        if (end) k.box(side * (w / 2 + 0.012), y0 - 0.004, 0.028, 0.026, 0.028, 0.088, steel)
      }
    })
}

export const passageBays = [2, 18]
export const linkBay = 12
/** Street end windows on the first floor. */
export const streetBays = [21, 22, 23, 24, 25, 26, 27]
const joint = 0.007

function pierStones(k: Kit, s: number, i: number) {
  const y = 0.83,
    rows = 5,
    h = (lintel - y) / rows
  capital(k, s, floor, y, 0.57, pier, pier, i * 31)
  courses(k, s - pier, s + pier, y, lintel, h, pierStone, i * 31 + 3)
  // The two returns and the back into the walk, bonded with the face.
  const corners: [number, number][] = [
    [pier, 0],
    [pier, -depth],
    [-pier, -depth],
    [-pier, 0],
  ]
  for (let e = 1; e < 4; e++) {
    const [p, q] = [corners[e - 1], corners[e]]
    const w = Math.hypot(p[0] - q[0], p[1] - q[1])
    for (let r = -1; r < rows; r++) {
      const y0 = r < 0 ? floor : y + r * h,
        y1 = y + (r + 1) * h
      const at = patch(i * 7 + r + e * 3, w)
      const a = facePoint(s + p[0], p[1], y0),
        b = facePoint(s + q[0], q[1], y0),
        c = facePoint(s + q[0], q[1], y1),
        d = facePoint(s + p[0], p[1], y1)
      const tint = r < 0 ? 'portland:' + pale : pick(pierStone, i * 13 + 3 * r + e)
      const t = at.y + Math.min(y1 - y0, 0.57)
      k.tri(a, b, c, tint, [
        [at.x, at.y],
        [at.x + w, at.y],
        [at.x + w, t],
      ])
      k.tri(a, c, d, tint, [
        [at.x, at.y],
        [at.x + w, t],
        [at.x, t],
      ])
    }
  }
}

/** Stone face, piers, windows, cornice and the underside of the walk. */
export function stonework(k: Kit) {
  // Dark ground behind the open joints. It also closes the wall.
  sweep(
    k,
    [
      [-0.1, lintel],
      [-0.1, queens.cornice],
    ],
    'portland:#6b5638'
  )
  for (let i = 0; i < 28; i++) {
    const s = piers[i],
      e = piers[i + 1],
      left = s + pier,
      right = e - pier
    pierStones(k, s, i)
    // Ties at each floor. The blocks above the walk splay into the lintels.
    capital(k, s, lintel, 3.08, 2.8, pier, 0.34, i * 31 + 9)
    beam(k, s, e, lintel, 3.08, pier, 0.34, i * 17)
    courses(k, s - pier, s + pier, 3.08, 5.43, 0.39, pierStone, i * 31 + 13)
    capital(k, s, 5.43, 5.99, 5.71, 0.42, 0.35, i * 31 + 17)
    beam(k, s, e, 5.43, 5.99, 0.42, 0.35, i * 17 + 5)
    courses(k, s - pier, s + pier, 5.99, 8.31, 0.39, pierStone, i * 31 + 19)
    capital(k, s, 8.31, queens.cornice, 8.62, 0.42, 0.35, i * 31 + 23)
    beam(k, s, e, 8.31, queens.cornice, 0.42, 0.35, i * 17 + 10)
    const panel = (y0: number, y1: number, seed: number) =>
      courses(k, left + joint, right - joint, y0 + joint, y1 - joint, 0.47, panelStone, seed)
    panel(5.99, 6.87, i * 23 + 7)
    if (passageBays.includes(i)) lights(k, left, right, 3.09, 5.42, 1, i)
    else if (streetBays.includes(i)) {
      panel(3.08, 3.95, i * 23)
      lights(k, left, right, 3.96, 5.42, 3, i * 3)
    } else panel(3.08, 5.43, i * 23)
    lights(k, left, right, 6.88, 8.3, 3, i * 3 + 40)
    // Underside of the lintel between two piers.
    sweep(
      k,
      [
        [-depth, lintel],
        [0, lintel],
      ],
      'portland:#dcc7a2',
      left,
      right
    )
  }
  sweep(
    k,
    [
      [inner, soffit],
      [-depth, soffit],
    ],
    '#ece6d6'
  )
  sweep(
    k,
    [
      [-depth, soffit],
      [-depth, lintel],
    ],
    'portland:#dcc7a2'
  )
  // Two tiers of pale cornice. The lip leans out over a lead gutter.
  sweep(
    k,
    [
      [0, queens.cornice],
      [0.045, queens.cornice + 0.01],
      [0.05, queens.cornice + 0.11],
      [0.085, queens.cornice + 0.22],
      [0.125, queens.cornice + 0.26],
      [0.15, queens.cornice + 0.3],
      [0.165, queens.top],
      [-0.12, queens.top],
      [-0.12, queens.top - 0.1],
      [-0.31, queens.top - 0.1],
    ],
    'portland:' + pale
  )
}

const lead = ['metal:#8f9699', 'metal:#878f93', 'metal:#969d9f'],
  rib = 'metal:#a3a9ab'
/** Five shallow steps of lead from the gutter to a ridge between the two arc centres. */
export function leadRoof(k: Kit) {
  const start = -0.31,
    run = (R + start) / 5,
    lap = 0.075
  const low = queens.top - 0.08,
    rise = (queens.ridge - low - 4 * lap) / 5
  for (let c = 0; c < 5; c++) {
    const o = start - c * run,
      p = c === 4 ? -R : o - run,
      y = low + c * (rise + lap)
    sweep(
      k,
      [
        [o, y - (c ? lap : 0.09)],
        [o, y],
        [p, y + rise],
      ],
      lead[c % 3]
    )
    // Standing rolls, about 54 cm apart, start afresh on every step.
    // Each is a folded rib, closed at its lower end. Only its top can be seen.
    const roll = (s: number) => {
      const foot = (d: number) => facePoint(s + d, o, y),
        head = (d: number) => facePoint(s + d, p, y + rise)
      const [a, b, c, d] = [foot(-0.034), foot(0.034), head(0.034), head(-0.034)]
      const crown = foot(0),
        top = head(0)
      crown[1] += 0.05
      top[1] += 0.05
      k.tri(crown, b, c, rib)
      k.tri(crown, c, top, rib)
      k.tri(a, crown, top, rib)
      k.tri(a, top, d, rib)
      k.tri(a, b, crown, rib)
    }
    for (const side of [0, 14]) {
      for (let i = 0; i <= 35; i++) {
        const s = piers[side] + ((piers[side + 7] - piers[side]) * i) / 35
        roll(s)
      }
      const n = Math.max(5, Math.round((Math.PI * (R + o)) / 0.56))
      for (let i = 1; i < n; i++) {
        const s = piers[side + 7] + ((piers[side + 14] - piers[side + 7]) * i) / n
        roll(s)
      }
    }
  }
  k.rod(-H, queens.ridge + 0.02, 0, H, queens.ridge + 0.02, 0, 0.075, 'metal:#a3a9ab', 8)
}

const oak = ['#82644e', '#8b6b54', '#795d49', '#927359', '#876853']
const rail = '#937056'
type Bay = [from: number, to: number, kind: 'boards' | 'window' | 'door' | 'open']

// One run of upright boards in wall space, in two tiers with rails. Every gap
// shows the dark backing 1.6 cm behind.
function boards(k: Kit, w: number, seed: number, light = 0) {
  const n = Math.max(1, Math.round(w / 0.118))
  k.box(0, (floor + 2.52) / 2, -0.03, w, 2.52 - floor, 0.03, '#3d281b')
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5),
      b = w / n - 0.007
    const face = (y0: number, y1: number, tint: string) => {
      k.tri([x - b / 2, y0, 0.001], [x + b / 2, y0, 0.001], [x + b / 2, y1, 0.001], tint)
      k.tri([x - b / 2, y0, 0.001], [x + b / 2, y1, 0.001], [x - b / 2, y1, 0.001], tint)
    }
    face(0.32, 1.19, oak[Math.floor(noise(seed + i) * 5)])
    if (!light) face(1.26, 2.39, oak[Math.floor(noise(seed + i + 99) * 5)])
  }
  for (const [y, h] of [
    [floor + 0.045, 0.09],
    [1.215, 0.075],
    [2.455, 0.13],
  ])
    k.box(0, y, 0.002, w, h, 0.034, rail)
  if (!light) return
  // Pairs of dark sliding windows sit in the upper tier of the boarding.
  k.box(0, 1.82, 0, w, 1.14, 0.02, 'glass:#2c3437')
  for (const y of [1.28, 2.37]) k.box(0, y, 0.012, w, 0.05, 0.04, steel)
  for (let i = 0; i <= light; i++)
    k.box((w / 2 - 0.025) * ((2 * i) / light - 1), 1.82, 0.014, 0.05, 1.14, 0.044, steel)
}

function oakDoors(k: Kit, w: number, leaves: number) {
  k.box(0, (floor + 2.52) / 2, -0.03, w, 2.52 - floor, 0.03, '#3d281b')
  for (let i = 0; i < leaves; i++) {
    const x = w * ((i + 0.5) / leaves - 0.5)
    k.box(x, (floor + 2.46) / 2, -0.004, w / leaves - 0.014, 2.42 - floor, 0.03, oak[1 + (i % 2)])
    for (const y of [0.42, 1.2, 2.32]) k.box(x, y, 0.014, w / leaves - 0.05, 0.11, 0.02, rail)
    const side = leaves > 1 ? (i ? -1 : 1) : 1
    k.box(x + side * (w / leaves / 2 - 0.13), 1.25, 0.045, 0.028, 0.42, 0.03, '#262a2a')
  }
}

/** Boarded wall behind the piers, the floor of the walk and the way through. */
export function groundFloor(k: Kit) {
  const x = (v: number, side: number) => (side > 0 ? v + H : piers[14] + H - v)
  const court: Bay[] = [
    [-9.54, -9.1, 'boards'],
    [-9.1, -7.2, 'window'],
    [-7.2, -3.87, 'boards'],
    [-3.87, -1.55, 'open'],
    [-1.55, -0.95, 'boards'],
    [-0.95, 0.95, 'window'],
    [0.95, 1.77, 'boards'],
    [1.77, 3.68, 'window'],
    [3.68, 7.2, 'boards'],
    [7.2, 9.1, 'window'],
    [9.1, 9.54, 'boards'],
  ]
  const garden: Bay[] = [
    [9.54, 9.1, 'boards'],
    [9.1, 7.2, 'window'],
    [7.2, 6.4, 'boards'],
    [6.4, 4.48, 'window'],
    [4.48, 3.24, 'boards'],
    [3.24, 2.23, 'door'],
    [2.23, 0.95, 'boards'],
    [0.95, -0.95, 'window'],
    [-0.95, -1.55, 'boards'],
    [-1.55, -3.87, 'open'],
    [-3.87, -7.2, 'boards'],
    [-7.2, -9.1, 'window'],
    [-9.1, -9.54, 'boards'],
  ]
  for (const [side, bays] of [
    [1, court],
    [-1, garden],
  ] as const)
    for (const [from, to, kind] of bays) {
      if (kind === 'open') continue
      facet(k, x(from, side), x(to, side), inner, (w) => {
        if (kind === 'door') oakDoors(k, w, 1)
        else boards(k, w, Math.round(10 * from) + side, kind === 'window' ? 2 : 0)
      })
    }
  // Straight panels follow the curve. A slot of glass faces every pier.
  for (const start of [7, 21])
    for (let i = start; i < start + 7; i++) {
      const w = piers[i + 1] - piers[i]
      const cuts = [0, 0.16, w / 2, w - 0.16, w]
      for (let j = 1; j < cuts.length; j++) {
        const slot = (j === 1 && i > start) || (j === 4 && i < start + 6)
        facet(k, piers[i] + cuts[j - 1], piers[i] + cuts[j], inner, (w) =>
          boards(k, w, i * 9 + j, slot ? 1 : 0)
        )
      }
    }
  sweep(
    k,
    [
      [inner, 2.52],
      [inner, soffit],
    ],
    'glass:#2b3234'
  )
  // The stone kerb carries the piers. Flags lie between it and the oak.
  sweep(
    k,
    [
      [0, -0.4],
      [0, floor],
      [-depth - 0.05, floor],
    ],
    'portland:#ddd0b6'
  )
  sweep(
    k,
    [
      [-depth - 0.05, floor],
      [inner - 0.02, floor],
    ],
    'flags:#c3b8a4',
    0,
    around,
    true
  )
  const reach = R + inner + 0.02,
    west = -3.87,
    east = -1.55
  const quad = (a: Vec, b: Vec, c: Vec, d: Vec, finish: string) => {
    k.tri(a, b, c, finish)
    k.tri(a, c, d, finish)
  }
  quad(
    [west, floor, reach],
    [east, floor, reach],
    [east, floor, -reach],
    [west, floor, -reach],
    'flags:#c3b8a4'
  )
  quad([west, 2.52, -reach], [east, 2.52, -reach], [east, 2.52, reach], [west, 2.52, reach], '#8d745e')
  for (const side of [1, -1])
    k.at(side > 0 ? west : east, 0, 0, (side * Math.PI) / 2, () => {
      if (side > 0) {
        for (const s of [-1, 1]) k.at(s * 2.6, 0, 0, 0, () => boards(k, 2 * (reach - 2.6), 61 + s))
        oakDoors(k, 1.7, 2)
      } else boards(k, 2 * reach, 77)
    })
  // Two small lamps in the soffit of every bay.
  for (let i = 0; i < 28; i++) {
    const [u, , v] = facePoint((piers[i] + piers[i + 1]) / 2, (inner - depth) / 2, 0)
    k.cyl(u, soffit - 0.006, v, 0.085, 0.085, 0.012, '#f7f3e6', 12)
    k.cyl(u, soffit - 0.011, v, 0.052, 0.052, 0.012, '#4a463e', 10)
  }
}

export const stair = { x: 14.85, z: -6.62, radius: 1.73, sides: 54 }
/** Round glass-block stair in three drums, tied to the hall by a glazed link. */
export function stairTower(k: Kit) {
  const { x, z, radius: r, sides: n } = stair
  const drums = [
    [floor, 2.96, 13],
    [3.21, 5.9, 13],
    [6.1, 8.54, 12],
  ]
  const tints = ['glass:#7d8f8a', 'glass:#84958f', 'glass:#788a84', 'glass:#8a9a93']
  k.at(x, 0, z, 0, () => {
    const at = (i: number, y: number, out: number): Vec => {
      const a = (2 * Math.PI * i) / n
      // Straight facets between whole columns of blocks.
      const f = Math.floor(i),
        t = i - f,
        p = (2 * Math.PI * f) / n,
        q = (2 * Math.PI * (f + 1)) / n
      if (!t) return [(r + out) * Math.sin(a), y, (r + out) * Math.cos(a)]
      const s = r + out
      return [
        s * (Math.sin(p) + t * (Math.sin(q) - Math.sin(p))),
        y,
        s * (Math.cos(p) + t * (Math.cos(q) - Math.cos(p))),
      ]
    }
    const quad = (i: number, j: number, y0: number, y1: number, out: number, finish: string) => {
      const a = at(i, y0, out),
        b = at(j, y0, out),
        c = at(j, y1, out),
        d = at(i, y1, out)
      k.tri(a, b, c, finish)
      k.tri(a, c, d, finish)
    }
    // Face angle of the link back to the hall, from +Z towards +X.
    const back = Math.atan2(H - x, -z)
    for (const [y0, y1, rows] of drums) {
      const h = (y1 - y0) / rows
      for (let i = 0; i < n; i++) {
        const a = (2 * Math.PI * (i + 0.5)) / n
        const hidden = Math.cos(a - back) > 0.87
        const post = i % 14 === 6
        quad(i, i + 1, y0, y1, 0, post ? steel : '#cdd0c0')
        if (hidden || post) continue
        for (let j = 0; j < rows; j++)
          quad(
            i + 0.07,
            i + 0.93,
            y0 + (j + 0.07) * h,
            y0 + (j + 0.93) * h,
            0.006,
            tints[(i * 5 + j * 3 + ((i * j) % 7)) % 4]
          )
      }
    }
    const band = (y0: number, y1: number, out: number, finish = steel) =>
      k.cyl(0, (y0 + y1) / 2, 0, r + out, r + out, y1 - y0, finish, 36)
    band(-0.42, floor, 0.05)
    for (const [y0, y1] of [
      [2.96, 3.21],
      [5.9, 6.1],
    ]) {
      band(y0, y1, 0.012)
      band(y0, y0 + 0.05, 0.06)
      band(y1 - 0.05, y1, 0.06)
    }
    band(8.54, 8.68, 0.05)
    band(8.68, 8.8, 0.13)
    k.cyl(0, 8.94, 0, r - 0.45, r + 0.09, 0.28, 'metal:#7c8486', 36)
    k.cyl(0, 9.17, 0, 0.3, r - 0.45, 0.18, 'metal:#838b8d', 36)
    k.cyl(0, 9.27, 0, 0.3, 0.3, 0.03, 'metal:#838b8d', 24)
  })
  // The two doors at each floor open through a narrow steel and glass lobby.
  k.at(H, 0, 0, Math.atan2(x - H, z), () => {
    const near = R - 0.1,
      far = Math.hypot(x - H, z) - 1.42,
      d = far - near,
      m = (near + far) / 2,
      w = 1.86
    for (const s of [-1, 1]) {
      k.box((s * (w - 0.05)) / 2, 4.37, m, 0.03, 8.4, d, 'glass:#46565a')
      for (const z of [R + 0.04, far - 0.22]) k.box((s * w) / 2, 4.3, z, 0.09, 8.8, 0.09, steel)
      for (const y of [1.2, 4.3, 7.2]) k.box((s * w) / 2, y, m, 0.06, 0.05, d, steel)
    }
    for (const [y, h] of [
      [0.02, 0.44],
      [3.08, 0.3],
      [6, 0.3],
      [8.62, 0.24],
    ])
      k.box(0, y, m, w + 0.1, h, d, steel)
  })
}
