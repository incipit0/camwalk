import type { Vec2 } from '../../geo'
import { charcoal, iron, slates } from '../regional/millRoadInfill'
import { clip, heightAt, type Plane } from '../regional/homePlan'
import {
  bar,
  deck,
  framed,
  onPlot,
  opening,
  pitch,
  plain,
  rect,
  rendered,
  slope,
  wall,
  type Plot,
} from '../regional/millRoadWork'
import type { BuildingDetail } from './types'

// Rear wing of Vincent Court along the mosque garden. It steps down from two
// and a half storeys to one and a half and then to a single storey. Cream
// gabled bays with dark glazing up into the point face the garden.
// John Sutton, 21 August 2021, https://www.geograph.org.uk/photo/6938867
// John Sutton, 16 February 2021, https://www.geograph.org.uk/photo/6755407
// John Sutton, 22 January 2019, https://www.geograph.org.uk/photo/6030375
// Ranges, ridges and the two tall bays follow the 2019 surface. It has one raised
// stretch where the two low bays stand, so their number is an estimate.
const cream = rendered('#e0d3ac'),
  grey = '#4a5058'
const line = 0.38
type Range = {
  from: number
  to: number
  wall: number
  flat: [from: number, to: number, height: number]
  back: [v: number, height: number]
}
const tall: Range = { from: -0.12, to: 9.5, wall: 5.1, flat: [3.3, 5.1, 8.4], back: [7.7, 5.9] }
const middle: Range = { from: 9.5, to: 17.6, wall: 2.95, flat: [3.1, 5.4, 5.8], back: [7.35, 5.3] }
const low: Range = { from: 17.6, to: 28.79, wall: 2.6, flat: [3.5, 3.52, 4.5], back: [7.1, 2.75] }

function range(plot: Plot, r: Range, end: boolean) {
  const { k } = plot
  const [a, b, high] = r.flat,
    [v, y] = r.back
  const front = pitch(line, r.wall, (high - r.wall) / (a - line)),
    rear = pitch(b, high, (y - high) / (v - b))
  slope(plot, rect(r.from, r.to, line - 0.2, a), front, slates)
  slope(plot, rect(r.from, r.to, b, v + 0.1), rear, slates)
  deck(k, r.from, r.to, a, b, high, 'metal:#63686d')
  bar(k, [[r.from, line - 0.24], r.wall - 0.2], [[r.to, line - 0.24], r.wall - 0.2], 0.11, 0.09, iron)
  const gable: Vec2[] = [
    [0, r.wall],
    [a - line, high],
    [b - line, high],
    [v - line, y],
  ]
  wall(plot, { p: [r.to, line], q: [r.to, v], tops: gable, paint: cream, from: end ? undefined : -0.12 })
  bar(k, [[r.to, line - 0.2], r.wall - 0.22], [[r.to, a], high], 0.05, 0.16, iron, 0.02, 0.04)
  bar(k, [[r.to, a], high], [[r.to, b], high], 0.05, 0.16, iron, 0.02, 0.04)
  bar(k, [[r.to, b], high], [[r.to, v], y], 0.05, 0.16, iron, 0.02, 0.04)
  wall(plot, { p: [r.to, v], q: [r.from, v], tops: y, paint: cream })
  return front
}

/** Gabled bay in the plane of the outline with a glazed point. */
function bay(plot: Plot, main: Plane, u: number, half: number, eaves: number, apex: number, sill: number) {
  const { k } = plot
  const rise = (apex - eaves) / half
  const lower = opening(
    half,
    2 * half - 0.42,
    sill > 4 ? 2.75 : plot.floor(u) + 0.03,
    sill > 4 ? 4.62 : 2.35,
    0.12
  )
  const holes = [lower]
  if (sill > 4) holes.push(opening(half, 2 * half - 0.42, plot.floor(u) + 0.03, 2.3, 0.12))
  wall(plot, {
    p: [u - half, 0],
    q: [u + half, 0],
    tops: [
      [0, eaves],
      [half, apex],
      [2 * half, eaves],
    ],
    paint: cream,
    holes,
    dress: () => {
      for (const o of holes)
        framed(k, o, {
          paint: charcoal,
          lights: [0.7, 1, 0.7],
          bars: o === lower && sill > 4 ? [0.42] : [],
          bar: 0.075,
          seed: u * 2,
        })
      // Glass follows the slopes over a rail and two mullions.
      const w = half - 0.2,
        head = (x: number) => apex - 0.3 - rise * Math.abs(x)
      const z = 0.012
      k.at(half, 0, 0, 0, () => {
        const pane = 'glass:#56636e'
        k.tri([-w, sill, z], [w, sill, z], [w, head(w), z], pane)
        k.tri([-w, sill, z], [w, head(w), z], [0, head(0), z], pane)
        k.tri([-w, sill, z], [0, head(0), z], [-w, head(w), z], pane)
        const f = 0.075
        k.box(0, sill + f / 2, z + 0.02, 2 * w, f, 0.06, charcoal)
        k.box(0, sill + 0.55, z + 0.02, 2 * w, f, 0.06, charcoal)
        for (const s of [-1, 1]) {
          k.box(s * (w - f / 2), (sill + head(w)) / 2, z + 0.02, f, head(w) - sill, 0.06, charcoal)
          k.box(
            s * w * 0.36,
            (sill + head(w * 0.36)) / 2,
            z + 0.02,
            0.06,
            head(w * 0.36) - sill,
            0.055,
            charcoal
          )
          const reach = half + 0.2
          k.box(
            (s * reach) / 2,
            apex - (rise * reach) / 2 - 0.09,
            0.13,
            reach * Math.hypot(1, rise),
            0.24,
            0.05,
            grey,
            0,
            0,
            -s * Math.atan(rise)
          )
          k.box(
            (s * w) / 2,
            (head(0) + head(w)) / 2 - 0.02,
            z + 0.02,
            w * Math.hypot(1, rise),
            f,
            0.06,
            charcoal,
            0,
            0,
            -s * Math.atan(rise)
          )
        }
      })
    },
  })
  for (const s of [-1, 1]) {
    const x = u + s * half
    // Return up to the main wall, then the cheek above its slope.
    const foot = plot.foot([x, 0], [x, line])
    const p: Vec2 = s > 0 ? [x, 0] : [x, line],
      q: Vec2 = s > 0 ? [x, line] : [x, 0]
    wall(plot, { p, q, tops: eaves, paint: cream, from: foot })
    const e = (eaves - main[2]) / main[1]
    if (e > line) {
      const y = heightAt(main, [x, line])
      k.tri([x, y - 0.1, -line], [x, eaves, -line], [x, eaves, -e], cream.tint)
    }
    const plane: Plane = [-s * rise, 0, apex + s * rise * u]
    const half1 = s < 0 ? rect(u - half - 0.2, u, -0.16, 4.2) : rect(u, u + half + 0.2, -0.16, 4.2)
    slope(plot, clip(half1, [plane[0] - main[0], plane[1] - main[1], plane[2] - main[2]]), plane, slates, eaves)
  }
  const far = Math.min(4.2, (apex - main[2]) / main[1])
  k.rod(u, apex + 0.02, 0.15, u, apex + 0.02, -far, 0.07, '#45494e', 6)
}

const model: BuildingDetail = {
  id: 'w905010886',
  name: 'Vincent Court Garden Wing',
  partOf: 'w653534856',
  view: [2361.5, 783.6, 2346.2, 773.8, 3.6],
  wall: 'plaster:#e0d3ac',
  roof: 'slate:#565a5e',
  eaves: 5.1,
  mass(k, site) {
    const [a, b] = site.points
    onPlot(k, site, a, b, (plot) => {
      const slopes = [range(plot, tall, false), range(plot, middle, false), range(plot, low, true)]
      const windows: [from: number, to: number, x: number, w: number, y: number, h: number][] = [
        [tall.from, tall.to, 0.9, 0.9, 0.85, 1.4],
        [tall.from, tall.to, 5.4, 1.5, 0.85, 1.4],
        [tall.from, tall.to, 5.4, 1.5, 3.2, 1.35],
        [middle.from, middle.to, 13.6, 0.9, 0.85, 1.4],
        [low.from, low.to, 19.2, 1.2, 0.85, 1.35],
        [low.from, low.to, 23.4, 1.2, 0.85, 1.35],
        [low.from, low.to, 26.6, 1.2, 0.85, 1.35],
      ]
      for (const r of [tall, middle, low]) {
        const own = windows.filter(([from]) => from === r.from)
        const holes = own.map(([from, , x, w, y, h]) => opening(x - from, w, y, y + h, 0.1))
        const entry = r === low ? opening(21.3 - r.from, 1, plot.floor(21.3), 2.1, 0.12) : undefined
        if (entry) holes.push(entry)
        wall(plot, {
          p: [r.from, line],
          q: [r.to, line],
          tops: r.wall,
          paint: cream,
          holes,
          dress: () => {
            for (const o of holes)
              framed(k, o, {
                paint: charcoal,
                lights: o.w > 1.1 ? [1, 1] : [1],
                solid: o === entry ? [{ from: 0, to: 1, tint: charcoal }] : [],
                sill: charcoal,
                seed: o.x,
              })
          },
        })
      }
      bay(plot, slopes[0], 2.75, 1.12, 6.62, 8.12, 5.72)
      bay(plot, slopes[0], 8.15, 1.12, 6.62, 8.12, 5.72)
      bay(plot, slopes[1], 11.9, 1.05, 3.95, 5.35, 3.0)
      bay(plot, slopes[1], 15.4, 1.05, 3.95, 5.35, 3.0)
      // Closing wall beside the front range.
      wall(plot, {
        p: [tall.from, 7.7],
        q: [tall.from, line],
        tops: [
          [0, 5.9],
          [2.6, 8.4],
          [4.4, 8.4],
          [7.32, 5.1],
        ],
        paint: cream,
      })
      k.box(4.6, 8.55, -4.2, 0.6, 0.3, 0.6, plain('#5a5f64').tint)
    })
    return true
  },
}
export default model
