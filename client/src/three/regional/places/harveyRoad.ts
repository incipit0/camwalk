import { region } from '../../../geo/region'
import { foundationLevel } from '../../foundations'
import { rigid, type Kit } from '../../kit'
import { face, onSide } from '../judgeParts'
import { gardenWall, type P3 } from '../placeParts'
import type { Place } from '../placePainters'
import { gable, roadWall, wallHigh } from './plans/harveyRoad'

// Red patterns on the street gable of the almshouses of 1865 in St Paul's Road, from the photograph in the
// New Town and Glisson Road Conservation Area Appraisal of 2012. The house row draws the gable itself.
// Sizes are read from the photograph against the height survey of December 2019.
const red = 'brick:#915544'

/** Diamond of one course, centred at x and y. */
function diamond(k: Kit, x: number, y: number, w: number, h: number) {
  const long = Math.hypot(w, h) / 2 + 0.06,
    turn = Math.atan2(h, w)
  for (const [s, t] of [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ])
    k.box(x + (s * w) / 4, y + (t * h) / 4, 0.012, long, 0.1, 0.03, red, 0, 0, -s * t * turn)
}
/** Pointed ring over the window. Each side is an arc about the foot of the other. */
function pointed(k: Kit, x: number, spring: number, half: number, deep: number) {
  const side = (r: number) => {
    const top = Math.acos(half / r)
    return Array.from({ length: 6 }, (_, i): [number, number] => {
      const t = (i / 5) * top
      return [r * Math.cos(t) - half, spring + r * Math.sin(t)]
    })
  }
  const [inner, outer] = [side(2 * half), side(2 * half + deep)]
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const at = ([u, y]: [number, number]): P3 => [x + s * u, y, 0.03]
      const ring = [at(inner[i]), at(outer[i]), at(outer[i + 1]), at(inner[i + 1])]
      face(k, s > 0 ? ring : ring.reverse(), red)
    }
}

export default {
  paint(k) {
    // The length, the gate and the coping are estimates. The wall itself shows in photographs of the court.
    for (const [, line] of roadWall) gardenWall(k, line, wallHigh, 'gault:#8b8069', 'stone:#a39a88', 0.3)
    const site = region.buildings.find((b) => b.id === gable)
    if (!site || site.points.length !== 10) return
    const [a, b] = [site.points[8], site.points[9]]
    rigid(k, foundationLevel(site), () =>
      onSide(k, a, b, (w) => {
        const c = w / 2
        pointed(k, c, 2.35, 0.62, 0.22)
        k.box(c, 4.05, 0.012, w * 0.6, 0.16, 0.03, red)
        k.box(c, 5.3, 0.012, w * 0.17, 0.12, 0.03, red)
        for (const x of [-0.62, 0, 0.62]) diamond(k, c + x, 4.7, x ? 0.5 : 0.75, x ? 0.42 : 0.8)
        for (const s of [-1, 1]) {
          diamond(k, c + s * 1.62, 3.25, 0.62, 0.8)
          diamond(k, c + s * 1.45, 1.75, 0.55, 0.62)
          diamond(k, c + s * 1.95, 1.75, 0.55, 0.62)
        }
      })
    )
  },
} satisfies Place
