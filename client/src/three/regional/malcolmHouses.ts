import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { sashWindow, type SashLights } from '../blocks/sashWindow'
import { foundationLevel } from '../foundations'
import { terrain, type Kit } from '../kit'
import { length, roadWidth, yawOf } from '../streetPlan'
import { jesusFront, laneDoors, malcolmDoor, malcolmEdge, malcolmFront, passageGate } from './jesusLanePlan'
import { localFootway } from './roadSection'
import { brickFace, pier, pitch, side, type Hole, type Point } from './westcottStone'

// Two-storey houses of the 1840s with a slate mansard, in Malcolm Street and
// at 35 to 37 Jesus Lane. Openings on Malcolm Street repeat the dimensions
// of the central half of the terrace in ../MalcolmStreet.ts.
// https://historicengland.org.uk/listing/the-list/list-entry/1347815
// https://historicengland.org.uk/listing/the-list/list-entry/1099938
// https://www.greatercambridgeplanning.org/media/mvcnbknb/malcolm-street.pdf
const lime = '#efeadd',
  stone = 'portland:#ccc3ad',
  // The central mansards use a darker grey. Photographs show weathered slates.
  slate = 'slate:#8a8a93',
  tiles = 'slate:#9b9b9f',
  iron = 'metal:#292829',
  brass = 'metal:#cbab66',
  lead = '#686a6d',
  zinc = '#8b8f94',
  area = 'matte:#45423d',
  white = 'paintedStock:#ebe8dc',
  worn = 'stone:#9c9587'
const gault = ['stock:#cec2a8', 'stock:#bcb5a4', 'stock:#c6bca9']
const both = [-1, 1]

type End = 'party' | 'gable'
type Finish = string | undefined
type Plan = {
  w: number
  d: number
  tint: string
  base: number
  /** Distance behind the street wall and height, from the front to the yard. */
  profile: Vec2[]
  /** Roof finish between each pair of points. */
  finishes: Finish[]
  local: (p: Vec2) => Vec2
  /** Height of the pavement or yard over the floor datum. */
  ground: (x: number, z: number) => number
  /** Point on the roof, by side and distance behind the front. */
  roof: (s: number, q: number, y: number) => Point
}

// The mapped houses are very nearly rectangular. Keep their true corners so
// each party line meets the neighbour, and work in the frame of the front.
function plan(
  k: Kit,
  b: Feature,
  front: number,
  paint: (p: Omit<Plan, 'tint' | 'profile' | 'finishes'>) => void
) {
  const ring = [0, 1, 2, 3].map((i) => b.points[(front + i) % 4])
  const [A, B] = ring
  const x = (A[0] + B[0]) / 2,
    z = (A[1] + B[1]) / 2,
    yaw = yawOf(A, B)
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw)
  const local = ([u, v]: Vec2): Vec2 => [(u - x) * cos - (v - z) * sin, (u - x) * sin + (v - z) * cos]
  const level = foundationLevel(b)
  const ground = (u: number, v: number) =>
    k.scope === 'building' ? 0 : terrainHeight(x + u * cos + v * sin, z - u * sin + v * cos) - level
  const [a, c, e, f] = ring.map(local)
  const w = length(A, B),
    d = -(e[1] + f[1]) / 2
  const base =
    Math.min(...[-1, 0, 1].flatMap((s) => [ground((s * w) / 2, 0.1), ground((s * w) / 2, -d)])) - 0.15
  const roof = (s: number, q: number, y: number): Point => {
    const [p, r] = s < 0 ? [a, f] : [c, e]
    return [p[0] + ((r[0] - p[0]) * q) / d, y, p[1] + ((r[1] - p[1]) * q) / d]
  }
  k.at(x, 0, z, yaw, () => paint({ w, d, base, local, ground, roof }))
}

type Shell = {
  left: End
  right: End
  front: Hole[]
  rear: Hole[]
  /** Openings in an exposed gable, measured from the middle of the wall. */
  gable?: Hole[]
}

function shell(k: Kit, p: Plan, { left, right, front, rear, gable = [] }: Shell) {
  const { d, base, profile, tint, roof } = p
  const corner = (s: number, q: number): Vec2 => {
    const [x, , z] = roof(s, q, 0)
    return [x, z]
  }
  const [a, b, c, e] = [corner(-1, 0), corner(1, 0), corner(1, d), corner(-1, d)]
  const flat = (u: Vec2, v: Vec2, top: number, holes: Hole[]) =>
    side(k, u, v, (w) =>
      brickFace(
        k,
        -w / 2,
        w / 2,
        base,
        [
          [w / 2, top],
          [-w / 2, top],
        ],
        holes,
        tint
      )
    )
  // A party wall stops just below the slates.
  const under = (end: End) => (end === 'gable' ? profile : profile.map(([q, y]): Vec2 => [q, y - 0.04]))
  flat(a, b, profile[0][1], front)
  flat(c, e, profile[profile.length - 1][1], rear)
  side(k, b, c, (w) => {
    const sky = under(right)
      .map(([q, y]): Vec2 => [q - w / 2, y])
      .reverse()
    brickFace(k, -w / 2, w / 2, base, sky, right === 'gable' ? gable : [], tint)
  })
  side(k, e, a, (w) => {
    const sky = under(left).map(([q, y]): Vec2 => [w / 2 - q, y])
    brickFace(k, -w / 2, w / 2, base, sky, left === 'gable' ? gable : [], tint)
  })
  // The slates run a little past an exposed gable, under a lead edge.
  const out = (s: number, q: number, y: number): Point => {
    const v = roof(s, q, y)
    if ((s < 0 ? left : right) === 'gable') v[0] += s * 0.045
    return v
  }
  for (let i = 1; i < profile.length; i++) {
    const finish = p.finishes[i - 1]
    if (!finish) continue
    const [q, y] = profile[i - 1],
      [r, v] = profile[i]
    pitch(k, [out(-1, q, y), out(1, q, y), out(1, r, v), out(-1, r, v)], finish)
    if (!finish.startsWith('slate')) continue
    for (const s of both)
      if ((s < 0 ? left : right) === 'gable') k.rod(...out(s, q, y), ...out(s, r, v), 0.035, lead, 5)
  }
  // Lead rolls cover the ridge and the two changes of slope.
  const seams = profile.filter(
    (_, i) => p.finishes[i - 1]?.startsWith('slate') && p.finishes[i]?.startsWith('slate')
  )
  for (const [q, y] of seams) k.rod(...out(-1, q, y + 0.012), ...out(1, q, y + 0.012), 0.05, lead, 6)
}

type Sash = { x: number; y: number; w: number; h: number; lights?: SashLights }
const hole = ({ x, y, w, h }: Sash): Hole => ({
  x,
  w: w + 0.11,
  sill: y - h / 2 - 0.04,
  head: y + h / 2 + 0.05,
})

// White reveals frame a sash set well back in the brick.
function sash(k: Kit, { x, y, w, h, lights = 3 }: Sash, ledge = true) {
  for (const s of both) k.box(x + s * (w / 2 + 0.028), y, -0.062, 0.056, h + 0.09, 0.148, lime)
  k.box(x, y + h / 2 + 0.025, -0.062, w + 0.01, 0.05, 0.146, lime)
  sashWindow(k, x, y, -0.135, w, h, lights, lime)
  if (ledge) k.box(x, y - h / 2 - 0.086, 0.036, w + 0.271, 0.127, 0.357, stone)
}

/** Low iron guard standing on the sill of an upper window. */
function guard(k: Kit, x: number, sill: number, w: number, high: number) {
  const z = 0.2
  for (const y of [0.05, high]) {
    k.box(x, sill + y, z, w, 0.024, 0.024, iron)
    for (const s of both) k.box(x + (s * w) / 2, sill + y, z / 2, 0.022, 0.022, z, iron)
  }
  const n = Math.round(w / 0.2)
  for (let i = 0; i <= n; i++) k.box(x + (i / n - 0.5) * w, sill + high / 2 + 0.02, z, 0.014, high, 0.014, iron)
  // Crossed bars stand in for the cast scrolls.
  const cells = 6,
    run = w / cells,
    tall = high - 0.1
  for (let i = 0; i < cells; i++)
    for (const s of both) {
      const u = x + ((i + 0.5) / cells - 0.5) * w,
        long = Math.hypot(run, tall)
      k.box(u, sill + high / 2 + 0.025, z, long, 0.016, 0.012, iron, 0, 0, s * Math.atan2(tall, run))
    }
}

// Railings follow the pavement on a stone kerb. The strip behind them is
// darker, where the open basement area lies in front of the real houses.
function railing(k: Kit, p: Plan, from: number, to: number, z: number, step: number, brick = false) {
  const span = to - from
  if (span < 0.2) return
  const a = p.ground(from, z),
    b = p.ground(to, z)
  const roll = Math.atan2(b - a, span),
    run = Math.hypot(b - a, span)
  const at = (t: number) => a + (b - a) * t
  const x = (from + to) / 2,
    y = at(0.5)
  const high = 1.09
  k.box(x, y - 0.04, z, run, brick ? 0.28 : 0.36, 0.172, brick ? p.tint : stone, 0, 0, roll)
  if (brick) k.box(x, y + 0.13, z, run, 0.07, 0.25, worn, 0, 0, roll)
  k.box(x, y - 0.09, z / 2 - 0.04, run, 0.26, z - 0.09, area, 0, 0, roll)
  for (const v of [0.36, high]) k.box(x, y + v, z, run, 0.036, 0.046, iron, 0, 0, roll)
  const n = Math.max(2, Math.round(span / step))
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      u = from + span * t,
      v = at(t)
    const main = i === 0 || i === n || (n > 9 && i === Math.floor(n / 2))
    const d = main ? 0.05 : 0.02
    k.box(u, v + 0.66, z, d, 1.02, d, iron)
    if (main) {
      k.ball(u, v + 1.25, z, 0.04, 0.066, 0.04, iron)
      k.cyl(u, v + 1.175, z, 0.04, 0.026, 0.04, iron, 6)
    } else k.cyl(u, v + 1.21, z, 0, 0.022, 0.09, iron, 4)
  }
}

/** Stone steps from the door down to the pavement, between iron handrails. */
function steps(k: Kit, p: Plan, x: number, top: number, w: number, z: number, tread: number) {
  const foot = p.ground(x, 0.9)
  const n = Math.max(2, Math.round((top - foot) / 0.168)),
    rise = (top - foot) / n
  for (let i = 0; i < n; i++) {
    const y = top - i * rise,
      near = i ? 0.12 + (i - 1) * tread : -0.24,
      far = 0.12 + i * tread
    k.box(x, (y + foot - 0.2) / 2, (near + far) / 2, w - 0.03, y - foot + 0.2 - 0.05, far - near, worn)
    k.box(x, y - 0.03, (near + far) / 2 + 0.012, w, 0.06, far - near + 0.024, stone)
  }
  const end = 0.12 + (n - 1) * tread
  for (const s of both) {
    const u = x + s * (w / 2 + 0.035)
    const low = p.ground(u, z) + 1.09
    k.rod(u, low, z, u, top + 0.92, 0.02, 0.02, iron, 6)
    for (let i = 1; i < 4; i++) {
      const t = i / 4,
        y = low + (top + 0.92 - low) * (1 - t),
        v = z * t
      const under = top - Math.max(0, Math.ceil((v - 0.12) / tread)) * rise
      k.cyl(u, (y + under) / 2, v, 0.011, 0.011, y - under, iron, 5)
    }
  }
  return end
}

const panel = (k: Kit, x: number, y: number, z: number, w: number, h: number, paint: string, line: string) => {
  k.box(x, y, z, w, h, 0.02, line)
  k.box(x, y, z + 0.012, w - 0.055, h - 0.055, 0.03, paint)
}

type Dormer = { x: number; low: number; high: number; w: number; lights: SashLights }
/** Lead-roofed box with zinc cheeks, running back into the slates. */
function dormer(k: Kit, { x, low, high, w, lights }: Dormer, front: number, back: number, turn = false) {
  const paint = () => {
    const y = (low + high) / 2,
      h = high - low
    k.box(x, y, (back - 0.03) / 2, w, h, -back - 0.03, zinc)
    k.box(x, high + 0.03, (back + 0.04) / 2, w + 0.08, 0.06, 0.04 - back + 0.02, lead)
    for (const s of both) k.box(x + s * (w / 2 - 0.055), y, -0.012, 0.11, h, 0.05, lime)
    for (const s of both) k.box(x, y + s * (h / 2 - 0.05), -0.012, w - 0.21, 0.1, 0.05, lime)
    sashWindow(k, x, y, -0.052, w - 0.2, h - 0.18, lights, lime)
  }
  if (turn) k.at(0, 0, front, Math.PI, paint)
  else k.at(0, 0, front, 0, paint)
}

/** Brick stack along a party line, with oversailing courses and tall pots. */
function flue(k: Kit, p: Plan, at: number, q: number, d: number, top: number, count: number, end: boolean) {
  const { profile, tint } = p
  const slates = (u: number) => {
    const i = profile.findIndex(([v]) => v >= u)
    const [[a, y], [b, z]] = [profile[i - 1], profile[i]]
    return y + ((z - y) * (u - a)) / (b - a)
  }
  // An end stack grows out of the gable, just clear of its brick face.
  const w = 0.47,
    z = -q,
    x = at * (p.w / 2 - (end ? w / 2 - 0.012 : 0))
  const [near, far] = [slates(q - d / 2), slates(q + d / 2)]
  pier(k, x, z, w, d, Math.min(near, far) - 0.3, top - 0.1, tint)
  pier(k, x, z, w + 0.08, d + 0.08, top - 0.34, top - 0.2, tint)
  pier(k, x, z, w + 0.13, d + 0.13, top - 0.2, top, tint)
  for (const [y, s] of [
    [near, 1],
    [far, -1],
  ])
    k.box(
      x - (end ? at * 0.03 : 0),
      y + 0.05,
      z + s * (d / 2 + 0.01),
      w + (end ? -0.02 : 0.05),
      0.2,
      0.05,
      lead
    )
  k.box(x, top + 0.02, z, w - 0.02, 0.05, d - 0.02, '#8d877b')
  const gap = (d - 0.34) / (count - 1)
  for (let i = 0; i < count; i++) {
    const v = z + (i - (count - 1) / 2) * gap,
      tone = i % 3 === 1 ? '#a9563c' : '#b8603f'
    k.cyl(x, top + 0.28, v, 0.098, 0.12, 0.5, tone, 10)
    k.cyl(x, top + 0.5, v, 0.122, 0.122, 0.08, tone, 10)
    k.cyl(x, top + 0.545, v, 0.082, 0.082, 0.012, '#2c2522', 10)
  }
}

function downpipe(k: Kit, x: number, low: number, high: number, z: number, hopper = false) {
  k.cyl(x, (low + high) / 2, z, 0.053, 0.053, high - low, iron, 8)
  for (let y = high - 1.9; y > low + 0.4; y -= 1.9) k.box(x, y, z - 0.02, 0.17, 0.07, 0.13, iron)
  if (!hopper) return
  k.box(x, high + 0.02, z, 0.3, 0.17, 0.24, iron)
  k.box(x, high - 0.12, z - 0.01, 0.2, 0.14, 0.17, iron)
}

/** A garden wall that follows the fall of the pavement along a chain of points. */
function gardenWall(k: Kit, p: Plan, line: Vec2[], high: number, tint: string) {
  const thick = 0.24
  let start = 0
  line.slice(1).forEach((b, j) => {
    const a = line[j],
      w = length(a, b),
      n = Math.ceil(w / 1.5),
      from = start + w / 2
    const at = (t: number) => p.ground(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    start += w
    side(k, a, b, () => {
      const face = (q: Point[], uv: (r: Point) => Vec2) => {
        k.tri(q[0], q[1], q[2], tint, [q[0], q[1], q[2]].map(uv))
        k.tri(q[0], q[2], q[3], tint, [q[0], q[2], q[3]].map(uv))
      }
      const flat = (r: Point): Vec2 => [r[0] + from, r[1]]
      for (let i = 0; i < n; i++) {
        const x = (i / n - 0.5) * w,
          u = ((i + 1) / n - 0.5) * w,
          y = at(i / n),
          v = at((i + 1) / n)
        for (const s of both) {
          const z = (s * thick) / 2
          const q: Point[] = [
            [x, y - 0.3, z],
            [u, v - 0.3, z],
            [u, v + high, z],
            [x, y + high, z],
          ]
          face(s > 0 ? q : [q[1], q[0], q[3], q[2]], flat)
        }
        const run = Math.hypot(u - x, v - y) + 0.01
        k.box(
          (x + u) / 2,
          (y + v) / 2 + high + 0.04,
          0,
          run,
          0.1,
          thick + 0.06,
          tint,
          0,
          0,
          Math.atan2(v - y, u - x)
        )
      }
      // Close the two free ends.
      for (const s of both) {
        if (s < 0 ? j : j < line.length - 2) continue
        const x = (s * w) / 2,
          y = at(s < 0 ? 0 : 1),
          z = (s * thick) / 2
        face(
          [
            [x, y - 0.3, z],
            [x, y - 0.3, -z],
            [x, y + high, -z],
            [x, y + high, z],
          ],
          (r) => [r[2], r[1]]
        )
      }
    })
  })
}

export type MalcolmHouse = {
  number: number
  /** Raises every opening and the cornice to the level line of the terrace. */
  shift: number
  /** Break of slope and ridge over this house's own floor datum. */
  slope: number
  ridge: number
  gable?: 'left' | 'right'
  /** Side of each stack and its number of pots. */
  stacks: ['left' | 'right', number][]
}

/** Cornice of the central houses, above their floor datum. */
export const cornice = 6.894
const lean = 0.62

export function malcolmHouse(k: Kit, b: Feature, house: MalcolmHouse) {
  const { number: n, shift, slope, ridge, gable, stacks } = house
  if (b.points.length !== 4) return false
  // The even side faces east, with its street wall second in the outline.
  const front = malcolmEdge(n)
  plan(k, b, front, (part) => {
    const { w, d } = part
    const trim = cornice + shift,
      rear = trim - 0.12,
      tint = gault[n % 3]
    const profile: Vec2[] = [
      [0, trim],
      [0.1, trim + 0.02],
      [lean, slope],
      [d / 2, ridge],
      [d - lean, slope],
      [d, rear],
    ]
    const p: Plan = { ...part, tint, profile, finishes: [lead, slate, tiles, tiles, slate] }
    const door = malcolmDoor(w),
      sitting = w / 4
    const threshold = 0.477 + shift,
      pave = p.ground(sitting, 0.4)
    const upper: Sash[] = [door, sitting].map((x) => ({ x, y: 5.104 + shift, w: 1.238, h: 1.891 }))
    const lower: Sash = { x: sitting, y: 2.322 + shift, w: 1.256, h: 2.052 }
    const head = threshold - 0.07,
      foot = Math.max(pave + 0.05, head - 0.62)
    const light: Sash = { x: sitting, y: (head + foot) / 2, w: 1.202, h: head - foot, lights: 2 }
    const way: Hole = { x: door, w: 1.373, sill: threshold - 0.02, head: 3.43 + shift }
    const back: Sash[] = [
      ...both.map((s) => ({ x: s * 1.45, y: 5.05 + shift, w: 0.94, h: 1.52 })),
      { x: 1.35, y: 2.45 + shift, w: 1.06, h: 1.7 },
    ]
    const yard = Math.max(p.ground(-1.4, -d - 0.1), 0.02)
    const exit: Hole = { x: -1.4, w: 0.98, sill: yard, head: yard + 2.16 }
    // Only the two gables facing Jesus Lane are known to have a window.
    const north = n === 1 || n === 29
    const attic: Sash = { x: gable === 'left' ? -0.9 : 0.9, y: 5.3 + shift, w: 0.62, h: 0.86, lights: 2 }
    const ends = {
      left: gable === 'left' ? 'gable' : 'party',
      right: gable === 'right' ? 'gable' : 'party',
    } as const
    shell(k, p, {
      ...ends,
      front: [...upper, lower, light].map(hole).concat(way),
      rear: [...back.map(hole), exit],
      gable: north ? [hole(attic)] : [],
    })

    // White basement wall below the line of the ground floor.
    for (const [u, v] of [
      [-w / 2, door - 0.69],
      [door + 0.69, sitting - light.w / 2 - 0.055],
      [sitting + light.w / 2 + 0.055, w / 2],
    ])
      k.box((u + v) / 2, (p.base + threshold) / 2, 0.012, v - u, threshold - p.base, 0.03, white)
    k.box(sitting, (threshold + head + 0.05) / 2, 0.012, light.w + 0.11, threshold - head - 0.05, 0.03, white)
    if (foot - 0.04 > p.base)
      k.box(sitting, (p.base + foot - 0.04) / 2, 0.012, light.w + 0.11, foot - 0.04 - p.base, 0.03, white)
    sash(k, light, false)
    for (const o of upper) {
      sash(k, o)
      guard(k, o.x, o.y - o.h / 2 - 0.02, 1.22, 0.3)
    }
    sash(k, lower)

    // Entablature: two stone courses with brick dentils between them.
    const reach = ends.right === 'gable' ? 0.17 : 0,
      start = ends.left === 'gable' ? 0.17 : 0
    for (const y of [trim - 0.393, trim - 0.034])
      k.box((reach - start) / 2, y, 0.119, w + reach + start, 0.135, 0.424, stone)
    for (let i = 0; i < 18; i++)
      k.box(w * ((i + 0.5) / 18 - 0.5), trim - 0.173, 0.12, 0.151, 0.15, 0.293, 'stock:#afa08a')

    // Four-panel door under a rectangular fanlight, back between white reveals.
    const y = shift,
      paint = '#a2a78f',
      line = '#7d826e'
    for (const s of both) k.box(door + s * 0.623, 1.948 + y, -0.085, 0.128, 2.961, 0.26, lime)
    k.box(door, 3.39 + y, -0.085, 1.13, 0.08, 0.26, lime)
    k.box(door, 1.678 + y, -0.17, 1.117, 2.403, 0.061, paint)
    k.box(door, 2.92 + y, -0.13, 1.12, 0.085, 0.1, lime)
    k.box(door, 3.157 + y, -0.17, 1.122, 0.398, 0.053, 'glass:#475362')
    for (const s of both) {
      k.box(door + s * 0.19, 3.157 + y, -0.135, 0.025, 0.41, 0.036, lime)
      panel(k, door + s * 0.252, 1.023 + y, -0.137, 0.425, 0.86, paint, line)
      panel(k, door + s * 0.252, 2.193 + y, -0.137, 0.425, 0.86, paint, line)
    }
    k.box(door, 1.618 + y, -0.118, 0.281, 0.069, 0.04, brass)
    k.ball(door + 0.475, 1.524 + y, -0.095, 0.046, 0.046, 0.044, brass)
    k.sign(door, 2.71 + y, -0.13, 0.267, 0.12, String(n), 'transparent', '#ead8a6', 0, { height: 0.92 })

    const { rail, gap } = malcolmFront
    steps(k, p, door, threshold - 0.01, 1.3, rail, 0.17)
    railing(k, p, door + gap, w / 2, rail, 0.155)
    railing(k, p, -w / 2, door - gap, rail, 0.155)
    downpipe(k, w / 2 - 0.111, p.ground(w / 2, 0.2) - 0.05, trim - 0.46, 0.1)

    for (const s of both) {
      const c = trim + 1.083
      dormer(k, { x: (s * w) / 4, low: c - 0.711, high: c + 0.711, w: 1.18, lights: 2 }, -0.06, -0.62)
      dormer(k, { x: s * 1.4, low: c - 0.6, high: c + 0.6, w: 1, lights: 2 }, -d + 0.02, -0.72, true)
    }
    side(k, corner(p, 1), corner(p, -1), (v) => {
      for (const o of back) sash(k, o)
      plainDoor(k, exit, '#5d6a5b')
      k.box(0, rear + 0.01, 0.06, v, 0.12, 0.13, iron)
      downpipe(k, v / 2 - 0.12, yard - 0.1, rear, 0.09)
    })
    if (gable && north) {
      const [a, c] = gable === 'left' ? [corner(p, -1), [-w / 2, 0]] : [[w / 2, 0], corner(p, 1)]
      side(k, a as Vec2, c as Vec2, () => sash(k, attic))
    }
    for (const [at, pots] of stacks) {
      const s = at === 'left' ? -1 : 1
      const end = gable === at || (n === 6 && s < 0) || (n === 25 && s > 0)
      flue(k, p, s, 2.65, 1 + pots * 0.2, ridge + 0.5, pots, end)
    }
    if (n === passageGate.house) gate(k, p)
  })
  return true
}

const corner = ({ roof, d }: Plan, s: number): Vec2 => {
  const [x, , z] = roof(s, d, 0)
  return [x, z]
}

function plainDoor(k: Kit, { x, w, sill, head }: Hole, paint: string) {
  const h = head - sill,
    y = (sill + head) / 2
  for (const s of both) k.box(x + s * (w / 2 - 0.04), y, -0.06, 0.08, h, 0.14, lime)
  k.box(x, head - 0.04, -0.06, w - 0.16, 0.08, 0.14, lime)
  k.box(x, y - 0.04, -0.12, w - 0.16, h - 0.08, 0.05, paint)
  for (const s of both)
    for (const t of both) panel(k, x + s * 0.19, y + t * 0.48, -0.1, 0.3, 0.76, paint, '#4b564a')
  k.box(x, sill - 0.06, 0.05, w + 0.1, 0.12, 0.4, worn)
}

/** Recessed plank gate across the way between Nos 25 and 26. */
function gate(k: Kit, p: Plan) {
  if (k.scope === 'building') return
  const { wide, back } = passageGate,
    x = -(p.w + wide) / 2,
    z = -back,
    g = p.ground(x, z)
  k.box(x, g + 1, z, wide + 0.06, 2.1, 0.06, '#9fa48f')
  for (let i = 1; i < 14; i++) k.box(x + (i / 14 - 0.5) * wide, g + 1, z + 0.033, 0.014, 2.08, 0.012, '#797e6c')
  for (const s of both) k.box(x + s * (wide / 2 - 0.06), g + 1.05, z + 0.02, 0.12, 2.24, 0.14, '#9fa48f')
  k.box(x, g + 2.1, z, wide + 0.06, 0.12, 0.16, '#9fa48f')
  k.box(x, g + 1, z + 0.04, 0.03, 2.06, 0.02, '#5f6455')
}

export type JesusHouse = {
  number: number
  /** Window axis, from the left corner of the front. */
  sitting: number
  dormers: [number, number]
  gable?: 'left' | 'right'
  stack?: 'left' | 'right'
  guards?: boolean
  downpipe?: number
  /** Map points along a garden wall. */
  garden?: Vec2[]
}

/** Floor datum shared by 35 to 37 Jesus Lane, in metres above sea level. */
export const jesusDatum = 3.29

// Scaled from one square view of all three fronts with a known lens.
// https://commons.wikimedia.org/wiki/File:35-37_Jesus_Lane,_Cambridge.jpg
export function jesusHouse(k: Kit, b: Feature, house: JesusHouse) {
  if (b.points.length !== 4) return false
  const { number: n, gable } = house
  const lift = jesusDatum - foundationLevel(b)
  plan(k, b, 1, (part) => {
    const { w, d } = part
    const up = (y: number) => y + lift
    const tint = gault[1],
      pale = 'stock:#cbc3b1'
    const profile: Vec2[] = [
      [0, up(7.54)],
      [0.24, up(7.54)],
      [0.27, up(7.46)],
      [1, up(8.58)],
      [d / 2, up(10.5)],
      [d - 0.62, up(8.2)],
      [d, up(6.9)],
    ]
    const p: Plan = { ...part, tint, profile, finishes: [tint, lead, slate, tiles, tiles, slate] }
    const door = laneDoors[b.id as keyof typeof laneDoors] - w / 2,
      sitting = house.sitting - w / 2
    const upper: Sash[] = [door, sitting].map((x) => ({ x, y: up(5.12), w: 1.02, h: 1.68 }))
    const lower: Sash = { x: sitting, y: up(2.175), w: 1.1, h: 1.94 }
    const light: Sash = { x: Math.min(sitting + 0.46, w / 2 - 0.7), y: up(0.2), w: 1.04, h: 0.34, lights: 2 }
    const spring = 2.72,
      radius = 0.605
    const way: Hole = { x: door, w: 2 * radius, sill: up(0.6), head: up(spring + radius) }
    const back: Sash[] = [
      ...both.map((s) => ({ x: s * 1.6, y: up(5.1), w: 0.98, h: 1.56 })),
      { x: 1.5, y: up(2.3), w: 1.1, h: 1.74 },
    ]
    const exit: Hole = { x: -1.5, w: 0.98, sill: up(0.12), head: up(2.3) }
    const ends = {
      left: gable === 'left' ? 'gable' : 'party',
      right: gable === 'right' ? 'gable' : 'party',
    } as const
    shell(k, p, {
      ...ends,
      front: [...upper, lower, light].map(hole).concat(way),
      rear: [...back.map(hole), exit],
    })
    for (const o of upper) {
      sash(k, o)
      flatArch(k, o, pale)
      if (house.guards) guard(k, o.x, o.y - o.h / 2 - 0.02, 1.16, 0.16)
    }
    sash(k, lower)
    flatArch(k, lower, pale)
    sash(k, light, false)
    for (const x of [door + 1.17, sitting + 1.5])
      if (x < w / 2 - 0.2) k.box(x, up(0.42), 0.006, 0.17, 0.11, 0.02, '#1d1c1b')

    // Pale moulding under a lead flashing, then plain brick up to the parapet.
    const over = 0.09,
      l = ends.left === 'gable' ? over : 0,
      r = ends.right === 'gable' ? over : 0
    const course = (y: number, h: number, out: number, tone: string) =>
      k.box((r - l) / 2, up(y), out / 2 - 0.05, w + l + r, h, out + 0.1, tone)
    course(6.68, 0.1, 0.035, 'stone:#c6b69e')
    course(6.76, 0.07, 0.075, 'stone:#c6b69e')
    course(6.815, 0.045, 0.1, '#7e858d')
    pitch(
      k,
      [
        [-w / 2, up(7.3), -0.24],
        [w / 2, up(7.3), -0.24],
        [w / 2, up(7.54), -0.24],
        [-w / 2, up(7.54), -0.24],
      ],
      tint
    )

    forecourt(k, p, ends.left === 'gable' ? 0.35 : 0, ends.right === 'gable' ? 0.5 : 0)
    archedDoor(k, door, up, spring, radius, n, tint, pale)
    const { rail, gap } = jesusFront
    steps(k, p, door, up(0.64), 1.16, rail, 0.265)
    railing(k, p, door + gap, w / 2 + (ends.right === 'gable' ? 0.02 : 0), rail, 0.13, true)
    railing(k, p, -w / 2, door - gap, rail, 0.13, true)
    if (house.downpipe)
      downpipe(k, house.downpipe - w / 2, p.ground(house.downpipe - w / 2, 0.1) - 0.05, up(6.72), 0.1, true)

    for (const x of house.dormers)
      dormer(k, { x: x - w / 2, low: up(7.5), high: up(8.68), w: 0.93, lights: 2 }, -0.34, -0.95)
    dormer(k, { x: 0, low: up(6.98), high: up(8.12), w: 0.93, lights: 2 }, -d + 0.05, -0.68, true)
    side(k, corner(p, 1), corner(p, -1), (v) => {
      for (const o of back) sash(k, o)
      plainDoor(k, exit, '#22336b')
      k.box(0, up(6.91), 0.06, v, 0.12, 0.13, iron)
      downpipe(k, v / 2 - 0.12, p.base, up(6.9), 0.09)
    })
    if (house.stack) {
      const s = house.stack === 'left' ? -1 : 1
      flue(k, p, s, 3.65, 2.45, up(10.95), 7, gable === house.stack)
    }
    if (house.garden && k.scope !== 'building')
      gardenWall(k, p, house.garden.map(p.local), 2.25, 'stock:#efe2bd')
  })
  return true
}

// The pavement reaches the railings here. Fill the strip between the kerb
// and the generated footway with flags at the same level.
function forecourt(k: Kit, p: Plan, left: number, right: number) {
  const road = region.roads.find(({ id }) => id === 'w3986774')
  if (!road || k.scope === 'building') return
  const [a, b] = road.points.slice(0, 2).map(p.local)
  const slope = (b[1] - a[1]) / (b[0] - a[0]),
    edge = (roadWidth(road) / 2 + localFootway) * Math.hypot(1, slope)
  const from = -p.w / 2 - left,
    to = p.w / 2 + right
  const far = (x: number) => a[1] + slope * (x - a[0]) - edge + 0.12
  const q: Point[] = [
    [from, -0.041, 0.9],
    [from, -0.041, far(from)],
    [to, -0.041, far(to)],
    [to, -0.041, 0.9],
  ]
  if (Math.min(far(from), far(to)) < 1.1) return
  terrain(k, () => {
    k.tri(q[0], q[1], q[2], 'flags:#d1c6b3')
    k.tri(q[0], q[2], q[3], 'flags:#d1c6b3')
  })
}

/** Gauged bricks over a window, splayed at both ends. */
function flatArch(k: Kit, { x, y, w, h }: Sash, tint: string) {
  const low = y + h / 2 + 0.055,
    high = low + 0.29,
    a = w / 2 + 0.06,
    b = a + 0.16,
    z = 0.006
  const p: Point[] = [
    [x - a, low, z],
    [x + a, low, z],
    [x + b, high, z],
    [x - b, high, z],
  ]
  // Bricks on end: turn the bond through a right angle.
  const uv = (q: Point): Vec2 => [q[1], q[0]]
  k.tri(p[0], p[1], p[2], tint, [p[0], p[1], p[2]].map(uv))
  k.tri(p[0], p[2], p[3], tint, [p[0], p[2], p[3]].map(uv))
}

function archedDoor(
  k: Kit,
  x: number,
  up: (y: number) => number,
  spring: number,
  radius: number,
  n: number,
  tint: string,
  pale: string
) {
  const top = up(spring),
    foot = up(0.6),
    deep = -0.24,
    parts = 14
  const at = (r: number, i: number, z: number): Point => {
    const t = Math.PI * (1 - i / parts)
    return [x + r * Math.cos(t), top + r * Math.sin(t), z]
  }
  // A flat ring, from the inner radius to the outer, facing the street.
  const ring = (a: number, b: number, z: number, finish: string) => {
    for (let i = 0; i < parts; i++) {
      const q = [at(a, i, z), at(a, i + 1, z), at(b, i + 1, z), at(b, i, z)]
      const arc = (Math.PI * (a + b)) / 2 / parts
      const uv: Vec2[] = [
        [a, i * arc],
        [a, (i + 1) * arc],
        [b, (i + 1) * arc],
        [b, i * arc],
      ]
      k.tri(q[0], q[1], q[2], finish, [uv[0], uv[1], uv[2]])
      k.tri(q[0], q[2], q[3], finish, [uv[0], uv[2], uv[3]])
    }
  }
  for (let i = 0; i < parts; i++) {
    const a = at(radius, i, 0),
      b = at(radius, i + 1, 0)
    // Brick spandrels fill the square opening left above the arch.
    const c: Point = [x + (i < parts / 2 ? -radius : radius), top + radius, 0]
    k.tri(a, b, c, tint)
    // Soffit of the recess.
    const e = at(radius, i, deep),
      f = at(radius, i + 1, deep)
    const u = (i * Math.PI * radius) / parts,
      v = ((i + 1) * Math.PI * radius) / parts
    k.tri(a, e, f, tint, [
      [0, u],
      [0.24, u],
      [0.24, v],
    ])
    k.tri(a, f, b, tint, [
      [0, u],
      [0.24, v],
      [0, v],
    ])
  }
  ring(radius + 0.004, radius + 0.33, 0.007, pale)
  for (const s of both) {
    const j = x + s * radius
    const p: Point[] = [
      [j, foot, 0],
      [j, foot, deep],
      [j, top, deep],
      [j, top, 0],
    ]
    const q = s < 0 ? p : [p[1], p[0], p[3], p[2]]
    const uv = (r: Point): Vec2 => [r[2], r[1]]
    k.tri(q[0], q[1], q[2], tint, [q[0], q[1], q[2]].map(uv))
    k.tri(q[0], q[2], q[3], tint, [q[0], q[2], q[3]].map(uv))
    k.box(x + s * 0.735, top - 0.07, 0.01, 0.27, 0.14, 0.1, 'stone:#d9cdb6')
    // The recess carries on past the white frame.
    pier(k, x + s * 0.55, deep - 0.05, 0.13, 0.1, foot, top, tint)
    k.box(x + s * 0.462, (foot + top) / 2, deep + 0.03, 0.06, top - foot, 0.09, lime)
  }
  ring(0.485, radius, deep, tint)
  ring(0.425, 0.492, deep + 0.05, lime)
  // Radiating glazing bars around a scalloped hub.
  const pane: Point = [x, top, deep + 0.02]
  for (let i = 0; i < parts; i++)
    k.tri(pane, at(0.45, i + 1, deep + 0.02), at(0.45, i, deep + 0.02), 'glass:#39434d')
  ring(0.13, 0.16, deep + 0.035, lime)
  for (let i = 1; i < 9; i++) {
    const t = (i * Math.PI) / 9
    k.box(x + 0.29 * Math.cos(t), top + 0.29 * Math.sin(t), deep + 0.035, 0.28, 0.018, 0.026, lime, 0, 0, t)
  }
  k.box(x, top - 0.055, deep + 0.045, 0.98, 0.13, 0.1, lime)
  k.sign(x, top - 0.06, deep + 0.098, 0.2, 0.095, String(n), 'transparent', '#33312c', 0, { height: 0.9 })
  const paint = '#22336b',
    line = '#141f47',
    face = deep + 0.02
  const low = up(0.64),
    high = top - 0.12
  k.box(x, (low + high) / 2, face, 0.87, high - low, 0.05, paint)
  for (const s of both) {
    panel(k, x + s * 0.2, high - 0.1 - 0.45, face + 0.02, 0.32, 0.88, paint, line)
    panel(k, x + s * 0.2, low + 0.13 + 0.3, face + 0.02, 0.32, 0.6, paint, line)
  }
  k.box(x, low + 1.27, face + 0.045, 0.075, 0.26, 0.03, '#2a2a2c')
  k.ball(x + 0.36, low + 0.82, face + 0.06, 0.034, 0.034, 0.034, '#1c1b1b')
}
