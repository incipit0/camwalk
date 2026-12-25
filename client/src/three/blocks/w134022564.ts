import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { lid, onWall, pitch } from '../regional/groveJudgeParts'
import type { P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Keynes House, a hospital block of 1932 beside the old Addenbrooke's, now
// university offices. Links to the Judge Business School were added in 2017.
// https://britishlistedbuildings.co.uk/101126031-cambridge-judge-business-school-cambridge-market-ward
// https://www.geograph.org.uk/photo/4282438 (5 October 2014): the long front in
// steep perspective, its canopy and the balconies of the east pavilion.
// Outline: OpenStreetMap. Parapets, roofs and the depth of the low front strip:
// Environment Agency 1 m survey. Floor levels and the number of bays are scaled
// from the photograph. The back, the ends and the place of the link are estimates.
// Pale gault, close to that of the school beside it.
const brick = 'paintedStock:#c6b58c',
  stone = 'portland:#e2dac8',
  render = 'matte:#ddd4bf',
  white = '#f0ede4',
  glass = 'glass:#46535c',
  fascia = 'metal:#4b5a55',
  felt = 'matte:#74787a'
const wall = 16

/** Steel window with a white frame, one post and two bars. */
function steel(k: Kit, x: number, sill: number, w: number, h: number, lights = 2) {
  const y = sill + h / 2
  k.box(x, y, 0.02, w, h, 0.05, white)
  k.box(x, y, 0.036, w - 0.12, h - 0.12, 0.03, glass)
  for (let i = 1; i < lights; i++) k.box(x + (i / lights - 0.5) * w, y, 0.05, 0.05, h - 0.1, 0.03, white)
  for (const v of [0.3, 0.76]) k.box(x, sill + v * h, 0.05, w - 0.1, 0.035, 0.03, white)
  k.box(x, sill - 0.04, 0.07, w + 0.14, 0.08, 0.16, stone)
}
/** Stone bands, and the dark edge of the roof. */
function bands(k: Kit, w: number, from = 0) {
  if (!from) k.box(0, 0.2, 0.02, w + 0.04, 0.7, 0.06, stone)
  for (const [y, h] of [
    [4.05, 0.34],
    [11.5, 0.3],
    [13.1, 0.22],
  ])
    k.box(0, y, 0.03, w + 0.06, h, 0.1, stone)
  k.box(0, wall + 0.05, 0.2, w + 0.44, 0.24, 0.5, fascia)
}
const solid = (k: Kit, w: number, low: number, high: number, tint = brick) =>
  k.box(0, (low + high) / 2, -0.15, w, high - low, 0.3, tint)

/** A plainer side with the same bands and one row of windows on each floor. */
function side(k: Kit, w: number, base: number, bays: number[], from = 0) {
  solid(k, w, from || base, wall)
  bands(k, w, from)
  for (const x of bays) {
    if (!from) steel(k, x, 1, 1.2, 1.8)
    for (const [sill, h] of [
      [5, 2.1],
      [8.7, 2.1],
      [13.35, 1.9],
    ])
      steel(k, x, sill, 1.2, h)
  }
}

// Frame of the front: X runs east from its middle and Z out to the drive.
const deep = -3,
  rear = -12.4,
  west = -11.4,
  join = 11.46

function longFront(k: Kit) {
  onWall(k, [west, deep], [join, deep], (w) => {
    // Brick piers stand before the window bays, with pale panels between floors.
    k.box(0, 9.5, -0.35, w, 13, 0.3, brick)
    k.box(0, 3.75, -0.1, w, 1.5, 0.2, brick)
    k.box(0, 12.3, -0.1, w, 1.8, 0.2, brick)
    const n = 8,
      pitch = w / n
    for (let i = 0; i <= n; i++) {
      const end = !i || i === n,
        x = (i / n - 0.5) * w + (i ? (end ? -0.42 : 0) : 0.42)
      k.box(x, 7.95, -0.1, end ? 0.84 : pitch - 1.12, 6.9, 0.2, brick)
      k.box(x, 14.55, -0.1, end ? 0.84 : pitch - 1.12, 2.7, 0.2, brick)
      if (i === n) break
      const mid = ((i + 0.5) / n - 0.5) * w
      k.at(mid, 0, -0.2, 0, () => {
        steel(k, 0, 4.75, 1.1, 2.5)
        k.box(0, 7.9, 0.03, 1.12, 1.15, 0.06, 'matte:#dbd6c8')
        steel(k, 0, 8.55, 1.1, 2.5)
        steel(k, 0, 13.3, 1.1, 2.1)
        k.box(0, 15.65, 0.1, 1.14, 0.5, 0.2, brick)
      })
      k.box(mid, 12.35, 0.006, 0.8, 0.07, 0.012, '#4b4a45')
    }
    bands(k, w, 1)
  })
  // Hipped roof over the long range
  const e = wall + 0.17,
    top = 17.5
  const eave = (x: number, z: number): P3 => [x, e, z]
  const l = west - 0.42,
    r = join + 0.4,
    f = deep + 0.42,
    b = rear - 0.42
  const slate = 'slate:#7f868d'
  pitch(k, [eave(l, f), eave(r, f), [r - 3.2, top, -7.7], [l + 3.2, top, -7.7]], slate)
  pitch(k, [eave(l, b), eave(r, b), [r - 3.2, top, -7.7], [l + 3.2, top, -7.7]], slate)
  pitch(k, [eave(l, f), eave(l, b), [l + 3.2, top, -7.7]], slate)
  pitch(k, [eave(r, f), eave(r, b), [r - 3.2, top, -7.7]], slate)
}

function lowStrip(k: Kit) {
  // Low rendered strip along the drive, under a thin canopy
  onWall(k, [-11.49, 0], [11.49, 0], (w) => {
    solid(k, w, -0.3, 2.95, render)
    const n = 8,
      step = w / n
    for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * (w - 0.4), 1.35, 0.05, 0.4, 3.2, 0.12, render)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w
      if (i === 2 || i === 4 || i === 7) {
        // Glazed double doors with a light over them
        k.box(x, 1.36, 0.02, 1.9, 2.72, 0.06, white)
        for (const s of [-1, 1]) k.box(x + s * 0.45, 1.08, 0.045, 0.72, 1.8, 0.04, glass)
        k.box(x, 2.4, 0.045, 1.66, 0.42, 0.04, glass)
        for (const s of [-1, 1]) k.box(x + s * 0.1, 1.05, 0.085, 0.03, 0.4, 0.05, 'metal:#a3a6a7')
      } else steel(k, x, 0.85, step - 0.85, 1.75, 4)
    }
  })
  onWall(k, [-11.33, deep], [-11.49, 0], (w) => {
    solid(k, w, -0.3, 2.95, render)
    steel(k, 0, 1, 1.2, 1.5)
  })
  k.box(0.35, 3.02, -1.15, 24.2, 0.18, 3.7, white)
  k.box(0.35, 3.13, -1.15, 24.3, 0.06, 3.8, 'metal:#8d9ba3')
  // The same height behind, along the north side
  lid(
    k,
    [
      [-5.03, rear],
      [11.98, rear],
      [11.98, -14.89],
      [-5.19, -15.08],
    ],
    3.4,
    felt
  )
  for (const [p, q] of [
    [
      [11.98, -14.89],
      [-5.19, -15.08],
    ],
    [
      [-5.19, -15.08],
      [-5.03, rear],
    ],
  ] as [Vec2, Vec2][])
    onWall(k, p, q, (w) => {
      solid(k, w, -0.3, 3.4)
      k.box(0, 3.38, 0.05, w + 0.1, 0.16, 0.2, fascia)
      if (w > 5) for (const x of [-6.4, -3.2, 0, 3.2, 6.4]) steel(k, x, 1, 1.4, 1.5)
    })
}

/** White balcony along the pavilion. Its east end turns in a half circle. */
function balcony(k: Kit, y: number) {
  const l = -5.7,
    r = 5.6,
    d = 1.25,
    ring = 7
  k.box((l + r) / 2, y, d / 2, r - l, 0.16, d, white)
  k.cyl(r, y, d / 2, d / 2, d / 2, 0.16, white, 20)
  const line: Vec2[] = [
    [l, 0.03],
    [l, d - 0.04],
    [r, d - 0.04],
  ]
  for (let i = 1; i <= ring; i++) {
    const a = (i / ring) * Math.PI
    line.push([r + (d / 2 - 0.04) * Math.sin(a), d / 2 + (d / 2 - 0.04) * Math.cos(a)])
  }
  line.slice(1).forEach((b, i) => {
    const a = line[i]
    for (const h of [0.2, 1.1]) k.rod(a[0], y + h, a[1], b[0], y + h, b[1], h > 1 ? 0.025 : 0.016, white, 5)
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.24))
    for (let j = 0; j < n; j++)
      k.box(a[0] + ((b[0] - a[0]) * j) / n, y + 0.6, a[1] + ((b[1] - a[1]) * j) / n, 0.016, 1, 0.016, white)
  })
}

function pavilion(k: Kit) {
  const ring: Vec2[] = [
    [join, -1.92],
    [24.25, -1.71],
    [24.59, -14.77],
    [15.38, -14.96],
    [15.26, -16.7],
    [16.38, -16.7],
    [16.27, -21.35],
    [12.07, -21.46],
    [11.98, -14.9],
  ]
  const bays = [[], [-4.6, -1.6, 4.2], [-2.8, 0.2, 3], [], [], [0], [-1.1, 1.1], [-1.6, 1.4]]
  onWall(k, ring[0], ring[1], (w) => {
    solid(k, w, -0.3, wall)
    bands(k, w)
    for (const x of [-4.4, -1.5, 1.4, 4.3]) {
      steel(k, x, 0.9, 1.7, 1.8, 3)
      // French windows open on to the balconies.
      for (const y of [4.35, 8.1]) steel(k, x, y, 1.25, 2.45)
      steel(k, x, 13.35, 1.2, 1.9)
      k.box(x, 12.35, 0.006, 0.8, 0.07, 0.012, '#4b4a45')
    }
    for (const y of [4.2, 7.95]) balcony(k, y)
    k.cyl(-w / 2 + 0.22, 9.5, 0.08, 0.05, 0.05, 12.8, white, 8)
  })
  for (let i = 1; i < ring.length - 1; i++) onWall(k, ring[i], ring[i + 1], (w) => side(k, w, -0.3, bays[i]))
  // Its west side shows where it stands forward of the long range.
  onWall(k, [join, deep], [join, -1.92], (w) => side(k, w, -0.3, []))
  onWall(k, [11.98, -14.9], [11.98, rear], (w) => side(k, w, 0, [], 3.3))
  // Back of the long range, over the low strip, and its west end
  onWall(k, [11.98, rear], [-5.03, rear], (w) => side(k, w, 0, [-7, -4.2, -1.4, 1.4, 4.2, 7], 3.3))
  onWall(k, [-5.03, rear], [-11.33, rear - 0.05], (w) => {
    side(k, w, -0.3, [-1.5, 1.5])
    k.cyl(0, 8, 0.1, 0.07, 0.07, 16, 'metal:#8b8f8d', 8)
  })
  onWall(k, [-11.33, rear], [west, deep], (w) => side(k, w, -0.3, [-2.6, 2.4]))
  lid(k, ring, wall + 0.12, felt)
  // Lift and stair head
  k.box(14.3, 16.95, -11.6, 7.4, 1.9, 6.2, brick)
  k.box(14.3, 17.95, -11.6, 7.7, 0.12, 6.5, fascia)
}

/** Glazed bridge to the school, over the footpath. It stops short of the other wall. */
function link(k: Kit) {
  const from = 24.4,
    to = 27.38,
    z = -8.05,
    low = 7.2,
    high = 10
  const mid = (from + to) / 2,
    run = to - from
  k.box(mid, low + 0.12, z, run, 0.24, 2.2, '#8a9092')
  k.box(mid, high - 0.1, z, run, 0.2, 2.3, '#8a9092')
  for (const s of [-1, 1]) {
    k.box(mid, (low + high) / 2, z + s * 1.04, run, high - low - 0.4, 0.04, 'glass:#6d828b')
    for (let i = 0; i <= 3; i++)
      k.box(
        from + 0.04 + (i * (run - 0.08)) / 3,
        (low + high) / 2,
        z + s * 1.07,
        0.06,
        high - low - 0.3,
        0.06,
        '#6f7678'
      )
  }
}

const model: BuildingDetail = {
  id: 'w134022564',
  name: 'Keynes House',
  view: [252.5, 441, 244.5, 427.2, 6],
  wall: brick,
  roof: 'slate:#7f868d',
  eaves: wall,
  mass(k, site) {
    const [a, b] = site.points
    if (site.points.length !== 14) return false // A resurvey falls back to the default.
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      longFront(k)
      lowStrip(k)
      pavilion(k)
      link(k)
    })
    return true
  },
}
export default model
