import type { Kit } from '../kit'
import { quad } from './millPanels'
import type { Point } from './millParadeRoof'

// Painted labels share the rest of the shop's painted mesh. The grids and
// stroke ends differ from one signwriter to another. Each path is a list
// of x, y pairs measured from the baseline, with the pen lifted between paths.
type Alphabet = Record<string, number[][]>
type Advance = (ch: string) => number

// Willis Road. Six by nine capitals and a few wider symbols.
const oval = [2, 0, 0, 2, 0, 7, 2, 9, 4, 9, 6, 7, 6, 2, 4, 0, 2, 0]
const plateBowl = [0, 0, 0, 9, 4.5, 9, 6, 7.5, 6, 5.5, 4.5, 4, 0, 4]
const willis: Alphabet = {
  ' ': [],
  A: [
    [0, 0, 3, 9, 6, 0],
    [1, 3, 5, 3],
  ],
  C: [[6, 7.6, 4.5, 9, 2, 9, 0, 7, 0, 2, 2, 0, 4.5, 0, 6, 1.4]],
  D: [[0, 0, 0, 9, 4, 9, 6, 7, 6, 2, 4, 0, 0, 0]],
  E: [
    [6, 9, 0, 9, 0, 0, 6, 0],
    [0, 4.6, 5, 4.6],
  ],
  F: [
    [6, 9, 0, 9, 0, 0],
    [0, 4.6, 5, 4.6],
  ],
  G: [[6, 7.6, 4.5, 9, 2, 9, 0, 7, 0, 2, 2, 0, 4.5, 0, 6, 1.4, 6, 4, 3.5, 4]],
  I: [[0, 0, 0, 9]],
  K: [
    [0, 0, 0, 9],
    [0, 3, 6, 9],
    [2, 5, 6, 0],
  ],
  L: [[0, 9, 0, 0, 6, 0]],
  N: [[0, 0, 0, 9, 6, 0, 6, 9]],
  O: [oval],
  P: [plateBowl],
  R: [plateBowl, [3, 4, 6, 0]],
  S: [[6, 8.1, 4.4, 9, 1.5, 9, 0, 7.7, 0, 6.3, 1.6, 5, 4.5, 4, 6, 2.7, 6, 1.4, 4.3, 0, 1.4, 0, 0, 1]],
  T: [
    [0, 9, 6, 9],
    [3, 9, 3, 0],
  ],
  U: [[0, 9, 0, 2, 2, 0, 4, 0, 6, 2, 6, 9]],
  V: [[0, 9, 3, 0, 6, 9]],
  W: [[0, 9, 2, 0, 4, 6, 6, 0, 8, 9]],
  '0': [oval],
  '1': [
    [0, 7, 2.5, 9, 2.5, 0],
    [0, 0, 5, 0],
  ],
  '’': [[0.8, 9, 0, 6.5]],
  '-': [[0, 4, 4, 4]],
  '%': [
    [0, 0, 8, 9],
    [0, 6, 0, 9, 2.4, 9, 2.4, 6, 0, 6],
    [5.6, 0, 5.6, 3, 8, 3, 8, 0, 5.6, 0],
  ],
  '&': [[7, 0, 1, 6.6, 1, 8, 2, 9, 4, 9, 5, 8, 5, 6.6, 0, 3, 0, 1.6, 1.6, 0, 4, 0, 7, 4]],
}

// These four-unit letters appear at two cap heights along the parade.
function capitals(h: number) {
  const mid = h / 2
  return {
    ' ': [],
    2: [[0, h - 1, 1, h, 3, h, 4, h - 1, 4, h - 2, 0, 0, 4, 0]],
    A: [
      [0, 0, 2, h, 4, 0],
      [1, mid - 1, 3, mid - 1],
    ],
    O: [[1, 0, 0, 1, 0, h - 1, 1, h, 3, h, 4, h - 1, 4, 1, 3, 0, 1, 0]],
    H: [
      [0, 0, 0, h],
      [4, 0, 4, h],
      [0, mid, 4, mid],
    ],
    I: [[2, 0, 2, h]],
    L: [[0, h, 0, 0, 4, 0]],
    M: [[0, 0, 0, h, 2, mid, 4, h, 4, 0]],
    N: [[0, 0, 0, h, 4, 0, 4, h]],
    T: [
      [0, h, 4, h],
      [2, h, 2, 0],
    ],
    V: [[0, h, 2, 0, 4, h]],
    Y: [
      [0, h, 2, mid, 4, h],
      [2, mid, 2, 0],
    ],
  }
}

// Nos. 14–22, including the vertical door label and house numbers.
const spice: Alphabet = {
  ...capitals(7),
  1: [
    [0.5, 5.8, 2.3, 7, 2.3, 0],
    [0.5, 0, 4, 0],
  ],
  4: [[3, 0, 3, 7, 0, 2.2, 4.4, 2.2]],
  6: [[3.8, 7, 2, 7, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1, 4, 3, 3, 4, 0, 4]],
  8: [[1, 0, 0, 1, 0, 2.5, 4, 4.5, 4, 6, 3, 7, 1, 7, 0, 6, 0, 4.5, 4, 2.5, 4, 1, 3, 0, 1, 0]],
  B: [
    [0, 0, 0, 7, 3, 7, 4, 5.1, 3, 3.5, 4, 1.9, 3, 0, 0, 0],
    [0, 3.5, 3, 3.5],
  ],
  C: [[4, 7, 0, 7, 0, 0, 4, 0]],
  D: [[0, 0, 0, 7, 2.5, 7, 4, 5.5, 4, 1.5, 2.5, 0, 0, 0]],
  E: [
    [4, 7, 0, 7, 0, 0, 4, 0],
    [0, 3.5, 3.2, 3.5],
  ],
  G: [[4, 7, 0, 7, 0, 0, 4, 0, 4, 3, 2.5, 3]],
  K: [
    [0, 0, 0, 7],
    [4, 7, 0, 3],
    [1.2, 4.2, 4, 0],
  ],
  P: [[0, 0, 0, 7, 3.6, 7, 4, 3.5, 0, 3.5]],
  S: [[4, 7, 0, 7, 0, 4, 4, 3, 4, 0, 0, 0]],
  U: [[0, 7, 0, 0, 4, 0, 4, 7]],
  Z: [[0, 7, 4, 7, 0, 0, 4, 0]],
}
spice[0] = spice.O
spice.R = [...spice.P, [1.6, 3.5, 4, 0]]

// Guest Road boards and signs. Nip In shares the four by six grid
// but uses rounder bowls, a different crossbar and a few extra glyphs.
const boardBowl = [0, 0, 0, 6, 3, 6, 4, 5, 4, 3, 0, 3]
const guest: Alphabet = {
  ...capitals(6),
  '6': [[4, 6, 1, 6, 0, 5, 0, 0, 4, 0, 4, 3, 0, 3]],
  '+': [
    [0, 3, 4, 3],
    [2, 5, 2, 1],
  ],
  B: [boardBowl, [3, 3, 4, 2, 4, 0, 0, 0]],
  C: [[4, 6, 1, 6, 0, 5, 0, 1, 1, 0, 4, 0]],
  D: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 1, 3, 0, 0, 0]],
  E: [
    [4, 6, 0, 6, 0, 0, 4, 0],
    [0, 3, 3, 3],
  ],
  F: [
    [4, 6, 0, 6, 0, 0],
    [0, 3, 3, 3],
  ],
  P: [boardBowl],
  R: [boardBowl, [2, 3, 4, 0]],
  S: [[4, 6, 1, 6, 0, 5, 0, 3, 4, 3, 4, 1, 3, 0, 0, 0]],
  U: [[0, 6, 0, 1, 1, 0, 3, 0, 4, 1, 4, 6]],
}
const grocerBowl = [0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3]
const grocer: Alphabet = {
  ...guest,
  B: [grocerBowl, [3, 3, 4, 2, 4, 1, 3, 0, 0, 0]],
  C: [[4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1]],
  E: [
    [4, 0, 0, 0, 0, 6, 4, 6],
    [0, 3, 3, 3],
  ],
  F: [
    [0, 0, 0, 6, 4, 6],
    [0, 3, 3, 3],
  ],
  G: [[4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1, 4, 3, 2, 3]],
  K: [
    [0, 0, 0, 6],
    [4, 6, 0, 2],
    [1, 3, 4, 0],
  ],
  P: [grocerBowl],
  R: [grocerBowl, [2, 3, 4, 0]],
  T: [
    [0, 6, 4, 6],
    [2, 0, 2, 6],
  ],
  '&': [[4, 0, 1, 5, 2, 6, 3, 5, 0, 2, 0, 1, 1, 0, 2, 0, 4, 3]],
  '-': [[0, 3, 4, 3]],
}

// Ten-unit vinyl labels on Nos. 50–56, including the lower-case address.
const windmill: Alphabet = {
  '0': [[0, 2, 0, 8, 2, 10, 5, 10, 7, 8, 7, 2, 5, 0, 2, 0, 0, 2]],
  '1': [
    [0, 8, 3, 10, 3, 0],
    [0, 0, 6, 0],
  ],
  '2': [[0, 8, 2, 10, 5, 10, 7, 8, 7, 6, 0, 0, 7, 0]],
  '3': [
    [0, 9, 2, 10, 6, 10, 7, 8, 5, 5, 7, 3, 6, 0, 1, 0, 0, 1],
    [2, 5, 5, 5],
  ],
  '4': [[5, 0, 5, 10, 0, 3, 7, 3]],
  '5': [[7, 10, 0, 10, 0, 5, 5, 5, 7, 4, 7, 1, 5, 0, 0, 0]],
  '7': [[0, 10, 7, 10, 2, 0]],
  '9': [[0, 0, 5, 0, 7, 2, 7, 9, 5, 10, 1, 10, 0, 9, 0, 6, 2, 5, 7, 5]],
  ' ': [],
  H: [
    [0, 0, 0, 10],
    [7, 0, 7, 10],
    [0, 5, 7, 5],
  ],
  A: [
    [0, 0, 3, 10, 4, 10, 7, 0],
    [1, 3, 6, 3],
  ],
  L: [[0, 10, 0, 0, 6, 0]],
  M: [[0, 0, 0, 10, 4, 4, 8, 10, 8, 0]],
  i: [
    [0, 0, 0, 6],
    [0, 8, 0, 10],
  ],
  l: [[0, 0, 0, 10]],
  R: [
    [0, 0, 0, 10, 5, 10, 7, 8, 7, 6, 5, 5, 0, 5],
    [3, 5, 7, 0],
  ],
  o: [[0, 1, 0, 5, 1, 6, 5, 6, 6, 5, 6, 1, 5, 0, 1, 0, 0, 1]],
  a: [[0, 6, 5, 6, 6, 5, 6, 0, 0, 0, 0, 3, 6, 3]],
  d: [[6, 10, 6, 0, 1, 0, 0, 1, 0, 5, 1, 6, 6, 6]],
}

// Widths in pen units. Wider letters retain their own spacing without
// scanning each path for its rightmost point on every visit.
const willisWidths: Record<string, number> = { I: 0, W: 8, '1': 5, '’': 1, '-': 4, '%': 8, '&': 7, ' ': 2 }
const vinylWidths: Record<string, number> = { '1': 6, L: 6, M: 8, i: 0, l: 0, o: 6, a: 6, d: 6, ' ': 2 }
const paintedAdvance = (c: string) => (willisWidths[c] ?? 6) + 3.7
const vinylAdvance = (c: string) => (vinylWidths[c] ?? 7) + 3
const boardAdvance = (c: string) => (c === 'I' ? 3 : c === ' ' ? 3.5 : 6.55)

function units(text: string, advance: Advance) {
  let width = 0
  for (const ch of text) width += advance(ch)
  return width
}

interface Pen {
  paths: Alphabet
  capHeight: number
  advance: Advance | number
  radius: number
  overlap?: number
  depth?: number
  vertical?: boolean
}

// Measure from the centre of the line, allowing for the extra space taken
// by each stroke end at a corner. One normal serves both sides and both ends.
function paintStrokes(
  k: Kit,
  x: number,
  y: number,
  z: number,
  text: string,
  tint: string,
  width: number,
  sx: number,
  sy: number,
  pen: Pen
) {
  const { paths, advance, radius, overlap = 1, depth, vertical } = pen
  const mid = pen.capHeight / 2
  let left = -width / 2
  for (const ch of text) {
    const span = (typeof advance === 'number' ? advance : advance(ch)) * sx
    // The four-unit capitals sit in the centre of each advance.
    const offset = paths === willis || paths === windmill ? left : left + span / 2 - 2 * sx
    for (const line of paths[ch] ?? []) {
      let c = 0,
        d = 0
      for (let j = 0; j < line.length; j += 2) {
        const a = c,
          b = d
        const px = offset + sx * line[j],
          py = sy * (line[j + 1] - mid)
        c = x + (vertical ? py : px)
        d = y + (vertical ? -px : py)
        if (j === 0) continue
        const dx = c - a,
          dy = d - b
        const length = Math.sqrt(dx * dx + dy * dy)
        if (depth) {
          // The surgery board carries raised letters on both faces.
          k.box(
            (a + c) / 2,
            (b + d) / 2,
            z - depth / 2,
            length + 2 * radius * overlap,
            2 * radius,
            depth,
            tint,
            0,
            0,
            Math.atan2(dy, dx)
          )
          continue
        }
        const scale = radius / length,
          u = dx * scale,
          v = dy * scale
        const startX = a - u * overlap,
          startY = b - v * overlap,
          endX = c + u * overlap,
          endY = d + v * overlap
        // The cut vinyl overlaps in layers at each bend.
        const front = paths === windmill ? z + j * 0.0003 : z
        const p: Point = [startX + v, startY - u, front],
          q: Point = [endX + v, endY - u, front],
          r: Point = [endX - v, endY + u, front],
          s: Point = [startX - v, startY + u, front]
        // Preserve the original winding and diagonals on the applied lettering.
        if (paths === spice) quad(k, s, r, q, p, tint)
        else if (paths === grocer) quad(k, s, p, q, r, tint)
        else quad(k, p, q, r, s, tint)
      }
    }
    left += span
  }
}

export function paintedLine(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  text: string,
  ink: string,
  weight = 0.148
) {
  const sx = w / (units(text, paintedAdvance) - 3.7)
  paintStrokes(k, x, y, z, text, ink, w, sx, h / 9, {
    paths: willis,
    capHeight: 9,
    advance: paintedAdvance,
    radius: Math.min(h * weight, sx * 1.75) / 2,
    overlap: 0.792,
  })
}

export function inscription(
  k: Kit,
  x: number,
  y: number,
  z: number,
  h: number,
  text: string,
  tint: string,
  vertical = false,
  spacing = 6
) {
  const scale = h / 8
  paintStrokes(k, x, y, z, text, tint, spacing * text.length * scale, scale, scale, {
    paths: spice,
    capHeight: 7,
    advance: spacing,
    radius: 0.51 * scale,
    vertical,
  })
}

export function smallPrint(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  text: string,
  paint: string,
  depth = 0
) {
  const sx = w / units(text, boardAdvance),
    sy = h / 7
  paintStrokes(k, x, y, z, text, paint, w, sx, sy, {
    paths: guest,
    capHeight: 6,
    advance: boardAdvance,
    radius: Math.min(sx * 1.24, sy * 1.18) / 2,
    overlap: 0.92,
    depth,
  })
}

export function grocerLabel(k: Kit, x: number, y: number, z: number, text: string, blade = false) {
  const pitch = blade ? 0.067 : Math.min(0.095, 0.858 / text.length),
    sx = pitch / 6.5
  paintStrokes(
    k,
    x,
    y,
    z,
    text,
    blade ? '#ff8046' : '#b14627',
    pitch * text.length,
    sx,
    blade ? 0.013 : 0.016,
    {
      paths: grocer,
      capHeight: 6,
      advance: 6.5,
      radius: sx * 0.639,
    }
  )
}

export function vinyl(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  text: string,
  ink: string
) {
  const sx = w / (units(text, vinylAdvance) - 3)
  paintStrokes(k, x, y, z, text, ink, w, sx, h / 10, {
    paths: windmill,
    capHeight: 10,
    advance: vinylAdvance,
    radius: h * 0.074,
    overlap: 0.72,
  })
}
