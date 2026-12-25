import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { gardenWall } from './placeParts'
import { hole, pierced, quad, type Hole } from './wychfieldParts'

// Parts shared by Orchard Court, Pearl House, the Porters' Lodge and its
// forecourt range at Murray Edwards College, and by the grounds around them.
// Walls use the frame of an edge: X runs left to right from the first corner as
// seen from outdoors, and Z points outdoors.
export const brick = 'paintedStock:#dcd6ca',
  shade = 'paintedStock:#d3ccbf',
  concrete = 'plaster:#cfd1d0',
  weathered = 'plaster:#c9cfd4',
  frame = '#d9d8d1',
  dark = '#3b3a38',
  pane = 'glass:#4c5a5e',
  seam = 'metal:#8d979c',
  roof = 'metal:#6d7376',
  felt = 'matte:#83837d',
  white = 'enamel:#eceae4'

/** White brick garden wall with a concrete coping. A round post closes the wedge at each bend. */
export function brickWall(k: Kit, line: Vec2[], height: number) {
  gardenWall(k, line, height, brick, weathered, 0.24)
  terrain(k, () => {
    for (const [x, z] of line.slice(1, -1)) {
      k.cyl(x, height / 2 - 0.15, z, 0.12, 0.12, height + 0.3, brick, 12)
      k.cyl(x, height + 0.03, z, 0.15, 0.15, 0.06, weathered, 12)
    }
  })
}

/** Paint one wall from its first corner. */
export function edge(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))
}

/** An opening in a wall and what stands in it. */
export type Part = { hole: Hole; paint: (k: Kit) => void }
export function wall(k: Kit, across: Vec2, up: Vec2, parts: Part[], finish = brick) {
  pierced(
    k,
    across,
    up,
    parts.map((p) => p.hole),
    finish
  )
  for (const p of parts) p.paint(k)
}

/** Windows above one another in one tall slot, with concrete between them. */
export function column(
  x: number,
  w: number,
  rows: Vec2[],
  { lights = 1, sill = true, tint = frame } = {}
): Part {
  const [y, Y] = [rows[0][0], rows[rows.length - 1][1]],
    [l, r] = [x - w / 2, x + w / 2]
  return {
    hole: { l, r, y, Y, deep: 0.2 },
    paint(k) {
      quad(k, l, r, y, Y, -0.2, pane)
      rows.forEach(([a, b], i) => {
        const next = rows[i + 1]
        if (next) k.box(x, (b + next[0]) / 2, -0.12, w, next[0] - b, 0.2, concrete)
        // A pale curtain hangs at one side of most rooms.
        const s = Math.round(Math.abs(x) * 7 + i * 3) % 4
        if (w > 1 && s)
          quad(k, s > 1 ? l : r - w * 0.3, s > 1 ? l + w * 0.28 : r, a, b, -0.185, 'glass:#a9aa9c')
        if (b - a > 2) quad(k, l, r, a + (b - a) * 0.52 - 0.03, a + (b - a) * 0.52 + 0.03, -0.155, tint)
      })
      for (let i = 0; i <= lights; i++) {
        const u = i === lights ? r - 0.025 : i ? l + (w * i) / lights : l + 0.025
        quad(k, u - 0.025, u + 0.025, y, Y, -0.15, tint)
      }
      if (sill) k.box(x, y - 0.06, 0.02, w + 0.24, 0.12, 0.22, concrete)
    },
  }
}

/** A low wide window close under a ceiling. */
export const slit = (x: number, w: number, y: number, h: number): Part => ({
  hole: hole(x, w, y, h, 0.2),
  paint(k) {
    quad(k, x - w / 2, x + w / 2, y, y + h, -0.2, pane)
    quad(k, x - 0.03, x + 0.03, y, y + h, -0.15, frame)
    k.box(x, y - 0.05, 0.01, w + 0.14, 0.1, 0.18, concrete)
  },
})

/** A shaded slot from the ground to the top of the wall, with a door at its foot. */
export const recess = (
  x: number,
  w: number,
  foot: number,
  top: number,
  head: number,
  rows: Vec2[],
  deep = 1.1
): Part => ({
  hole: { l: x - w / 2, r: x + w / 2, y: foot, Y: top, deep },
  paint(k) {
    const [l, r] = [x - w / 2, x + w / 2]
    quad(k, l, r, head, top, -deep, shade)
    k.box(x, head + 0.5, 0.05 - deep, w, 1, 0.1, concrete)
    quad(k, l, r, foot, head, -deep, 'matte:#25241f')
    k.box(x + 0.12, (foot + head) / 2, 0.03 - deep, w - 0.5, head - foot, 0.05, dark)
    k.box(x + 0.12, (foot + head) / 2 + 0.3, 0.06 - deep, w - 0.76, head - foot - 1.1, 0.02, 'glass:#39454a')
    for (const s of [-1, 1])
      for (const [a, b] of rows) {
        quad(k, x + s * 0.35 - 0.22, x + s * 0.35 + 0.22, a, b, 0.045 - deep, frame)
        quad(k, x + s * 0.35 - 0.17, x + s * 0.35 + 0.17, a + 0.05, b - 0.05, 0.055 - deep, pane)
      }
  },
})

/** A deep balcony within the wall, with timber doors behind a low glass front. */
export const loggia = (x: number, w: number, y: number, Y: number): Part => ({
  hole: { l: x - w / 2, r: x + w / 2, y, Y, deep: 1.3 },
  paint(k) {
    const [l, r] = [x - w / 2, x + w / 2],
      timber = 'matte:#5d392c'
    quad(k, l, r, y, Y, -1.3, 'glass:#39474b')
    for (let i = 0; i <= 4; i++)
      k.box(l + 0.05 + ((w - 0.1) * i) / 4, (y + Y) / 2, -1.27, 0.1, Y - y, 0.07, timber)
    k.box(x, Y - 0.32, -1.26, w, 0.09, 0.08, timber)
    // The glass front stands between concrete posts.
    for (const s of [-1, 1])
      quad(
        k,
        s < 0 ? l + 0.06 : x + 0.14,
        s < 0 ? x - 0.14 : r - 0.06,
        y + 0.12,
        y + 0.74,
        -0.12,
        'glass:#8b9a98'
      )
    k.box(x, y + 0.42, -0.12, 0.28, 0.84, 0.2, concrete)
    k.box(x, y + 0.79, -0.12, w, 0.09, 0.18, concrete)
    k.box(x, y + 0.05, -0.1, w, 0.12, 0.2, concrete)
  },
})

/** Ribs down a metal slope, `n` of them between two edges given from the eaves to the ridge. */
export function seams(
  k: Kit,
  a: [Vec2, number],
  b: [Vec2, number],
  c: [Vec2, number],
  n: number,
  tint: string
) {
  // Ribs start on the line AB and run parallel to AC.
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = a[0][0] + (b[0][0] - a[0][0]) * t,
      z = a[0][1] + (b[0][1] - a[0][1]) * t,
      y = a[1] + (b[1] - a[1]) * t
    const [dx, dz] = [c[0][0] - a[0][0], c[0][1] - a[0][1]]
    k.rod(x, y + 0.02, z, x + dx, y + c[1] - a[1] + 0.02, z + dz, 0.03, tint, 3)
  }
}
