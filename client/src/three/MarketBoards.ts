import type { MarketStall } from '@camwalk/shared'
import type { Kit } from './kit'

// Nine-unit chalk capitals for the market menu. Keep the open counters
// broad enough to read from across the aisle. The origin is top left.
const capitals: Record<string, number[][]> = {
  A: [
    [0, 9, 2.2, 0, 2.8, 0, 5, 9],
    [1, 6, 4, 5.8],
  ],
  B: [
    [0, 9, 0, 0, 3.6, 0, 4.8, 1.1, 4.8, 3.2, 3, 4.2, 0, 4.2],
    [3, 4.2, 5, 5.4, 5, 7.5, 3.5, 9, 0, 9],
  ],
  C: [[5, 1.4, 4, 0, 1.5, 0, 0, 1.9, 0, 7, 1.3, 9, 4, 9, 5, 7.4]],
  E: [
    [5, 0, 0, 0, 0, 9, 5, 9],
    [0, 4.4, 3.9, 4.3],
  ],
  F: [
    [5, 0, 0, 0, 0, 9],
    [0, 4.5, 4, 4.4],
  ],
  G: [[5, 1.3, 4, 0, 1.4, 0, 0, 1.9, 0, 7.5, 1.5, 9, 4.8, 9, 5, 5, 3, 5]],
  H: [
    [0, 0, 0, 9],
    [5, 0, 5, 9],
    [0, 4.6, 5, 4.4],
  ],
  I: [[0, 0, 0, 9]],
  J: [[1, 0, 5, 0, 5, 7.1, 3.5, 9, 1.4, 9, 0, 7]],
  L: [[0, 0, 0, 9, 5, 8.9]],
  M: [[0, 9, 0, 0, 3.4, 5.4, 6.9, 0, 7, 9]],
  N: [[0, 9, 0, 0, 5, 9, 5, 0]],
  O: [[1.6, 0, 3.4, 0, 5, 1.7, 5, 7.3, 3.4, 9, 1.5, 9, 0, 7.3, 0, 1.8, 1.6, 0]],
  P: [[0, 9, 0, 0, 3.5, 0, 5, 1.4, 5, 3.7, 3.5, 5, 0, 5]],
  R: [
    [0, 9, 0, 0, 3.5, 0, 5, 1.4, 5, 3.6, 3.4, 4.8, 0, 4.8],
    [2.1, 4.8, 5, 9],
  ],
  S: [[5, 1.1, 3.8, 0, 1.3, 0, 0, 1.2, 0, 3, 5, 6, 5, 7.7, 3.8, 9, 1.2, 9, 0, 7.5]],
  T: [
    [0, 0, 5, 0],
    [2.5, 0, 2.4, 9],
  ],
  U: [[0, 0, 0, 7.4, 1.4, 9, 3.6, 9, 5, 7.4, 5, 0]],
  W: [[0, 0, 1.5, 9, 3.6, 4.5, 5.5, 9, 7, 0]],
}
const white = '#fff5da',
  yolk = '#ffd070',
  mint = '#9ee7a3',
  coral = '#ff9270',
  sky = '#96dbe9'

type Point = [number, number, number]

// A short stroke is one quad in the existing face batch. Let adjacent
// strokes overlap slightly like the cut ends of a stick of chalk.
function pen(k: Kit, x: number, y: number, sx: number, sy: number, slant = 0, z = -0.167) {
  return (colour: string, width: number, ...path: number[]) => {
    const at = (i: number): Point => [x + sx * (path[i] + slant * (4.5 - path[i + 1])), y - sy * path[i + 1], z]
    let a = at(0)
    for (let i = 2; i < path.length; i += 2) {
      const b = at(i)
      const dx = b[0] - a[0],
        dy = b[1] - a[1]
      const scale = width / (2 * Math.hypot(dx, dy))
      const corner = (p: Point, side: number, end: number): Point => [
        p[0] + scale * (end * dx - side * dy),
        p[1] + scale * (end * dy + side * dx),
        p[2],
      ]
      const l = corner(a, 1, -0.64),
        r = corner(a, -1, -0.64),
        u = corner(b, 1, 0.64),
        v = corner(b, -1, 0.64)
      k.tri(l, r, u, colour)
      k.tri(u, r, v, colour)
      a = b
    }
  }
}

function illustration(draw: ReturnType<typeof pen>, id: string, line = 0.014, crust = yolk) {
  switch (id) {
    case 'tea':
    case 'coffee':
      draw(white, line, 1, 6, 12, 6, 11, 11, 9, 13, 4, 13, 2, 11, 1, 6)
      draw(white, line, 12, 7, 15, 7, 15, 9, 13, 11, 11, 11)
      draw(id === 'tea' ? mint : sky, line, 1, 15, 12, 15)
      for (const x of [4, 8]) draw(white, 0.01, x, 4, x + 1, 2, x, 0)
      if (id === 'tea') draw(mint, line, 9, 6, 9, 9, 7, 9)
      else draw(coral, line, 5, 8, 6.5, 9, 8, 8, 9, 9, 6.5, 11, 4, 9, 5, 8)
      break
    case 'bun':
      draw(crust, line, 8, 7, 7, 9, 10, 9, 11, 6, 9, 4, 5, 5, 4, 9, 7, 12, 12, 11, 14, 7)
      draw(crust, line, 14, 7, 12, 3, 7, 1, 3, 3, 1, 8, 3, 13, 8, 15, 12, 14)
      break
    case 'croissant':
      draw(crust, line, 1, 13, 1, 8, 5, 5, 6, 3, 10, 3, 11, 5, 15, 8, 15, 13, 10, 9, 6, 9, 1, 13)
      draw(crust, line, 5, 5, 7, 9)
      draw(crust, line, 11, 5, 9, 9)
      break
    case 'orange':
      draw(yolk, line, 4, 2, 12, 2, 15, 6, 15, 10, 12, 14, 4, 14, 1, 10, 1, 6, 4, 2)
      for (const [u, v] of [
        [6, 0],
        [3, 5],
        [-3, 5],
      ])
        draw(coral, 0.011, 8 - u, 8 - v, 8 + u, 8 + v)
      break
    case 'apple':
      draw(coral, line, 8, 6, 4, 5, 1, 7, 2, 12, 5, 15, 8, 14, 11, 15, 14, 12, 15, 7, 12, 5, 8, 6)
      draw(mint, line, 8, 6, 7, 1)
      draw(mint, line, 9, 3, 12, 1, 14, 1, 12, 3, 9, 3)
      draw(white, 0.01, 4, 8, 4, 10)
      break
    case 'cheese':
    case 'bean':
      draw(yolk, line, 1, 7, 3, 3, 7, 2, 10, 2, 14, 4, 15, 7, 1, 7)
      for (const x of [5, 8, 11]) draw(white, 0.01, x, 4.5, x + 0.5, 5)
      draw(id === 'bean' ? mint : coral, line, 1, 10, 4, 9, 8, 11, 12, 9, 15, 10)
      draw(yolk, line, 1, 12, 3, 14, 13, 14, 15, 12)
      break
    case 'falafel':
    case 'halloumi':
      draw(white, line, 2, 6, 11, 9, 6, 16, 1, 14, 2, 6)
      draw(mint, line, 3, 6, 4, 3, 6, 4, 10, 1, 12, 3, 15, 4, 13, 7, 11, 8)
      draw(coral, line, 7, 6, 9, 4)
      draw(id === 'falafel' ? yolk : sky, line, 2, 9, 8, 11)
  }
}

// Stamp the menu's pastry sketches on little stock tickets at the shelf lip.
export function pastryTicket(k: Kit, x: number, kind: 'bun' | 'croissant') {
  k.box(x, 1.274, -0.149, 0.176, 0.119, 0.01, '#fff1ce')
  illustration(pen(k, x - 0.052, 1.324, 0.0065, 0.0065, 0, -0.142), kind, 0.0075, '#903525')
  k.box(x, 1.222, -0.146, 0.064, 0.027, 0.018, '#c6934e')
}

function advance(ch: string) {
  return ch === ' ' ? 4.6 : ch === 'I' ? 3.1 : ch === 'M' || ch === 'W' ? 10 : 8
}

const span = (text: string) => [...text].reduce((n, c) => n + advance(c), -3)

export function marketBoard(k: Kit, stall: MarketStall) {
  const y = 0.57,
    h = 0.446
  k.box(0, y, -0.204, 2.42, h, 0.05, '#ad6639')
  k.box(0, y, -0.18, 2.36, h - 0.054, 0.014, '#182b29')
  const labels = stall.dishes.map((d) => d.itemName.toUpperCase())
  const length = labels.map(span)
  // Chocolate croissant otherwise squeezes both captions down to very
  // narrow strokes. Split the pastry names above their individual rules.
  const stack = stall.kind === 'bakery' && labels.every((text) => text.split(' ').length === 2)
  const step = stack ? 0.0106 : Math.min(0.0128, 1.54 / (length[0] + length[1]))
  const height = stack ? 0.0133 : Math.min(0.016, 0.006 + step)
  const textEdge = 0.834
  for (const [i, side] of [-1, 1].entries()) {
    // Brass pins on each end of the timber frame.
    for (const edge of [-1, 1])
      k.box(side * 1.194, y + edge * (h / 2 - 0.02), -0.175, 0.018, 0.018, 0.009, '#e8b464')
    const size = 0.0153
    illustration(pen(k, side * 1.002 - size * 8, y + size * 8, size, size), stall.dishes[i].id)
    const width = stack ? 0.713 : length[i] * step
    const start = i === 0 ? -textEdge : textEdge - width
    const lines = stack ? labels[i].split(' ') : [labels[i]]
    for (const [row, text] of lines.entries()) {
      let x = start + (stack ? (width - span(text) * step) / 2 : 0)
      const top = y + height * 4.5 + (stack ? 0.087 - row * 0.158 : 0)
      for (const [j, ch] of [...text].entries()) {
        const draw = pen(k, x, top + 0.003 * Math.sin(j * 4.5), step, height, 0.045 * Math.cos(j * 2))
        for (const path of capitals[ch] ?? []) draw(white, step * 1.63, ...path)
        x += advance(ch) * step
      }
    }
    const rule = pen(k, start, y - (stack ? 0.164 : height * 4.5 + 0.037), width, 0.003)
    rule(i === 0 ? yolk : mint, 0.009, 0, 0, 0.62, 1, 1, -1)
  }
  const mid = stack ? 0 : ((length[0] - length[1]) * step) / 2
  const flourish = pen(k, mid, y, 0.024, 0.032)
  flourish(yolk, 0.012, 0, -1, 1, 0, 0, 1, -1, 0, 0, -1)
  if (stall.kind === 'coffee') {
    for (const side of [-1, 1]) {
      flourish(yolk, 0.012, side * 1.8, 0, side * 7.9, -0.08)
      flourish(yolk, 0.01, side * 3.4, -0.65, side * 6.1, -1)
      flourish(yolk, 0.01, side * 3.4, 0.65, side * 6.1, 0.95)
    }
  }
}
