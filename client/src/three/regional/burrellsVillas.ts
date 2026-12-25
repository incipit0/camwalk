import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { pitched, sheet, stack } from './placeParts'
import { quad } from './wychfieldParts'

// Parts of the Edwardian houses of Trinity College at Burrell's Field. Wall parts use the
// frame of a wall: X runs left to right as seen from outdoors, and Z points outdoors.
export const brown = 'stock:#a6988f',
  red = 'stock:#eeae8e',
  tile = 'slate:#8b6551',
  white = '#ece9e0',
  timber = '#5a3d2c',
  leadwork = 'metal:#8b9296',
  pane = 'glass:#4a5a66'

/** Sash or casement window with its sill at y. `bars` are upright, `rows` level. */
export function sash(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  {
    paint = white,
    bars = 1,
    rows = 1,
    trim = '',
  }: { paint?: string; bars?: number; rows?: number; trim?: string } = {}
) {
  if (trim) k.box(x, y + h / 2, 0.012, w + 0.5, h + 0.44, 0.03, trim)
  quad(k, x - w / 2, x + w / 2, y, y + h, 0.035, pane)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.04), y + h / 2, 0.05, 0.1, h, 0.07, paint)
  k.box(x, y + h - 0.05, 0.05, w, 0.1, 0.07, paint)
  k.box(x, y - 0.02, 0.08, w + 0.14, 0.09, 0.14, paint)
  for (let i = 1; i <= bars; i++) k.box(x + (i / (bars + 1) - 0.5) * w, y + h / 2, 0.045, 0.045, h, 0.03, paint)
  for (let i = 1; i <= rows; i++) k.box(x, y + (h * i) / (rows + 1), 0.05, w, 0.055, 0.04, paint)
}

/** Even windows between two points of a wall, on each storey given as sill and height. */
export function rows(k: Kit, l: number, r: number, count: number, storeys: Vec2[], w: number, style = {}) {
  for (const [y, h] of storeys)
    for (let i = 0; i < count; i++) sash(k, l + ((i + 0.5) / count) * (r - l), y, w, h, style)
}

/** Canted bay with windows on its three faces and a flat lead roof. */
export function canted(
  k: Kit,
  x: number,
  low: number,
  w: number,
  deep: number,
  high: number,
  storeys: Vec2[],
  wall: string,
  paint = white
) {
  const half = w / 2,
    front = half - deep * 0.75
  const line: Vec2[] = [
    [x - half, 0],
    [x - front, deep],
    [x + front, deep],
    [x + half, 0],
  ]
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      quad(k, -d / 2, d / 2, low, high, 0, wall)
      for (const [y, h] of storeys) sash(k, 0, y, d - 0.3, h, { paint, bars: i === 1 ? 3 : 1 })
      k.box(0, high + 0.05, 0.03, d + 0.2, 0.16, 0.24, leadwork)
    })
  })
  sheet(
    k,
    line.map(([u, v]) => [u, high + 0.1, v]),
    leadwork
  )
}

/** Pitched main block. The frame starts at its front left corner, with the house behind the wall. */
export function hippedBody(
  k: Kit,
  {
    w,
    d,
    low,
    eaves,
    ridge,
    hips = [4.4, 4.4] as Vec2,
    wall = brown,
    corner = red,
  }: {
    w: number
    d: number
    low: number
    eaves: number
    ridge: number
    hips?: Vec2
    wall?: string
    corner?: string
  }
) {
  k.at(w / 2, 0, -d / 2, 0, () => {
    for (let i = 0; i < 4; i++) {
      const [half, deep] = i % 2 ? [d / 2, w / 2] : [w / 2, d / 2]
      k.at(0, 0, 0, (i * Math.PI) / 2, () =>
        k.at(0, 0, deep, 0, () => {
          quad(k, -half, half, low, eaves, 0, wall)
          if (!corner) return
          k.box(0, 3.05, 0.01, half * 2 + 0.04, 0.3, 0.05, corner)
          for (const s of [-1, 1])
            k.box(s * (half - 0.22), (low + eaves) / 2, 0.01, 0.48, eaves - low, 0.04, corner)
        })
      )
    }
    pitched(k, {
      w: w / 2,
      d: d / 2,
      eaves,
      ridge,
      finish: tile,
      wall,
      hips,
      over: 0.55,
      verge: 0.12,
      trim: white,
    })
  })
}

/** White cornice blocks below the front eaves. */
export function modillions(k: Kit, w: number, y: number) {
  const n = Math.round(w / 0.62)
  for (let i = 0; i < n; i++) k.box(((i + 0.5) / n) * w, y, 0.24, 0.16, 0.14, 0.46, white)
}

/** Arched white hood on posts over a door. The door stands at x. */
export function archedPorch(k: Kit, x: number, step: number, w = 2.9, deep = 1.7) {
  const n = 8,
    spring = step + 2.45,
    rise = 0.95,
    at = (i: number): Vec2 => {
      const t = Math.PI * (1 - i / n)
      return [x + (Math.cos(t) * w) / 2, spring + Math.sin(t) * rise]
    }
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.12), (step + spring) / 2 - 0.1, deep - 0.18, 0.2, spring - step + 0.1, 0.2, white)
    k.box(x + s * (w / 2 - 0.12), spring + 0.02, deep / 2, 0.3, 0.24, deep, white)
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)]
    sheet(
      k,
      [
        [a[0], a[1] + 0.12, deep + 0.1],
        [b[0], b[1] + 0.12, deep + 0.1],
        [b[0], b[1] + 0.12, 0],
        [a[0], a[1] + 0.12, 0],
      ],
      leadwork
    )
    k.box(
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      deep,
      Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.05,
      0.26,
      0.16,
      white,
      0,
      0,
      Math.atan2(b[1] - a[1], b[0] - a[0])
    )
  }
  k.box(x, step + 1.15, 0.05, 1.5, 2.4, 0.08, white)
  k.box(x, step + 1.02, 0.1, 1, 2.04, 0.05, '#e4e0d4')
  quad(k, x - 0.36, x + 0.36, step + 1.15, step + 1.9, 0.13, pane)
  k.box(x, step - 0.06, deep / 2, w - 0.3, 0.16, deep, 'stone:#c9c0b0')
}

/** Half-round gable which breaks the eaves, with a lead roof that runs back into the slope. */
export function curvedGable(k: Kit, x: number, eaves: number, half: number, rise: number, back: number) {
  const n = 10,
    at = (i: number): Vec2 => {
      const t = Math.PI * (1 - i / n)
      return [x + Math.cos(t) * half, eaves + Math.sin(t) * rise]
    }
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)],
      size = Math.hypot(b[0] - a[0], b[1] - a[1]),
      turn = Math.atan2(b[1] - a[1], b[0] - a[0])
    sheet(
      k,
      [
        [x, eaves, 0.03],
        [b[0], b[1], 0.03],
        [a[0], a[1], 0.03],
      ],
      brown
    )
    k.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.3, size + 0.08, 0.32, 0.62, white, 0, 0, turn)
    sheet(
      k,
      [
        [a[0], a[1] + 0.17, 0.6],
        [b[0], b[1] + 0.17, 0.6],
        [b[0], b[1] + 0.17, -back],
        [a[0], a[1] + 0.17, -back],
      ],
      leadwork
    )
  }
}

/** Tall window with a round head in a red brick arch. */
export function archedWindow(k: Kit, x: number, y: number, w: number, h: number) {
  const n = 6,
    spring = y + h - w / 2
  k.box(x, (y + spring) / 2 - 0.05, 0.04, w + 0.7, spring - y + 0.5, 0.03, red)
  k.cyl(x, spring, 0.04, w / 2 + 0.36, w / 2 + 0.36, 0.03, red, 18, Math.PI / 2)
  k.cyl(x, spring, 0.06, w / 2, w / 2, 0.05, white, 18, Math.PI / 2)
  k.cyl(x, spring, 0.075, w / 2 - 0.09, w / 2 - 0.09, 0.05, pane, 18, Math.PI / 2)
  k.at(0, 0, 0.05, 0, () => sash(k, x, y, w, spring - y, { bars: 2, rows: n - 2 }))
  k.box(x, spring + w / 4, 0.105, 0.045, w / 2 - 0.05, 0.02, white)
}

/** Oval window in a red brick ring. */
export function oval(k: Kit, x: number, y: number) {
  const ring = (r: number, z: number, finish: string) => k.cyl(x, y, z, r, r, 0.04, finish, 18, Math.PI / 2)
  ring(0.92, 0.015, red)
  ring(0.6, 0.035, white)
  ring(0.49, 0.05, pane)
  k.box(x, y, 0.075, 0.05, 1, 0.02, white)
  k.box(x, y, 0.075, 1, 0.05, 0.02, white)
}

/** Tile-hung round dormer with a band of white windows and a flat lead roof. */
export function bowDormer(k: Kit, x: number, z: number, y: number, r = 1.95) {
  k.cyl(x, y, z, r, r + 0.12, 1.5, tile, 18)
  k.cyl(x, y + 1.3, z, r - 0.06, r - 0.06, 1.15, pane, 18)
  k.cyl(x, y + 0.78, z, r + 0.05, r + 0.05, 0.12, white, 18)
  k.cyl(x, y + 1.93, z, r + 0.06, r + 0.06, 0.16, white, 18)
  k.cyl(x, y + 2.07, z, r + 0.2, r + 0.3, 0.14, leadwork, 18)
  for (let i = 0; i < 9; i++) {
    const t = (i / 8) * Math.PI
    k.at(x + Math.cos(t) * r, 0, z + Math.sin(t) * r, -t, () =>
      k.box(-0.03, y + 1.35, 0, 0.08, 1.05, i % 2 ? 0.08 : 0.2, white)
    )
  }
}

/** Dormer with a small hipped or pedimented roof. Its face stands at z. */
export function dormer(
  k: Kit,
  x: number,
  z: number,
  y: number,
  w: number,
  h: number,
  back: number,
  { paint = white, cheek = leadwork, roof = tile, gable = false, bars = 1 } = {}
) {
  k.box(x, y + h / 2, z - back / 2, w, h, back, cheek)
  k.at(x, 0, z, 0, () => sash(k, 0, y + 0.1, w - 0.16, h - 0.2, { paint, bars }))
  k.at(x, 0, z - back / 2, Math.PI / 2, () =>
    pitched(k, {
      w: back / 2,
      d: w / 2,
      eaves: y + h,
      ridge: y + h + w * 0.42,
      finish: roof,
      wall: paint,
      hips: [gable ? 0 : w * 0.45, 0],
      over: 0.14,
      verge: 0.1,
      trim: paint,
    })
  )
}
export { stack }
