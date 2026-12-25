import type { Vec2 } from '../../geo'
import { coat, sheet } from '../regional/homeFinish'
import { millYard as edges } from '../regional/millVineryEdges'
import { corbels, iron, slates, slimDormer, stoneSash } from '../regional/millRoadInfill'
import {
  arch,
  bar,
  block,
  deck,
  framed,
  onPlot,
  opening,
  pipe,
  pitch,
  rect,
  slope,
  wall,
} from '../regional/millRoadWork'
import type { BuildingDetail } from './types'

// Mill Yard, 305 Mill Road, in line with the older shop. An arched timber
// carriage door leads to the yard. The name in small metal letters over the
// arch is the only lettering in the 2021 view.
// John Sutton, 21 August 2021, https://www.geograph.org.uk/photo/6938867
// Planning report 16/1213/FUL describes two pitched dormers in front, a flat
// roofed dormer behind and the two-storey rear wing.
// https://democracy.cambridge.gov.uk/documents/s36070/Report%20161213FUL%20-%20305A%20Mill%20Road.pdf
// Slightly warmer brick than its neighbour.
const buff = coat('gault:#b8a583'),
  white = '#eeece5',
  oak = '#8d7359'
const wide = 5.07,
  deep = 10.78
const eaves = 6.2,
  ridge = 9,
  top = 3.6
const rise = (ridge - eaves) / top

const model: BuildingDetail = {
  id: 'w690792120',
  name: 'Mill Yard',
  aliases: ['305 Mill Road'],
  view: [2334.2, 798.9, 2331.4, 788.5, 3.6],
  wall: 'stock:#dccdb0',
  roof: 'slate:#565a5e',
  eaves,
  mass(k, site) {
    onPlot(k, site, ...edges.front(site.points), (plot) => {
      const main = pitch(0, eaves, rise)
      const step = plot.floor(2.7)
      const gate = opening(2.72, 2.5, Math.min(0, step), 2.52, 0.34)
      const upper: Vec2[] = [
        [1.5, 0.92],
        [4.12, 0.92],
      ]
      wall(plot, {
        p: [0, 0],
        q: [wide, 0],
        tops: eaves,
        paint: buff,
        holes: [...upper.map(([x, w]) => opening(x, w, 3.9, 5.5, 0.09)), gate],
        dress: (w) => {
          for (const [x, wd] of upper) stoneSash(k, x, 3.9, wd, 1.6, white)
          arch(k, gate, 0.42, buff)
          // Two leaves of vertical oak boards.
          const y = Math.min(0, step)
          for (const s of [-1, 1]) {
            const x = gate.x + s * 0.625
            k.box(x, (y + 2.5) / 2 + 0.02, -0.28, 1.235, 2.46 - y, 0.05, oak)
            for (let i = -4; i <= 4; i++)
              sheet(k, x + i * 0.137 - 0.006, x + i * 0.137 + 0.006, y + 0.05, 2.5, -0.253, '#5d4938')
            for (const h of [0.3, 1.9]) k.box(x + s * 0.2, y + h, -0.247, 0.78, 0.055, 0.016, iron)
          }
          k.box(gate.x, 1.2, -0.245, 0.03, 2.4, 0.03, '#6b5542')
          k.cyl(gate.x + 0.42, y + 1.08, -0.235, 0.05, 0.05, 0.03, iron, 10, Math.PI / 2)
          k.sign(gate.x, 2.9, 0.022, 1.15, 0.2, 'MILL YARD', 'transparent', '#2b2826', 0, {
            font: 'Georgia,serif',
            weight: 700,
            height: 0.78,
            tracking: 0.06,
            border: false,
            pixelsPerMetre: 420,
          })
          // Entry panel and meter box beside the gate.
          k.box(1.13, 1.45, 0.03, 0.17, 0.3, 0.06, iron)
          k.box(4.4, 1.1, 0.02, 0.36, 1.5, 0.04, '#4b4f54')
          k.box(4.2, 1.62, 0.04, 0.12, 0.3, 0.07, iron)
          corbels(k, w, eaves)
          pipe(k, w - 0.09, plot.floor(w - 0.1), eaves - 0.08, iron, 0.04)
        },
      })
      // The flank stands clear of Vincent Court, which is set back.
      const back = 2 * top
      const gable: Vec2[] = [
        [0, eaves],
        [top, ridge],
        [back, eaves],
        [deep, eaves],
      ]
      wall(plot, { p: [wide, 0], q: [wide, deep], tops: gable, paint: buff })
      wall(plot, {
        p: [0, deep],
        q: [0, 0],
        tops: gable.map(([v, y]): Vec2 => [deep - v, y]).reverse(),
        paint: buff,
      })
      wall(plot, { p: [wide, deep], q: [0, deep], tops: eaves, paint: buff })
      slope(plot, rect(-0.02, wide + 0.05, -0.15, top), main, slates)
      slope(plot, rect(-0.02, wide + 0.05, top, back), pitch(top, ridge, -rise), slates)
      deck(k, 0, wide, back, deep, eaves, 'metal:#6e7276')
      k.rod(0, ridge + 0.03, -top, wide + 0.04, ridge + 0.03, -top, 0.08, '#7b4a3c', 6)
      bar(k, [[wide, 0], eaves], [[wide, top], ridge], 0.03, 0.12, iron, 0.0, 0.05)
      for (const u of [1.35, 3.72]) slimDormer(plot, main, u, 0.62, 0.52, white, white)
      // Flat dormer across the rear roof.
      block(
        k,
        [0.7, 4.55, top + 0.15, deep - 0.45],
        eaves - 0.05,
        8.76,
        { tint: 'metal:#565b60', gain: 1, scale: 1 },
        'metal:#6e7276'
      )
      for (const u of [1.7, 3.5]) {
        k.at(u, 0, -(deep - 0.45), Math.PI, () =>
          framed(k, opening(0, 1.2, 7, 8.25, 0), { paint: '#4a4f54', lights: [1, 1], seed: 3 })
        )
      }
      // Two-storey wing along the yard. It is missing from the map, so its
      // outline is read from the 2022 surface.
      const rearBrick = buff
      const { wing, end } = edges
      block(k, [...wing.u, ...wing.v], -0.12, wing.high, rearBrick, 'metal:#6e7276')
      k.box(0.95, 5.93, -(deep + 20.2) / 2, 0.24, 0.09, 20.2 - deep + 0.1, '#5a5e62')
      const ring = rect(...end.u, ...end.v)
      wall(plot, { p: ring[0], q: ring[1], tops: 5.65, paint: rearBrick, from: -0.12 })
      wall(plot, {
        p: ring[2],
        q: ring[3],
        tops: 4.3,
        paint: rearBrick,
        from: -0.12,
      })
      const mono: Vec2[] = [
        [0, 4.3],
        [2.9, 5.65],
        [4.8, 5.65],
      ]
      wall(plot, { p: ring[3], q: ring[0], tops: mono, paint: rearBrick, from: -0.12 })
      wall(plot, {
        p: ring[1],
        q: ring[2],
        tops: mono.map(([x, y]): Vec2 => [4.8 - x, y]).reverse(),
        paint: rearBrick,
        from: -0.12,
      })
      deck(k, -4.65, 6.2, 20.1, 22.1, 5.65, 'metal:#6e7276')
      slope(plot, rect(-4.7, 6.2, 22.1, 25.1), pitch(22.1, 5.65, (4.3 - 5.65) / 2.9), slates)
      for (const [x, y] of [
        [2.6, 3.6],
        [5.4, 3.6],
        [8, 3.6],
        [2.6, 0.9],
        [8, 0.9],
      ])
        k.at(0.95, 0, -(deep + x - 0.4), -Math.PI / 2, () =>
          framed(k, opening(0, 1.1, y, y + 1.25, -0.03), { paint: white, lights: [1, 1], seed: x })
        )
      for (const u of [-3.4, -1.2])
        for (const y of [0.9, 3.5])
          k.at(u, 0, -20.2, 0, () =>
            framed(k, opening(0, 1.1, y, y + 1.25, -0.03), { paint: white, lights: [1, 1], seed: u * 2 })
          )
    })
    return true
  },
}
export default model
