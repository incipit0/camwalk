import type { Kit } from './kit'

// Shade the returns towards the glass. The faces still take direct
// light and shadows. Both shop doorways and upper lights use this.
// The two half-widths allow both straight jambs and splayed window ends.
export function shadedReveal(
  k: Kit,
  x: number,
  rear: [halfWidth: number, depth: number],
  front: [halfWidth: number, depth: number],
  head: number,
  tint: string,
  inside: number
) {
  const [a, back] = rear,
    [b, face] = front
  type Corner = [number, number, number]
  // The first two corners lie in the shadow of the recess. Interpolate
  // to the front edge of each jamb and the underside of the lintel.
  const strip = (p: Corner, q: Corner, r: Corner, s: Corner) => {
    k.tri(p, q, r, tint, undefined, [inside, inside, 1])
    k.tri(p, r, s, tint, undefined, [inside, 1, 1])
  }
  strip([x - a, 0, back], [x - a, head, back], [x - b, head, face], [x - b, 0, face])
  strip([x + a, head, back], [x + a, 0, back], [x + b, 0, face], [x + b, head, face])
  strip([x - a, head, back], [x + a, head, back], [x + b, head, face], [x - b, head, face])
}

export function shopReveal(
  k: Kit,
  x: number,
  rear: [halfWidth: number, depth: number],
  front: [halfWidth: number, depth: number],
  head: number,
  tint: string,
  inside: number
) {
  shadedReveal(k, x, rear, front, head, tint, inside)
  const [a, back] = rear,
    [b, face] = front
  k.box(x, 0.05, face / 2, 2 * b, 0.1, face, 'portland:#a1998d')
  k.box(x, 0.106, (back + face) / 2, a * 1.89, 0.012, (face - back) * 0.89, 'grate:#49423d')
}
