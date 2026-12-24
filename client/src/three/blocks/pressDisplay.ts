import type { Kit } from '../kit'
import { panel, sheet, stroke, type Opening, type Point } from './botolphMasonry'
import { chalk } from './pressWindows'
import { bindings, type BookPrints } from './pressPrints'

export const plate = 'plateGlass:#9caebb'
export const mahogany = '#372927'
const jackets = [
  '#7b393d',
  '#e5b135',
  '#226568',
  '#e1d5b7',
  '#5a7388',
  '#9c623f',
  '#ebe4cf',
  '#233740',
  '#2e5470',
  '#93ac8c',
  '#bc5642',
  '#af9a63',
]

// Each cover leans against its stand. At a grazing angle leave a slim
// edge of paper between the two boards. The prints are invented.
function book(k: Kit, prints: BookPrints, x: number, y: number, z: number, w: number, h: number, i: number) {
  const id = i % bindings.length
  const lean = 0.206 * h
  const p = (u: number, v: number, d = 0): Point => [x + w * u, y + h * v, z - lean * v + d]
  prints.panel(x, y, z, w, h, id, lean)
  sheet(k, p(-0.5, 1), p(0.5, 1), p(0.5, 1, -0.026), p(-0.5, 1, -0.026), '#f0e0be')
  for (const s of [-0.5, 0.5])
    sheet(k, p(s, 0), p(s, 1), p(s, 1, -0.027), p(s, 0, -0.027), s < 0 ? bindings[id] : '#d9cda8', 0.58, 0.86)
}

// The same timber cases line the three addresses. The darker rows of
// spines are on the back wall, behind the outward-facing display stock.
export function bookcase(k: Kit, o: Opening, bay: number, rows: number) {
  const { x, w, sill, head, depth } = o
  const z = -depth,
    h = head - sill
  panel(k, x, (head + sill) / 2, z, w, h, bay % 2 ? '#644530' : '#533d31', 0.47, 0.19)
  const count = Math.max(7, Math.floor(w / 0.097))
  for (let j = 0; j < rows; j++) {
    const floor = sill + 0.381 + j * 0.362
    for (let i = 0; i < count; i++) {
      const u = x + ((i - (count - 1) / 2) * w) / count
      const index = 11 * bay + 13 * j + i
      const high = 0.248 + 0.048 * Math.sin(4 * index)
      if (index % 8 !== 0)
        panel(
          k,
          u,
          floor + high / 2,
          z + 0.004,
          w / count - 0.009,
          high,
          jackets[(5 * index) % jackets.length],
          0.4,
          0.27
        )
    }
    panel(k, x, floor - 0.026, z + 0.007, w, 0.048, '#895839')
  }
}
export function books(k: Kit, prints: BookPrints, o: Opening, bay: number, levels = 2) {
  const { x, w, sill, head, depth } = o,
    z = -depth,
    h = head - sill
  bookcase(k, o, bay, 3)
  // Return the oak linings behind the painted outer frame. Both sides
  // are visible against the back of the case on a walk past the glass.
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 - 0.013)
    sheet(k, [u, sill, -0.13], [u, head, -0.13], [u, head, z], [u, sill, z], '#79533a', 0.96, 0.39)
    for (let j = 0; j < 3; j++)
      k.box(u, sill + 0.355 + 0.362 * j, (z - 0.219) / 2, 0.023, 0.045, depth - 0.219, '#906444')
  }
  const n = Math.max(2, Math.floor((w - 0.079) / (0.232 + (bay % 3) * 0.012)))
  for (let j = 0; j < levels; j++) {
    const y = sill + 0.034 + (j * (h - 0.571 - (bay % 3) * 0.087)) / levels
    const edge = -0.148 - 0.049 * ((bay + j) % 3)
    k.box(x, y, (edge + z) / 2, w, 0.056, edge - z, '#735340')
    if (j) panel(k, x, y - 0.108, z + 0.01, w, 0.163, '#34281e', 0.47, 0.83)
    for (let i = 0; i < n; i++) {
      const index = 11 * i + 13 * j + 7 * bay + i * j * 3
      const width = Math.min(0.288, (w - 0.07) / n)
      const u = x + width * (i - (n - 1) / 2)
      if (index % 8 === 1) {
        for (let l = 0; l < 4; l++) {
          k.box(
            u,
            y + 0.052 + l * 0.048,
            edge - 0.087,
            width * 0.89,
            0.045,
            0.142,
            jackets[(index + 3 * l) % jackets.length]
          )
        }
      } else {
        book(
          k,
          prints,
          u,
          y + 0.028,
          edge - 0.046,
          width * 0.893,
          0.279 + 0.062 * Math.sin(index * 1.743),
          index
        )
      }
    }
  }
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.037), (head + sill) / 2, -0.105, 0.079, h, 0.148, chalk)
  k.box(x, (head + sill) / 2, -0.068, w - 0.076, h, 0.008, plate)
  k.box(x, head - 0.047, -0.174, Math.min(w * 0.492, 0.774), 0.022, 0.038, '!#ffdfa2')
}

// Curve both the sunlit lip and the soffit back to the transom.
export function segment(
  k: Kit,
  o: Opening,
  spring: number,
  rise: number,
  depth: number,
  tint = chalk,
  round = true
) {
  const { x, w, head } = o
  const r = w / 2
  const edge = (j: number, z: number): Point => {
    const angle = ((j / 6 - 1) * Math.PI) / 2
    const t = Math.sin(angle)
    return [x + r * t, spring + rise * (round ? Math.cos(angle) : 1 - t * t), z]
  }
  for (let i = 0; i < 12; i++) {
    const a = edge(i, 0.006),
      b = edge(i + 1, 0.006)
    sheet(k, a, b, [b[0], head, b[2]], [a[0], head, a[2]], tint)
    sheet(k, a, b, edge(i + 1, -depth), edge(i, -depth), '#d9d4c9', 0.89, 0.57)
    stroke(k, a[0], a[1], b[0], b[1], 0.013, 0.029, '#ddd8ce')
  }
}

export function hangingBooks(k: Kit, x: number, y: number) {
  k.box(x, y + 0.399, 0.415, 0.051, 0.049, 0.818, 'metal:#32332c')
  k.box(x, y, 0.489, 0.094, 0.786, 0.688, chalk)
  for (const side of [-1, 1]) {
    k.at(x + 0.049 * side, y, 0.489, (side * Math.PI) / 2, () => {
      const red = '#882b32'
      for (const s of [-1, 1]) {
        panel(k, s * 0.095, 0.255, 0, 0.159, 0.144, red)
        k.tri([0.015 * s, 0.146, 0], [0.174 * s, 0.146, 0], [0.015 * s, -0.036, 0], red)
      }
      k.sign(0, -0.108, 0, 0.602, 0.104, 'CAMBRIDGE', 'transparent', mahogany, 0, {
        height: 0.838,
        pixelsPerMetre: 464,
      })
      k.sign(0, -0.23, 0, 0.51, 0.086, 'BOOKSHOP', 'transparent', mahogany, 0, {
        tracking: 0.191,
        pixelsPerMetre: 464,
      })
    })
  }
}
