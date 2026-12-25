import type { Vec2 } from '../../geo'
import type { Hole } from '../regional/downingEast'
import {
  archTop,
  boxedEaves,
  cream,
  curve,
  deck,
  downpipe,
  dressing,
  foot,
  framed,
  hips,
  joinery,
  lead,
  light,
  plate,
  shelf,
  slate,
  stack,
  terry,
  tuscan,
  wall,
  wallLantern,
  white,
} from '../regional/howardParts'
import { sheet } from '../regional/placeParts'
import { columns } from '../regional/places/plans/howardCourt'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Howard Lodge, Downing College. Quinlan Terry, 1992 to 1996.
// Court front, colonnade, pediment and stacks: The wub, 7 September 2013, CC BY-SA 3.0,
//   https://commons.wikimedia.org/wiki/File:Downing_College,_Cambridge_-_Howard_Lodge.JPG
// Lane front, end and downpipes: https://www.geograph.org.uk/photo/6834368
// Heights: Environment Agency 1 m lidar.
// Estimated: the north end and the ground floor behind the lane wall. The columns next
// to the mapped path stand up to 1.1 m from their even spacing, so that it stays open.
const eaves = 10.12,
  over = 0.8,
  ridge = 13.2,
  pitch = 3.968
const bays = Array.from({ length: 11 }, (_, i) => (i + 0.5) * pitch)
const middle = bays[5],
  half = 6.2,
  forward = 0.15

const first = (x: number): Hole => ({ x, w: 1.15, sill: 4.9, head: 6.9 }),
  second = (x: number): Hole => ({ x, w: 1.05, sill: 7.9, head: 9.15 }),
  low = (x: number): Hole => ({ x, w: 1.1, sill: 1.25, head: 2.4 })

function windows(k: Kit, holes: Hole[]) {
  for (const o of holes) {
    if (o.sill > 7) light(k, o, { across: 4, up: 3, kind: 'casement' })
    else if (o.sill > 4) light(k, o, { up: 6 })
    else light(k, o, { across: 4, up: 3, kind: 'casement' })
    shelf(k, o, dressing)
  }
}

/** Arched light between two narrow ones, below a stone hood on small columns. */
function venetian(k: Kit, x: number) {
  const arch: Hole = { x, w: 1.1, sill: 4.9, head: 7.35 },
    sides = [-1, 1].map((s): Hole => ({ x: x + s * 1.06, w: 0.4, sill: 4.9, head: 6.5 }))
  return {
    holes: [arch, ...sides],
    paint() {
      archTop(k, arch, 0.55, terry)
      light(k, { ...arch, head: 6.8 }, { up: 5 })
      const fan = curve(x, 0.55, 6.8, 0.55)
      plate(k, [...fan].reverse(), -0.13, 'glass:#354153')
      for (const i of [2, 5, 8]) k.rod(x, 6.8, -0.1, fan[i][0], fan[i][1], -0.1, 0.016, white, 4)
      for (const o of sides) light(k, o, { across: 1, up: 4, frame: joinery })
      for (const s of [-1, 1]) {
        for (const u of [0.7, 1.42]) k.cyl(x + s * u, 5.7, 0.05, 0.07, 0.085, 1.6, dressing, 8)
        k.box(x + s * 1.06, 6.62, 0.09, 0.98, 0.16, 0.26, dressing)
        k.box(x + s * 1.06, 6.74, 0.13, 1.1, 0.08, 0.36, dressing)
      }
      k.box(x, 4.83, 0.06, 3.1, 0.14, 0.22, dressing)
    },
  }
}

function court(k: Kit, ring: Vec2[]) {
  const doors = [0, 3, 5, 8]
  const [, a, b] = ring,
    from = middle - half,
    to = middle + half
  const part = (p: Vec2, q: Vec2, xs: number[], shift: number) => {
    const at = xs.map((x) => x - shift),
      open = venetian(k, middle - shift),
      mid = xs.includes(middle)
    const plain = [...at.map(second), ...at.filter((_, i) => xs[i] !== middle).map(first)]
    const ground = at.map(
      (x, i): Hole =>
        doors.includes(bays.indexOf(xs[i])) ? { x, w: 1.15, sill: 0.05, head: 2.72, depth: 0.2 } : low(x)
    )
    wall(k, p, q, [foot, eaves], terry, [...plain, ...(mid ? open.holes : []), ...ground], () => {
      windows(k, plain)
      if (mid) open.paint()
      for (const o of ground) {
        if (o.sill > 1) {
          windows(k, [o])
          continue
        }
        // Dark panelled door with a light over it
        k.box(o.x, 1.1, -0.17, 1.15, 2.1, 0.06, joinery)
        for (const [y, h] of [
          [0.55, 0.7],
          [1.55, 0.95],
        ])
          k.box(o.x, y, -0.135, 0.8, h, 0.02, 'matte:#2b2e30')
        light(k, { ...o, sill: 2.15 }, { across: 4, up: 2, kind: 'fixed', frame: joinery })
        k.box(o.x + 0.42, 1.08, -0.11, 0.05, 0.12, 0.05, 'metal:#b59a5b')
      }
    })
  }
  part(a, [from, 0], bays.slice(0, 4), 0)
  part([from, forward], [to, forward], bays.slice(4, 7), from)
  part([to, 0], b, bays.slice(7), to)
  for (const [p, q] of [
    [
      [from, 0],
      [from, forward],
    ],
    [
      [to, forward],
      [to, 0],
    ],
  ] as [Vec2, Vec2][])
    wall(k, p, q, [foot, eaves], terry)
  for (const x of [from - 0.25, to + 0.25]) downpipe(k, x, [4.4, eaves], cream)

  // Colonnade the whole length of the front
  const reach = b[0],
    line = 1.9
  for (const x of columns) tuscan(k, x, line, 3.4, 0.24, terry)
  k.box(reach / 2, 3.52, line, reach, 0.24, 0.42, terry)
  k.box(reach / 2, 3.86, line, reach, 0.44, 0.36, terry)
  k.box(reach / 2, 4.12, line + 0.05, reach + 0.1, 0.1, 0.62, dressing)
  for (let x = 0.4; x < reach; x += 0.66) k.box(x, 3.86, line + 0.19, 0.3, 0.36, 0.03, dressing)
  for (const x of [0.18, reach - 0.18]) {
    k.box(x, 3.76, line / 2, 0.36, 0.72, line, terry)
    k.box(x, 1.65, 0.08, 0.42, 3.5, 0.16, terry)
  }
  deck(k, { x: [0, reach], z: [0, line + 0.36] }, 4.18, lead)
  k.box(reach / 2, 3.37, line / 2, reach, 0.05, line, white)
  // Copper lanterns between the openings
  for (const x of [1, 3, 4.95, 6.05, 8, 10]) wallLantern(k, x * pitch, 2.4, 0.17, 'metal:#8a5a3c')

  // Pediment, with its own small roof running back into the slope
  const base = eaves + 0.14,
    apex = 13,
    out = forward + over
  k.at(middle, 0, 0, 0, () => {
    plate(
      k,
      [
        [-half, base],
        [half, base],
        [0, apex - 0.18],
      ],
      forward,
      terry
    )
    k.cyl(0, 11.55, forward + 0.02, 0.42, 0.42, 0.06, dressing, 16, Math.PI / 2)
    k.cyl(0, 11.55, forward + 0.035, 0.34, 0.34, 0.06, 'matte:#3a3a38', 16, Math.PI / 2)
    for (let i = -2; i < 3; i++)
      k.box(0, 11.55 + i * 0.12, forward + 0.08, 0.6 - Math.abs(i) * 0.08, 0.03, 0.03, dressing)
    k.box(0, eaves + 0.07, out / 2, 2 * half + 1.1, 0.14, out, white)
    const w = half + 0.55,
      rise = apex - base,
      run = Math.hypot(w, rise),
      tilt = Math.atan2(rise, w)
    for (const s of [-1, 1]) {
      k.box((s * w) / 2, (base + apex) / 2 - 0.02, out / 2 + 0.05, run, 0.16, out - 0.1, white, 0, 0, -s * tilt)
      for (let i = 1; i < 7; i++)
        k.box(
          (s * w * i) / 7,
          apex - (rise * i) / 7 - 0.19,
          forward + 0.28,
          0.15,
          0.14,
          0.5,
          white,
          0,
          0,
          -s * tilt
        )
      // The slates start along the eaves and end where they meet the main slope.
      const low = base + 0.09,
        eave: [number, number, number][] = [
          [s * w, low, 0.62],
          [s * w, low, out],
        ]
      sheet(
        k,
        [
          ...(s < 0 ? eave : eave.reverse()),
          [0, apex + 0.09, s < 0 ? out : -4.7],
          [0, apex + 0.09, s < 0 ? -4.7 : out],
        ],
        slate
      )
    }
    k.rod(0, apex + 0.1, out, 0, apex + 0.1, -4.9, 0.06, lead, 5)
  })
}

const model: BuildingDetail = {
  id: 'w13221124',
  name: 'Howard Lodge, Downing College',
  aliases: ['Howard Lodge'],
  view: [377.5, 410.5, 355.3, 430.6, 5],
  wall: terry,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    framed(k, site, 1, (ring) => {
      const [d, a, b, c] = ring
      court(k, ring)
      // Lane front, with a string course above the garden wall
      const lane = [...bays.map(first), ...bays.map(second), ...bays.map(low)]
      wall(k, c, d, [foot, eaves], terry, lane, (w) => {
        windows(k, lane)
        k.box(w / 2, 4.2, 0.02, w, 0.16, 0.1, dressing)
        for (const x of [0.5, 15.9, 27.7, w - 0.5]) downpipe(k, x, [0, eaves], cream)
      })
      for (const [p, q] of [
        [b, c],
        [d, a],
      ]) {
        const at = [2.7, 7.2],
          holes = [...at.map(first), ...at.map(second), ...at.map(low)]
        wall(k, p, q, [foot, eaves], terry, holes, (w) => {
          windows(k, holes)
          k.box(w / 2, 4.2, 0.02, w, 0.16, 0.1, dressing)
        })
      }
      const plan = { x: [0, b[0]] as Vec2, z: [-9.85, 0] as Vec2 }
      boxedEaves(k, plan, eaves, over, 1.32)
      hips(k, { x: [-over, b[0] + over], z: [-9.85 - over, over] }, [eaves + 0.14, ridge], [5.8, 5.8])
      for (const x of [10, 20, 32])
        stack(k, [x, -4.9], [12.6, 14.1], [0.9, 0.9], terry, { cap: 'stone:#8f8778' })
    })
    return true
  },
}
export default model
