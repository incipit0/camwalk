import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { paint } from './madingleyRoad'

// Road symbols and street furniture for Madingley Road, in terrain mode.
const white = 'marking:#dcdacf',
  steel = 'metal:#8d9292'

/** Lane arrow pointing along local -Z, up to 4 m long. */
export function arrow(k: Kit, x: number, z: number, yaw: number, turn: -1 | 0 | 1) {
  k.at(x, 0, z, yaw, () => {
    const face = (points: Vec2[]) => k.convexGround(points, paint, white)
    if (!turn) {
      face([
        [-0.08, -0.8],
        [-0.08, 2],
        [0.08, 2],
        [0.08, -0.8],
      ])
      face([
        [0, -2],
        [-0.3, -0.75],
        [0.3, -0.75],
      ])
      return
    }
    const flip = (points: Vec2[]) => face(turn > 0 ? points : points.map(([u, v]): Vec2 => [-u, v]).reverse())
    flip([
      [-0.08, -0.35],
      [-0.08, 2],
      [0.08, 2],
      [0.08, -0.2],
    ])
    flip([
      [-0.08, -0.35],
      [0.08, -0.2],
      [0.62, -0.85],
      [0.5, -1],
    ])
    flip([
      [0.95, -1.4],
      [0.22, -1.16],
      [0.86, -0.62],
    ])
  })
}

/** Cycle symbol, with the front wheel toward local -Z. */
export function cycle(k: Kit, x: number, z: number, yaw: number) {
  k.at(x, 0, z, yaw, () => {
    const bar = (a: Vec2, b: Vec2) => {
      const d = length(a, b)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
        k.box(0, 0.001, 0, d, 0.004, 0.07, white)
      )
    }
    for (const s of [-1, 1]) {
      const ring = Array.from({ length: 11 }, (_, i): Vec2 => {
        const a = (i / 10) * Math.PI * 2
        return [0.33 * Math.cos(a), s * 0.52 + 0.33 * Math.sin(a)]
      })
      ring.slice(1).forEach((p, i) => bar(ring[i], p))
    }
    bar([0, 0.52], [-0.05, 0.05])
    bar([-0.05, 0.05], [0.42, -0.32])
    bar([0.42, 0.25], [0.4, -0.36])
    bar([0, 0.52], [0.4, 0.25])
    bar([0, -0.52], [0.5, -0.36])
    bar([0.5, 0.18], [0.5, 0.42])
  })
}

export function column(k: Kit, x: number, z: number, yaw: number) {
  k.at(x, 0, z, yaw, () => {
    k.cyl(0, 0.7, 0, 0.085, 0.095, 1.6, steel, 10)
    k.cyl(0, 5.3, 0, 0.045, 0.075, 7.8, steel, 10)
    k.rod(0, 9.1, 0, 0, 9.32, 1.05, 0.032, steel, 6)
    k.box(0, 9.34, 1.35, 0.24, 0.1, 0.72, '#6f7476', 0.08)
    k.box(0, 9.285, 1.38, 0.18, 0.015, 0.56, '#e8e4d2', 0.08)
    k.box(0, 1, 0.09, 0.1, 0.5, 0.02, 'metal:#767b7b')
  })
}

/** Its foot sinks a little into the paving of an island. */
export function bollard(k: Kit, x: number, z: number, yaw: number) {
  k.at(x, 0.018, z, yaw, () => {
    k.box(0, 0.05, 0, 0.36, 0.14, 0.26, 'matte:#45484a')
    k.box(0, 0.55, 0, 0.3, 0.88, 0.17, 'enamel:#e5ae1b')
    k.box(0, 1.01, 0, 0.25, 0.05, 0.13, 'enamel:#d59f16')
    for (const s of [-1, 1]) {
      k.cyl(0, 0.72, s * 0.088, 0.115, 0.115, 0.012, 'enamel:#1d58a6', 16, Math.PI / 2)
      k.box(s * -0.012, 0.732, s * 0.097, 0.028, 0.14, 0.004, '#f2f0e8', 0, 0, s * -0.78)
      k.box(s * -0.055, 0.69, s * 0.097, 0.03, 0.085, 0.004, '#f2f0e8')
      k.box(s * -0.03, 0.665, s * 0.097, 0.075, 0.03, 0.004, '#f2f0e8')
      k.box(0, 0.32, s * 0.088, 0.24, 0.1, 0.006, '#d7d9d4')
    }
  })
}

/** Signal head and a push button on one pole, seen from local +Z. */
export function signal(k: Kit, x: number, z: number, yaw: number) {
  k.at(x, 0, z, yaw, () => {
    k.cyl(0, 1.8, 0, 0.055, 0.057, 3.8, steel, 10)
    k.box(0, 3.1, 0.13, 0.52, 1.2, 0.03, '#17191a')
    k.box(0, 3.1, 0.2, 0.3, 0.96, 0.16, '#1c1f20')
    for (const [i, tint] of ['!#d8452f', '#4a3512', '#17402c'].entries()) {
      k.cyl(0, 3.4 - i * 0.3, 0.285, 0.1, 0.1, 0.015, tint, 14, Math.PI / 2)
      k.box(0, 3.52 - i * 0.3, 0.35, 0.25, 0.02, 0.16, '#17191a')
    }
    k.box(0, 1.05, -0.09, 0.16, 0.34, 0.1, 'enamel:#e0a81c')
    k.box(0, 1.12, -0.145, 0.1, 0.1, 0.012, '#22282a')
  })
}

/** Speed limit sign, seen from local +Z, with an optional limit on its back. */
export function roundel(k: Kit, x: number, z: number, yaw: number, limit: number, back?: number) {
  const face = (limit: number) => {
    k.cyl(0, 2.2, 0.042, 0.302, 0.302, 0.012, 'metal:#8b9090', 20, Math.PI / 2)
    k.cyl(0, 2.2, 0.05, 0.3, 0.3, 0.012, 'enamel:#c1262c', 20, Math.PI / 2)
    k.cyl(0, 2.2, 0.058, 0.235, 0.235, 0.012, '#f3f1ea', 20, Math.PI / 2)
    k.sign(0, 2.2, 0.067, 0.36, 0.28, String(limit), '#f3f1ea', '#16181a', 0, {
      font: 'Arial,sans-serif',
      height: 0.88,
      border: false,
    })
  }
  k.at(x, 0, z, yaw, () => {
    k.cyl(0, 1.15, 0, 0.038, 0.038, 2.5, steel, 8)
    face(limit)
    if (back) k.at(0, 0, 0, Math.PI, () => face(back))
  })
}

/** Give-way triangle, seen from local +Z. */
export function giveWay(k: Kit, x: number, z: number, yaw: number) {
  k.at(x, 0, z, yaw, () => {
    k.cyl(0, 1.15, 0, 0.038, 0.038, 2.5, steel, 8)
    // A turned cylinder of three sides points down.
    k.cyl(0, 2.24, 0.042, 0.36, 0.36, 0.012, 'metal:#8b9090', 3, Math.PI / 2)
    k.cyl(0, 2.24, 0.05, 0.355, 0.355, 0.012, 'enamel:#c1262c', 3, Math.PI / 2)
    k.cyl(0, 2.24, 0.058, 0.235, 0.235, 0.012, '#f3f1ea', 3, Math.PI / 2)
  })
}

export function busStop(k: Kit, x: number, z: number, yaw: number) {
  k.at(x, 0, z, yaw, () => {
    k.cyl(0, 1.45, 0, 0.038, 0.038, 3, steel, 8)
    k.box(0.27, 2.62, 0, 0.44, 0.52, 0.025, '#e9e8e2')
    for (const s of [-1, 1])
      k.sign(0.27, 2.66, s * 0.014, 0.42, 0.36, 'BUS', '#17427c', '#f4f3ee', s > 0 ? 0 : Math.PI, {
        font: 'Arial,sans-serif',
        height: 0.5,
        border: false,
      })
    k.box(0, 1.5, 0.06, 0.3, 0.46, 0.05, 'metal:#4b5557')
    k.box(0, 1.5, 0.087, 0.25, 0.4, 0.006, '#e5e3da')
  })
}

/** Board on two posts, seen from local +Z. */
export function board(
  k: Kit,
  [x, z]: Vec2,
  yaw: number,
  { w, h, foot, back, lines }: { w: number; h: number; foot: number; back: string; lines: [string, number][] },
  ink = '#f5f4ef'
) {
  k.at(x, 0, z, yaw, () => {
    for (const s of [-1, 1]) k.box(s * w * 0.4, (foot + h) / 2 - 0.05, -0.05, 0.07, foot + h, 0.07, steel)
    k.box(0, foot + h / 2, 0, w, h, 0.03, back)
    let y = foot + h - 0.06
    for (const [text, size] of lines) {
      k.sign(0, y - size / 2, 0.018, w - 0.08, size, text, back, ink, 0, {
        font: 'Arial,sans-serif',
        height: 0.7,
        border: false,
      })
      y -= size
    }
  })
}
