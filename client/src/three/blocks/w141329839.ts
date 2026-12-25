import type { Vec2 } from '../../geo'
import { foot, glassRail, screen } from '../regional/botanicWestParts'
import { on } from '../regional/groveParts'
import { deck, flat } from '../regional/hillsVillas'
import type { BuildingDetail } from './types'

// The Garden Café below the terrace of the Sainsbury Laboratory, 2011.
// Roof 3.6 m up with a raised part of 4.1 m: Environment Agency 1 m height survey,
// flown on 11 December 2019. Deep concrete edge, glass rail and glazing set back below
// it, February 2011: https://www.cambridge2000.com/cambridge2000/html/2011/P21448690e.html
// The spacing of the glass and the place of the doors are estimates.
const concrete = '#cfcbc0',
  lime = 'stone:#dcc8a2'

const model: BuildingDetail = {
  id: 'w141329839',
  name: 'Garden Café',
  partOf: 'w138142296',
  view: [724.5, 1118.4, 731, 1110, 1.8],
  wall: concrete,
  eaves: 3.6,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 5) return false
    const base = foot(k)
    deck(k, p, 3.66, '#c3bdae')
    deck(k, p, 3.45, '#bdb9ae', true)
    // Garden side: glass between the laboratory and a pier at the corner
    on(k, p[1], p[2], (w) => {
      screen(k, [0.6, w], [base, 3.45], -0.7, { step: 1.9, rails: [2.55] })
      k.box(0.3, (base + 3.45) / 2, -0.4, 0.6, 3.45 - base, 0.7, lime)
      k.box(9.55, 1.28, -0.66, 1.8, 2.55, 0.05, '#3a4042')
      for (const x of [9.1, 10]) flat(k, x - 0.38, x + 0.38, 0.12, 2.45, -0.62, 'glass:#5b6b6e')
    })
    on(k, p[3], p[4], (w) => screen(k, [0, w], [base, 3.45], -0.3, { step: 1.8, rails: [2.55] }))
    on(k, p[4], p[0], (w) => {
      flat(k, 0, w * 0.55, base, 3.45, -0.2, concrete)
      screen(k, [w * 0.55, w], [base, 3.45], -0.7, { step: 1.5, rails: [2.55] })
    })
    on(k, p[0], p[1], (w) => flat(k, 0, w, base, 3.45, -0.2, concrete))
    // The upstand runs on in the band of the laboratory
    const sides: [Vec2, Vec2][] = [
      [p[1], p[2]],
      [p[3], p[4]],
      [p[4], p[0]],
      [p[0], p[1]],
    ]
    for (const [a, b] of sides)
      on(k, a, b, (w) => {
        k.box(w / 2, 3.87, -0.12, w, 0.86, 0.24, concrete)
        if (w > 2) glassRail(k, [0.1, w - 0.1], 4.3, -0.12)
      })
    k.at(728.5, 0, 1104, 0.128, () => k.box(0, 3.95, 0, 7, 0.6, 4, '#d3cfc4'))
    return true
  },
}
export default model
