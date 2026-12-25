import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, threshold, walls, type P3 } from '../regional/placeParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail, Elevation } from './types'

// Foster's Mill of 1898, known as Spiller's Mill. Burnt in 2010 and restored
// about 2015 as flats over business space.
// Bays, windows and tower: N Chadwick, 2017 to 2023, and the Howard Group view
// from the station, about 2015. Lower openings on the west: a view from the Meade
// court of about 2016. Heights: Environment Agency lidar, December 2019.
// https://www.geograph.org.uk/photo/5402873
// https://www.geograph.org.uk/photo/7646182
// https://www.geograph.org.uk/photo/7651181
// Estimated: the caps of the gables, the depth of each recess, the pitch of the
// upper roof and the openings at the foot of the south gable.
const white = 'paintedStock:#ecebe6',
  stone = 'paintedStock:#e6e5e1',
  dark = 'matte:#2c2f31',
  glass = 'glass:#3d4b55',
  lead = 'metal:#7b8084'
const parapet = 16.4,
  string = 5.4,
  spring = 14.2,
  recess = -0.12

/** An opening about the middle of its bay. A rise of half the width gives a round arch. */
type Hole = { y: number; spring: number; w: number; rise: number; x?: number; n?: number }

const panel = (k: Kit, l: number, r: number, y: number, Y: number, z: number, tint: string) => {
  if (r - l > 1e-3 && Y - y > 1e-3)
    sheet(
      k,
      [
        [l, y, z],
        [r, y, z],
        [r, Y, z],
        [l, Y, z],
      ],
      tint
    )
}
/** Points along the head of an opening, from left to right. */
function head({ x = 0, w, rise, spring, n = 4 }: Hole): Vec2[] {
  const r = (w * w) / 4 / (2 * rise) + rise / 2,
    turn = Math.asin(Math.min(1, w / 2 / r))
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = rise > w / 2 - 1e-6 ? Math.PI * (i / n - 0.5) : turn * ((2 * i) / n - 1)
    return [x + r * Math.sin(a), spring + r * Math.cos(a) - (r - rise)]
  })
}
/** A strip of wall with openings one above another. */
function column(k: Kit, l: number, r: number, y: number, Y: number, z: number, holes: Hole[], tint = white) {
  let from = y
  for (const hole of holes) {
    const { x = 0, w } = hole,
      top = hole.spring + hole.rise + 0.03
    panel(k, l, r, from, hole.y, z, tint)
    panel(k, l, x - w / 2, hole.y, top, z, tint)
    panel(k, x + w / 2, r, hole.y, top, z, tint)
    const arc = head(hole)
    arc.slice(1).forEach(([u, v], i) => {
      const [p, q] = arc[i]
      sheet(
        k,
        [
          [p, q, z],
          [u, v, z],
          [u, top, z],
          [p, top, z],
        ],
        tint
      )
    })
    from = top
  }
  panel(k, l, r, from, Y, z, tint)
}
/** Sides and head of an opening between two depths, then its sill. */
function lining(k: Kit, hole: Hole, front: number, back: number, tint = white, sill = true) {
  const { x = 0, y, w } = hole,
    ring: Vec2[] = [[x - w / 2, y], ...head(hole), [x + w / 2, y]]
  ring.slice(1).forEach(([u, v], i) => {
    const [p, q] = ring[i]
    sheet(
      k,
      [
        [p, q, front],
        [u, v, front],
        [u, v, back],
        [p, q, back],
      ],
      tint
    )
  })
  if (sill) k.box(x, y - 0.05, (front + back) / 2 + 0.04, w + 0.2, 0.1, front - back + 0.08, stone)
}
/** Iron window with small panes. */
function light(k: Kit, hole: Hole, z: number, across = 3, down = 4, tint = glass) {
  const { x = 0, y, w } = hole,
    arc = head(hole),
    half = w / 2
  const top = (u: number) => {
    const i = Math.max(
      1,
      arc.findIndex(([p]) => p >= u - 1e-6)
    )
    const [p, q] = arc[i - 1],
      [s, t] = arc[i]
    return q + ((t - q) * (u - p)) / (s - p)
  }
  const pane: P3[] = [[x - half, y, z], [x + half, y, z], ...arc.map(([u, v]): P3 => [u, v, z]).reverse()]
  sheet(k, pane, tint)
  const bar = (l: number, r: number, a: number, b: number) => panel(k, l, r, a, b, z + 0.025, dark)
  for (let i = 1; i < across; i++) {
    const u = x - half + (i * w) / across
    bar(u - 0.017, u + 0.017, y, top(u))
  }
  for (let i = 1; i < down; i++) {
    const v = y + ((hole.spring - y) * i) / down
    bar(x - half, x + half, v - 0.017, v + 0.017)
  }
  bar(x - half, x + half, y, y + 0.05)
  for (const s of [-1, 1])
    bar(x + s * half - (s > 0 ? 0.05 : 0), x + s * half + (s > 0 ? 0 : 0.05), y, hole.spring)
  arc.slice(1).forEach(([u, v], i) => {
    const [p, q] = arc[i]
    sheet(
      k,
      [
        [p, q - 0.055, z + 0.025],
        [u, v - 0.055, z + 0.025],
        [u, v, z + 0.025],
        [p, q, z + 0.025],
      ],
      dark
    )
  })
}
function window(k: Kit, hole: Hole, front: number) {
  lining(k, hole, front, front - 0.15)
  light(k, hole, front - 0.14)
}
const segment = (y: number, Y: number, w = 1.15): Hole => ({ y, spring: Y - 0.13, w, rise: 0.13 })

/** Glazed doors below a wide arched light. */
function entrance(k: Kit, hole: Hole, step: number) {
  lining(k, hole, 0, -0.5, white, false)
  light(k, { ...hole, y: step + 2.6 }, -0.47, 4, 1)
  const { w } = hole,
    z = -0.45
  panel(k, -w / 2, w / 2, step - 0.3, step + 2.6, z - 0.02, glass)
  k.box(0, step + 2.6, z + 0.02, w, 0.14, 0.1, dark)
  for (const x of [-w / 2 + 0.04, -0.86, 0, 0.86, w / 2 - 0.04])
    k.box(x, step + 1.3, z + 0.01, x ? 0.08 : 0.1, 2.6, 0.06, dark)
  k.box(0, step + 0.09, z + 0.01, w, 0.18, 0.05, dark)
  for (const s of [-1, 1])
    k.rod(s * 0.13, step + 0.8, z + 0.1, s * 0.13, step + 1.5, z + 0.1, 0.018, 'metal:#b9bdbd', 6)
}

/** Boxed iron ties: a cross on every second pier and a disc near each corner. */
function tie(k: Kit, x: number, y: number, z: number, round = false) {
  if (round) k.cyl(x, y, z + 0.02, 0.13, 0.13, 0.05, stone, 8, Math.PI / 2)
  else for (const s of [-1, 1]) k.box(x, y, z + 0.02, 0.46, 0.06, 0.05, stone, 0, 0, (s * Math.PI) / 4)
}

/** Three tall storeys of arched panels. `low` draws the openings below the string course. */
function front(
  k: Kit,
  w: number,
  base: number,
  bays: number,
  panelWidth: number,
  low: (bay: number, x: number, l: number, r: number) => void
) {
  const edge = 0.25,
    pitch = (w - 2 * edge) / bays,
    left = (i: number) => -w / 2 + edge + i * pitch
  const pier = pitch - panelWidth
  for (let i = 0; i < bays; i++) {
    const x = -w / 2 + edge + (i + 0.5) * pitch,
      l = i ? x - pitch / 2 : -w / 2,
      r = i < bays - 1 ? x + pitch / 2 : w / 2
    low(i, x, l, r)
    k.at(x, 0, 0, 0, () => {
      const arch: Hole = { y: string + 0.14, spring, w: panelWidth, rise: panelWidth / 2, n: 8 }
      column(k, l - x, r - x, string, parapet, 0, [arch])
      lining(k, arch, 0, recess, white, false)
      sheet(
        k,
        [
          [-panelWidth / 2, arch.y, 0],
          [panelWidth / 2, arch.y, 0],
          [panelWidth / 2, arch.y + 0.1, recess],
          [-panelWidth / 2, arch.y + 0.1, recess],
        ],
        stone
      )
      const lights = [segment(6.1, 7.9), segment(9.3, 11.1), segment(12.4, 14.2)]
      // The front hides the top corners of this strip.
      column(k, -panelWidth / 2, panelWidth / 2, arch.y, spring + panelWidth / 2, recess, lights)
      for (const light of lights) window(k, light, recess)
      // Moulded arch and its keystone
      const inner = head(arch),
        outer = head({ ...arch, w: panelWidth + 0.3, rise: panelWidth / 2 + 0.15 })
      inner.slice(1).forEach(([u, v], j) => {
        const [p, q] = inner[j],
          [s, t] = outer[j],
          [m, n] = outer[j + 1]
        sheet(
          k,
          [
            [p, q, 0.05],
            [u, v, 0.05],
            [m, n, 0.05],
            [s, t, 0.05],
          ],
          stone
        )
        sheet(
          k,
          [
            [s, t, 0.05],
            [m, n, 0.05],
            [m, n, 0],
            [s, t, 0],
          ],
          stone
        )
      })
      k.box(0, spring + panelWidth / 2 + 0.26, 0.06, 0.26, 0.42, 0.16, stone)
      k.box(0, spring + panelWidth / 2 + 0.5, 0.07, 0.44, 0.1, 0.2, stone)
    })
  }
  for (let i = 0; i <= bays; i++) {
    const outer = i === 0 || i === bays,
      size = outer ? pier / 2 + edge : pier,
      x = outer ? (i ? 1 : -1) * (w / 2 - size / 2) : left(i)
    k.box(x, spring - 0.42, 0.035, size + 0.08, 0.1, 0.07, stone)
    k.box(x, spring - 0.13, 0.06, size + 0.16, 0.26, 0.12, stone)
    if (bays > 4 && i % 2 === 0 && !outer) for (const y of [5.05, 8.55, 11.75]) tie(k, x, y, 0)
    if (outer) for (const y of [8.55, 11.75]) tie(k, x, y, 0, true)
  }
  k.box(0, string + 0.05, 0.03, w + 0.06, 0.12, 0.06, stone)
}

/** One long side. Bays run from the north on the west front and from the south on the other. */
function longSide(k: Kit, site: Feature, face: Elevation, base: number, west: boolean) {
  const { w } = face,
    pitch = (w - 0.5) / 12
  front(k, w, base, 12, 2.05, (i, x, l, r) => {
    const bay = west ? i + 1 : 12 - i
    if (bay === (west ? 6 : 5)) return
    if (bay === (west ? 5 : 6)) {
      // The entrance takes two bays.
      const middle = x + pitch / 2,
        step = threshold(k, site, face, middle),
        door: Hole = { y: step - 0.3, spring: 3.95, w: 3.4, rise: 0.55, n: 8 }
      k.at(middle, 0, 0, 0, () => {
        column(k, l - middle, l - middle + 2 * pitch, base, string, 0, [door])
        entrance(k, door, step)
        if (west) return
        k.cyl(0, 5.02, 0.14, 0.17, 0.09, 0.46, 'matte:#a5482f', 8)
        k.cyl(0, 5.32, 0.14, 0.1, 0.14, 0.14, dark, 8)
      })
      return
    }
    k.at(x, 0, 0, 0, () => {
      if (bay < 5) {
        const tall: Hole = { y: base, spring: (west ? 3.9 : 4.1) - 0.22, w: 1.5, rise: 0.22 }
        column(k, l - x, r - x, base, string, 0, [tall])
        lining(k, tall, 0, -0.3, white, false)
        light(k, tall, -0.28, 2, 2)
        return
      }
      const letters = west && bay === 7,
        low: Hole = segment(letters ? 0.95 : 0.62, 1.72, 1.3),
        upper = segment(2.7, 4.5)
      column(k, l - x, r - x, base, string, 0, letters ? [upper] : [low, upper])
      window(k, upper, 0)
      if (letters) {
        k.box(0, 1.6, 0.03, 1.2, 0.8, 0.06, 'metal:#8f9496')
        for (const v of [1.36, 1.6, 1.84]) k.box(0, v, 0.065, 1.12, 0.02, 0.01, dark)
        return
      }
      lining(k, low, 0, -0.16)
      const boarded = west && bay % 3 === 0
      light(k, low, -0.15, boarded ? 1 : 3, 1, boarded ? 'matte:#dcdde0' : glass)
      if (boarded)
        for (const u of [-0.36, 0, 0.36]) k.box(u, 1.14, -0.125, 0.03, 0.92, 0.02, 'matte:#a9abad', 0, 0, 0.6)
    })
  })
  // Coping, and the step with its roundel over the entrance
  const centre = (west ? -1 : 1) * pitch,
    half = pitch * 0.92
  for (const s of [-1, 1]) {
    const from = centre + s * (half + 0.45),
      to = (s * w) / 2
    k.box((from + to) / 2, parapet + 0.05, -0.13, Math.abs(to - from), 0.12, 0.44, stone)
    const curve: Vec2[] = [
      [0.45, 0],
      [0.3, 0.05],
      [0.18, 0.2],
      [0.1, 0.42],
      [0, 0.5],
    ]
    curve.slice(1).forEach(([u, v], i) => {
      const [p, q] = curve[i],
        ends: Vec2[] = [
          [centre + s * (half + p), q],
          [centre + s * (half + u), v],
        ]
      if (s > 0) ends.reverse()
      const [[a, b], [c, d]] = ends
      sheet(
        k,
        [
          [a, parapet, 0],
          [c, parapet, 0],
          [c, parapet + d + 0.1, 0],
          [a, parapet + b + 0.1, 0],
        ],
        white
      )
      sheet(
        k,
        [
          [a, parapet + b + 0.1, 0.05],
          [c, parapet + d + 0.1, 0.05],
          [c, parapet + d + 0.1, -0.35],
          [a, parapet + b + 0.1, -0.35],
        ],
        stone
      )
    })
  }
  k.box(centre, parapet + 0.25, -0.15, 2 * half, 0.5, 0.3, white)
  k.box(centre, parapet + 0.55, -0.13, 2 * half + 0.06, 0.12, 0.44, stone)
  k.cyl(centre, 16.02, 0.03, 0.3, 0.3, 0.06, stone, 14, Math.PI / 2)
  k.cyl(centre, 16.02, 0.05, 0.21, 0.21, 0.06, dark, 14, Math.PI / 2)
  // Back of the parapet
  panel(k, -w / 2, w / 2, parapet - 0.6, parapet, -0.33, white)
}

/** Half of the gable above the parapet: distance from the middle, then height. */
const slope: Vec2[] = [
  [7.45, parapet],
  [7.1, parapet + 0.02],
  [6.85, 16.66],
  [6.55, 17.15],
  [1.75, 22.85],
  [1.75, 23.3],
  [1.2, 23.42],
  [1.2, 24.2],
]
function gable(k: Kit, w: number, base: number, north: boolean) {
  front(k, w, base, 4, 2.5, (_, x, l, r) =>
    k.at(x, 0, 0, 0, () => {
      const upper = segment(2.7, 4.5),
        low: Hole = north ? { y: base, spring: 3.68, w: 1.5, rise: 0.22 } : segment(0.75, 1.85, 1.3)
      column(k, l - x, r - x, base, string, 0, north ? [low] : [low, upper])
      if (!north) window(k, upper, 0)
      lining(k, low, 0, -0.28, white, !north)
      light(k, low, -0.26, north ? 2 : 3, north ? 2 : 1)
    })
  )
  const fit = w / 14.9,
    right = slope.map(([u, v]): Vec2 => [u * fit, v]),
    ring: Vec2[] = [...right, ...right.map(([u, v]): Vec2 => [-u, v]).reverse()]
  const thick = 0.45
  for (const [z, turn] of [
    [0, 1],
    [-thick, -1],
  ])
    ring.slice(1).forEach(([u, v], i) => {
      const [p, q] = ring[i],
        face: P3[] = [
          [0, parapet, z],
          [p, q, z],
          [u, v, z],
        ]
      if (Math.abs(p * (v - parapet) - u * (q - parapet)) < 1e-3) return
      sheet(k, turn > 0 ? face : face.reverse(), white)
    })
  // Coping along both slopes
  ring.slice(1).forEach(([u, v], i) => {
    const [p, q] = ring[i],
      d = Math.hypot(u - p, v - q)
    k.box(
      (p + u) / 2,
      (q + v) / 2 + 0.04,
      -thick / 2,
      d + 0.06,
      0.12,
      thick + 0.14,
      stone,
      0,
      0,
      Math.atan2(v - q, u - p)
    )
  })
  // Round window
  const y = 20.5
  const round = (r: number, z: number, tint: string) => k.cyl(0, y, z, r, r, 0.06, tint, 18, Math.PI / 2)
  round(0.94, 0.02, stone)
  round(0.76, 0.045, glass)
  for (const s of [-0.25, 0.25]) {
    k.box(s, y, 0.085, 0.035, 1.42, 0.02, dark)
    k.box(0, y + s, 0.085, 1.42, 0.035, 0.02, dark)
  }
}

/** Glazed clerestory and seamed roof in the frame of a long side. */
function roof(k: Kit, w: number, tower: Vec2, side: 1 | -1) {
  const [near, far] = tower,
    foot = -1.9,
    middle = -7.45,
    eaves = 18.35,
    ridge = 23.5
  for (const [a, b] of [
    [-w / 2 + 0.45, near],
    [far, w / 2 - 0.45],
  ]) {
    const n = Math.round((b - a) / 1.2)
    panel(k, a, b, 16.7, eaves, foot, 'glass:#6f8896')
    for (let i = 0; i <= n; i++)
      k.box(a + ((b - a) * i) / n, (16.7 + eaves) / 2, foot + 0.03, 0.07, eaves - 16.7, 0.06, dark)
    k.box((a + b) / 2, 16.74, foot + 0.05, b - a, 0.1, 0.12, dark)
    k.box((a + b) / 2, eaves + 0.02, foot + 0.14, b - a, 0.16, 0.42, 'metal:#4e5356')
    const pitched: P3[] = [
      [a, eaves + 0.1, foot + 0.32],
      [b, eaves + 0.1, foot + 0.32],
      [b, ridge, middle],
      [a, ridge, middle],
    ]
    sheet(k, pitched, lead)
    sheet(
      k,
      [
        [a, parapet - 0.45, -0.32],
        [b, parapet - 0.45, -0.32],
        [b, 16.72, foot],
        [a, 16.72, foot],
      ],
      lead
    )
    // Standing seams
    const seams = Math.round((b - a) / 0.75)
    for (let i = 1; i < seams; i++) {
      const x = a + ((b - a) * i) / seams
      k.tri(
        [x, eaves + 0.1, foot + 0.32],
        [x, eaves + 0.17, foot + 0.32],
        [x, ridge + 0.07, middle],
        'metal:#63686c'
      )
      k.tri([x, eaves + 0.1, foot + 0.32], [x, ridge + 0.07, middle], [x, ridge, middle], 'metal:#63686c')
    }
    // Close the end beside the tower.
    const end = a === far ? a : b
    k.tri([end, 16.7, foot], [end, eaves, foot], [end, 19.6, -3], dark)
    k.tri([end, 16.7, foot], [end, 19.6, -3], [end, 16.7, -3], dark)
    if (side > 0) k.rod(a, ridge + 0.03, middle, b, ridge + 0.03, middle, 0.07, lead, 6)
  }
  sheet(
    k,
    [
      [near, parapet - 0.45, -0.32],
      [far, parapet - 0.45, -0.32],
      [far, parapet - 0.3, -2.7],
      [near, parapet - 0.3, -2.7],
    ],
    lead
  )
}

/** One face of the tower, from the roof to the battlements. */
function towerFace(k: Kit, w: number, short: boolean) {
  const pier = 1.05,
    out = 0.22
  const holes = short ? [segment(17.75, 19.25, 1), segment(21.9, 23.4, 1)] : []
  if (short) {
    column(k, -w / 2, w / 2, parapet - 0.4, 24.4, 0, holes)
    for (const hole of holes) window(k, hole, 0)
  } else
    for (const s of [-1, 1]) {
      const x = (s * w) / 4
      k.at(x, 0, 0, 0, () => {
        const hole = { ...segment(21.9, 23.4, 1), x: s * 0.9 }
        column(k, -w / 4, w / 4, parapet - 0.4, 24.4, 0, [hole])
        window(k, hole, 0)
      })
    }
  // Arcade of narrow niches, open in the middle
  const inner = w - 2 * pier,
    n = short ? 5 : 14,
    open = short ? 1 : 4,
    step = inner / n
  for (let i = 0; i < n; i++)
    k.at((i + 0.5 - n / 2) * step, 0, 0, 0, () => {
      const niche: Hole = { y: 25.4, spring: 27.2 - step * 0.32, w: step * 0.64, rise: step * 0.32, n: 3 },
        through = Math.abs(i + 0.5 - n / 2) < open + (short ? 0.6 : 0)
      column(k, -step / 2, step / 2, 24.4, 28.1, 0, [niche])
      lining(k, niche, 0, -0.2, white, false)
      panel(k, -niche.w / 2, niche.w / 2, niche.y, 27.2, -0.19, through ? 'matte:#26292b' : stone)
    })
  k.box(0, 25.3, 0.04, inner, 0.12, 0.08, stone)
  k.box(0, 28.15, out / 2, inner, 0.18, out, stone)
  panel(k, -inner / 2, inner / 2, 28.2, 29.4, out, white)
  panel(k, -inner / 2, inner / 2, 28.8, 29.4, out - 0.35, white)
  k.box(0, 29.43, out - 0.17, inner, 0.07, 0.42, stone)
  const teeth = short ? 2 : 6,
    gap = inner / teeth
  for (let i = 0; i < teeth; i++) {
    const x = (i + 0.5 - teeth / 2) * gap
    k.box(x, 29.8, out - 0.17, 0.62, 0.7, 0.35, white)
    k.box(x, 30.17, out - 0.17, 0.7, 0.07, 0.43, stone)
  }
}
function tower(k: Kit, long: number, deep: number) {
  ;[deep, long, deep, long].forEach((w, i) => {
    const turn = (i * Math.PI) / 2,
      off = (i % 2 ? deep : long) / 2
    k.at(off * Math.sin(turn), 0, off * Math.cos(turn), turn, () => towerFace(k, w, i % 2 === 1))
  })
  // Corner turrets stand out on tapering corbels.
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const size = 1.27,
        u = x * (deep / 2 + 0.22 - size / 2),
        v = z * (long / 2 + 0.22 - size / 2)
      k.box(u, 27.3, v, size, 6.4, size, white)
      k.box(u, 30.52, v, size + 0.1, 0.1, size + 0.1, stone)
      k.box(u, 28.15, v, size + 0.06, 0.18, size + 0.06, stone)
      const half = Math.SQRT1_2 * size
      k.cyl(u, 23.55, v, half, half - 0.22 * Math.SQRT2, 1.1, white, 4, 0, Math.PI / 4)
    }
  sheet(
    k,
    [
      [-deep / 2, 28.8, long / 2],
      [deep / 2, 28.8, long / 2],
      [deep / 2, 28.8, -long / 2],
      [-deep / 2, 28.8, -long / 2],
    ],
    lead
  )
}

const model: BuildingDetail = {
  id: 'w52160156',
  name: "Spiller's Mill",
  aliases: ["Foster's Mill"],
  view: [1229, 1171.3, 1262.4, 1171, 9],
  wall: white,
  eaves: parapet,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    walls(k, site, parapet, (face, base, i) => {
      const { w } = face
      if (i % 2) return gable(k, w, base, i === 1)
      longSide(k, site, face, base, i === 2)
      // The tower stands 10.7 to 16.2 m from the north gable.
      const near = i === 2 ? 10.7 - w / 2 : w / 2 - 16.2
      roof(k, w, [near, near + 5.5], i ? 1 : -1)
    })
    const [, , a, b] = site.points,
      [c] = site.points,
      w = length(a, b),
      deep = length(b, c)
    const at = (u: number, v: number): Vec2 => [
      a[0] + ((b[0] - a[0]) * u) / w + ((c[0] - b[0]) * v) / deep,
      a[1] + ((b[1] - a[1]) * u) / w + ((c[1] - b[1]) * v) / deep,
    ]
    const [x, z] = at(13.45, deep / 2)
    k.at(x, 0, z, yawOf(b, c), () => tower(k, 5.5, 9.6))
    return true
  },
}
export default model
