import type { Kit } from '../kit'

// Trumpington Street, 51–53. Sashes set in buff stock brick with pale
// gauged lintels. Keep the iron window guards independent of the glazing.
export function sash(k: Kit, x: number, y: number, w: number, h: number, guard = 0, columns = 2) {
  const stone = 'stock:#efdfbe',
    trim = '#eee5ce',
    iron = 'metal:#343433'
  k.box(x, y, 0.021, w + 0.179, h + 0.153, 0.088, 'glass:#737a77')
  k.box(x, y + h / 2 + 0.142, 0.03, w + 0.36, 0.247, 0.067, stone)
  k.box(x, y - h / 2 - 0.069, 0.096, w + 0.267, 0.126, 0.244, '#c9bc9f')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 + 0.037), y, 0.09, 0.083, h + 0.037, 0.105, trim)
    k.box(x, y + (s * h) / 2, 0.087, w + 0.134, 0.084, 0.101, trim)
    k.box(x, y + (s * h) / 4, 0.083, w, 0.027, 0.079, trim)
  }
  for (let i = 1; i < columns; i++)
    k.box(x + w * (i / columns - 0.5), y, 0.091, columns === 2 ? 0.042 : 0.027, h, 0.094, trim)
  k.box(x, y + 0.078, 0.113, w, 0.079, 0.091, trim)
  if (!guard) return
  const y0 = y - h / 2 + 0.025
  for (const dy of [0, guard]) k.box(x, y0 + dy, 0.238, w + 0.16, 0.036, 0.048, iron)
  for (let i = -5; i <= 5; i++) {
    const u = x + (i * (w + 0.09)) / 10
    k.rod(u, y0, 0.238, u, y0 + guard + 0.033, 0.238, 0.012, iron, 5)
    if (Math.abs(i) === 4 || i === 0) k.ball(u, y0 + guard, 0.239, 0.04, 0.04, 0.04, iron)
  }
}
