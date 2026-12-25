import { rng } from '../../art/pixel'
import type { Kit } from '../kit'
import { panel } from './westCambridgeLabs'

// Rainscreen shared by the Broers Building and the Entrepreneurship Centre.
// Photographs of 2010 to 2022 show one grid of panels on both buildings. Four
// courses separate the window bands, which are four courses high themselves.
// Three courses form the parapet and about two sit below the lowest windows.
// The measured roofs then give a course of 0.453 m. Tints are estimates.
export const course = 0.453
export const storeyHeight = course * 8
export const forumTints = {
  pale: ['matte:#dedbd5', 'matte:#d9d6d0', 'matte:#e2dfd9'],
  mid: ['matte:#919192', 'matte:#8c8d8e'],
  dark: ['matte:#6d6e71', 'matte:#696a6e'],
  yellow: 'matte:#d9a911',
  orange: 'matte:#d9501f',
  frame: 'metal:#c6cacb',
  back: 'matte:#55575a',
  glass: ['glass:#4d5d63', 'glass:#566870', 'glass:#465459'],
}
/** Glass and joint depth behind the panel face, in metres. */
export const reveal = 0.1
const joint = 0.01

type ForumWall = {
  /** Wall length, panel top and wall foot in the frame of `walls`. */
  w: number
  top: number
  base: number
  storeys: number
  /** Full panel widths between the two narrow corner pieces. */
  bays: number
  /** Widths of the corner pieces, left then right. Glass turns these corners. Zero leaves one out. */
  ends?: [number, number]
  seed: number
  accent: string
  /** Window runs with an accent frame. Storey 0 is the TOP one. */
  lines?: (storey: number, column: number) => boolean
  /** Accent panels as [column, row]. Rows count down from the parapet. */
  spots?: [column: number, row: number][]
  /** Panelled piers that interrupt a window band. */
  solid?: (storey: number, column: number) => boolean
  /** Cells left empty for an entrance. The caller draws them, including anything behind. */
  open?: (column: number, row: number) => boolean
  /** Extra window rails, as on the Centre. */
  transoms?: boolean
  /** Thin sheets with every joint, for a face that the sun never reaches. In sunlight they would shade themselves. */
  shaded?: boolean
  /** Dark framed opening lights. */
  vent?: (storey: number, column: number) => boolean
}

/** Column edges along a wall. Column 0 is the left corner piece when it has one. */
export function forumColumns({ w, bays, ends = [0.6, 0.6] }: Pick<ForumWall, 'w' | 'bays' | 'ends'>) {
  const size = (w - ends[0] - ends[1]) / bays,
    first = ends[0] - w / 2
  return [
    ...(ends[0] ? [-w / 2] : []),
    ...Array.from({ length: bays + 1 }, (_, i) => first + i * size),
    ...(ends[1] ? [w / 2] : []),
  ]
}

/** Top edge of a course, counted down from the parapet. */
export const courseTop = (top: number, row: number) => top - row * course

/** Paint one whole wall in the frame of `walls`, with its parapet but not the roof. */
export function forumWall(k: Kit, wall: ForumWall) {
  const { w, top, base, storeys, seed, accent, lines, spots = [], solid, open, transoms, vent, shaded } = wall
  const { pale, mid, dark, frame, back, glass } = forumTints
  const xs = forumColumns(wall),
    columns = xs.length - 1,
    rows = Math.ceil((top - base) / course - 0.05)
  const r = rng(seed),
    pick = <T>(from: T[]) => from[Math.floor(r(from.length))]
  const storeyOf = (row: number) => (row >= 3 && row % 8 >= 3 && row % 8 < 7 ? Math.floor(row / 8) : -1)
  const glazed = (c: number, row: number) => {
    const s = storeyOf(row)
    return s >= 0 && s < storeys && !solid?.(s, c)
  }
  const y = (row: number) => Math.max(base, courseTop(top, row))
  // The backing shows only through the joints. Its ends stop where the next wall's backing begins.
  const inner = (x: number) => Math.max(-w / 2 + reveal + 0.02, Math.min(w / 2 - reveal - 0.02, x))
  const face = (l: number, right: number, low: number, high: number, z: number, tint: string) =>
    panel(k, (l + right) / 2, (low + high) / 2, z, right - l, high - low, tint)

  for (let c = 0; c < columns; c++)
    for (let row = 0, from = 0; row <= rows; row++) {
      if (row < rows && !open?.(c, row)) continue
      if (row > from) face(inner(xs[c]), inner(xs[c + 1]), y(row), y(from), -reveal - 0.02, back)
      from = row + 1
    }

  // Runs of one or two panels, mostly unlike the course above. The joints stay in line.
  let above: string[][] = []
  for (let row = 0; row < rows; row++) {
    const tones: string[][] = []
    const low = y(row + 1) + joint / 2,
      high = y(row) - joint / 2
    // A slab spans panels of one tone. Their own joint is faint in the photographs.
    let slab: { from: number; to: number; tint: string } | undefined
    const lay = () => {
      if (slab && high - low > 0.03)
        k.box(
          (slab.from + slab.to) / 2,
          (low + high) / 2,
          -0.02,
          slab.to - slab.from,
          high - low,
          0.04,
          slab.tint
        )
      slab = undefined
    }
    for (let c = 0, left = 0, tone = pale; c < columns; c++) {
      if (left-- <= 0) {
        left = [0, 1, 1, 2][Math.floor(r(4))]
        tone = tone === pale ? (r() < 0.6 ? dark : mid) : r() < 0.86 ? pale : tone === dark ? mid : dark
        if (above[c] === tone && r() < 0.6) tone = tone === pale ? (r() < 0.6 ? dark : mid) : pale
        lay()
      }
      tones.push(tone)
      const spot = spots.some(([i, j]) => i === c && j === row)
      if (spot || glazed(c, row) || open?.(c, row)) lay()
      if (glazed(c, row) || open?.(c, row)) continue
      const from = xs[c] + joint / 2,
        to = xs[c + 1] - joint / 2
      if (shaded) {
        if (high - low > 0.03) face(from, to, low, high, 0, spot ? accent : pick(tone))
      } else if (slab) slab.to = to
      else slab = { from, to, tint: spot ? accent : pick(tone) }
      if (spot) lay()
    }
    lay()
    above = tones
  }

  for (let s = 0; s < storeys; s++) {
    const head = courseTop(top, s * 8 + 3),
      sill = courseTop(top, s * 8 + 7),
      mid = (head + sill) / 2,
      h = head - sill
    const clear = (c: number) => c >= 0 && c < columns && glazed(c, s * 8 + 3) && !open?.(c, s * 8 + 3)
    for (let c = 0; c < columns; c++) {
      if (!clear(c)) continue
      let end = c
      while (clear(end)) end++
      const l = xs[c],
        right = xs[end],
        x = (l + right) / 2,
        trim = lines?.(s, c) ? accent : frame
      // Head and sill close the gap between the panels and the recessed glass.
      k.box(x, head - 0.02, -reveal / 2 + 0.01, right - l, 0.07, reveal + 0.05, trim)
      k.box(x, sill + 0.01, -reveal / 2 + 0.015, right - l, 0.05, reveal + 0.06, frame)
      for (const [at, edge] of [
        [l, c === 0],
        [right, end === columns],
      ] as const) {
        const side = at === l ? 1 : -1
        // Glass meets glass at a corner, with only a thin dark joint.
        if (edge) k.box(at + side * reveal, mid, -reveal, 0.035, h, 0.035, 'metal:#59605f')
        else k.box(at + side * 0.03, mid, -reveal / 2 + 0.01, 0.06, h, reveal + 0.05, trim)
      }
      for (let i = c; i < end; i++) {
        const a = Math.max(xs[i], reveal - w / 2),
          b = Math.min(xs[i + 1], w / 2 - reveal),
          size = b - a
        face(a, b, sill, head, -reveal, pick(glass))
        if (i > c) k.box(xs[i], mid, -reveal + 0.03, 0.055, h, 0.07, frame)
        if (size < 1) continue
        if (transoms)
          for (const v of pick([[0.76], [0.76, 0.22], [0.52, 0.22], [0.76, 0.5], [0.76]]))
            k.box((a + b) / 2, sill + h * v, -reveal + 0.025, size, 0.05, 0.06, frame)
        if (!vent?.(s, i)) continue
        const u = (a + b) / 2
        for (const t of [-1, 1]) {
          k.box(u + t * (size / 2 - 0.08), mid, -reveal + 0.02, 0.08, h - 0.12, 0.05, 'metal:#33383a')
          k.box(u, mid + t * (h / 2 - 0.1), -reveal + 0.02, size - 0.16, 0.08, 0.05, 'metal:#33383a')
        }
      }
      c = end
    }
  }
  // The surveyed roofs lie almost level with their edges, so the coping is low.
  k.box(0, top + 0.03, -0.165, w - 0.02, 0.1, 0.37, 'metal:#74777a')
}
