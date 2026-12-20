import type { Kit } from './kit'

// An inset doorway, in elevation space. Shade the returns towards the
// shop interior. The same matte faces still take direct light and shadows.
// The two half-widths allow both straight jambs and splayed window ends.
export function shopReveal(
  k: Kit,
  x: number,
  rear: [halfWidth: number, depth: number],
  front: [halfWidth: number, depth: number],
  head: number,
  shades: readonly string[]
) {
  const [a, back] = rear,
    [b, face] = front
  const point = (side: number, i: number, y: number): [number, number, number] => {
    const t = i / shades.length
    return [x + side * (a + t * (b - a)), y, back + t * (face - back)]
  }
  for (const [i, shade] of shades.entries()) {
    for (const side of [-1, 1]) {
      const l = side > 0 ? i : i + 1,
        r = side > 0 ? i + 1 : i
      k.tri(point(side, l, 0), point(side, r, 0), point(side, r, head), shade)
      k.tri(point(side, l, 0), point(side, r, head), point(side, l, head), shade)
    }
    k.tri(point(-1, i, head), point(1, i, head), point(1, i + 1, head), shade)
    k.tri(point(-1, i, head), point(1, i + 1, head), point(-1, i + 1, head), shade)
  }
  k.box(x, 0.05, face / 2, 2 * b, 0.1, face, 'portland:#a1998d')
  k.box(x, 0.106, (back + face) / 2, a * 1.89, 0.012, (face - back) * 0.89, 'grate:#49423d')
}
