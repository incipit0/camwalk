import type { Vec2 } from '../../../geo'
import { terrain } from '../../kit'
import { foot, glasshouse } from '../botanicWestParts'
import { flat, onSite, sash, wall, type Opening } from '../hillsVillas'
import type { Place } from '../placePainters'
import { hedge, pave, shrub } from '../placeParts'
import plan, { borders, east, west, yew } from './plans/botanicWestCourt'

// Ground round the Sainsbury Laboratory and Cory Lodge: the court of olives, the terrace
// before the café, the gravel turn at Cory Lodge, its yew hedge and two small buildings.
// Outlines: OpenStreetMap. Places and heights of the trees and hedges: Environment Agency
// 1 m survey, first returns, flown on 11 December 2019.
// Algal Innovation Centre, a glasshouse opened on 9 May 2016:
// https://www.plantsci.cam.ac.uk/facilities/algal-innovation-centre
// Estimates: the stone, the planting under the olives, the frame and doors of the glasshouse,
// and all of the timber hut, which is younger than the survey.
const stone = 'flags:#cbbd9f'

const homes: Place['homes'] = {
  w480631293: (k, site) => {
    const [a, b, c] = site.points
    const [w, d] = [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1])]
    onSite(k, a, b, () =>
      k.at(w / 2, 0, -d / 2, Math.PI / 2, () =>
        glasshouse(k, {
          long: d / 2 - 0.05,
          wide: w / 2 - 0.05,
          plinth: 0.4,
          eaves: 3.9,
          ridge: 5.2,
          step: 1,
          base: foot(k),
          brick: 'concrete:#a9aaa5',
          bar: '#c4c9c8',
          glass: 'glass:#9fb4b3',
          door: 'both',
        })
      )
    )
  },
  w1421379203: (k, site) => {
    const p = site.points,
      base = foot(k),
      dark = '#59615a',
      boards = 'matte:#93826b'
    const pane = (x: number): Opening => sash(x, 0.95, 1.2, 1, { panes: [2, 1], frame: dark, sill: dark })
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length],
        w = Math.hypot(b[0] - a[0], b[1] - a[1])
      onSite(k, a, b, () => {
        const at = i === 0 ? [1.5, 6] : w > 4 ? [w * 0.3, w * 0.7] : w > 2.8 ? [w / 2] : []
        wall(k, [0, w, base, 2.55], boards, at.map(pane))
        for (let x = 0.3; x < w; x += 0.3)
          if (at.every((u) => Math.abs(u - x) > 0.62) && (i > 0 || Math.abs(x - 3.8) > 1))
            flat(k, x - 0.02, x + 0.02, base, 2.55, 0.012, 'matte:#7f7059')
        if (i === 0) {
          k.box(3.8, 1.05, 0.03, 1.9, 2.1, 0.06, dark)
          for (const x of [3.35, 4.25]) flat(k, x - 0.36, x + 0.36, 0.95, 1.9, 0.065, 'glass:#5f7474')
        }
        k.box(w / 2, 2.62, 0.06, w + 0.3, 0.2, 0.34, dark)
      })
    })
    onSite(k, p[0], p[1], () => {
      k.box(5, 2.66, -3.05, 5.1, 0.12, 6.2, '#6f7371')
      k.box(1.25, 2.66, -1.45, 2.6, 0.12, 3, '#6f7371')
    })
  },
}

const paint: Place['paint'] = function* (k) {
  const court: Vec2[] = [
    [739.6, 1094.9],
    [719.5, 1097.4],
    [714.7, 1062.7],
    [734.6, 1059.6],
  ]
  pave(k, court, -0.034, stone)
  const terrace: Vec2[] = [
    [745.1, 1108.1],
    [754.1, 1106.9],
    [755.5, 1115.9],
    [724.6, 1119.9],
    [723.4, 1110.9],
  ]
  pave(k, terrace, -0.034, stone)
  const turn: Vec2[] = [
    [777.9, 1141],
    [779.8, 1142.6],
    [782.1, 1143.6],
    [785.6, 1143.4],
    [788.9, 1141.5],
    [790.4, 1139.5],
    [791.1, 1137.2],
    [791, 1134.8],
    [790.2, 1132.5],
    [788.6, 1130.6],
    [786.6, 1129.3],
    [781.7, 1129],
    [779.4, 1130],
    [777.6, 1131.7],
    [776.5, 1134],
    [773.9, 1134.4],
    [774.8, 1141.2],
  ]
  pave(k, turn, -0.034, 'aggregate:#c9b892')
  yield
  // Soil and low grey planting round each olive
  for (const [i, [x, z]] of plan.trees.entries()) {
    const ring = Array.from({ length: 10 }, (_, j): Vec2 => {
      const a = (-Math.PI * j) / 5
      return [x + Math.cos(a) * 1.05, z + Math.sin(a) * 1.05]
    })
    pave(k, ring, -0.012, '#6b5b48')
    shrub(k, x + 0.55 * (i % 2 ? 1 : -1), z + 0.35, 0.55, i % 3 ? '#8a9a7c' : '#7c8f62')
    yield
  }
  for (const [line, high, deep, tint] of [
    [yew, 2, 1.3, '#38512f'],
    [west, 2.1, 1.2, '#3d5733'],
    [east, 2.1, 1.2, '#3d5733'],
  ] as [Vec2[], number, number, string][]) {
    terrain(k, () => hedge(k, line, high, deep, tint))
    yield
  }
  for (const line of borders) {
    hedge(k, line, 0.75, 1.5, '#71824f')
    yield
  }
}

export default { paint, homes } satisfies Place
