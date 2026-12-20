import type { Kit } from '../kit'

export const dress = 'stone:#dec6a3'
export const shade = 'stone:#947f68'
export const brick = 'brick:#bd8878'

// The mullions meet the two arcs at their own heights. The leaded panes
// sit behind both the jambs and the cut stone above the spring line.
export function pointed(k: Kit, x: number, bottom: number, width: number, height: number, lights: number) {
  const reach = width / 2
  const rise = Math.min(width * 0.34, height * 0.33)
  const spring = bottom + height - rise
  const h = spring - bottom
  const pane = 'leaded:#777378'
  k.box(x, bottom + h / 2, 0.042, width, h, 0.064, pane)
  k.box(x, bottom - 0.057, 0.085, width + 0.26, 0.114, 0.222, dress)
  for (let j = 1; j < lights; j++) {
    const u = j / lights - 0.5
    const bar = h + rise * Math.sqrt(1 - 2 * Math.abs(u))
    k.box(x + u * width, bottom + bar / 2, 0.096, 0.078, bar, 0.096, dress)
  }
  for (const s of [-1, 1]) {
    k.box(x + s * (reach + 0.058), bottom + h / 2, 0.067, 0.13, h, 0.184, dress)
  }
  const steps = width > 2 ? 4 : 3
  for (let i = -steps; i < steps; i++) {
    const a = i / steps,
      b = (i + 1) / steps
    const u = x + reach * a * (2 - Math.abs(a)),
      v = x + reach * b * (2 - Math.abs(b))
    const p = spring + rise * (1 - Math.abs(a)),
      q = spring + rise * (1 - Math.abs(b))
    k.tri([x, spring, 0.074], [v, q, 0.074], [u, p, 0.074], pane)
    k.box(
      (u + v) / 2,
      (p + q) / 2 + 0.04,
      0.075,
      Math.hypot(u - v, p - q) + 0.046,
      0.131,
      0.186,
      dress,
      0,
      0,
      Math.atan2(q - p, v - u)
    )
  }
}

export function battlements(k: Kit, mid: number, width: number, y: number, depth: number) {
  const n = Math.max(2, Math.round(width / 1.02)),
    pitch = width / n
  k.box(mid, y - 0.135, depth, width, 0.37, 0.398, brick)
  k.box(mid, y + 0.018, depth, width + 0.027, 0.082, 0.437, shade)
  for (let i = 0; i < n; i++) {
    const x = mid + (i + 0.5 - n / 2) * pitch
    k.box(x, y + 0.194, depth, pitch * 0.56, 0.362, 0.397, brick)
    k.box(x, y + 0.375, depth, pitch * 0.63, 0.074, 0.442, dress)
  }
}
