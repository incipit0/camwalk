import type { Kit } from '../kit'
import { shadedReveal } from '../trinityReveal'
import { panel } from '../wallPanel'
import { iron } from './garretWindows'

// The lane side of Great Court has small, uneven groups of lights under
// square lintels. Angel Court has taller, more regular, darker surrounds.
// https://theedkins.co.uk/jo/walks/latrinity4b.jpg
// https://www.greatercambridgeplanning.org/media/yhmj3edc/trinity-lane.pdf pp.1,4–5
export function courtWindow(
  k: Kit,
  x: number,
  bottom: number,
  h: number,
  count: number,
  pitch: number,
  stone = 'portland:#d3b794'
) {
  const w = count * pitch
  const front = pitch / 2 - 0.041
  const back = front - 0.056
  const trim = '#d6cfbd'
  k.at(x, bottom, 0, 0, () => {
    // The casement and its cross rail are well behind the stone face.
    panel(k, 0, h / 2, 0.043, w, h, 'glass:#58585a')
    panel(k, 0, h * 0.53, 0.056, w, 0.025, trim)
    k.box(0, h + 0.059, 0.093, w + 0.158, 0.119, 0.178, stone)
    k.box(0, -0.053, 0.112, w + 0.171, 0.12, 0.225, stone, 0.174)
    for (let j = 0; j <= count; j++) {
      const post = j === 0 || j === count
      const u = j * pitch - w / 2
      k.box(u, h / 2, 0.115, post ? 0.129 : 0.083, h + 0.023, 0.128, stone)
      if (j === count) continue
      const c = u + pitch / 2
      shadedReveal(k, c, [back, 0.044], [front, 0.178], h, stone, 0.29)
      for (const sign of [-1, 1]) {
        panel(k, c + (back - 0.013) * sign, h / 2, 0.053, 0.033, h, trim)
        // Shallow round heads spring from each jamb. Shade the underside
        // of each arch into the recess, using the same curve for both.
        const half = sign * front
        type Point = [number, number, number]
        const corner: Point = [c + half, h, 0.179]
        const edge = (t: number, depth: number): Point => [
          c + half * Math.cos(t),
          h - front * 0.79 * (1 - Math.sin(t)),
          depth,
        ]
        for (let i = 0; i < 3; i++) {
          const a = ((sign < 0 ? i : i + 1) * Math.PI) / 6,
            b = ((sign < 0 ? i + 1 : i) * Math.PI) / 6
          const p = edge(a, 0.179),
            q = edge(b, 0.179)
          const r = edge(b, 0.101),
            s = edge(a, 0.101)
          // Both halves face outwards, the underside into the opening.
          k.tri(corner, p, q, stone)
          k.tri(p, s, r, stone, undefined, [0.85, 0.3, 0.3])
          k.tri(p, r, q, stone, undefined, [0.85, 0.3, 0.85])
        }
      }
    }
  })
}

export function laneLamp(k: Kit, x: number, y: number) {
  k.rod(x, y, 0.12, x, y, 0.836, 0.027, iron)
  k.rod(x, y - 0.27, 0.116, x, y, 0.611, 0.016, iron)
  k.box(x, y - 0.112, 0.067, 0.106, 0.414, 0.128, iron)
  k.cyl(x, y - 0.19, 0.861, 0.244, 0.132, 0.399, 'glass:#dfd6bc', 4, 0, Math.PI / 4)
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      k.rod(
        x + 0.167 * a,
        y + 0.012,
        0.861 + 0.167 * b,
        x + 0.094 * a,
        y - 0.396,
        0.861 + 0.094 * b,
        0.012,
        iron,
        4
      )
  k.cyl(x, y - 0.394, 0.861, 0.157, 0.145, 0.043, iron, 4, 0, Math.PI / 4)
  k.cyl(x, y + 0.091, 0.861, 0.068, 0.302, 0.163, iron, 4, 0, Math.PI / 4)
  k.cyl(x, y + 0.194, 0.861, 0.033, 0.052, 0.129, iron, 7)
}
