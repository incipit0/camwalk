import type { Vec2 } from '../../geo'
import { sheet, type Point } from '../blocks/botolphMasonry'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { kerbside } from './castleEndGround'

// Finishes and joinery of the wing that Freeland Rees Roberts added to the
// Museum of Cambridge, then the Folk Museum, in 2003–05.
// https://cambridge2000.com/cambridge2000/html/2005/P3183243e.html (18 March 2005)
// https://www.geograph.org.uk/photo/5224704 (18 June 2016)
// https://www.geograph.org.uk/photo/5212941 (3 June 2016)
// https://www.museumsassociation.org/museums-journal/reviews/2009/11/15596-2/
export const mauve = 'stock:#b0a5a6'
export const timber = '#6f5a48'
export const pale = '#856c56'
export const slate = 'slate:#7f8a94'
export const limewash = 'plaster:#f1eee4'
export const black = '#2b2c2e'
export const glass = 'glass:#5a6b77'

/** Height of a sloping wall head at local x. */
export type Head = (x: number) => number

// Oak posts stand between tall lights that run up to the slope of the roof.
// A lower rail marks off a row of small panes along the sill.
export function clerestory(k: Kit, a: number, b: number, sill: number, head: Head, n: number, rails: number[]) {
  const step = (b - a) / n
  const quad = (l: number, r: number, low: number, tint: string, z: number) =>
    sheet(k, [l, low, z], [r, low, z], [r, head(r), z], [l, head(l), z], tint, 0.85, 1)
  for (let i = 0; i < n; i++) quad(a + i * step, a + (i + 1) * step, sill, glass, 0.01)
  for (let i = 0; i <= n; i++) {
    const x = a + i * step,
      top = head(Math.max(a, Math.min(b, x)))
    k.box(x, (sill + top) / 2, 0.05, i % n ? 0.085 : 0.13, top - sill, 0.14, timber)
  }
  for (const y of rails) {
    // A rail stops where the roof cuts below it.
    let l = a,
      r = b
    for (let i = 0; i <= 40; i++) {
      const x = a + ((b - a) * i) / 40
      if (head(x) > y + 0.1) continue
      if (head(a) > head(b)) r = Math.min(r, x)
      else l = Math.max(l, x)
    }
    if (r - l > 0.1) k.box((l + r) / 2, y, 0.045, r - l, 0.085, 0.12, timber)
  }
  k.box((a + b) / 2, sill - 0.02, 0.07, b - a + 0.13, 0.15, 0.2, timber)
}

// The yard between the wing and the old inn keeps a tall wall of worn gault
// brick to the street, with an iron gate beside the Museum.
// https://www.geograph.org.uk/photo/6939678 (3 October 2020)
export const yardWall: Vec2[] = [
  [-197.35, -743.85],
  [-191.6, -745.95],
  [-186.7, -748.15],
]
export function museumYard(k: Kit) {
  const old = 'stock:#cec2a4',
    cap = 'stock:#a89c80'
  const run = (a: Vec2, b: Vec2, h: number) =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const w = length(a, b),
        n = Math.ceil(w / 2.6)
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + ((i + 0.5) * w) / n
        k.box(x, h / 2 - 0.12, 0, w / n + 0.02, h + 0.24, 0.34, old)
        k.box(x, h + 0.04, 0, w / n + 0.02, 0.1, 0.42, cap)
      }
    })
  // One broad pavement fronts the wing, the wall and the Museum.
  kerbside(
    k,
    [[-217.7, -741.2], [-216.4, -741.3], [-197.5, -743.5], ...yardWall, [-185.5, -748.75], [-183.8, -750.4]],
    ['w3792618']
  )
  terrain(k, () => {
    for (let i = 1; i < yardWall.length; i++) run(yardWall[i - 1], yardWall[i], 2.2)
    run([-185.5, -748.75], [-184.05, -750.15], 2.2)
    const a = yardWall.at(-1)!,
      b: Vec2 = [-185.5, -748.75]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const w = length(a, b)
      for (const y of [0.15, 1.05, 1.95]) k.box(0, y, 0, w, 0.04, 0.03, black)
      for (let i = 0; i <= 9; i++) k.box(-w / 2 + (w * i) / 9, 1.05, 0, 0.02, 2, 0.02, black)
    })
  })
}

/** A roof plane with an oak soffit. Points run anticlockwise from above. */
export function roofPlane(
  k: Kit,
  points: Point[],
  triangles: [number, number, number][],
  edges: [number, number][]
) {
  const under = (p: Point): Point => [p[0], p[1] - 0.13, p[2]]
  for (const [a, b, c] of triangles) {
    k.tri(points[a], points[b], points[c], slate)
    k.tri(under(points[a]), under(points[c]), under(points[b]), pale)
  }
  for (const [a, b] of edges) {
    const p = points[a],
      q = points[b]
    sheet(k, under(p), under(q), q, p, '#4d5358')
  }
}
