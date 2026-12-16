import type { Kit } from '../kit'

// Reference photographs of the Trinity Hall and Trinity College ranges.
// https://www.geograph.org.uk/photo/7790493
// https://www.geograph.org.uk/photo/3930255
// https://www.geograph.org.uk/photo/6103733
export const stone = 'stone:#d7c2a4',
  iron = 'metal:#252725',
  fired = 'brick:#e3b699'

export function leaded(k: Kit, x: number, y: number, w: number, h: number, n: number, trim = stone) {
  k.box(x, y, 0.057, w + 0.16, h + 0.25, 0.139, trim)
  k.box(x, y, 0.141, w, h, 0.087, 'leaded:#888984')
  for (let i = 0; i <= n; i++) k.box(x + w * (i / n - 0.5), y, 0.171, 0.074, h, 0.121, trim)
  if (h > 1.215) k.box(x, y + h * 0.182, 0.186, w + 0.075, 0.063, 0.124, trim)
  k.box(x, y - h / 2 - 0.055, 0.171, w + 0.321, 0.12, 0.21, trim)
}

export function drain(k: Kit, x: number, h: number) {
  k.rod(x, 0.044, 0.141, x, h, 0.141, 0.062, iron)
  for (let y = 0.376; y < h; y += 2.546) k.cyl(x, y, 0.141, 0.091, 0.087, 0.089, iron)
  k.box(x, h - 0.284, 0.123, 0.251, 0.298, 0.274, iron)
}

export function collegeWall(k: Kit, w: number, h: number, n: number, basement: boolean, courses: number) {
  k.box(0, 0.218, 0.052, w, 0.445, 0.135, 'brick:#967a62')
  k.box(0, h - 0.151, 0.066, w, 0.165, 0.172, iron)
  k.box(0, h - 0.328, 0.043, w, 0.144, 0.189, 'stock:#a3927d')
  const spacing = w / n
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * spacing
    if (basement) leaded(k, x, 0.477, 0.779, 0.528, 2, 'brick:#b58163')
    for (let floor = 0; floor < courses; floor++) {
      const y = (basement ? 2.913 : 1.965) + floor * ((h - (basement ? 1.33 : 0.38)) / courses)
      leaded(k, x, y, Math.min(spacing * 0.48, 1.622), floor === courses - 1 ? 1.442 : 1.838, 3)
    }
    if (i % 3 === 0) drain(k, x - spacing * 0.429, h)
  }
}
