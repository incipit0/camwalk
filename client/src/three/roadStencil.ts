import type { Kit } from './kit'

const thermoplastic = 'marking:#d9d8c9'
// Scale the stencil in metres on the waiting area, with the wheels
// oriented in the direction of travel. Flat strips avoid a raised lip.
export function roadStencil(k: Kit, cyclist: boolean, y: number) {
  function stroke(x: number, z: number, X: number, Z: number, w = 0.044) {
    k.box(
      (x + X) / 2,
      y,
      (z + Z) / 2,
      Math.hypot(X - x, Z - z) + 0.012,
      0.004,
      w,
      thermoplastic,
      0,
      Math.atan2(z - Z, X - x)
    )
  }
  if (!cyclist) {
    // Project the head onto the same road facets as the painted strokes.
    const head = Array.from({ length: 16 }, (_, i): [number, number] => {
      const t = (-i * Math.PI) / 8
      return [0.51 + 0.111 * Math.cos(t), 0.111 * Math.sin(t)]
    })
    k.convexGround(head, y + 0.002, thermoplastic)
    stroke(0.31, 0, -0.12, 0.028, 0.17)
    stroke(0.26, -0.02, 0.04, -0.22, 0.078)
    stroke(0.25, 0.03, 0.05, 0.21, 0.078)
    for (const s of [-1, 1]) stroke(-0.08, 0.01, -0.52, s * 0.151, 0.096)
    return
  }
  for (const d of [-0.36, 0.36]) {
    for (let i = 0; i < 14; i++) {
      const t = (Math.PI * i) / 7,
        t1 = t + Math.PI / 7
      stroke(
        d + 0.195 * Math.cos(t),
        0.09 + 0.199 * Math.sin(t),
        d + 0.195 * Math.cos(t1),
        0.09 + 0.199 * Math.sin(t1),
        0.034
      )
    }
  }
  stroke(-0.36, 0.09, -0.163, -0.204)
  stroke(-0.163, -0.204, 0.21, -0.204)
  stroke(-0.36, 0.09, -0.04, 0.09)
  stroke(-0.04, 0.09, -0.18, -0.26)
  stroke(-0.04, 0.09, 0.218, -0.19)
  stroke(0.36, 0.09, 0.19, -0.298)
  stroke(0.19, -0.298, 0.31, -0.298)
  stroke(-0.25, -0.26, -0.098, -0.26, 0.063)
}
