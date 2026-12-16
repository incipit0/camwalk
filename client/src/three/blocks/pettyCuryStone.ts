import type { Kit } from '../kit'
const iron = '#25242a'
const ivory = '#fff8e7'
const stone = '#e1bd88'
const honey = '#b58c59'
const sides = [-1, 1]

function casement(k: Kit, x: number, base: number, height: number, top: boolean) {
  const y = base + height / 2
  const head = base + height
  k.box(x, y, 0.091, 1.33, height, 0.081, '#3d3331')
  k.box(x, y, 0.139, 1.16, height - 0.11, 0.03, top ? 'glass:#778894' : 'glass:#4c5159')
  for (const s of sides) {
    k.box(x + s * 0.574, y, 0.17, 0.065, height, 0.057, ivory)
    k.box(x + s * 0.719, y, 0.144, 0.185, height + 0.056, 0.196, stone)
    k.box(x + s * 0.777, y, 0.248, 0.036, height, 0.04, honey)
  }
  for (const v of [base + 0.036, head - 0.47, head - 0.036]) k.box(x, v, 0.177, 1.15, 0.069, 0.062, ivory)
  k.box(x, base + (height - 0.47) / 2, 0.176, 0.066, height - 0.47, 0.066, ivory)
  k.box(x, head + 0.102, 0.14, 1.675, 0.216, 0.2, stone)
  k.box(x, head + 0.159, 0.248, 1.8, 0.081, 0.064, honey)
  k.box(x, head + 0.093, 0.27, 0.195, 0.305, 0.115, stone)
  k.box(x, base - 0.113, 0.143, 1.598, 0.196, 0.18, stone)
  k.box(x, base - 0.019, 0.193, 1.739, 0.057, 0.285, iron)
  // Carved scrolls below the sills and white cast-iron flower guards above.
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 0.301
    k.ball(u, base - 0.129, 0.234, 0.118, 0.081, 0.04, honey)
    k.ball(u + 0.03, base - 0.121, 0.267, 0.054, 0.041, 0.018, stone)
    if (top && Math.abs(i) < 2) {
      for (const s of sides) k.rod(u + s * 0.146, base + 0.054, 0.242, u, base + 0.22, 0.242, 0.023, ivory)
      k.ball(u, base + 0.228, 0.242, 0.041, 0.043, 0.039, ivory)
    }
  }
}

export function pettyCuryTerrace(k: Kit, w: number, bays: number) {
  // The roof survey includes the lower ranges behind this tall street wall.
  k.box(0, 6.772, -0.118, w, 6.424, 0.36, 'brick:#d79e82')
  for (const y of [4.02, 6.7, 7.11, 9.56]) k.box(0, y, 0.087, w, 0.116, 0.094, stone)
  for (const y of [6.94, 9.85]) k.box(0, y, 0.124, w, 0.133, 0.239, honey)
  k.box(0, 9.974, 0.071, w, 0.131, 0.536, '#e6d8bd')
  k.box(0, 10.067, 0.078, w, 0.074, 0.558, '#625f5a')
  for (let i = 0; i < bays; i++) {
    const x = w * ((i + 0.5) / bays - 0.5)
    casement(k, x, 4.098, 2.23, false)
    casement(k, x, 7.199, 1.947, true)
  }
}
