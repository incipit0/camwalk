import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../../art/pixel'
import type { Feature, Vec2 } from '../../../geo'
import { foundationLevel } from '../../foundations'
import { terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { walkHeight } from '../../walkHeight'
import { beam, mapper, roofed, rolls, side, slope, studs, wing, type Plan } from '../conduitShell'
import type { Place } from '../placePainters'
import { garageDoor, gardenWall, glazed, houseDoor, pave, sheet, shrub, stack, type P3 } from '../placeParts'
import { sapling, thicket } from '../ruralParts'
import plan from './plans/conduitHomes'

// Six houses at the north end of Conduit Head Road.
// Clement's End, about 1926: photograph and text of January 2024.
// Conduit Rise, 1914: text only, so every opening and the wall line are estimated.
// https://www.greatercambridgeplanning.org/media/hrvfkgtz/conduit-head-road-conservation-area-appraisal.pdf
// Conduit Head, 1910, garden side, 12 March 2022. The other sides are estimated.
// https://commons.wikimedia.org/wiki/File:Conduit_Head,_Conduit_Head_Road,_Cambridge.jpg
// House beside the drive, 6 December 2008: https://www.geograph.org.uk/photo/1071663
// The two later houses to its west and south were not seen. Their finishes and
// openings are estimated by type. All eaves, ridges and wings are fitted to the
// 1 m Environment Agency survey of about December 2019.
type Glazing = Parameters<typeof glazed>[5]
const PI = Math.PI
const lead = 'metal:#9ca3a7',
  gravel = 'aggregate:#b09a76'

/** Paint from the first corner of one mapped wall, with local heights of the ground. */
function from(k: Kit, site: Feature, edge: number, paint: (ground: (x: number, z: number) => number) => void) {
  const a = site.points[edge],
    b = site.points[(edge + 1) % site.points.length]
  const level = foundationLevel(site),
    map = mapper(a, b)
  k.at(a[0], 0, a[1], yawOf(a, b), () =>
    paint((x, z) => (k.scope === 'building' ? 0 : terrainHeight(...map(x, z)) - level))
  )
}
const windows = (k: Kit, style: Glazing, ...list: [x: number, y: number, w: number, h: number, n: number][]) =>
  list.forEach(([x, y, w, h, lights]) => glazed(k, x, y, w, h, { ...style, lights }))

/** Timber window with small square panes. */
function panes(k: Kit, x: number, y: number, w: number, h: number, columns: number, rows: number) {
  const paint = '#f0ece2'
  glazed(k, x, y, w, h, { frame: paint, lights: columns > 2 ? 2 : 1, sill: paint })
  for (let i = 1; i < rows; i++) k.box(x, y + (i / rows) * h, 0.034, w - 0.06, 0.03, 0.03, paint)
  for (let i = 1; i < columns; i++)
    if (columns !== 4 || i !== 2) k.box(x + (i / columns - 0.5) * w, y + h / 2, 0.034, 0.03, h, 0.03, paint)
}
/** Open pediment on the current wall, its foot at y. */
function pediment(k: Kit, x: number, y: number, w: number, rise: number, depth: number, paint: string) {
  for (const s of [-1, 1]) {
    beam(k, [x + (s * w) / 2, y, depth / 2], [x, y + rise, depth / 2], 0.12, depth, paint)
    k.box(x + s * (w / 2 - 0.14), y - 0.06, depth / 2, 0.34, 0.12, depth, paint)
  }
}
/** Leaves of a wall creeper, scattered over boxes of the current wall. */
function creeper(
  k: Kit,
  seed: number,
  ...areas: [x0: number, x1: number, y0: number, y1: number, n: number][]
) {
  const next = rng(seed * 7919)
  for (const [x0, x1, y0, y1, n] of areas)
    for (let i = 0; i < n; i++) {
      const x = x0 + next(x1 - x0),
        y = y0 + next(y1 - y0),
        turn = next(1.8) - 0.9,
        r = 0.2 + next(0.2)
      const [c, s] = [Math.cos(turn) * r, Math.sin(turn) * r]
      const at = (u: number, v: number): P3 => [
        x + u * c * 0.5 - v * s,
        y + u * s * 0.5 + v * c,
        0.03 + (v + 0.5) * 0.12,
      ]
      const tint = 'xuLeaves:' + ['#a4bb8b', '#8fa878', '#b9a27c'][Math.floor(next(3))]
      k.tri(at(-1, -0.5), at(1, -0.5), at(1, 0.5), tint, [
        [0.13, 0.05],
        [0.875, 0.05],
        [0.875, 0.98],
      ])
      k.tri(at(-1, -0.5), at(1, 0.5), at(-1, 0.5), tint, [
        [0.13, 0.05],
        [0.875, 0.98],
        [0.13, 0.98],
      ])
    }
}
const outline = (k: Kit, ring: Vec2[], finish: string, z = 0) =>
  sheet(
    k,
    ring.map(([x, y]): P3 => [x, y, z]),
    finish
  )

function clementsEnd(k: Kit, site: Feature) {
  const render = 'matte:#e6d2c5',
    tile = 'slate:#b8a593',
    white = '#f0ece2',
    pale = 'paintedStock:#e3d7c4',
    cream = 'metal:#dccfae'
  from(k, site, 2, (ground) => {
    const main: Plan = [0.9, 12.2, -8.5, -1.3]
    wing(k, main, 5.7, render, {
      front() {
        panes(k, -3.5, 3.5, 1.35, 1.5, 4, 4)
        panes(k, -3.5, 1, 1.45, 1.3, 4, 3)
        panes(k, -2.35, 1.05, 0.42, 1.1, 1, 3)
        panes(k, 3.4, 3.5, 1.2, 1.5, 4, 4)
        panes(k, 3.4, 0.75, 1.15, 1.75, 4, 5)
        k.box(0, 5.42, 0.03, 11.3, 0.09, 0.06, render)
      },
      right() {
        panes(k, -2.7, 3.55, 0.9, 1.35, 2, 4)
      },
      back() {
        for (const x of [-3.7, 0, 3.7]) panes(k, x, 3.5, 1.35, 1.5, 4, 4)
        for (const x of [-3.7, 3.7]) panes(k, x, 0.9, 1.6, 1.5, 4, 4)
        houseDoor(k, 0, ground(6.55, -8.8), white)
      },
      left() {
        // Small side porch with a pediment of its own.
        const y = ground(0.6, -2.7)
        k.at(2.15, y, 0, 0, () => {
          k.box(0, 1.02, 0.04, 0.9, 2.05, 0.06, '#dfe0d8')
          for (const s of [-1, 1]) k.box(s * 0.62, 1.1, 0.12, 0.16, 2.2, 0.24, white)
          k.box(0, 2.26, 0.22, 1.6, 0.14, 0.44, white)
          outline(
            k,
            [
              [-0.74, 2.3],
              [0.74, 2.3],
              [0, 2.72],
            ],
            white,
            0.3
          )
          pediment(k, 0, 2.38, 1.64, 0.42, 0.46, white)
        })
        panes(k, -1.6, 3.55, 0.9, 1.35, 2, 4)
      },
    })
    roofed(k, main, 'x', {
      eaves: 5.7,
      ridge: 7.8,
      hips: [3.6, 3.6],
      over: 0.35,
      finish: tile,
      wall: render,
      trim: '#4d443e',
    })
    // Rolls on the slopes seen from the lane, under heavy hip tiles.
    const drop = 5.7 - (2.1 / 3.6) * 0.35,
      [l, r, back, front] = [0.55, 12.55, -8.85, -0.95]
    const peak: P3[] = [
      [4.5, 7.8, -4.9],
      [8.6, 7.8, -4.9],
    ]
    const roll = 'matte:#71655a'
    rolls(k, [[l, drop, front], [r, drop, front], peak[1], peak[0]], roll, 0.36, 3)
    rolls(k, [[l, drop, back], [l, drop, front], peak[0]], roll, 0.36, 3)
    rolls(k, [[r, drop, front], [r, drop, back], peak[1]], roll, 0.36, 3)
    for (const [x, end] of [
      [l, peak[0]],
      [r, peak[1]],
    ] as [number, P3][])
      for (const z of [front, back]) k.rod(x, drop + 0.03, z, end[0], end[1] + 0.03, end[2], 0.12, tile, 6)

    // The centre bay rises to a plain parapet with the main door below.
    const bay: Plan = [4.55, 8.55, -3, 0]
    wing(k, bay, 6.45, render, {
      left() {},
      right() {},
      front(w) {
        panes(k, 0, 3.45, 1.35, 1.55, 4, 4)
        for (const s of [-1, 1]) panes(k, s * 1.28, 3.55, 0.52, 1.35, 2, 4)
        k.box(0, 6.05, 0.025, w + 0.05, 0.08, 0.05, render)
        k.at(0, ground(6.55, 0.3), 0, 0, () => {
          k.box(0, 1.02, 0.03, 0.98, 2.04, 0.05, white)
          for (const s of [-1, 1])
            for (const y of [0.45, 1.35]) k.box(s * 0.22, y, 0.062, 0.32, 0.68, 0.014, '#e2ded3')
          const arc = Array.from(
            { length: 9 },
            (_, i): Vec2 => [0.47 * Math.cos((i * PI) / 8), 2.08 + 0.47 * Math.sin((i * PI) / 8)]
          )
          outline(k, arc, 'glass:#4b545a', 0.03)
          for (let i = 1; i < 6; i++) {
            const t = (i * PI) / 6
            k.rod(0, 2.1, 0.045, 0.46 * Math.cos(t), 2.08 + 0.46 * Math.sin(t), 0.045, 0.014, white, 4)
          }
          for (let i = 0; i < 8; i++) {
            const t = ((i + 0.5) * PI) / 8
            const [x, y] = [0.56 * Math.cos(t), 2.08 + 0.56 * Math.sin(t)]
            k.box(x, y, 0.08, 0.24, 0.16, 0.16, white, 0, 0, t + PI / 2)
          }
          for (const s of [-1, 1]) {
            k.box(s * 0.78, 1.12, 0.12, 0.24, 2.24, 0.24, white)
            k.box(s * 0.78, 2.3, 0.15, 0.34, 0.14, 0.32, white)
          }
          pediment(k, 0, 2.48, 2.05, 0.6, 0.42, white)
          k.box(0, -0.06, 0.35, 1.7, 0.16, 0.7, 'stone:#c9c1b2')
          k.box(0.34, 1, 0.075, 0.05, 0.1, 0.04, 'metal:#b79a5c')
        })
      },
    })
    k.box(6.55, 6.35, -1.6, 3.7, 0.06, 2.7, lead)
    k.box(6.55, 6.5, -0.1, 4.16, 0.12, 0.34, render)
    for (const x of [4.65, 8.45]) k.box(x, 6.5, -1.6, 0.34, 0.12, 2.8, render)
    // Square bay on the south-west end.
    wing(k, [11.5, 13, -6.4, -3.4], 5.3, render, {
      front() {},
      back() {},
      right() {
        panes(k, 0, 3.4, 1.9, 1.5, 4, 4)
        panes(k, 0, 0.9, 1.9, 1.7, 4, 5)
      },
    })
    k.box(12.3, 5.36, -4.9, 1.6, 0.12, 3.2, render)
    // The tall end stack is painted, like the shorter one behind the bay.
    for (const [x, z, low, top, w, d] of [
      [0.47, -4.5, -0.9, 9.7, 0.92, 1.05],
      [8.1, -5.7, 6.4, 8.95, 0.95, 0.75],
    ]) {
      k.box(x, (low + top) / 2, z, w, top - low, d, pale)
      k.box(x, top - 0.2, z, w + 0.12, 0.1, d + 0.12, pale)
      k.box(x, top + 0.02, z, w + 0.06, 0.12, d + 0.06, pale)
      k.cyl(x, top + 0.18, z, 0.12, 0.14, 0.24, '#a5735a', 8)
    }
    for (const [x, z, y] of [
      [4.25, -1.22, 5.4],
      [4.72, 0.08, 6],
    ]) {
      k.rod(x, -0.3, z, x, y, z, 0.05, cream, 7)
      k.box(x, y, z, 0.2, 0.22, 0.16, cream)
    }
    // Creeper covers the bay and spreads over the wall on its left.
    k.at(6.55, 0, 0, 0, () => {
      creeper(k, 5, [-2, -1.6, 0, 6.3, 48], [1.6, 2, 0.5, 6.2, 36], [-1.6, 1.6, 5.15, 6.3, 48])
      creeper(k, 6, [-1.7, -1, 0.2, 3.3, 38], [1, 1.7, 0.6, 3.3, 28], [-1, 1, 3.05, 3.35, 10])
    })
    k.at(3.6, 0, -1.3, 0, () => creeper(k, 7, [-0.6, 0.6, 2.4, 3.3, 16], [0.2, 0.85, 3.3, 5, 14]))
  })
}

function conduitRise(k: Kit, site: Feature) {
  const render = 'matte:#f1ece0',
    tile = 'slate:#8f6450',
    boarding = 'matte:#e4ddcd',
    trim = '#ddd6c6'
  const style: Glazing = { frame: '#ebe6d9', transom: 0.72, sill: tile }
  from(k, site, 4, (ground) => {
    const main: Plan = [1.8, 10, -19.3, 0],
      east: Plan = [10, 14.5, -6.6, -0.45],
      west: Plan = [0, 1.8, -6.4, -0.45]
    const gable = () => {
      // Lapped boards fill the gable above the bedroom windows.
      const half = (y: number) => 4.1 * (1 - (y - 5.45) / 3.75)
      for (let y = 5.55; y < 8.9; y += 0.28) k.box(0, y, 0.012, 2 * half(y + 0.03) - 0.1, 0.05, 0.03, trim)
    }
    wing(k, main, 5.45, render, {
      front() {
        windows(k, style, [-1.9, 1.1, 2.7, 1.4, 5], [2.3, 1.2, 1.6, 1.3, 3])
        windows(k, style, [-2, 3.55, 1.7, 1.25, 3], [2, 3.55, 1.7, 1.25, 3])
        gable()
        windows(k, style, [0, 6.3, 1.2, 1, 2])
      },
      right() {
        windows(k, style, [-0.6, 1.3, 1.7, 1.2, 3], [3.6, 1.3, 1.7, 1.2, 3], [7.2, 1.3, 1.1, 1.1, 2])
        windows(k, style, [0.4, 3.75, 1.1, 1.1, 2], [5.4, 3.75, 1.7, 1.1, 3])
      },
      left() {
        windows(k, style, [1.1, 1, 1.7, 1.3, 3], [1.1, 3.75, 1.1, 1.1, 2])
      },
      back() {
        windows(k, style, [-1.9, 1, 2.2, 1.4, 4], [1.9, 3.55, 1.7, 1.25, 3], [-1.9, 3.55, 1.7, 1.25, 3])
        houseDoor(k, 1.9, ground(4, -19.6), '#54695c')
        gable()
        windows(k, style, [0, 6.3, 1.2, 1, 2])
      },
    })
    wing(k, east, 5, render, {
      front() {
        const x = -0.95,
          y = ground(11.3, -0.2)
        houseDoor(k, x, y, '#4c6156', '#ebe6d9')
        k.at(x, y, 0, 0, () => {
          slope(
            k,
            [
              [-0.95, 2.35, 0.95],
              [0.95, 2.35, 0.95],
              [0.95, 2.95, 0],
              [-0.95, 2.95, 0],
            ],
            tile,
            trim
          )
          for (const s of [-0.8, 0.8]) beam(k, [s, 1.75, 0.03], [s, 2.33, 0.85], 0.1, 0.1, trim)
        })
        windows(k, style, [1.15, 1.35, 1.6, 1.2, 3], [-0.95, 3.6, 1.1, 1.1, 2], [1.15, 3.6, 1.1, 1.1, 2])
      },
      right() {
        windows(k, style, [0, 1.6, 2.1, 1.3, 4], [0, 3.7, 1.6, 1.2, 3])
      },
      back() {
        windows(k, style, [0, 1.5, 1.6, 1.2, 3], [0, 3.6, 1.1, 1.1, 2])
      },
    })
    wing(k, west, 4.9, render, {
      front() {
        windows(k, style, [-0.05, 1, 0.9, 1.2, 2], [-0.05, 3.5, 0.9, 1.1, 2])
      },
      left() {
        windows(k, style, [0, 0.9, 2.1, 1.4, 4], [0, 3.5, 1.6, 1.2, 3])
      },
      back() {},
    })
    roofed(k, main, 'z', { eaves: 5.45, ridge: 9.2, finish: tile, wall: boarding, trim })
    // Lower ridges run on until the main slopes hide them.
    roofed(k, [7.2, 14.5, -6.6, -0.45], 'x', { eaves: 5, ridge: 7.9, finish: tile, wall: render, trim })
    roofed(k, [0, 4.2, -6.4, -0.45], 'x', { eaves: 4.9, ridge: 7.6, finish: tile, wall: render, trim })
    // The west slope sweeps down over an outshut.
    const shut: Plan = [-0.3, 1.8, -19.3, -11.6]
    wing(k, shut, 3.1, render, {
      left() {
        windows(k, style, [-2.2, 1.1, 1.6, 1.1, 3], [1.8, 1.1, 1.6, 1.1, 3])
      },
    })
    for (const which of ['front', 'back'] as const)
      side(k, shut, which, () => {
        const high = which === 'front' ? 1 : -1
        const ring: Vec2[] = [
          [-1.05, -0.9],
          [1.05, -0.9],
          [1.05, high > 0 ? 5 : 3.1],
          [-1.05, high > 0 ? 3.1 : 5],
        ]
        outline(k, ring, render)
      })
    slope(
      k,
      [
        [-0.7, 2.8, -11.35],
        [-0.7, 2.8, -19.45],
        [1.85, 5.13, -19.45],
        [1.85, 5.13, -11.35],
      ],
      tile,
      trim
    )
    k.box(-0.76, 2.76, -15.4, 0.1, 0.09, 8.1, 'metal:#3b3b3a')
    // Pale stacks with red brick bands dominate the roof.
    for (const [x, z, low, top, w, d, pots] of [
      [3.7, -2.7, 6, 10.9, 1.5, 0.95, 3],
      [5.9, -14.2, 8, 10.7, 0.95, 1.5, 2],
      [14, -3.5, 6.6, 9.9, 0.8, 1.3, 2],
    ]) {
      k.box(x, (low + top) / 2, z, w, top - low, d, 'stock:#e3cf9f')
      for (const [y, h, o] of [
        [top - 0.75, 0.08, 0.05],
        [top - 0.34, 0.3, 0.05],
        [top - 0.08, 0.14, 0.16],
      ])
        k.box(x, y, z, w + o, h, d + o, 'brick:#b05f47')
      for (let i = 0; i < pots; i++) {
        const u = (i - (pots - 1) / 2) * 0.42
        k.cyl(x + (w > d ? u : 0), top + 0.2, z + (w > d ? 0 : u), 0.11, 0.14, 0.42, '#b0694b', 8)
      }
    }
  })
}

function conduitHead(k: Kit, site: Feature) {
  const brick = 'stock:#dcc79d',
    panel = 'plaster:#efe5cc',
    oak = 'matte:#3b2e26',
    tile = 'slate:#69544b',
    trim = '#3d322b',
    amber = '#a5693d'
  const style: Glazing = { frame: '#3b332d', transom: 0.7, sill: '' }
  /** Close studding with a rail at its foot and head. */
  const timbered = (k: Kit, ring: Vec2[], rails: number[]) => {
    outline(k, ring, panel, 0.012)
    studs(k, ring, oak)
    const w = Math.max(...ring.map(([x]) => x)) * 2
    for (const y of rails) k.box(0, y, 0.03, w, 0.2, 0.07, oak)
  }
  from(k, site, 1, (ground) => {
    const range: Plan = [-1.9, 5.05, -18.9, 0],
      arm: Plan = [-6.9, -1.9, -8.9, -2.2],
      gambrel: Plan = [5.05, 14.8, -6.8, 0]
    const upper: Vec2[] = [
      [-3.47, 2.75],
      [3.47, 2.75],
      [3.47, 4.95],
      [-3.47, 4.95],
    ]
    wing(k, range, 5, brick, {
      front() {
        timbered(k, upper, [2.75, 4.88])
        windows(k, style, [-1.55, 0.55, 2, 1.8, 3], [1.6, 0.55, 2, 1.8, 3])
        k.at(0, 0, 0.03, 0, () => windows(k, style, [-1.6, 3.35, 1.7, 1.35, 3], [1.65, 3.35, 1.7, 1.35, 3]))
      },
      right() {
        windows(k, style, [0.2, 1.4, 1.6, 1.2, 3], [5.6, 1.4, 1.6, 1.2, 3])
        windows(k, style, [0.2, 3.5, 1.6, 1.15, 3], [5.6, 3.5, 1.1, 1.15, 2])
      },
      back() {
        windows(k, style, [-1.7, 1.4, 1.7, 1.2, 3])
        timbered(k, upper, [2.75, 4.95])
        k.at(0, 0, 0.03, 0, () => windows(k, style, [0, 3.4, 2.2, 1.3, 4]))
        const top: Vec2[] = [
          [-3.4, 5.05],
          [3.4, 5.05],
          [0, 7.75],
        ]
        studs(k, top, oak)
      },
      left() {
        // Front door in the recess between two low ranges, under a tiled hood.
        const x = -4.85,
          y = ground(-2.2, -14.3)
        houseDoor(k, x, y, '#6b4a33', '#3b332d')
        k.at(x, y, 0, 0, () => {
          for (const s of [-1, 1]) {
            slope(
              k,
              [
                [s * 1, 2.3, 1],
                [s * 1, 2.3, 0],
                [0, 3.1, 0],
                [0, 3.1, 1],
              ],
              tile,
              trim
            )
            beam(k, [s * 0.8, 1.6, 0.03], [s * 0.8, 2.36, 0.85], 0.12, 0.12, oak)
          }
          k.box(0, 2.4, 0.9, 1.7, 0.12, 0.1, oak)
        })
        windows(k, style, [-4.85, 3.55, 1.6, 1.15, 3], [-8, 3.75, 1.1, 1, 2])
      },
    })
    roofed(k, range, 'z', { eaves: 5, ridge: 7.8, hips: [3.4, 0], finish: tile, wall: panel, trim })

    // The west arm sweeps down to one storey on the garden side.
    wing(k, arm, 3.1, brick, {
      front() {
        windows(k, style, [-1, 0.6, 2.2, 1.5, 4], [1.6, 0.6, 1.1, 1.5, 2])
      },
      left() {
        const ring: Vec2[] = [
          [-3.35, 3.1],
          [3.35, 3.1],
          [-0.85, 7.95],
          [-3.35, 5.15],
        ]
        outline(k, ring, panel)
        studs(k, ring, oak)
        k.box(0, 3.1, 0.03, 6.7, 0.2, 0.07, oak)
        windows(k, style, [-0.6, 0.8, 1.7, 1.3, 3])
        k.at(0, 0, 0.03, 0, () => windows(k, style, [-0.9, 3.9, 1.7, 1.2, 3]))
      },
    })
    side(k, arm, 'back', (w) => {
      k.box(0, 2.15, -0.1, w, 6.1, 0.2, brick)
      windows(k, style, [1.4, 3.6, 1.6, 1.15, 3])
    })
    const eaves: [number, number][] = [
      [2.75, -1.9],
      [4.85, -9.2],
    ]
    for (const [y, z] of eaves) {
      slope(
        k,
        [
          [-7.1, y, z],
          [1.6, y, z],
          [1.6, 8, -6.4],
          [-7.1, 8, -6.4],
        ],
        tile,
        trim
      )
      beam(k, [-7.1, y - 0.08, z], [-7.1, 7.92, -6.4], 0.18, 0.05, trim)
      k.box(-4.5, y - 0.02, z + (z > -5 ? 0.05 : -0.05), 5.2, 0.1, 0.1, 'metal:#c9c8c0')
    }
    k.rod(-7.1, 8.02, -6.4, 1.6, 8.02, -6.4, 0.09, tile, 6)

    // Gambrel wing: tiles below, pale sheets above, three flat dormers.
    wing(k, gambrel, 3.1, brick, {
      front() {
        const floor = ground(9.9, 0.3)
        for (const x of [-0.95, 1.25, 3.45])
          glazed(k, x, floor + 0.05, 2.12, 2.16, {
            frame: amber,
            lights: 3,
            transom: 0.12,
            sill: 'stone:#bdb5a6',
          })
        windows(k, { frame: amber, transom: 0, sill: amber }, [-3.35, 1.15, 2, 0.95, 3])
        k.box(0.2, 2.36, 0.08, 9, 0.12, 0.18, lead)
        for (let i = 0; i < 9; i++) k.box(-4.3 + i * 0.24, 0.35, 0.09, 0.03, 1.4, 0.03, '#8d7a62')
        for (let i = 0; i < 5; i++) k.box(-3.34, -0.15 + i * 0.28, 0.11, 2.05, 0.03, 0.03, '#8d7a62')
      },
      right() {
        outline(
          k,
          [
            [-3.4, 3.1],
            [3.4, 3.1],
            [1.95, 5.5],
            [0, 6.8],
            [-1.95, 5.5],
          ],
          tile
        )
        windows(k, style, [0, 0.8, 1.7, 1.3, 3])
        k.at(0, 0, 0.02, 0, () => windows(k, style, [0, 3.6, 1.7, 1.2, 3]))
      },
      back() {
        windows(k, style, [-2.6, 1.2, 1.6, 1.1, 3], [2, 1.2, 1.6, 1.1, 3])
      },
    })
    for (const s of [1, -1]) {
      const z = (v: number) => -3.4 + s * v
      slope(
        k,
        [
          [5.05, 2.85, z(3.7)],
          [15, 2.85, z(3.7)],
          [15, 5.6, z(1.95)],
          [5.05, 5.6, z(1.95)],
        ],
        tile,
        trim
      )
      const sheets: P3[] = [
        [2.6, 5.6, z(1.95)],
        [15, 5.6, z(1.95)],
        [15, 6.9, z(0)],
        [2.6, 6.9, z(0)],
      ]
      slope(k, sheets, 'metal:#aeb3b4', trim)
      if (s > 0) rolls(k, sheets, 'metal:#959b9d', 1.24, 3)
      k.box(10.02, 2.82, z(3.76), 9.9, 0.1, 0.1, 'metal:#c9c8c0')
      beam(k, [15, 2.78, z(3.7)], [15, 5.53, z(1.95)], 0.16, 0.05, trim)
      beam(k, [15, 5.53, z(1.95)], [15, 6.83, z(0)], 0.16, 0.05, trim)
    }
    k.rod(5, 6.92, -3.4, 15, 6.92, -3.4, 0.08, lead, 6)
    for (const x of [6.7, 9.8, 12.9]) {
      k.box(x, 4.3, -0.82, 1.62, 1.7, 1.36, tile)
      k.box(x, 5.2, -0.76, 1.86, 0.1, 1.6, lead)
      k.at(x, 0, -0.14, 0, () => glazed(k, 0, 3.68, 1.45, 1.4, { ...style, lights: 3 }))
    }

    // Low ranges on the side of the forecourt.
    const store: Plan = [-6.4, -1.9, -18.9, -16.2],
      scullery: Plan = [-5, -1.9, -12.4, -8.9]
    wing(k, store, 2.4, brick, {
      front() {
        windows(k, style, [0.4, 1.2, 1.1, 0.9, 2])
      },
      left() {
        k.box(0, ground(-6.7, -17.5) + 1, 0.03, 0.95, 2, 0.05, oak)
      },
      back() {},
    })
    roofed(k, store, 'x', { eaves: 2.4, ridge: 3.5, over: 0.2, finish: tile, wall: brick, trim })
    wing(k, scullery, 2.4, brick, {
      left() {
        windows(k, style, [-0.6, 1.1, 1.2, 1, 2])
      },
      right() {},
      back() {
        windows(k, style, [0, 1.1, 1.1, 1, 2])
      },
    })
    roofed(k, [-5, -1.9, -12.4, -8.8], 'z', {
      eaves: 2.4,
      ridge: 3.4,
      over: 0.2,
      finish: tile,
      wall: brick,
      trim,
    })
    k.box(-6, 0.75, -9.5, 1.9, 3.3, 1.3, brick)
    k.box(-6, 2.44, -9.5, 2.05, 0.1, 1.45, lead)
    // A low walled terrace fills the west corner of the mapped outline.
    for (const [x, z, w, d] of [
      [-8.6, -2.35, 3.4, 0.24],
      [-10.2, -5.4, 0.24, 6.3],
      [-8.6, -8.45, 3.4, 0.24],
    ]) {
      k.box(x, 0.02, z, w, 1.4, d, brick)
      k.box(x, 0.75, z, w + 0.08, 0.08, d + 0.08, 'stone:#c9c0b0')
    }
    for (const [x, z, s] of [
      [-9.3, -3.4, 0.7],
      [-9.2, -5.6, 0.85],
      [-9.3, -7.5, 0.65],
      [-7.7, -3.3, 0.55],
    ])
      k.ball(x, 0.35, z, s, s * 0.95, s * 0.9, 'grass:' + (s > 0.68 ? '#5d7f45' : '#86905c'))
    stack(k, -0.6, -6.5, 7.2, 9.7, brick, 3)
    stack(k, 1.6, -14.4, 7.2, 9.3, brick, 2)
    stack(k, 8.4, -4.7, 5.4, 7.7, brick, 2)
  })
}

/** Plain two-storey brick house of the later 20th century. */
type Later = { brick: string; tile: string; frame: string; door: string; band: string }
const later = (house: Later): Glazing => ({ frame: house.frame, sill: 'brick:#9d6f58' })

function driveHouse(k: Kit, site: Feature) {
  const house: Later = {
    brick: 'stock:#efcbb0',
    tile: 'slate:#6e605a',
    frame: '#ebe8df',
    door: '#5a3a2c',
    band: '#ddd6c6',
  }
  const { brick, tile, band } = house,
    style = later(house)
  const main: Plan = [0, 13.7, -7.1, 0]
  from(k, site, 3, (ground) => {
    const belt = (w: number) => k.box(0, 2.78, 0.02, w + 0.04, 0.2, 0.06, band)
    wing(k, main, 5.6, brick, {
      front(w) {
        belt(w)
        windows(k, style, [2.6, 0.75, 2.4, 1.5, 3], [5.5, 0.95, 1.2, 1.3, 2])
        windows(k, style, [-4.9, 3.5, 1.7, 1.2, 2], [-1.6, 3.5, 1.2, 1.2, 2], [2.6, 3.5, 1.7, 1.2, 2])
        windows(k, style, [5.5, 3.5, 1.2, 1.2, 2])
        houseDoor(k, -1.75, ground(5.1, 0.3), house.door)
      },
      right(w) {
        belt(w)
        garageDoor(k, 1.75, ground(14, -5.3), 2.3, '#cfc9ba')
        windows(k, style, [-1.7, 1, 1.7, 1.2, 2], [-1.7, 3.5, 1.7, 1.2, 2], [1.7, 3.5, 1.7, 1.2, 2])
      },
      back(w) {
        belt(w)
        windows(k, style, [-4.6, 0.95, 1.7, 1.3, 2], [0.4, 0.15, 2.4, 2.1, 3], [4.6, 0.95, 1.7, 1.3, 2])
        windows(k, style, [-4.6, 3.5, 1.7, 1.2, 2], [0.4, 3.5, 1.2, 1.2, 2], [4.6, 3.5, 1.7, 1.2, 2])
      },
      left(w) {
        belt(w)
        windows(k, style, [0, 3.5, 1.2, 1.2, 2])
      },
    })
    roofed(k, main, 'x', { eaves: 5.6, ridge: 7.8, finish: tile, wall: brick, trim: '#4a3c33' })
    // The surveyed lean-to runs on as a canopy over the front door.
    wing(k, [1, 4.4, -0.1, 2.2], 2.2, brick, {
      front() {
        windows(k, style, [0, 1, 1.7, 1, 2])
      },
      left() {},
      right() {},
    })
    slope(
      k,
      [
        [0.8, 2.2, 2.45],
        [6.3, 2.2, 2.45],
        [6.3, 3, 0],
        [0.8, 3, 0],
      ],
      tile,
      band
    )
    k.box(3.55, 2.14, 2.47, 5.5, 0.16, 0.04, '#4a3c33')
    k.box(6.15, 1, 2.25, 0.12, 2.5, 0.12, '#4a3c33')
    for (const x of [1, 4.4])
      k.at(x, 0, 0, x > 2 ? PI / 2 : -PI / 2, () => {
        const s = x > 2 ? -1 : 1
        const ring: Vec2[] = [
          [s * 2.2, 2.18],
          [0, 2.18],
          [0, 2.9],
        ]
        outline(k, x > 2 ? ring : [ring[1], ring[0], ring[2]], brick)
      })
    stack(k, 9.6, -4.4, 6.8, 8.9, brick, 2)
  })
}

function courtHouse(k: Kit, site: Feature) {
  const house: Later = {
    brick: 'stock:#d8c09a',
    tile: 'slate:#7a5f50',
    frame: '#5b4334',
    door: '#3e5648',
    band: '#5b4334',
  }
  const { brick, tile, band } = house,
    style = later(house)
  from(k, site, 7, (ground) => {
    const main: Plan = [0, 14, -7.4, 0],
      garages: Plan = [-5.2, 5.9, -14.5, -10.7],
      link: Plan = [2, 5.9, -10.7, -7.4]
    wing(k, main, 5, brick, {
      front() {
        windows(k, style, [-4.8, 0.7, 2.4, 1.5, 3], [2.4, 0.7, 2.4, 1.5, 3], [5.6, 0.95, 1.2, 1.25, 2])
        windows(k, style, [-4.8, 3.3, 1.7, 1.2, 2], [-1.2, 3.3, 1.2, 1.2, 2], [2.4, 3.3, 1.7, 1.2, 2])
        windows(k, style, [5.6, 3.3, 1.2, 1.2, 2])
        const y = ground(5.8, 0.3)
        houseDoor(k, -1.2, y, house.door, house.frame)
        k.box(-1.2, y + 2.35, 0.5, 2, 0.16, 1, band)
        for (const s of [-2.05, -0.35]) k.box(s, y + 1.05, 0.9, 0.1, 2.5, 0.1, band)
      },
      right() {
        windows(k, style, [0, 3.3, 1.7, 1.2, 2], [0.6, 0.9, 1.7, 1.3, 2])
      },
      left() {
        windows(k, style, [-1, 0.9, 1.7, 1.3, 2], [0.4, 3.3, 1.7, 1.2, 2])
        // Dark boards fill the gable towards the lane.
        for (let i = 0; i < 9; i++)
          k.box(0, 5.12 + i * 0.29, 0.02, 7.2 * (1 - (0.25 + i * 0.29) / 2.9), 0.25, 0.04, band)
      },
      back() {
        windows(k, style, [-4, 0.95, 1.7, 1.3, 2], [-4, 3.3, 1.7, 1.2, 2], [6, 0.95, 1.2, 1.2, 2])
      },
    })
    roofed(k, main, 'x', { eaves: 5, ridge: 7.9, finish: tile, wall: brick, trim: band })
    wing(k, garages, 2.4, brick, {
      front() {
        for (const x of [-4, -1]) garageDoor(k, x, ground(x + 0.35, -10.4), 2.5, '#6a4f3e', house.frame)
      },
      left() {},
      right() {},
      back() {
        windows(k, style, [-2.8, 1.1, 1.2, 0.9, 2], [2.8, 1.1, 1.2, 0.9, 2])
      },
    })
    roofed(k, garages, 'x', { eaves: 2.4, ridge: 4.6, over: 0.25, finish: tile, wall: brick, trim: band })
    wing(k, link, 2.4, brick, {
      left() {
        k.box(0.4, ground(1.7, -9) + 1, 0.03, 0.9, 2, 0.05, house.door)
      },
      right() {
        windows(k, style, [0, 1, 1.7, 1.1, 2])
      },
    })
    // The link roof meets the garage slope in a valley on each side.
    for (const s of [-1, 1]) {
      const edge = 3.95 + s * 2.15
      slope(
        k,
        [
          [edge, 2.18, -7.3],
          [edge, 2.18, -10.7],
          [3.95, 4.5, -12.5],
          [3.95, 4.5, -7.3],
        ],
        tile,
        band
      )
      k.box(edge, 2.14, -9, 0.06, 0.16, 3.4, band)
    }
    k.rod(3.95, 4.52, -12.5, 3.95, 4.52, -7.3, 0.09, tile, 6)
    stack(k, 9.2, -4.4, 7, 9, brick, 2)
    if (k.scope === 'district')
      terrain(k, () =>
        k.convexGround(
          [
            [-5.4, -10.8],
            [-5.4, -7.3],
            [2.1, -7.3],
            [2.1, -10.8],
          ],
          -0.02,
          gravel
        )
      )
  })
}

function southHouse(k: Kit, site: Feature) {
  const house: Later = {
    brick: 'stock:#e6cba4',
    tile: 'slate:#80685c',
    frame: '#e9e5da',
    door: '#34485a',
    band: '#e4dfd2',
  }
  const { brick, tile } = house,
    style = later(house)
  from(k, site, 2, (ground) => {
    const main: Plan = [5.4, 17.8, -8.9, 0],
      low: Plan = [0, 5.4, -8.1, -0.8]
    wing(k, main, 5, brick, {
      front(w) {
        // Hung tiles between the storeys, as on many houses of this type.
        k.box(0, 3.02, 0.03, w + 0.06, 0.75, 0.06, 'slate:#a86f58')
        windows(k, style, [-0.4, 0.7, 2.4, 1.5, 3], [3.8, 0.7, 2.4, 1.5, 3])
        for (const x of [-4.2, -0.4, 3.8]) windows(k, style, [x, 3.45, 1.7, 1.15, 2])
        const y = ground(7.4, 0.3)
        houseDoor(k, -4.2, y, house.door)
        k.box(-4.2, y + 2.38, 0.5, 1.9, 0.14, 1, house.band)
        for (const s of [-1, 1])
          beam(k, [-4.2 + s * 0.8, y + 1.8, 0.02], [-4.2 + s * 0.8, y + 2.3, 0.8], 0.08, 0.08, house.band)
      },
      right() {
        windows(k, style, [-1.8, 0.9, 1.7, 1.3, 2], [0, 3.45, 1.7, 1.15, 2])
      },
      back() {
        windows(k, style, [-3.6, 0.15, 2.4, 2.1, 3], [2.8, 0.8, 2.4, 1.4, 3])
        for (const x of [-3.6, 2.8]) windows(k, style, [x, 3.45, 1.7, 1.15, 2])
      },
      left() {},
    })
    roofed(k, main, 'x', { eaves: 5, ridge: 7.5, finish: tile, wall: brick, trim: house.band })
    wing(k, low, 3.5, brick, {
      front() {
        windows(k, style, [-0.9, 1.3, 1.7, 1.2, 2])
        houseDoor(k, 1.4, ground(4.1, -0.5), house.door)
      },
      left() {
        windows(k, style, [0, 1.3, 1.7, 1.2, 2])
      },
      back() {
        windows(k, style, [0, 1.2, 1.7, 1.2, 2])
      },
    })
    roofed(k, [0, 6, -8.1, -0.8], 'x', {
      eaves: 3.5,
      ridge: 5.9,
      hips: [3, 0],
      finish: tile,
      wall: brick,
      trim: house.band,
    })
    stack(k, 12.6, -4.45, 7.1, 8.7, brick, 3)
  })
}

// Verges of the lane rise to its old walking height. A drive or path that
// crosses one follows the same rise, just above the grass.
const verge = [
  [1.9, -0.008],
  [2.95, 0.03],
  [3.69, 0.048],
  [4.43, 0.066],
  [5.25, -0.036],
]
function crossing(k: Kit, axis: Vec2, towards: Vec2, w: number, finish: string) {
  const d = Math.hypot(towards[0] - axis[0], towards[1] - axis[1])
  const n = [(towards[0] - axis[0]) / d, (towards[1] - axis[1]) / d]
  const [u, v] = [axis[0] + n[0] * 3.6, axis[1] + n[1] * 3.6],
    up = walkHeight(u, v) - terrainHeight(u, v) > 0.02
  const at = ([r, y]: number[], s: number): P3 => {
    const x = axis[0] + n[0] * r - (n[1] * s * w) / 2,
      z = axis[1] + n[1] * r + (n[0] * s * w) / 2
    const raised = r < 2 || r > 5 || up
    return [x, (raised ? y : -0.03) + 0.012, z]
  }
  terrain(k, () =>
    verge.slice(1).forEach((q, i) => {
      const p = verge[i]
      k.tri(at(p, -1), at(q, 1), at(q, -1), finish)
      k.tri(at(p, -1), at(p, 1), at(q, 1), finish)
    })
  )
}
type Bush = [x: number, z: number, size: number, tint: string]
const bushes = (k: Kit, map: (x: number, z: number) => Vec2, ...list: Bush[]) =>
  list.forEach(([x, z, size, tint]) => shrub(k, ...map(x, z), size, tint))
/** Paving of one width along a bent line. */
function track(k: Kit, line: Vec2[], w: number, finish: string, y = -0.026) {
  const edge = (s: number) =>
    line.map((p, i): Vec2 => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)],
        d = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [p[0] - ((b[1] - a[1]) / d) * s, p[1] + ((b[0] - a[0]) / d) * s]
    })
  pave(k, [...edge(w / 2), ...edge(-w / 2).reverse()], y, finish)
}

const clement = mapper([-1860.9, -1339], [-1869.5, -1329.3]),
  rise = mapper([-1887.1, -1343.5], [-1877.4, -1354.3]),
  head = mapper([-1819.5, -1292.1], [-1807.7, -1283.2]),
  court = mapper([-1888.1, -1300.9], [-1877.5, -1291.8]),
  drive = mapper([-1871.3, -1292.1], [-1861.3, -1282.7]),
  south = mapper([-1855, -1246.3], [-1865.1, -1231.6])

const place: Place = {
  at: [-1880, -1310],
  reach: 80,
  *paint(k) {
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'painted') gardenWall(k, line, height, 'paintedStock:#dfd9cb', 'brick:#b5745c', depth)
      else
        thicket(k, line, depth, height, {
          rough: 0.06,
          core: kind === 'beech' ? ['#7b8d4a', '#708444'] : ['#5f7f42', '#58763c'],
          tints: kind === 'beech' ? ['#cbd29f', '#b5c28c', '#d9d8a2'] : ['#a4bb8b', '#b4c698'],
          sprays: 14,
          size: 0.62,
        })
      yield
    }

    // Spring House: the low apple tree on the lawn, from the photograph of 2000.
    sapling(k, -1835, -1256.4, 4.2, 4.4)
    terrain(k, () => k.cyl(-1835, 0.7, -1256.4, 0.06, 0.1, 1.7, 'matte:#6b5d4e', 7))
    // Conduit Rise: gate piers, then gravel to the door.
    terrain(k, () => {
      for (const [x, z] of [
        [-1880, -1343.1],
        [-1877.7, -1345.5],
      ]) {
        k.at(x, 0, z, 0.84, () => {
          k.box(0, 1.1, 0, 0.5, 2.6, 0.5, 'paintedStock:#dfd9cb')
          k.box(0, 2.46, 0, 0.62, 0.12, 0.62, 'stone:#c9c0b0')
        })
      }
    })
    crossing(k, [-1875.04, -1340.45], [-1878.9, -1343.9], 2.6, gravel)
    pave(
      k,
      [[-1877.6, -1345.1], [-1880, -1342.4], rise(5.5, 3), rise(9, 1), rise(14, 1), rise(13, 3.6)],
      -0.028,
      gravel
    )
    bushes(
      k,
      rise,
      [1.2, 1.1, 1, '#5d7f45'],
      [4, 1, 0.8, '#8a9560'],
      [7.8, 1, 0.9, '#5d7f45'],
      [-2.5, 3.5, 1.6, '#4f7040']
    )
    yield

    // Clement's End: slabs from the lane through the hedge, and a cut stump.
    crossing(k, [-1875.75, -1339.65], clement(9.4, 5), 1.3, 'flags:#b7b2a8')
    track(
      k,
      [clement(9.4, 6.5), clement(9.4, 3.2), clement(8, 2), clement(6.55, 1.6), clement(6.55, 0.3)],
      1.2,
      'flags:#b7b2a8'
    )
    terrain(k, () => {
      const [x, z] = clement(1, 5.6)
      k.cyl(x, 0.3, z, 0.36, 0.5, 0.9, 'matte:#574f3f', 10)
      for (const [u, v, y, r] of [
        [0, 0.05, 0.86, 0.36],
        [0.24, -0.1, 0.72, 0.28],
        [-0.26, 0.08, 0.68, 0.26],
      ])
        k.ball(x + u, y, z + v, r, r * 0.7, r, 'grass:#7f9f57')
    })
    bushes(
      k,
      clement,
      [2.2, -0.2, 0.9, '#66794a'],
      [8.2, 5, 1, '#73834a'],
      [11.4, 5, 0.8, '#73834a'],
      [11.4, -0.3, 0.9, '#5d7f45']
    )
    yield

    // Conduit Head: a paved strip and gravel walk below the garden front.
    pave(k, [head(0, 0.1), head(0, 2), head(15.4, 2), head(15.4, 0.1)], -0.028, 'flags:#c3b9a6')
    track(k, [head(-14.5, 4.2), head(-6, 3.2), head(8, 3.2), head(18, 3.4)], 1.5, 'aggregate:#b9a27e', -0.03)
    track(k, [head(-12.4, -13.6), head(-2.1, -14.3)], 1.8, 'flags:#b7b2a8')
    bushes(
      k,
      head,
      [1.3, 1.2, 0.7, '#8d9468'],
      [3.4, 1, 0.8, '#5d7f45'],
      [5.4, 1.2, 0.9, '#7d8a50'],
      [7, 1.1, 0.6, '#8d9468'],
      [-3, -1.2, 0.9, '#6b8a4a'],
      [-5.6, -1.2, 0.7, '#8d9468'],
      [14.9, 1.4, 1, '#73834a'],
      [-7.6, -16.6, 1, '#4f7040']
    )
    terrain(k, () =>
      // Stone garden lantern.
      k.at(-1828.25, 0, -1286.75, 0.6, () => {
        const stone = 'stone:#75786c'
        k.cyl(0, 0.04, 0, 0.26, 0.3, 0.2, stone, 8)
        k.cyl(0, 0.45, 0, 0.13, 0.16, 0.7, stone, 8)
        k.cyl(0, 0.84, 0, 0.27, 0.2, 0.12, stone, 6)
        k.cyl(0, 1.05, 0, 0.19, 0.19, 0.32, 'stone:#4c4f47', 6)
        k.cyl(0, 1.29, 0, 0.1, 0.38, 0.18, stone, 6)
        k.cyl(0, 1.44, 0, 0.03, 0.07, 0.14, stone, 6)
      })
    )
    yield

    // Gravel to the three later houses, through the gaps in the hedges.
    crossing(k, [-1902.44, -1292.1], [-1898, -1293.6], 2.6, gravel)
    track(
      k,
      [[-1898.4, -1293.45], [-1894.3, -1294.9], court(-3.2, 3.2), court(-3.4, -2), court(-3.2, -7.4)],
      2.6,
      gravel,
      -0.022
    )
    pave(k, [court(-3.2, 4), court(6, 3.6), court(6, 1), court(-3.2, 1)], -0.03, gravel)
    pave(
      k,
      [
        drive(20.9, -7),
        drive(19.9, -4.6),
        drive(17, -3.9),
        drive(13.8, -3.6),
        drive(13.8, -7),
        drive(17, -7.4),
      ],
      -0.022,
      gravel
    )
    track(
      k,
      [[-1867.5, -1246.2], [-1865.2, -1245.7], south(6.2, 3.2), south(7.2, 1.9), south(7.4, 0.2)],
      1.2,
      gravel,
      -0.022
    )
    track(k, [south(7.6, 1.5), south(4.1, 1.5), south(4.1, -0.7)], 1.1, gravel, -0.028)
    bushes(k, court, [10.6, 1, 0.9, '#5d7f45'], [13, 1.1, 1.1, '#7d8a50'], [8.6, 1, 0.7, '#8d9468'])
    bushes(k, south, [10.4, 1, 0.8, '#5d7f45'], [13.2, 1.1, 1, '#66794a'], [16.8, 1, 0.9, '#5d7f45'])
    bushes(k, drive, [7.6, 0.8, 0.9, '#5d7f45'], [10.6, 0.9, 0.8, '#8d9468'], [12.9, 0.8, 0.6, '#7d8a50'])
  },
  homes: {
    w176206703: clementsEnd,
    w176206711: conduitRise,
    w176206719: conduitHead,
    w176206695: driveHouse,
    w176206714: courtHouse,
    w176206693: southHouse,
  },
}
export default place
