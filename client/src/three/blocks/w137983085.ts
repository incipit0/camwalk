import { malloryGround } from '../regional/magdaleneVillageGround'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  along,
  archedHead,
  casement,
  climber,
  coping,
  crested,
  downpipe,
  edge,
  iron,
  opening,
  outset,
  panel,
  pitch,
  plinth,
  stack,
  tympanum,
  wall,
  white,
  type Point,
} from '../regional/magdaleneVillage'
import { stroke } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Mallory Court, Magdalene College. Harry Redfern turned a brewery into
// staircase B in 1925 and 1926. The shaped gable, the low tiled range,
// the white south block and the blank walled court to the north follow
// photographs of the lawn side. Roof heights come from the 2019 surface.
// https://cambridge2000.com/cambridge2000/html/0007/P7181669.html
// https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_Magdalene_College_Mallory_Court.jpg
// https://commons.wikimedia.org/wiki/File:Magdalene_Cambridge_Mallory_Court.jpg
// https://www.geograph.org.uk/photo/5342313
const brick = 'stock:#fdf7e8',
  gauged = 'stock:#cdb189',
  burnt = 'stock:#a29482',
  render = 'plaster:#eadfc6',
  limed = 'paintedStock:#f1f0ea',
  board = '#efeee8',
  tile = 'slate:#c2957c',
  dark = 'slate:#a8836c',
  welsh = 'slate:#9aa0a5',
  lead = '#66645c',
  cap = 'stone:#998b72',
  lattice = '#5d6163'
const eaves = 5.2,
  crown = 8.7

// Distances left and right of the axis of staircase B's east gable. Each
// shoulder starts level and sweeps up in a concave quarter to a square step.
// A second step carries the straight coping. The profile is scaled from the
// Cambridge 2000 view of 18 July 2000.
const outline: Vec2[] = [
  [3.53, 9.93],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): Vec2 => {
    const t = (i * Math.PI) / 16
    return [3.42 - 0.87 * Math.sin(t), 11.1 - 1.17 * Math.cos(t)]
  }),
  [2.55, 11.1],
  [2.2, 11.1],
  [2.2, 11.52],
  [1.86, 11.52],
  [0, 13.12],
]
export const crest: Vec2[] = [
  ...outline.map(([x, y]): Vec2 => [-x, y]),
  ...outline
    .slice(0, -1)
    .reverse()
    .map(([x, y]): Vec2 => [x, y]),
]

const lawn = { bars: [1, 3] as [number, number], bar: lattice, sill: gauged }

function shutter(k: Kit, x: number, y: number) {
  k.box(x, y, 0.045, 0.56, 1.2, 0.05, '#dcdad2')
  for (const s of [-1, 1]) {
    k.box(x + s * 0.25, y, 0.062, 0.06, 1.2, 0.062, white)
    k.box(x, y + s * 0.57, 0.062, 0.56, 0.06, 0.062, white)
  }
  for (let i = -6; i <= 6; i++) k.box(x, y + i * 0.081, 0.07, 0.45, 0.052, 0.016, white, 0.5)
}

const model: BuildingDetail = {
  id: 'w137983085',
  name: 'Mallory Court',
  aliases: ['Mallory Court, Magdalene College'],
  view: [-161, -687, -174.95, -682, 5.6],
  wall: brick,
  roof: tile,
  eaves,
  mass(k, site) {
    const p = site.points
    const at = (q: Vec2, y: number): Point => [q[0], y, q[1]]
    const mid = (a: Vec2, b: Vec2): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

    // Staircase B. The tiled link shares the first metre and a half of
    // the east wall. Its ridge runs back into B's south slope.
    const link = 1.55
    const se = along(p[2], p[3], link)
    const nw: Vec2 = [-187.03, -686.2],
      sw = p[15]
    const axis = (link + 8.61) / 2
    const low = [
      opening(0.97, 0.52, 1.1, 2.3, 0.13),
      opening(3.11, 0.92, 1.1, 2.36, 0.13),
      opening(4.96, 0.48, 1.1, 2.3, 0.13),
      opening(6.88, 0.86, 1.1, 2.36, 0.13),
      opening(0.97, 0.52, 3.98, 5.22, 0.13),
      opening(3.11, 0.92, 3.98, 5.28, 0.13),
      opening(4.96, 0.48, 3.98, 5.22, 0.13),
      opening(6.88, 0.86, 3.98, 5.28, 0.13),
    ]
    wall(k, site, p[2], p[3], 6.6, brick, low, (holes, w, base, grade) => {
      holes.forEach((o) => {
        const wide = o.w > 0.6
        const spring = archedHead(k, o, wide ? 0.17 : 0.11, brick, gauged, 0.2)
        tympanum(k, o, spring, brick)
        casement(k, { ...o, head: spring }, wide ? 2 : 1, {
          ...lawn,
          curtain: o.sill < 2 ? '#c9c4b8' : undefined,
        })
      })
      plinth(k, w, base, grade, 0.14, 'stock:#c2b192', 0.03)
      // The old roof line is a run of burnt headers over both floors.
      const l = -w / 2
      stroke(k, l + 0.35, 5.42, l + 2.5, 6.32, 0.006, 0.12, burnt)
      stroke(k, l + 2.5, 6.32, l + 5.05, 5.3, 0.006, 0.12, burnt)
      for (const x of [l + 1.6, l + 5.9]) k.box(x, 0.33, 0.006, 0.24, 0.15, 0.02, 'metal:#3a3b3a')
      downpipe(k, w / 2 - 0.1, 9.2, base, iron, 0.09, true)
    })
    k.at(...frame(p[2], p[3]), () => {
      const l = -4.305,
        c = l + axis
      // The link stops at its own eaves, above a panel of notched brick.
      panel(k, l + link / 2, 7.4, 0, link, 1.6, brick)
      k.box(l + link / 2, 7.0, 0.012, link, 0.07, 0.05, gauged)
      k.box(l + 0.09, 6.4, 0.012, 0.18, 3.6, 0.03, brick)
      const upper = [c - 1.77, c + 1.72]
      const cut = upper.map((x) => ({ ...opening(x, 0.86, 7.05, 8.62, 0.13) }))
      courseWall(k, l + link, l + 8.61, 6.6, 9.4, cut)
      for (const o of cut) {
        const spring = archedHead(k, o, 0.43, brick, gauged, 0.13)
        casement(k, { ...o, head: spring }, 2, lawn)
        panel(k, o.x, spring + 0.22, -0.05, o.w, 0.46, brick)
        k.box(o.x, spring, 0.0, o.w + 0.06, 0.05, 0.05, gauged)
        for (const s of [-1, 1]) shutter(k, o.x + s * 0.74, 7.62)
      }
      k.box(c, 8.22, 0.012, 2.0, 0.06, 0.05, gauged)
      const top = [c - 0.82, c + 0.75].map((x) => opening(x, 0.8, 9.62, 10.78, 0.13))
      courseWall(k, c - 2.2, c + 2.2, 9.4, 11.1, top)
      for (const o of top) {
        const spring = archedHead(k, o, 0.16, brick, gauged, 0.18)
        tympanum(k, o, spring, brick)
        casement(k, { ...o, head: spring }, 2, lawn)
      }
      const placed = crest.map(([x, y]): Vec2 => [x + c, y])
      const left = placed.filter(([x]) => x <= c - 2.2),
        right = placed.filter(([x]) => x >= c + 2.2),
        middle = placed.filter(([x]) => x >= c - 2.2 && x <= c + 2.2)
      crested(k, left, 9.4, 0, brick)
      crested(k, right, 9.4, 0, brick)
      crested(k, middle, 11.1, 0, brick)
      crested(k, placed, 9.2, -0.34, brick, true)
      coping(k, placed, -0.17, 0.46, cap)
      for (const s of [-1, 1]) k.box(c + s * 3.53, 9.6, -0.17, 0.02, 0.7, 0.34, brick)
      // A plain diamond of rubbed brick below the apex.
      k.box(c + 0.05, 11.66, -0.004, 0.42, 0.42, 0.012, 'stock:#fbeec8', 0, 0, Math.PI / 4)
      climber(k, l + 1.5, 2.6, 0, 4.9, 41, 70, '#e8c7b4')
      climber(k, l + 5.7, 3.4, 0, 3.7, 87, 80, '#e8c7b4')
    })
    const ridge: [Vec2, Vec2] = [mid(se, p[3]), mid(sw, nw)]
    const [a, b, c, d] = outset([se, p[3], nw, sw], [-0.32, 0.2, 0, 0.2])
    const slope = (12.76 - 9.5) / 3.55
    const foot = 9.5 - 0.2 * slope
    const e = along(ridge[0], ridge[1], 0.32)
    pitch(k, [at(b, foot), at(c, foot), at(ridge[1], 12.76), at(e, 12.76)], dark, '#4a443d')
    pitch(k, [at(d, foot), at(a, foot), at(e, 12.76), at(ridge[1], 12.76)], dark, '#4a443d')
    edge(k, at(e, 12.76), at(ridge[1], 12.8), 0.1, 'slate:#7a5244')
    edge(k, at(b, foot - 0.03), at(c, foot - 0.03), 0.058)
    edge(k, at(d, foot - 0.03), at(a, foot - 0.03), 0.058)
    wall(k, site, sw, se, 9.5, brick, [], undefined, 4.8)
    wall(k, site, p[3], p[4], 9.5, brick)
    wall(k, site, p[4], nw, 9.5, brick, [], undefined, 4.8)
    // The west gable stands over the path to the old almshouses. Its
    // window positions are estimates.
    wall(
      k,
      site,
      nw,
      sw,
      9.5,
      brick,
      [
        opening(2.3, 0.9, 4, 5.2, 0.12),
        opening(4.8, 0.9, 4, 5.2, 0.12),
        opening(2.3, 0.9, 7.1, 8.2, 0.12),
        opening(4.8, 0.9, 7.1, 8.2, 0.12),
        opening(2.3, 0.9, 1.1, 2.3, 0.12),
        opening(4.8, 0.9, 1.1, 2.3, 0.12),
      ],
      (holes, w) => {
        for (const o of holes) {
          const spring = archedHead(k, o, 0.15, brick, gauged, 0.2)
          tympanum(k, o, spring, brick)
          casement(k, { ...o, head: spring }, 2, lawn)
        }
        const top: Vec2[] = [
          [-w / 2, 9.5],
          [-w / 2 + 0.001, 9.72],
          [0, 13.02],
          [w / 2 - 0.001, 9.72],
          [w / 2, 9.5],
        ]
        crested(k, top, 9.5, 0, brick)
        crested(k, top, 9.3, -0.3, brick, true)
        coping(k, top.slice(1, 4), -0.15, 0.42, cap)
      }
    )

    // The gabled link with its tall stack. The gable meets the white
    // block below and keeps a three-light window over that roof.
    const heel: Vec2 = [-179.95, -677.6]
    wall(k, site, heel, p[2], 8.2, brick, [opening(2.25, 2.4, 6.86, 7.98, 0.1)], ([o], w, base) => {
      casement(k, o, 3, { bars: [2, 3], bar: lattice })
      k.box(o.x, o.head + 0.05, 0.05, o.w + 0.3, 0.08, 0.18, cap)
      k.box(o.x, o.sill - 0.04, 0.05, o.w + 0.24, 0.08, 0.2, 'metal:#3b3c3b')
      k.tri([-w / 2, 8.2, 0], [w / 2, 8.2, 0], [0, 10.9, 0], brick)
      for (const s of [-1, 1])
        k.box(
          (s * w) / 4,
          9.56,
          0.03,
          Math.hypot(w / 2, 2.7) + 0.16,
          0.09,
          0.2,
          tile,
          0,
          0,
          -s * Math.atan2(2.7, w / 2)
        )
      k.ball(0, 11.07, 0, 0.14, 0.17, 0.14, tile)
      downpipe(k, w / 2 - 0.34, 8.1, base)
      downpipe(k, w / 2 - 1.42, 5.6, base)
    })
    const top = mid(heel, p[2])
    // Stop both slopes in the valley against B's roof.
    const back: Vec2 = [top[0], se[1] - 1.53],
      reach = 1.5 / 2.9
    for (const [x, wallX] of [
      [p[2][0] + 0.2, se[0]],
      [heel[0] - 0.1, heel[0]],
    ]) {
      const front = p[2][1] + 0.08,
        valley: Vec2 = [x + (top[0] - x) * reach, se[1]]
      pitch(
        k,
        [at([x, front], 8), at([x, se[1]], 8), at(valley, 9.5), at(back, 10.9), at([top[0], front], 10.9)],
        dark,
        '#4a443d'
      )
      if (wallX === se[0]) edge(k, at([x, front], 7.96), at([x, se[1]], 7.96), 0.058)
    }
    edge(k, at([top[0], p[2][1] + 0.08], 10.93), at(back, 10.93), 0.09, 'slate:#9a6a58')
    stack(k, -180.8, -678.5, 1.72, 1.7, 5.4, 14.7, brick, { cap: gauged })

    // Low range. Rendered over brick towards the lawn, with bands of
    // white casements. Its roof turns at the north end to meet the court.
    const gate = p[8],
      far: Vec2 = [-181.9, -712.35]
    const [w0, w1, w2, w3, w4, w5] = outset(
      [nw, [-179.75, -686.2], p[7], gate, far, p[14]],
      [0, 0.24, 0.24, 0.3, 0.24, 0.24]
    )
    // The tiles run on into the brick gable of the court.
    const y = eaves - 0.24 * 1.02
    const south: Vec2 = [-183.45, -686.2],
      turn: Vec2 = [-184.2, -706.1],
      north: Vec2 = [-179.65, -709.59]
    pitch(k, [at(w1, y), at(w2, y), at(turn, crown), at(south, crown)], tile, '#51473e')
    pitch(k, [at(w2, y), at(w3, y), at(north, crown), at(turn, crown)], tile, '#51473e')
    pitch(k, [at(w4, y), at(w5, y), at(turn, crown), at(north, crown)], tile, '#51473e')
    pitch(k, [at(w5, y), at(w0, y), at(south, crown), at(turn, crown)], tile, '#51473e')
    edge(k, at(south, crown), at(turn, crown), 0.1, 'slate:#8d5a46')
    edge(k, at(turn, crown), at(north, crown), 0.1, 'slate:#8d5a46')
    edge(k, at(w5, y), at(turn, crown), 0.085, 'slate:#8d5a46')
    edge(k, at(w1, y), at(w2, y), 0.06)
    edge(k, at(w2, y), at(w3, y), 0.06)
    edge(k, at(w4, y), at(w5, y), 0.06)
    edge(k, at(w5, y), at(w0, y), 0.06)
    stack(k, -182.75, -694.6, 0.82, 1.3, 7.2, 10.75, 'stock:#cbbb9c', { pots: 4, pot: '#3a3733' })
    const bands: [number, number, number][] = [
      [0.68, 1.16, 3],
      [4.3, 2.5, 6],
      [8.85, 2.15, 5],
      [13.0, 1.3, 3],
    ]
    range(k, p[6], p[7], bands, [2.2, 11.15])
    range(k, p[7], gate, [[2.1, 2.05, 4]], [3.75])
    function range(k: Kit, s: Vec2, t: Vec2, lights: [number, number, number][], pipes: number[]) {
      const split = 2.72
      wall(
        k,
        site,
        s,
        t,
        split,
        brick,
        lights.map(([u, w]) => opening(u, w, 0.95, 2.08, 0.09)),
        (holes, w, base) => {
          holes.forEach((o, i) => casement(k, o, lights[i][2], { bars: [2, 4], bar: lattice, sill: gauged }))
          k.box(0, split, 0.01, w, 0.07, 0.06, gauged)
          k.box(0, eaves - 0.12, 0.05, w, 0.2, 0.12, '#403c36')
          for (const u of pipes) downpipe(k, u - w / 2, eaves - 0.1, base)
          if (w > 10)
            for (const [i, u] of [2.3, 7.2, 11.4].entries())
              climber(k, u - w / 2, 1.9, 0, i ? 2.3 : 3.2, 11 + i, 46, i ? '#ecc6b4' : undefined)
        }
      )
      const holes = lights.map(([u, w]) => opening(u, w, 3.52, 4.68, 0.07))
      wall(
        k,
        site,
        s,
        t,
        eaves,
        render,
        holes,
        (list) => {
          list.forEach((o, i) => casement(k, o, lights[i][2], { bars: [2, 4], bar: lattice, sill: '#ddd8c8' }))
        },
        split
      )
    }
    // A flat-roofed stair block fills the corner between the range and B.
    const stairs: Vec2 = [-183.5, -689.95]
    wall(
      k,
      site,
      p[4],
      p[5],
      8.85,
      brick,
      [opening(1.8, 0.86, 3.98, 5.28, 0.12), opening(1.8, 0.86, 6.5, 7.7, 0.12)],
      (holes, w, base) => {
        for (const o of holes) {
          const spring = archedHead(k, o, 0.15, brick, gauged, 0.18)
          tympanum(k, o, spring, brick)
          casement(k, { ...o, head: spring }, 2, lawn)
        }
        // No photograph shows this corner. The door is an estimate.
        k.box(-0.9, 1.14, -0.02, 1.02, 2.3, 0.12, '#dcd8ca')
        k.box(-0.9, 1.1, 0.03, 0.84, 2.12, 0.06, '#4b4a44')
        k.box(0, 8.87, -0.12, w + 0.12, 0.12, 0.4, cap)
        downpipe(k, w / 2 - 0.2, 8.6, base)
      }
    )
    wall(k, site, p[5], stairs, 8.85, brick, [], (_, w) => k.box(0, 8.87, -0.12, w + 0.1, 0.12, 0.36, cap))
    wall(k, site, stairs, [-183.5, -686.2], 8.85, brick, [], undefined, 7.8)
    pitch(
      k,
      [at(p[5], 8.7), at(p[4], 8.7), at([-178.7, -686.2], 8.7), at([-183.5, -686.2], 8.7), at(stairs, 8.7)],
      lead
    )

    // The west and north walls have not been photographed. Repeat the
    // plain two-light casements and leave the narrow gap blank.
    wall(
      k,
      site,
      p[14],
      nw,
      eaves,
      brick,
      [2.2, 5.2, 8.4].flatMap((u) => [opening(u, 1.1, 1, 2.1, 0.09), opening(u, 1.1, 3.5, 4.6, 0.09)]),
      (holes) => holes.forEach((o) => casement(k, o, 2, { bars: [1, 3], bar: lattice, sill: gauged }))
    )
    wall(
      k,
      site,
      far,
      p[14],
      eaves,
      brick,
      [opening(3.4, 1.1, 3.5, 4.6, 0.09), opening(3.4, 1.1, 1.3, 2.3, 0.09)],
      (holes) => holes.forEach((o) => casement(k, o, 2, { bars: [1, 3], bar: lattice, sill: gauged }))
    )

    // The tall blank court with a glazed roof. A low tiled lobby and a
    // walled yard fill the strip of the outline towards the passage.
    const t1 = p[9],
      t2: Vec2 = [-168.06, -712.46],
      t3: Vec2 = [-171.92, -717.8],
      t4: Vec2 = [-181.17, -711.35]
    const blank = 7.15,
      peak = 9.55
    const rainwater = (_: unknown, w: number, base: number) => {
      k.box(0, blank - 0.02, 0.02, w + 0.1, 0.12, 0.3, cap)
      k.box(0, blank - 0.62, 0.008, w, 0.07, 0.04, gauged)
      downpipe(k, -w / 2 + 0.3, blank - 0.5, base, iron, 0.09, true)
      downpipe(k, -w / 2 + 0.95, blank - 0.2, 0.6, iron, 0.09, true)
    }
    wall(k, site, t1, t2, blank, brick, [], rainwater)
    wall(k, site, t3, t4, blank, brick, [], undefined, 5.6)
    for (const [s, t, base] of [
      [t2, t3, undefined],
      [t4, t1, undefined],
    ] as [Vec2, Vec2, number | undefined][])
      wall(
        k,
        site,
        s,
        t,
        blank,
        s === t4 ? 'stock:#ecc9a6' : brick,
        [],
        (_, w) => {
          const tint = s === t4 ? 'stock:#ecc9a6' : brick
          const top: Vec2[] = [
            [-w / 2, blank],
            [-w / 2 + 0.001, blank + 0.16],
            [0, peak + 0.2],
            [w / 2 - 0.001, blank + 0.16],
            [w / 2, blank],
          ]
          crested(k, top, blank, 0, tint)
          crested(k, top, blank, -0.28, tint, true)
          coping(k, top.slice(1, 4), -0.14, 0.4, cap)
        },
        base
      )
    const g: [Vec2, Vec2] = [mid(t1, t4), mid(t2, t3)]
    const lights = '#5f7270'
    const [r1, r2, r3, r4] = [t1, t2, t3, t4].map((q) => at(q, blank))
    const [h1, h2] = g.map((q) => at(q, peak))
    pitch(k, [r1, r2, h2, h1], lights)
    pitch(k, [r3, r4, h1, h2], lights)
    edge(k, h1, h2, 0.09, lead)
    const lerp = (u: Point, v: Point, t: number): Point => [
      u[0] + (v[0] - u[0]) * t,
      u[1] + (v[1] - u[1]) * t + 0.02,
      u[2] + (v[2] - u[2]) * t,
    ]
    for (let i = 1; i < 18; i++) {
      edge(k, lerp(r1, r2, i / 18), lerp(h1, h2, i / 18), 0.022, '#a4b0ad', 4)
      edge(k, lerp(r4, r3, i / 18), lerp(h1, h2, i / 18), 0.022, '#a4b0ad', 4)
    }
    // Plain rooms behind the court close the outline to the north.
    wall(
      k,
      site,
      p[13],
      far,
      5.9,
      brick,
      [opening(4.2, 1.1, 3.6, 4.7, 0.09), opening(8.2, 1.1, 3.6, 4.7, 0.09)],
      (holes, w) => {
        holes.forEach((o) => casement(k, o, 2, { bars: [1, 2], sill: gauged }))
        k.box(0, 5.9, -0.08, w + 0.1, 0.11, 0.32, cap)
      }
    )
    wall(k, site, t3, p[13], 5.9, brick, [], (_, w) => k.box(0, 5.9, -0.08, w + 0.1, 0.11, 0.32, cap))
    wall(k, site, far, t4, 5.9, brick, [], undefined, 5)
    pitch(k, [at(t3, 5.8), at(p[13], 5.8), at(far, 5.8), at(t4, 5.8)], lead)

    // Lobby and yard
    const jamb = along(p[11], p[12], 4.7),
      inner: Vec2 = [t1[0] + 0.819 * 5.84, t1[1] - 0.573 * 5.84]
    wall(k, site, p[10], p[11], 2.45, brick, [opening(1.15, 1.02, 0.42, 2.3, 0.1)], ([o], w, base, grade) => {
      const step = grade(o.x)
      k.box(o.x, (o.head + step) / 2, -0.07, o.w, o.head - step, 0.05, '#2b2c2d')
      for (const s of [-1, 1]) k.box(o.x + s * 0.24, 1.45, -0.04, 0.38, 1.3, 0.02, '#36383a')
      k.box(o.x + 0.36, 1.3, -0.01, 0.05, 0.14, 0.06, 'metal:#b79c66')
      k.box(o.x, (base + step) / 2, 0.13, o.w + 0.24, step - base, 0.3, 'stone:#b8ad98')
      k.tri([-w / 2, 2.45, 0], [w / 2, 2.45, 0], [w / 2 - 1.15, 3.35, 0], brick)
      k.tri([-w / 2, 2.45, 0], [w / 2 - 1.15, 3.35, 0], [-w / 2, 2.9, 0], brick)
    })
    wall(k, site, p[11], jamb, 2.45, brick, [opening(2.6, 1.1, 1.2, 2.2, 0.09)], ([o], w, base) => {
      casement(k, o, 2, { sill: gauged })
      downpipe(k, w / 2 - 0.15, 2.4, base)
    })
    wall(k, site, jamb, inner, 2.45, brick, [], (_, w) => {
      k.tri([-w / 2, 2.45, 0], [w / 2, 2.45, 0], [-w / 2 + 1.15, 3.35, 0], brick)
      k.tri([-w / 2 + 1.15, 3.35, 0], [w / 2, 2.45, 0], [w / 2, 2.9, 0], brick)
    })
    const [, q0, q1] = outset([p[10], p[11], jamb, inner], [0.14, 0.2, 0.14, 0])
    const rise0 = along(p[11], p[10], 1.15),
      rise1 = along(jamb, inner, 1.15)
    pitch(k, [at(q0, 2.33), at(q1, 2.33), at(rise1, 3.42), at(rise0, 3.42)], welsh, '#4a4742')
    pitch(k, [at(rise0, 3.42), at(rise1, 3.42), at(inner, 2.95), at(p[10], 2.95)], welsh)
    edge(k, at(q0, 2.3), at(q1, 2.3), 0.05)
    edge(k, at(rise0, 3.44), at(rise1, 3.44), 0.07, lead)
    wall(k, site, jamb, p[12], 2.1, brick, [], (_, w) => {
      k.box(0, 1.98, -0.17, w, 0.24, 0.34, brick)
      k.box(0, 2.13, -0.17, w + 0.04, 0.1, 0.44, cap)
      climber(k, 0, w - 0.4, 0, 2.7, 23, 110, '#a89cc4')
    })
    wall(k, site, p[12], t2, 2.1, brick, [], (_, w) => k.box(0, 2.13, -0.17, w + 0.04, 0.1, 0.44, cap))

    // Staircase A. Painted brick with a boarded, balconied bay beside B.
    const pairs = [1.8, 4.25, 6.3]
    const front = pairs.flatMap((u, i) => [
      ...(i < 2 ? [opening(u, 1, 0.78, 2.02, 0.1)] : [opening(u, 1.02, 0.02, 2.06, 0.16)]),
      opening(u, 1, 3.4, 4.72, 0.1),
    ])
    const [bayL, bayR] = [7.55, 10.35]
    front.push(opening((bayL + bayR) / 2, bayR - bayL, 0.3, 5.35, 0.02))
    wall(k, site, p[0], p[1], 5.55, limed, front, (holes, w, base, grade) => {
      const bay = holes[holes.length - 1]
      holes.slice(0, -1).forEach((o) => {
        if (o.sill > 0.5) return casement(k, o, 2, { sill: board })
        const step = grade(o.x)
        k.box(o.x, (o.head + step) / 2, -0.13, o.w, o.head - step, 0.05, '#6b4a2e')
        k.box(o.x, 1.45, -0.1, 0.56, 0.92, 0.03, 'glass:#4d5a60')
        k.box(o.x + 0.38, 1.1, -0.08, 0.05, 0.13, 0.07, 'metal:#b9a77a')
        k.box(o.x, (step + base) / 2, 0.16, 1.3, step - base, 0.36, 'stone:#b3a994')
      })
      const { x, w: bw } = bay
      // Weatherboards below, between and beside the glazing.
      const boards = (from: number, to: number) => {
        const n = Math.round((to - from) / 0.165)
        for (let i = 0; i < n; i++)
          k.box(x, from + ((i + 0.5) * (to - from)) / n, 0.028, bw, (to - from) / n + 0.012, 0.024, board, 0.09)
      }
      k.box(x, 2.8, -0.03, bw, 5.1, 0.04, board)
      boards(0.28, 0.82)
      boards(2.22, 2.98)
      boards(4.96, 5.36)
      const glaze = { ...bay, w: bw - 0.1, depth: 0.0 }
      casement(k, { ...glaze, sill: 0.84, head: 2.2 }, 3, { paint: board, sill: board, curtain: '#d5d0c4' })
      casement(k, { ...glaze, sill: 3.0, head: 4.94 }, 4, { paint: board })
      k.box(x, 2.93, 0.2, bw, 0.1, 0.36, board)
      k.box(x, 3.94, 0.35, bw, 0.07, 0.07, board)
      for (const s of [-1, 1]) k.box(x + (s * (bw - 0.07)) / 2, 3.94, 0.19, 0.06, 0.07, 0.32, board)
      for (let i = 0; i <= 24; i++)
        k.box(x + (i / 24 - 0.5) * (bw - 0.06), 3.44, 0.35, 0.034, 0.98, 0.03, board)
      plinth(k, w, base, grade, 0.13, '#2f2f2e')
      k.box(0, 5.46, 0.06, w, 0.2, 0.14, '#33332f')
      downpipe(k, w / 2 - 0.12, 5.4, base)
    })
    const rear = [1.7, 4.6, 7.5, 10.4].flatMap((u) => [
      opening(u, 1, 0.9, 2.1, 0.1),
      opening(u, 1, 3.4, 4.6, 0.1),
    ])
    wall(k, site, sw, p[16], 5.55, limed, rear, (holes, w, base, grade) => {
      holes.forEach((o) => casement(k, o, 2, { sill: board }))
      plinth(k, w, base, grade, 0.13, '#2f2f2e')
      k.box(0, 5.46, 0.06, w, 0.2, 0.14, '#33332f')
    })
    const end = [2, 5.3, 8.6].flatMap((u) => [opening(u, 1, 0.9, 2.1, 0.1), opening(u, 1, 3.4, 4.6, 0.1)])
    wall(k, site, p[16], p[0], 5.55, limed, end, (holes, w, base, grade) => {
      holes.forEach((o) => casement(k, o, 2, { sill: board }))
      plinth(k, w, base, grade, 0.13, '#2f2f2e')
      k.box(0, 5.46, 0.06, w, 0.2, 0.14, '#33332f')
    })
    const ne: Vec2 = [-175.95, -679.2]
    const [s0, s1, s2, s3] = outset([p[16], p[0], ne, sw], [0.3, 0.3, 0, 0.3])
    const start = along(mid(p[16], p[0]), mid(sw, ne), 3.9),
      stop = mid(sw, ne)
    const l = 5.42
    pitch(k, [at(s0, l), at(s1, l), at(start, 7.75)], welsh, '#3c3a36')
    pitch(k, [at(s1, l), at(s2, l), at(stop, 7.75), at(start, 7.75)], welsh, '#3c3a36')
    pitch(k, [at(s3, l), at(s0, l), at(start, 7.75), at(stop, 7.75)], welsh, '#3c3a36')
    for (const [u, v] of [
      [at(s0, l), at(start, 7.75)],
      [at(s1, l), at(start, 7.75)],
      [at(start, 7.75), at(stop, 7.75)],
    ])
      edge(k, u, v, 0.075, 'slate:#6d7378')
    for (const [u, v] of [
      [s0, s1],
      [s1, s2],
      [s3, s0],
    ])
      edge(k, at(u, l - 0.02), at(v, l - 0.02), 0.06)
    if (k.scope !== 'building') malloryGround(k)
    return true

    function frame(s: Vec2, t: Vec2): [number, number, number, number] {
      return [(s[0] + t[0]) / 2, 0, (s[1] + t[1]) / 2, Math.atan2(s[1] - t[1], t[0] - s[0])]
    }
  },
}
export default model

// Brickwork between two heights with openings, in the frame of its parent.
function courseWall(
  k: Kit,
  l: number,
  r: number,
  base: number,
  top: number,
  holes: ReturnType<typeof opening>[]
) {
  const ys = [...new Set([base, top, ...holes.flatMap((o) => [o.sill, o.head])])].sort((a, b) => a - b)
  for (let i = 1; i < ys.length; i++) {
    const [lo, hi] = [ys[i - 1], ys[i]]
    let left = l
    const pier = (right: number) => {
      if (right - left > 0.001) panel(k, (left + right) / 2, (lo + hi) / 2, 0, right - left, hi - lo, brick)
    }
    for (const o of holes) {
      if (o.sill >= hi - 1e-6 || o.head <= lo + 1e-6) continue
      pier(o.x - o.w / 2)
      left = o.x + o.w / 2
    }
    pier(r)
  }
  for (const { x, w, sill, head, depth } of holes)
    for (const s of [-1, 1]) {
      const u = x + (s * w) / 2
      const q: Point[] = [
        [u, sill, 0],
        [u, sill, -depth],
        [u, head, -depth],
        [u, head, 0],
      ]
      if (s < 0) q.reverse()
      k.tri(q[0], q[1], q[2], gauged)
      k.tri(q[0], q[2], q[3], gauged)
    }
}
