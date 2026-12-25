import type { Vec2 } from '../../geo'
import { sheet } from '../regional/homeFinish'
import { buff, charcoal, corbels, iron, slates, slimDormer, stone, stoneSash } from '../regional/millRoadInfill'
import {
  arch,
  bar,
  block,
  onPlot,
  opening,
  pipe,
  pitch,
  rect,
  slope,
  stack,
  wall,
} from '../regional/millRoadWork'
import type { BuildingDetail } from './types'

// Vincent Court, 307 Mill Road, nine flats on a front range and a rear wing.
// The front stands about 0.6 m behind Mill Yard with a square bay on its
// line, an arched entry, a wide arch for the bins and two slate dormers.
// John Sutton, 21 August 2021, https://www.geograph.org.uk/photo/6938867
// Planning report 18/0190/FUL, June 2018, for the nine flats.
// https://democracy.cambridge.gov.uk/documents/s42727/180190FUL%20-%20Report.pdf
// Openings were scaled from the photograph along the wall.
const wide = 14.77,
  deep = 8.35,
  line = 0.6
const eaves = 6.25,
  ridge = 9,
  top = 4.45
const rise = (ridge - eaves) / (top - line)
const upper: [x: number, w: number, lights: number][] = [
  [3.83, 1.56, 2],
  [6.35, 0.86, 1],
  [8.75, 0.86, 1],
  [12.2, 1.74, 2],
]
const bay = { from: 2.32, to: 5.02, top: 3.12 }

const model: BuildingDetail = {
  id: 'w653534856',
  name: 'Vincent Court',
  aliases: ['307 Mill Road'],
  view: [2352.6, 799.8, 2344.2, 791.4, 3.6],
  wall: 'stock:#dccdb0',
  roof: 'slate:#565a5e',
  eaves,
  mass(k, site) {
    const [b, , , a] = site.points
    onPlot(k, site, a, b, (plot) => {
      const ground = (u: number) => Math.max(-0.05, plot.floor(u))
      const door = opening(8.75, 0.95, ground(8.75), 2.2, 0.14)
      const entry = opening(10.75, 1.55, ground(10.75), 2.42, 1.15)
      const bins = opening(13.2, 2.5, ground(13.2), 2.48, 0.42)
      wall(plot, {
        p: [0, line],
        q: [wide, line],
        tops: eaves,
        paint: buff,
        holes: [
          ...upper.map(([x, w]) => opening(x, w, 3.75, 5.3, 0.09)),
          opening(6.35, 0.86, 0.75, 2.35, 0.09),
          door,
          entry,
          bins,
        ],
        dress: (w) => {
          for (const [x, wd, lights] of upper) stoneSash(k, x, 3.75, wd, 1.55, charcoal, { lights })
          stoneSash(k, 6.35, 0.75, 0.86, 1.6, charcoal)
          // Plain grey door under a stone lintel.
          k.box(door.x, (door.low + 2.2) / 2, -0.11, 0.95, 2.2 - door.low, 0.05, charcoal)
          for (const s of [-1, 0, 1])
            sheet(
              k,
              door.x + s * 0.24 - 0.006,
              door.x + s * 0.24 + 0.006,
              door.low + 0.1,
              2.12,
              -0.083,
              '#25282c'
            )
          k.box(door.x + 0.36, door.low + 1.02, -0.06, 0.04, 0.14, 0.05, 'metal:#a9a9a4')
          k.box(door.x, 2.31, -0.03, 1.2, 0.22, 0.09, stone)
          k.box(door.x, door.low - 0.02, 0.02, 1.1, 0.08, 0.3, stone)
          // Open brick entry with the inner door and the bell panel.
          arch(k, entry, 0.2, buff)
          k.box(entry.x, 1.15, -1.1, 1.55, 2.6, 0.05, '#4b4640')
          k.box(entry.x, entry.low + 1.05, -1.06, 0.98, 2.1, 0.05, charcoal)
          k.box(entry.x - 0.2, entry.low + 1.2, -1.03, 0.26, 1.4, 0.02, 'glass:#6b7a82')
          k.at(entry.x - 0.775, 0, 0, Math.PI / 2, () => k.box(0.6, 1.45, 0.02, 0.2, 0.36, 0.04, iron))
          k.box(entry.x, 2.36, -0.6, 0.2, 0.05, 0.2, '#ffe9c4')
          // Bin and cycle store behind two flush leaves.
          arch(k, bins, 0.2, buff)
          const wideDoor = 2.02
          k.box(bins.x + 0.2, (bins.low + 2.46) / 2, -0.38, wideDoor + 0.06, 2.46 - bins.low, 0.05, charcoal)
          k.box(bins.x - 1.04, (bins.low + 2.46) / 2, -0.33, 0.42, 2.46 - bins.low, 0.16, 'stock:#e6dccb')
          sheet(k, bins.x + 0.195, bins.x + 0.205, bins.low, 2.45, -0.352, '#1f2125')
          for (const s of [-1, 1])
            k.box(bins.x + 0.2 + s * 0.07, bins.low + 1.1, -0.34, 0.03, 0.16, 0.04, 'metal:#8f9293')
          corbels(k, w, eaves)
          pipe(k, w - 0.1, plot.floor(w - 0.1), eaves - 0.08, iron, 0.04)
          pipe(k, 7.42, plot.floor(7.4), eaves - 0.08, iron, 0.04)
          k.box(7.7, 2.62, 0.05, 0.12, 0.16, 0.1, iron)
          k.box(11.72, 1.55, 0.02, 0.24, 0.34, 0.03, '#6a6e72')
        },
      })
      // Square bay with a stone coping, flush with the front of Mill Yard.
      const mid = (bay.from + bay.to) / 2,
        pane = opening(mid - bay.from, 1.56, 0.72, 2.25, 0.09)
      wall(plot, {
        p: [bay.from, 0],
        q: [bay.to, 0],
        tops: bay.top,
        paint: buff,
        holes: [pane],
        dress: () => stoneSash(k, pane.x, 0.72, 1.56, 1.53, charcoal, { lights: 2 }),
      })
      wall(plot, { p: [bay.to, 0], q: [bay.to, line], tops: bay.top, paint: buff })
      wall(plot, { p: [bay.from, line], q: [bay.from, 0], tops: bay.top, paint: buff })
      k.box(mid, bay.top + 0.03, -line / 2 + 0.03, bay.to - bay.from + 0.12, 0.08, line + 0.1, stone)
      k.at(bay.to + 0.12, 0, -line, 0, () => {
        pipe(k, 0.02, plot.floor(bay.to + 0.1), bay.top - 0.5, iron, 0.04)
        k.box(0.02, bay.top - 0.42, 0.09, 0.2, 0.22, 0.17, iron)
        k.cyl(0.02, bay.top - 0.58, 0.085, 0.09, 0.04, 0.12, iron, 8)
      })
      const gable: Vec2[] = [
        [0, eaves],
        [top - line, ridge],
        [deep - line, eaves],
      ]
      wall(plot, { p: [wide, line], q: [wide, deep], tops: gable, paint: buff })
      wall(plot, { p: [0, deep], q: [0, line], tops: gable, paint: buff })
      const rear = [2.2, 9.6, 12.4]
      wall(plot, {
        p: [wide, deep],
        q: [0, deep],
        tops: eaves,
        paint: buff,
        holes: rear.flatMap((x) => [opening(x, 1.1, 0.9, 2.3), opening(x, 1.1, 3.8, 5.2)]),
        dress: () => {
          for (const x of rear)
            for (const y of [0.9, 3.8]) stoneSash(k, x, y, 1.1, 1.4, charcoal, { lights: 2 })
        },
      })
      const main = pitch(line, eaves, rise)
      slope(plot, rect(0, wide + 0.04, line - 0.15, top), main, slates)
      slope(
        plot,
        rect(0, wide + 0.04, top, deep + 0.15),
        pitch(top, ridge, -(ridge - eaves) / (deep - top)),
        slates
      )
      k.rod(0, ridge + 0.03, -top, wide + 0.03, ridge + 0.03, -top, 0.075, '#4a4d52', 6)
      bar(k, [[wide, line - 0.1], eaves - 0.07], [[wide, top], ridge], 0.03, 0.1, iron, 0.03, 0.03)
      bar(k, [[wide, top], ridge], [[wide, deep + 0.1], eaves - 0.07], 0.03, 0.1, iron, 0.03, 0.03)
      for (const u of [4.0, 12.2]) slimDormer(plot, main, u, line + 0.52, 0.66, iron, charcoal)
      const pots = { count: 2, tint: '#8d3b2f', high: 0.36 }
      for (const u of [0.36, 7.1, wide - 0.31])
        stack(k, u, top, 0.62, 1.14, u > 14 ? ridge - 1.1 : ridge - 0.75, 10.72, buff, pots)
      // Lead at the foot of the end stack.
      block(k, [wide - 0.72, wide - 0.6, top - 0.62, top + 0.62], ridge - 0.65, ridge - 0.15, {
        tint: 'metal:#6f7579',
        gain: 1,
        scale: 1,
      })
    })
    return true
  },
}
export default model
