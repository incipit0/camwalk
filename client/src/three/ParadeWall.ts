import type { Kit } from './kit'
import { lodgePlan } from './Kings'

type Vertex = [number, number, number]

// The 23 May 2026 view in /chapel/porters.jpg shows a broad flag walk,
// a darker margin and a thin pale divider against the pebbled forecourt.
// Place it with the street surfaces so it shares their existing draws.
export function paradeForecourt(k: Kit) {
  k.at(...lodgePlan.ground, () => {
    const front = lodgePlan.depth / 2
    // Across the gate, the rear of the raised footway runs at an angle.
    // Finish just underneath it, between the two returning lawn walls.
    const edge = (x: number) => 19.96 + 0.21 * x
    function strip(x: number, end: number, z: number, tint: string, scale: number, outer = end) {
      const a: Vertex = [x, -0.012, z],
        b: Vertex = [x, -0.012, edge(x)],
        c: Vertex = [outer, -0.012, edge(outer)],
        d: Vertex = [end, -0.012, z]
      const uv = ([u, , v]: Vertex): [number, number] => [u * scale, -v * scale]
      const [p, q] = x < end ? [b, d] : [d, b]
      k.tri(a, p, c, tint, [uv(a), uv(p), uv(c)])
      k.tri(a, c, q, tint, [uv(a), uv(c), uv(q)])
    }
    strip(-1.68, 1.68, -front, 'york:#c0beba', 0.77)
    for (const s of [-1, 1]) {
      // The margins have much smaller stones than the gutter on the Parade.
      strip(s * 1.68, s * 2.19, -front, 'cobble:#b8c3ca', 2.42)
      strip(s * 2.19, s * 2.32, front, 'york:#e3d5be', 0.77)
      strip(s * 2.32, s < 0 ? -12.47 : 12.93, front - 1.65, 'aggregate:#bfbdb6', 0.275, s < 0 ? -13.05 : 12.75)
    }
  })
}

// Low lawn walls w95406723 and w95406726. The existing collision line and
// coping height stay fixed. See the return in /chapel/screen.jpg, bottom right.
const foot = ['stone:#afa48e', 'stone:#c1b39d', 'stone:#baa990', 'stone:#c9baa6']
const face = ['stone:#d7c6ac', 'stone:#cdc0ac', 'stone:#dfd1be', 'stone:#ccbaa0']
const cap = ['stone:#dfd4c5', 'stone:#ede2d2', 'stone:#e7dac6', 'stone:#d9cebd']

export function paradeWall(k: Kit, length: number) {
  // Recessed bed across the mitres. Stagger joints in the two courses,
  // with darker stone near the gutter and a thin shadow beneath the lip.
  k.box(0, 0.235, 0, length + 0.045, 0.61, 0.279, 'stone:#83786b')
  k.box(0, 0.476, 0, length, 0.028, 0.304, 'stone:#978979')
  function course(y: number, h: number, depth: number, pitch: number, stones: string[]) {
    const n = Math.ceil(length / pitch)
    let x = -length / 2
    for (let i = 1; i <= n; i++) {
      const end = i === n ? length / 2 : length * (i / n - 0.5) + 0.093 * Math.sin(i * 2.45 + 17 * y)
      const variation = 0.5 + 0.49 * Math.sin(i * 8.52 + y * 27 + length)
      const tint = stones[Math.floor(variation * stones.length)]
      k.box((x + end) / 2, y, 0, end - x - 0.01, h, depth, tint)
      x = end
    }
  }
  course(0.099, 0.288, 0.295, 0.77, foot)
  course(0.357, 0.212, 0.295, 0.92, face)
  course(0.54, 0.107, 0.42, 0.84, cap)
}
