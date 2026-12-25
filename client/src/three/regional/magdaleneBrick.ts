import type { Kit } from '../kit'
import type { Opening } from '../blocks/botolphMasonry'

/** A soldier course with the shared scan turned on its side, so its bricks
 * stand upright. It stops at any opening it meets. */
export function soldiers(k: Kit, w: number, y: number, h: number, tint: string, gaps: Opening[] = []) {
  const z = 0.006
  let left = -w / 2
  const run = (right: number) => {
    if (right - left < 0.02) return
    k.tri([left, y, z], [right, y, z], [right, y + h, z], tint, [
      [0, left],
      [0, right],
      [h, right],
    ])
    k.tri([left, y, z], [right, y + h, z], [left, y + h, z], tint, [
      [0, left],
      [h, right],
      [h, left],
    ])
  }
  for (const g of [...gaps].sort((a, b) => a.x - b.x)) {
    if (g.sill >= y + h || g.head <= y) continue
    run(g.x - g.w / 2)
    left = g.x + g.w / 2
  }
  run(w / 2)
}
