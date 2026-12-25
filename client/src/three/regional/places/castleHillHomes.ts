import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { pane, pierced } from '../groveParts'
import { pave, sheet, threshold, walls, type P3 } from '../placeParts'
import type { Place } from '../placePainters'
import { court } from './plans/castleHillHomes'

// House at the end of Fuller Way, Barber Casanovas Ruffles, 2002.
// The practice and the timber supplier describe and show it: white render, a zinc
// roof that rises from the court to the outer walls, and a curved front to the
// south with tall timber windows, doors, posts and balconies.
// https://www.cambridge2000.com/cambridge2000/html/2002/P6237270.html
// Measured: 5.9 and 6.9 m, Environment Agency 1 m height survey, December 2019.
// Estimates: which windows stand in the outer walls, and all sizes.
const wall = '#e9e7df',
  zinc = 'metal:#8b9196',
  oak = '#8a6646',
  glass = 'glass:#46525a'
const inner = 5.5,
  outer = 6.9

/** Timber window or pair of doors in an opening of the wall. */
function timber(k: Kit, x: number, w: number, y: number, h: number, lights: number) {
  pane(k, x - w / 2, x + w / 2, y, y + h, -0.12, glass)
  for (let i = 0; i <= lights; i++)
    k.box(x + (i / lights - 0.5) * (w - 0.07), y + h / 2, -0.07, 0.07, h, 0.1, oak)
  for (const v of [y + 0.04, y + h - 0.04]) k.box(x, v, -0.07, w, 0.08, 0.1, oak)
}

function house(k: Kit, site: Feature) {
  const P = site.points,
    n = P.length
  /** The roof is low along the curve and high along the outer walls. */
  const top = (i: number) => (i % n < 9 ? inner : outer)
  walls(k, site, outer, (face, base, i) => {
    const { w } = face,
      h = w / 2,
      curve = i < 8
    const [a, b] = [top(i), top(i + 1)]
    const holes = curve
      ? [
          { x: 0, w: w - 0.5, y: 0.02, h: 2.4 },
          { x: 0, w: w - 0.5, y: 2.98, h: 2.1 },
        ]
      : w > 12
        ? [-0.36, -0.12, 0.12, 0.36].flatMap((t, j) => [
            { x: t * w, w: 1.2, y: 3.5, h: 1.5 },
            ...(j % 2 ? [{ x: t * w, w: 1.8, y: 0.7, h: 1.7 }] : []),
          ])
        : w > 6
          ? [
              { x: -0.22 * w, w: 1.2, y: 3.5, h: 1.5 },
              { x: 0.22 * w, w: 1.2, y: 3.5, h: 1.5 },
              { x: 0.22 * w, w: 1.6, y: 0.7, h: 1.7 },
            ]
          : w > 4.05
            ? [
                { x: 0, w: 1.8, y: 0.02, h: 2.3 },
                { x: 0, w: 1.8, y: 3, h: 2 },
              ]
            : []
    const holds = holes.map((hole) => ({ ...hole, deep: 0.12 }))
    if (i === 12) holds.splice(0, 9, { x: 0, w: 1.6, y: 0, h: 2.3, deep: 0.12 })
    const low = Math.min(a, b)
    pierced(k, [-h, h], [base, low], wall, holds)
    if (Math.abs(a - b) > 0.01) {
      const high: P3 = a > b ? [-h, a, 0] : [h, b, 0]
      k.tri([-h, low, 0], [h, low, 0], high, wall)
    }
    for (const { x, w: wide, y, h: tall } of holds) timber(k, x, wide, y, tall, wide > 1.3 ? 2 : 1)
    // The eaves board and the gutter follow the slope of the roof.
    const pitch = Math.atan2(b - a, w)
    k.box(0, (a + b) / 2 + 0.02, 0.12, Math.hypot(w, b - a) + 0.1, 0.24, 0.3, curve ? oak : zinc, 0, 0, pitch)
    if (curve) {
      // Posts carry a balcony round the court.
      k.box(-h, 2.7, 0.35, 0.13, 5.5, 0.13, oak)
      k.box(0, 2.72, 0.4, w + 0.12, 0.16, 0.8, oak)
      for (const y of [3.05, 3.3, 3.55, 3.8]) k.box(0, y, 0.76, w + 0.1, 0.05, 0.04, oak)
    }
    if (i === 12) k.box(0, threshold(k, site, face, 0) - 0.02, 0.35, 1.7, 0.14, 0.6, 'stone:#c9c2b2')
  })
  const ring = P.map(([x, z]) => new Vector2(x, z))
  for (const tri of ShapeUtils.triangulateShape(ring, [])) {
    const [p, q, r] = tri.map((i): P3 => [P[i][0], top(i) + 0.12, P[i][1]])
    const up = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]) > 0
    sheet(k, up ? [p, q, r] : [p, r, q], zinc)
  }
}

function paint(k: Kit) {
  pave(k, court as Vec2[], 0.008, 'flags:#d8d2c4')
}

export default { paint, homes: { w148315468: house } } satisfies Place
