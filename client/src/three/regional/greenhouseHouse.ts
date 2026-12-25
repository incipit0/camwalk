import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import {
  bay,
  boards,
  brick,
  dark,
  dormer,
  gabledRoof,
  lights,
  louvre,
  pale,
  render,
  terne,
  upright,
  vent,
  type Lights,
} from './greenLaneParts'
import type { P3 } from './placeParts'
import { flight, projection } from './places/plans/greenhouseCourt'
import { glass, hole, pierced, quad, type Hole } from './wychfieldParts'

// One section for both ranges of Greenhouse Court, Trinity Hall. The ridge and
// both pitches come from 1 m lidar, December 2019. Along the drive a long oak
// box hangs over the ground floor. Towards the court the eaves are low, and
// each stair bay has its own steps.
//
// Frame: X runs along the ridge from the south gable, and Z towards the court.
const base = -0.45,
  ridge = 11.9,
  foot = 2.6,
  head = 6.1
const court = { half: 6.4, eaves: 4.3 },
  fall = (ridge - court.eaves) / court.half,
  drive = { half: (ridge - head) / fall, eaves: head },
  /** Oak face, then the brick below it, from the ridge line. */
  box = 6.03,
  back = 5

type Opening = [d: number, w: number, kind: Lights]
export type House = {
  vents: number[]
  /** Doors up the steps from the court. */
  stairs: number[]
  dormers: Opening[]
  /** Ground floor to the court. */
  windows: Opening[]
  rooflights: number[]
  /** Long box above the drive, and the brick wall below it. */
  oak: Opening[]
  low: Opening[]
  doors: number[]
  attic: number[]
  /** The Porters' Lodge has a wide window round its south-west corner. */
  lodge?: boolean
}

/** Six pale steps down from a door, with a steel rail on each side. */
function steps(k: Kit, x: number, floor: number, grade: number) {
  const n = 6,
    going = 0.28,
    landing = flight - (n - 1) * going,
    rise = (floor - grade) / n,
    under = grade - 0.3,
    w = 1.35
  for (let i = 0; i < n; i++) {
    const a = projection + (i && landing + (i - 1) * going),
      b = projection + landing + i * going,
      y = floor - 0.01 - i * rise
    k.box(x, (y + under) / 2, (a + b) / 2, w, y - under, b - a, pale)
    // Dark strip along each edge
    k.box(x, y + 0.003, b - 0.05, w - 0.1, 0.008, 0.035, 'matte:#5a5956')
  }
  const steel = 'metal:#a3a9ac',
    end = projection + flight - 0.12
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 - 0.05)
    const at: P3[] = [
      [u, floor, projection + 0.25],
      [u, floor, projection + landing],
      [u, grade + rise, end],
    ]
    for (const [a, b, c] of at) k.rod(a, b - 0.05, c, a, b + 0.92, c, 0.02, steel, 5)
    for (const up of [0.5, 0.92])
      for (const [p, q] of [
        [at[0], at[1]],
        [at[1], at[2]],
      ])
        k.rod(p[0], p[1] + up, p[2], q[0], q[1] + up, q[2], 0.019, steel, 5)
  }
}

function courtSide(k: Kit, long: number, h: House, level: number) {
  const at = (d: number) => d - long / 2,
    wide = 2.6
  // The door stands beside the fin on the right.
  const bays = h.stairs.map((d) => at(d) - wide / 2 + 0.49)
  const ends = [-long / 2, ...bays.flatMap((x) => [x - wide / 2, x + wide / 2]), long / 2],
    windows = h.windows.map(([d, w]) => hole(at(d), w, 1.55, 1.75))
  for (let i = 0; i < ends.length; i += 2) {
    const own = windows.filter((o) => o.l > ends[i] && o.r < ends[i + 1])
    pierced(k, [ends[i], ends[i + 1]], [base, court.eaves], own, brick, 0.1)
  }
  for (const [i, o] of windows.entries()) lights(k, o, h.windows[i][2])
  for (const [d, w, kind] of h.dormers)
    dormer(
      k,
      at(d),
      { w, foot: court.eaves + 0.03, head: 6.6, back: (court.eaves - 6.6) / fall, front: 0.1 },
      kind
    )
  for (const [i, x] of bays.entries()) {
    const floor = 1,
      door = at(h.stairs[i])
    bay(k, x, {
      p: projection,
      w: wide,
      fin: 1,
      top: 7.6,
      eaves: court.eaves,
      fall,
      floor,
      levels: [
        [base, 4.9, 'tile'],
        [4.9, 7.6, 'glass'],
      ],
    })
    steps(k, door, floor, k.scope === 'building' ? 0 : k.ground(door, projection + flight) - level)
  }
  const lean = Math.atan(fall)
  for (const d of h.rooflights)
    k.at(at(d), 8.35, (court.eaves - 8.35) / fall, 0, () => {
      k.box(0, 0.02, 0.03, 0.8, 0.08, 1.2, dark, lean)
      k.box(0, 0.05, 0.06, 0.62, 0.06, 1, 'glass:#8fa3ad', lean)
    })
  for (const x of [0.3 - long / 2, long / 2 - 0.3])
    k.rod(x, base, 0.08, x, court.eaves - 0.05, 0.08, 0.045, terne, 6)
}

function driveSide(k: Kit, long: number, h: House) {
  const at = (d: number) => long / 2 - d,
    half = long / 2
  // Oak round one row of windows, between two metal ends
  const row = h.oak.map(([d, w]) => hole(at(d), w, 3.7, 1.5)),
    [l, r] = [0.45 - half, half - 0.45]
  boards(k, l, r, foot, 3.7, 0)
  boards(k, l, r, 5.2, head, 0)
  let from = l
  for (const [i, o] of [...row.entries()].sort((a, b) => a[1].l - b[1].l)) {
    boards(k, from, o.l, 3.7, 5.2, 0)
    lights(k, o, h.oak[i][2], -0.04)
    from = o.r
  }
  boards(k, from, r, 3.7, 5.2, 0)
  for (const s of [-1, 1]) k.box(s * (half - 0.22), (foot + head) / 2, -0.03, 0.48, head - foot, 0.1, terne)
  k.box(0, head + 0.02, (drive.half - box) / 2, long + 0.08, 0.06, box - drive.half + 0.14, terne)
  // Pale soffit
  k.tri([-half, foot, back - box], [half, foot, back - box], [half, foot, 0], render)
  k.tri([-half, foot, back - box], [half, foot, 0], [-half, foot, 0], render)
  for (const d of h.attic)
    dormer(k, at(d), {
      w: 1.75,
      foot: head + 0.04,
      head: 8.7,
      front: -0.3,
      knee: drive.half - box,
      back: (ridge - 8.7) / fall - box,
    })
  k.at(0, 0, back - box, 0, () => {
    const low = h.low.map(([d, w]) => hole(at(d), w, 0.85, 1.5)),
      doors = h.doors.map((d) => hole(at(d), 1.15, -0.06, 2.3, 0.14))
    pierced(k, [-half, half], [base, foot], [...low, ...doors], brick, 0.1)
    for (const [i, o] of low.entries()) lights(k, o, h.low[i][2])
    for (const o of doors) glass(k, o, -0.13, { tint: 'glass:#43545a', frame: dark, bars: [0.45], bar: 0.09 })
    k.rod(at(long - 0.3), base, 0.08, at(long - 0.3), foot, 0.08, 0.045, terne, 6)
  })
}

/** Brick gable. The drive lies to the left on the south end and to the right on the north. */
function gable(k: Kit, s: 1 | -1, small: Hole[]) {
  const span = (a: number, b: number): Vec2 => [Math.min(s * a, s * b), Math.max(s * a, s * b)]
  const ring: Vec2[] = [
    [-s * drive.half, court.eaves],
    [s * court.half, court.eaves],
    [0, ridge],
    [-s * drive.half, drive.eaves],
  ]
  pierced(k, span(-drive.half, court.half), [base, court.eaves], small, brick, 0.1)
  for (const o of small) lights(k, o, 'one')
  upright(k, s > 0 ? ring : ring.reverse(), brick)
  quad(k, ...span(-back, -drive.half), base, foot, 0, brick)
  quad(k, ...span(-box, -drive.half), foot, head, 0.02, terne)
  if (small.length) for (const x of [2.6, -1.9]) lights(k, hole(s * x, 0.6, 4.75, 1.2), 'one', 0.01)
  louvre(k, 0, 10)
}

/** Dark window that wraps the corner below the south end of the oak box. */
function lodge(k: Kit) {
  const [y, Y, long, deep] = [0.55, 2.45, 3.5, 1.9]
  k.box(long / 2 - 0.04, (y + Y) / 2, deep / 2 - back - 0.04, long + 0.08, Y - y, deep + 0.08, dark)
  const pane = { tint: 'glass:#3d4a52', frame: dark, bar: 0.08 }
  k.at(long / 2, 0, -back - 0.08, Math.PI, () =>
    glass(k, { l: -long / 2, r: long / 2 + 0.08, y, Y }, 0.006, { ...pane, lights: 3 })
  )
  k.at(-0.08, 0, deep / 2 - back, -Math.PI / 2, () =>
    glass(k, { l: -deep / 2 - 0.08, r: deep / 2, y, Y }, 0.006, { ...pane, lights: 2 })
  )
}

/** A whole range. The first side of its outline is the court wall, from the south. */
export function greenhouse(k: Kit, site: Feature, h: House) {
  const [a, b] = site.points,
    long = length(a, b)
  k.at(a[0], 0, a[1], yawOf(a, b), () =>
    k.at(0, 0, -court.half, 0, () => {
      gabledRoof(k, long, ridge, [drive.half, drive.eaves], [court.half, court.eaves], [0, 1])
      for (const d of h.vents) vent(k, d, ridge)
      const small = [hole(2.6, 0.6, 1.6, 1.2), hole(-2.6, 0.6, 1.1, 1.2)]
      k.at(0, 0, 0, -Math.PI / 2, () => gable(k, 1, h.lodge ? [] : small))
      k.at(long, 0, 0, Math.PI / 2, () => gable(k, -1, small))
      k.at(long / 2, 0, court.half, 0, () => courtSide(k, long, h, foundationLevel(site)))
      k.at(long / 2, 0, -box, Math.PI, () => driveSide(k, long, h))
      if (h.lodge) lodge(k)
    })
  )
}
