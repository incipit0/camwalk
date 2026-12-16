import type { Kit } from '../kit'
const sides = [-1, 1]
const cream = '#f8f4ec'

// The brick terrace has several different glazing patterns in the same reveals.
export function marketSash(k: Kit, x: number, base: number, height: number, panes = 3, width = 1.14) {
  const y = base + height / 2
  k.box(x, y, 0.028, width + 0.12, height + 0.12, 0.082, '#544e43')
  k.box(x, y, 0.077, width, height, 0.045, 'glass:#68737b')
  for (const side of sides) {
    k.box(x + (side * width) / 2, y, 0.115, 0.067, height, 0.077, cream)
    k.box(x, y + (side * height) / 2, 0.118, width + 0.062, 0.066, 0.083, cream)
  }
  for (let i = 1; i < panes; i++) k.box(x + width * (i / panes - 0.5), y, 0.11, 0.028, height, 0.044, cream)
  k.box(x, y, 0.138, width, 0.062, 0.081, cream)
  k.box(x, base - 0.098, 0.087, width + 0.29, 0.109, 0.29, '#d7d2c5')
}
