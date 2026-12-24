import type { Vec2 } from '../../geo'
import { rng } from '../../art/pixel'
import { rigid, terrain, type Kit } from '../kit'
import { spray } from '../XuGarden'
import { sashWindow, type SashLights } from '../blocks/sashWindow'
import { bayOutline as outline, type TerracePlot } from './terracePlan'

const growth = ['#abc582', '#95a574', '#aac394', '#668a78']
const timber = '#ede6d6',
  sill = 'stone:#efe2c8',
  dark = 'metal:#424342'
type Point = [number, number, number]

// The glass sits inside three faces. Carry the skirting, stone sill,
// joinery and lead roof around the corners of the same polygon used by
// the walking guard. Each side pane looks out at a different angle.
export function cantedBay(k: Kit, x: number, step: number, wall: string, lights: SashLights = 2) {
  k.at(x, step, 0, 0, () => {
    for (let j = 1; j < outline.length; j++) {
      const [u, v] = outline[j - 1],
        [a, b] = outline[j]
      const w = Math.hypot(a - u, b - v)
      k.at((a + u) / 2, 0, (b + v) / 2, Math.atan2(v - b, a - u), () => {
        k.box(0, 0.32, -0.075, w + 0.08, 1.06, 0.16, wall)
        k.box(0, 0.76, 0, w + 0.104, 0.14, 0.22, sill)
        k.box(0, 1.61, -0.055, w + 0.05, 1.6, 0.126, timber)
        sashWindow(k, 0, 1.61, 0.009, w - 0.124, 1.516, j === 2 ? lights : 1, timber)
        for (const side of [-1, 1]) k.box((side * (w - 0.07)) / 2, 1.61, 0.014, 0.086, 1.59, 0.115, timber)
        k.box(0, 2.47, 0, w + 0.105, 0.164, 0.2, sill)
        k.box(0, 2.58, 0.009, w + 0.16, 0.078, 0.24, dark)
      })
      const l: Point = [u * 1.07, 2.61, v * 1.14],
        r: Point = [a * 1.07, 2.61, b * 1.14]
      const top: Point = [0, 2.94, -0.015]
      k.tri(l, r, top, 'slate:#898580', [
        [u, v],
        [a, b],
        [0, 0],
      ])
    }
  })
}

// Shallow segmental brick heads, with separate voussoirs and fan spokes.
export function fanlight(k: Kit, x: number, face: string) {
  const y = 2.41
  const arch = (t: number): Vec2 => [x + 0.606 * t, y + 0.205 * (1 - t * t)]
  for (let j = -4; j < 4; j++) {
    const [a, b] = arch(j / 4),
      [u, v] = arch((j + 1) / 4)
    k.tri([x, y, 0.103], [u, v, 0.103], [a, b, 0.103], 'glass:#8e9c9e')
    k.box(
      (a + u) / 2,
      (b + v) / 2 + 0.089,
      0.068,
      Math.hypot(u - a, v - b) + 0.012,
      0.162,
      0.155,
      j === 0 ? 'stone:#dfccb2' : face,
      0,
      0,
      Math.atan2(v - b, u - a)
    )
  }
  for (const s of [-1, 0, 1]) {
    const [u, v] = arch(s * 0.56)
    k.rod(x, y, 0.127, u, v, 0.127, 0.014, timber, 5)
  }
  k.box(x, y, 0.127, 1.21, 0.047, 0.064, timber)
}

export function frontGarden(k: Kit, plot: TerracePlot, seed: number, wall: string) {
  if (k.scope === 'building') return
  const { door, gate, walls } = plot
  terrain(k, () => {
    // Pave right through the gap and under the back of the flags.
    const d = gate + 0.41
    const a: Point = [door - 0.562, -0.042, 0],
      b: Point = [door - 0.562, -0.042, d],
      c: Point = [door + 0.562, -0.042, d],
      e: Point = [door + 0.562, -0.042, 0]
    k.tri(a, b, c, 'flags:#e1d2b7', [
      [0, 0],
      [0, d],
      [1.124, d],
    ])
    k.tri(a, c, e, 'flags:#e1d2b7', [
      [0, 0],
      [1.124, d],
      [1.124, 0],
    ])
    for (const { x, z, width: w, yaw, height: h } of walls) {
      k.at(x, 0, z, yaw, () => {
        const railing = h > 0.8
        const top = railing ? 0.38 : 0.55
        k.box(0, (top - 0.17) / 2, 0, w, top + 0.17, 0.211, wall)
        k.box(0, top + 0.04, 0, w + 0.043, 0.087, 0.258, 'stone:#c7bba4')
        const post = (x: number) => {
          k.box(x, (h - 0.15) / 2, 0, 0.246, h + 0.15, 0.251, wall)
          k.box(x, h + 0.026, 0, 0.278, 0.087, 0.296, 'stone:#e0cfb0')
        }
        post(Math.sign(door - x) * (w / 2 - 0.112))
        if (w < 1) return
        if (railing) {
          k.box(0, h, 0, w, 0.051, 0.048, dark)
          const bars = Math.round(w / 0.188)
          for (let i = 0; i < bars; i++)
            k.box(((i + 0.5) / bars - 0.5) * w, (h + top) / 2 + 0.035, 0, 0.024, h - top + 0.04, 0.025, dark)
        }
        if (z < (plot.bay === undefined ? 1.38 : 1.85) || seed % 5 === 1) return
        // Keep larger plants well behind the wall and out of the doorway.
        const n = seed % 3 === 0 ? 3 : 1
        const random = rng(seed)
        for (let i = 0; i < n; i++) {
          const u = n > 1 ? (i - 1) * Math.min(0.68, w * 0.21) : Math.sign(x - door) * (w * 0.5 - 0.55)
          const height = 0.68 + random(0.47)
          const v = -0.52 - random(0.12)
          rigid(k, k.ground(u, v), () => {
            k.ball(
              u,
              height * 0.44,
              v,
              0.38 + random(0.11),
              height * 0.56,
              0.335,
              seed % 2 ? 'grass:#526936' : 'grass:#45603c'
            )
            // A few branch cards break the clipped silhouette. Anchor the
            // whole plant once so no leaves need terrain tessellation.
            spray(k, random, [u, height - 0.22, v], 0.45, growth, 10)
            spray(k, random, [u + 0.1, height * 0.57, v + 0.09], 0.36, growth, 7)
          })
        }
      })
    }
  })
}
