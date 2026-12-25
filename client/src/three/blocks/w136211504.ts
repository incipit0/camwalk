import type { Vec2 } from '../../geo'
import { band, bays, brick, felt, flatRoof, glassDoor, storeys, type Row } from '../regional/bakerWindows'
import { onSide, rect } from '../regional/judgeParts'
import { step } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Mechanics Research Laboratory, between the Inglis and Baker Buildings. The
// outline is mapped and the 1 m survey gives a flat roof near 7.5 m, a higher
// strip on the south and a low strip on the east. No photograph was found. The
// brick, bands and steel windows follow its neighbours and are estimates.
// https://www.greatercambridgeplanning.org/media/1498/historic-core-appraisal-2016-fen-causeway.pdf
const third = [1 / 3, 2 / 3],
  top = 7.3
const rows = (w: number, n: number): Row[] =>
  [1.2, 4.6].map((y) => ({ y, h: 1.7, w: 2.2, at: bays(0.5, w - 0.5, n), posts: third, rails: [0.7] }))

export default {
  id: 'w136211504',
  name: 'Mechanics Research Laboratory',
  partOf: 'w46928888',
  view: [205.8, 706.9, 213.1, 694.8, 3.5],
  wall: brick,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6 || !near(p[0], 204.2, 697)) return false
    const cut = step(p[4], p[5], 4.6),
      join = step(p[1], p[0], -0.1)
    const main: Vec2[] = [p[0], join, cut, p[5]]
    main.forEach((a, i) =>
      onSide(k, a, main[(i + 1) % 4], (w) => {
        const all = rows(w, i % 2 ? 6 : 5)
        if (i === 1) storeys(k, [0, w], [4.4, top], [], 1)
        else storeys(k, [0, w], [-0.6, top], i ? all : [{ ...all[0], at: all[0].at.slice(1) }, all[1]], i * 3)
        rect(k, 0, w, 6.9, 7.1, 0.02, band)
        if (!i) glassDoor(k, all[0].at[0], 0.1, 1.9, 2.4)
      })
    )
    flatRoof(k, main, top, 0.15, band)
    const strip: Vec2[] = [p[2], p[3], p[4], step(cut, join, 0.2)]
    for (const [a, b, n] of [
      [p[1], p[2], 1],
      [p[2], p[3], 1],
      [p[3], p[4], 6],
      [p[4], cut, 1],
    ] as [Vec2, Vec2, number][])
      onSide(k, a, b, (w) => storeys(k, [0, w], [-0.6, 4.5], [rows(w, n)[0]], n))
    flatRoof(k, [join, p[1], p[2], strip[1], strip[2], cut], 4.5, 0.1, band)
    // Higher strip along the south wall
    const tall: Vec2[] = [step(p[0], p[5], 0.9), step(join, cut, 0.9), step(join, cut, 7), step(p[0], p[5], 7)]
    tall.forEach((a, i) =>
      onSide(k, a, tall[(i + 1) % 4], (w) => {
        storeys(
          k,
          [0.3, w - 0.3],
          [top, 9.2],
          i % 2 ? [] : [{ y: 7.85, h: 0.95, w: 2.4, at: bays(0.8, w - 0.8, 5), posts: third }],
          i
        )
      })
    )
    flatRoof(k, tall, 9.2, 0.1, band, felt)
    return true
  },
} satisfies BuildingDetail
