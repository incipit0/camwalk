import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  block,
  course,
  crested,
  flat,
  flatArch,
  framed,
  georgian,
  glass,
  headers,
  iron,
  lead,
  ledge,
  lightSash,
  stack,
  wall,
  weathered,
  white,
  type Hole,
} from '../regional/downingEast'
import type { BuildingDetail } from './types'

// Porter's Lodge of Downing College, 36 Regent Street. 1834, altered 1966, with the
// curved addition behind of 1989 to 1990. Grade II.
// https://britishlistedbuildings.co.uk/101125518-downing-college-gate-lodge-and-gates-cambridge
// Street front, sign and flagpole: Tilman2007, 14 June 2025,
//   https://commons.wikimedia.org/wiki/File:1125518_II_DOWNING_COLLEGE,_GATE_LODGE_AND_GATES,_36,_REGENT_STREET_Cambridge_20250614_0001.jpg
//   and ..._0002.jpg. The college gates stand in ../regional/places/downingFirstCourt.ts.
// Heights: Environment Agency 1 m lidar. The poster beside the gate changes, so it is
// blank. Estimated: all openings away from the street, and the glazing of the curve.
const foot = -0.5,
  /** The street stands above the floor level taken from all the corners. */
  street = 0.24,
  top = 7.8,
  low = 3.05
// Greyer than the brick of the ranges, as in the photographs
const brick = 'stock:#dbe1f2',
  stone = 'portland:#cfccc4',
  door = 'matte:#4c5661',
  bronze = 'metal:#3b3f41'

/** Small iron guard across the foot of an upper window. */
function guard(k: Kit, { x, w, sill }: Hole) {
  for (const y of [sill + 0.08, sill + 0.42]) k.box(x, y, 0.1, w + 0.12, 0.025, 0.025, iron)
  for (let i = 0; i <= 8; i++) k.box(x + (i / 8 - 0.5) * (w + 0.08), sill + 0.25, 0.1, 0.018, 0.36, 0.018, iron)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.05), sill + 0.42, 0.03, 0.025, 0.025, 0.16, iron)
}

/** Round-headed doorway in a white moulded surround, below an arch of paler brick. */
function doorway(k: Kit, x: number, sill: number) {
  const half = 0.8,
    spring = sill + 2.3,
    n = 14
  const on = (r: number, i: number, z: number): [number, number, number] => {
    const t = Math.PI * (1 - i / n)
    return [x + Math.cos(t) * r, spring + Math.sin(t) * r, z]
  }
  const ring = (r: number, R: number, z: number, finish: string) => {
    for (let i = 0; i < n; i++) {
      k.tri(on(r, i, z), on(r, i + 1, z), on(R, i + 1, z), finish)
      k.tri(on(r, i, z), on(R, i + 1, z), on(R, i, z), finish)
    }
  }
  for (let i = 0; i < n; i++) {
    // Brick between the arch and its square opening
    const s = i < n / 2 ? -1 : 1
    k.tri(on(half, i, 0), on(half, i + 1, 0), [x + s * half, spring + half, 0], brick)
    // Underside of the arch, and the fanlight
    const [a, b, c, d] = [on(half, i, 0.05), on(half, i, -0.22), on(half, i + 1, -0.22), on(half, i + 1, 0.05)]
    k.tri(a, b, c, white)
    k.tri(a, c, d, white)
    k.tri([x, spring, -0.2], on(0.56, i + 1, -0.2), on(0.56, i, -0.2), glass)
  }
  ring(half, 1.08, 0.014, 'stock:#f6ebd6')
  ring(0.55, half, -0.1, white)
  ring(0.72, half + 0.04, 0.05, white)
  for (let i = 1; i < 5; i++) {
    const t = (Math.PI * i) / 5
    k.rod(x, spring, -0.17, x + Math.cos(t) * 0.55, spring + Math.sin(t) * 0.55, -0.17, 0.014, white, 4)
  }
  for (const s of [-1, 1]) {
    k.box(x + s * 0.68, sill + 1.15, -0.06, 0.25, 2.3, 0.2, white)
    k.box(x + s * 0.76, sill + 1.15, 0.02, 0.09, 2.3, 0.08, white)
  }
  k.box(x, spring, -0.13, 1.12, 0.1, 0.14, white)
  k.box(x, sill + 1.12, -0.2, 1.1, 2.24, 0.06, door)
  for (const s of [-1, 1])
    for (const [y, h] of [
      [0.55, 0.62],
      [1.55, 1.0],
    ]) {
      k.box(x + s * 0.24, sill + y, -0.165, 0.34, h, 0.02, 'matte:#414a54')
      k.box(x + s * 0.24, sill + y, -0.155, 0.24, h - 0.1, 0.02, door)
    }
  k.box(x, sill + 1.02, -0.14, 0.2, 0.05, 0.03, 'metal:#b39a5a')
  k.box(x, sill - 0.05, -0.06, 1.62, 0.16, 0.36, stone)
}

function front(k: Kit, w: number) {
  const up = (h: number) => h + street
  const upper = [3.25, 6.85, 10.4].map(
      (x): Hole => ({ x, w: 1.05, sill: up(4.1), head: up(6.15), depth: 0.1 })
    ),
    shop: Hole = { x: 3.25, w: 1.95, sill: up(0.65), head: up(2.95), depth: 0.1 },
    lower: Hole = { x: 10.4, w: 1.05, sill: up(0.95), head: up(2.95), depth: 0.1 },
    arch: Hole = { x: 6.95, w: 1.6, sill: up(0.06), head: up(3.16), depth: 0.22 }
  wall(k, [0, 0], [w, 0], [foot, up(6.7)], brick, [...upper, shop, lower, arch], () => {
    for (const o of [...upper, lower]) {
      georgian(k, o)
      flatArch(k, o)
      ledge(k, o, stone)
      if (o !== lower) guard(k, o)
    }
    // Shop-like sash: small panes above one sheet
    const middle = (shop.sill + shop.head) / 2 + 0.12
    lightSash(k, { ...shop, head: middle }, { across: 1, up: 1, rail: false })
    lightSash(k, { ...shop, sill: middle, depth: 0.07 }, { across: 4, up: 2, rail: false })
    ledge(k, shop, stone, 0.12)
    k.box(shop.x, shop.head + 0.15, 0.09, 2.32, 0.3, 0.2, white)
    k.box(shop.x, shop.head + 0.35, 0.16, 2.62, 0.1, 0.36, white)
    k.box(shop.x, shop.head + 0.42, 0.15, 2.68, 0.05, 0.38, 'metal:#70777c')
    doorway(k, arch.x, arch.sill)

    // Downpipe, flood light above it and the blank board for the current poster
    k.cyl(0.62, up(3.3), 0.08, 0.05, 0.05, 6.4, iron, 8)
    k.box(0.62, up(6.35), 0.12, 0.3, 0.42, 0.2, iron)
    for (const y of [1.4, 3.3, 5.2]) k.box(0.62, up(y), 0.05, 0.16, 0.06, 0.12, iron)
    k.box(12.35, up(1.75), 0.025, 0.66, 1.15, 0.05, 'matte:#8e2a33')
    k.box(12.35, up(2.02), 0.053, 0.58, 0.52, 0.01, 'matte:#a5643f')
  })
  // Two grey plates on one iron bracket at the gate end
  const grey = '#8f969b',
    font = { font: 'Arial,sans-serif', weight: 600, height: 0.62, border: false }
  for (const y of [4.46, 5.62]) k.box(12.95, up(y), 0.38, 0.03, 0.03, 0.76, iron)
  for (const [y, h, text] of [
    [5.31, 0.52, ['THE HEONG', 'GALLERY']],
    [4.75, 0.5, ['AT DOWNING', 'COLLEGE']],
  ] as [number, number, string[]][]) {
    k.box(12.95, up(y), 0.43, 0.03, h, 0.6, 'metal:' + grey)
    for (const s of [-1, 1])
      text.forEach((line, i) =>
        k.sign(
          12.95 + s * 0.017,
          up(y) + 0.1 - i * 0.2,
          0.43,
          0.54,
          0.17,
          line,
          grey,
          '#24282b',
          (s * Math.PI) / 2,
          font
        )
      )
  }
}

/** Parapet of paler weathered courses with a thin coping. It hides the roof from the street. */
function parapet(k: Kit, w: number, ends: Vec2 = [0, 0]) {
  course(k, w, [street + 6.7, top], 0.04, brick, ends)
  block(k, [-ends[0], w + ends[1]], [-0.32, -0.02], [6.8, top], brick)
  k.box(w / 2, top + 0.03, -0.12, w + ends[0] + ends[1] + 0.06, 0.07, 0.46, weathered)
}

function sides(k: Kit, ring: Vec2[]) {
  const pair = (at: number[], ground = true) =>
    at.flatMap((x): Hole[] => [
      ...(ground ? [{ x, w: 1.05, sill: 1.05, head: 2.95 }] : []),
      { x, w: 1.05, sill: 4.3, head: 6.2 },
    ])
  const plain = (p: Vec2, q: Vec2, holes: Hole[], bottom = foot) =>
    wall(k, p, q, [bottom, 7], brick, holes, (w) => {
      for (const o of holes) {
        lightSash(k, o)
        flatArch(k, o)
        ledge(k, o, stone)
      }
      parapet(k, w)
    })
  // Beside the gates, then over the low addition and towards First Court
  plain(ring[5], ring[6], pair([7.6]))
  plain(ring[6], ring[1], pair([2.9], false), low - 0.2)
  plain(ring[1], ring[2], pair([1.7, 5.3]))
  plain(ring[3], ring[4], [])

  // One-storey curve with tall glazing between brick piers, under a deep metal edge
  const curve = [6, 7, 8, 9, 0].map((i) => ring[i])
  curve.push(ring[1])
  curve.slice(1).forEach((q, i) => {
    const p = curve[i],
      w = Math.hypot(q[0] - p[0], q[1] - p[1]),
      glazed: Hole[] = i < 4 ? [{ x: w / 2, w: w - 0.7, sill: 0.02, head: 2.55, depth: 0.2 }] : []
    if (i === 4) glazed.push({ x: 2.2, w: 1.8, sill: 0.02, head: 2.4, depth: 0.2 })
    wall(k, p, q, [foot, low], brick, glazed, () => {
      for (const o of glazed)
        lightSash(k, o, { across: i === 4 ? 2 : 3, up: 1, rail: false, frame: bronze, tint: 'glass:#46545c' })
      course(k, w, [low - 0.2, low + 0.06], 0.07, bronze, [0.03, 0.03])
    })
  })
  // Fan over the curve, from the inner corner. Its outline is convex from there.
  const c = ring[1]
  for (let i = 0; i < 4; i++) {
    const [p, q] = [curve[i], curve[i + 1]]
    k.tri([c[0], low, c[1]], [q[0], low, q[1]], [p[0], low, p[1]], 'matte:#6d6f6e')
  }
}

const model: BuildingDetail = {
  id: 'w13222312',
  name: "Porter's Lodge, Downing College",
  aliases: ['Downing College', 'Downing College gates', '36 Regent Street'],
  view: [545.2, 278.4, 533.4, 284.8, 3.4],
  wall: brick,
  roof: 'slate:#7f8692',
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 10) return false
    framed(k, site, 4, (ring) => {
      const w = ring[5][0]
      front(k, w)
      parapet(k, w, [0.04, 0.04])
      sides(k, ring)
      const roof = crested(k, [0.3, w - 0.1], [-10.2, -0.3], [7, 8.75], 4.4)
      flat(k, [roof[0][0], roof[1][0]], [roof[2][2], roof[0][2]], 8.75, lead)
      stack(k, [0.85, -2.2], [7, 10.3], [0.95, 0.75], brick, { cap: headers, pots: 1, pot: '#8f8a80' })
      stack(k, [6.9, -3.4], [7.6, 9.2], [1.5, 0.75], brick, { cap: headers, pots: 0 })
      k.cyl(12.5, 10.4, -1.3, 0.035, 0.055, 6.7, 'metal:#e6e6e2', 8)
      k.ball(12.5, 13.8, -1.3, 0.08, 0.08, 0.08, 'metal:#e6e6e2')
    })
    return true
  },
}
export default model
