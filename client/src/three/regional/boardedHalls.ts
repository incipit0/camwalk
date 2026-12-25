import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { walkHeight } from '../walkHeight'
import { length } from '../streetPlan'
import { coat, flat, sheet, type Point } from './homeFinish'
import { casement, paintWall, type Hole } from './homeFronts'
import { clip } from './homePlan'
import { along, cover, strip } from './wallFrame'

// The two single-storey buildings of the Lichfield Road estate. Buff brick
// below, dark red boards above, cut to the slope of a felt roof. The boards
// drop by six courses at every corner and stay low where the roof slopes.
// https://www.geograph.org.uk/photo/5005866 (June 2016)
// https://www.geograph.org.uk/photo/7716014 (February 2024)
export const buff = coat('gault:#ad9981')
export const white = '#edeeec'
const sill = '#6f3c33'
const timber = ['#66423a', '#603d36', '#6c473e', '#634038']
const edge = 'metal:#7c827c'
const dark = 'glass:#3a4348'
/** Lower and upper edge of the boards and the width of the drop at a corner. */
export const lowBoards = 2.32,
  highBoards = 3.1,
  drop = 0.46
const lap = 0.13,
  /** Part of a board hidden behind the next one, so no brick shows from below. */
  tuck = 0.045

/** Overlapping boards between a stepped foot and the line of the roof. */
export function boarding(k: Kit, foot: [from: number, to: number, low: number][], top: Vec2[]) {
  const depth = (y: number, course: number) => 0.036 - (0.024 * (y - course)) / lap
  for (const [from, to, low] of foot) {
    // The shadow under the lowest board.
    k.tri([from, low, 0], [to, low, 0], [to, low, 0.036], timber[1], undefined, [0.35, 0.35, 0.6])
    k.tri([from, low, 0], [to, low, 0.036], [from, low, 0.036], timber[1], undefined, [0.35, 0.6, 0.6])
    for (let i = 1; i < top.length; i++) {
      const [[x, s], [X, t]] = [top[i - 1], top[i]]
      const l = Math.max(from, x),
        r = Math.min(to, X)
      if (r - l < 0.01) continue
      const slope = (t - s) / (X - x)
      const n = Math.round((low - lowBoards) / lap)
      for (let j = n; lowBoards + j * lap < Math.max(s, t); j++) {
        const y = lowBoards + j * lap
        const ring = clip(
          [
            [l, y],
            [r, y],
            [r, y + lap + tuck],
            [l, y + lap + tuck],
          ],
          [slope, -1, s - slope * x]
        )
        const tint = timber[(j * 3 + (j >> 2)) % timber.length]
        const point = ([u, v]: Vec2): Point => [u, v, depth(v, y)]
        const light = ([, v]: Vec2) => (v > y + 0.7 * lap ? 0.62 : 1)
        for (let m = 2; m < ring.length; m++) {
          const part = [ring[0], ring[m - 1], ring[m]]
          k.tri(point(part[0]), point(part[1]), point(part[2]), tint, undefined, [
            light(part[0]),
            light(part[1]),
            light(part[2]),
          ])
        }
      }
    }
  }
}

type Light = {
  x: number
  w: number
  low?: number
  high?: number
  lights: number
  /** Small top lights over a transom, or plain panes. */
  top?: boolean
}
type Door = { x: number; w: number; low?: number; kind: 'panelled' | 'glazed' | 'red' }
export type Side = {
  /** Heights of the roof from the left end to the right. */
  roof: Vec2[]
  /** Boards at the upper level except at the two ends. */
  raised?: boolean
  windows?: Light[]
  doors?: Door[]
  more?: (k: Kit, w: number, floor: (x: number) => number) => void
}

function doors(k: Kit, { x, w, kind }: Door, low: number, top: number, z: number) {
  const h = top - low
  if (kind === 'red') {
    // One leaf with a tall narrow pane, beside a white fixed frame.
    k.box(x - w / 2 + 0.07, low + h / 2, z + 0.03, 0.14, h, 0.08, white)
    k.box(x + 0.05, top - 0.035, z + 0.03, w - 0.1, 0.07, 0.08, white)
    k.box(x + 0.07, low + h / 2 - 0.03, z + 0.02, w - 0.16, h - 0.07, 0.05, '#a3222b')
    sheet(k, x + 0.12, x + 0.32, low + h * 0.42, top - 0.22, z + 0.048, dark)
    k.box(x - w / 2 + 0.24, low + 0.98, z + 0.06, 0.03, 0.2, 0.05, 'metal:#b8bab8')
    return
  }
  sheet(k, x - w / 2, x + w / 2, low, top, z, dark)
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.035), low + h / 2, z + 0.04, 0.07, h, 0.085, white)
    const leaf = x + (s * (w - 0.14)) / 4,
      wide = (w - 0.17) / 2
    for (const t of [-1, 1])
      k.box(leaf + (t * (wide - 0.11)) / 2, low + h / 2 - 0.03, z + 0.035, 0.11, h - 0.1, 0.06, white)
    k.box(leaf, top - 0.13, z + 0.035, wide, 0.12, 0.06, white)
    if (kind === 'panelled') {
      k.box(leaf, low + 0.48, z + 0.032, wide, 0.86, 0.055, white)
      k.box(leaf, low + 0.46, z + 0.062, wide - 0.2, 0.66, 0.012, '#e2e4e2')
    } else {
      k.box(leaf, low + 0.12, z + 0.035, wide, 0.16, 0.06, white)
      k.box(leaf, low + 0.92, z + 0.035, wide, 0.13, 0.06, white)
      k.box(leaf - s * 0.05, top, z + 0.1, 0.24, 0.05, 0.07, 'metal:#9da09e')
    }
    k.box(x + s * 0.07, low + 0.98, z + 0.085, 0.025, 0.16, 0.04, 'metal:#b8bab8')
  }
  k.box(x, top - 0.035, z + 0.04, w, 0.07, 0.085, white)
}

/** One wall with its openings, boards and roof edge. */
function paintSide(k: Kit, a: Vec2, b: Vec2, level: number, side: Side) {
  const inStreet = k.scope !== 'building'
  const { windows = [], doors: leaves = [], roof } = side
  along(k, a, b, (w) => {
    const [c, s] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
    const floor = (x: number) =>
      inStreet ? walkHeight(a[0] + c * x - s * 0.4, a[1] + s * x + c * 0.4) - level : 0
    const holes: Hole[] = [
      ...windows.map(
        ({ x, w: wide, low = 0.95, high = 2.12, lights }): Hole => ({
          kind: 'window',
          x,
          w: wide,
          low,
          top: high,
          deep: 0.1,
          lights,
        })
      ),
      ...leaves.map(
        ({ x, w: wide, low }): Hole => ({
          kind: 'door',
          x,
          w: wide,
          low: low ?? floor(x) + 0.03,
          top: 2.12 + (low ? 0.19 : 0),
          deep: 0.1,
          lights: 0,
        })
      ),
    ]
    // Boards alone fill the two peaks over the valley.
    const top = Math.min(...roof.map(([, y]) => y))
    paintWall(k, {
      w,
      base: inStreet ? wallProfile(a, b, level, -0.12).base : -0.12,
      tops: [
        [0, top],
        [w, top],
      ],
      holes,
      paint: () => buff,
      phase: a[0] * c + a[1] * s,
    })
    windows.forEach((o, i) => {
      const { low, top } = holes[i]
      casement(k, o.x, low, o.w, top - low, -0.1, o.lights, o.top ? 'top' : 'plain', white, i + 3)
      k.box(o.x, low - 0.03, -0.01, o.w + 0.08, 0.06, 0.16, sill)
    })
    leaves.forEach((o, i) => {
      const { low, top } = holes[windows.length + i]
      doors(k, o, low, top, -0.1)
      k.box(o.x, low - 0.04, 0.03, o.w + 0.1, 0.08, 0.36, 'stone:#a7a298')
    })
    boarding(
      k,
      side.raised
        ? [
            [0, drop, lowBoards],
            [drop, w - drop, highBoards],
            [w - drop, w, lowBoards],
          ]
        : [[0, w, lowBoards]],
      roof
    )
    // One post closes the boards at the right-hand corner.
    const end = roof.at(-1)![1]
    k.box(w + 0.016, (lowBoards + end) / 2, 0.016, 0.036, end - lowBoards, 0.036, timber[1])
    for (let i = 1; i < roof.length; i++) strip(k, [...roof[i - 1], 0], [...roof[i], 0], 0.09, 0.17, edge)
    side.more?.(k, w, floor)
  })
}

const greys = ['#5c625e', '#626864', '#585e5a', '#5f6561'].map((tint) => flat(tint))
/** A four-sided plan. `gable` is the wall with the sloping top. The roof runs from there to the wall opposite. */
export function paintHall(k: Kit, site: Feature, sides: Side[], gable: number) {
  const level = foundationLevel(site)
  const corner = (i: number) => site.points[i % 4]
  site.points.forEach((a, i) => paintSide(k, a, corner(i + 1), level, sides[i]))
  const [a, b, c, d] = [0, 1, 2, 3].map((i) => corner(gable + i))
  const wide = length(a, b),
    sheets = Math.round(length(b, c))
  const at = (s: Vec2, e: Vec2, t: number): Vec2 => [s[0] + (e[0] - s[0]) * t, s[1] + (e[1] - s[1]) * t]
  // Sheets of felt run down the slope. They have weathered to slightly different greys.
  const { roof } = sides[gable]
  for (let n = 1; n < roof.length; n++)
    for (let i = 0; i < sheets; i++) {
      const point = ([x, y]: Vec2, t: number): Point => {
        const [u, v] = at(at(a, b, x / wide), at(d, c, x / wide), t)
        return [u, y, v]
      }
      const [s, e] = [i / sheets, (i + 1) / sheets]
      cover(
        k,
        [point(roof[n - 1], s), point(roof[n - 1], e), point(roof[n], e), point(roof[n], s)],
        greys[(i * 3 + n) % 4]
      )
    }
}
