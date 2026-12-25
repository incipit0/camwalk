import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { brick, flatRoof, paintFace } from '../regional/lasdunRange'
import type { BuildingDetail } from './types'

// North range of Fitzwilliam College, west half, Denys Lasdun, 1961 to 1966.
// Drive side: view of 8 April 2000 on cambridge2000.com. Court side with its
// cloister openings: undated Cullinan Studio photograph of the central building,
// read in December 2026. Roof level and plant box: 1 m lidar, December 2019.
// Staircase doors: OpenStreetMap. The west end was not seen. Slot widths, band
// heights and the spacing of the cloister are estimates.
// The strip 1.5 m wide beside the kitchen is drawn with the kitchen, w155187231.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4080653.html
// https://www.cullinanstudio.com/projectfitzwilliam-college
const top = 20.95

const model: BuildingDetail = {
  id: 'w37915847',
  name: 'North-west Range, Fitzwilliam College',
  partOf: 'r21032404',
  view: [-799.8, -1311.6, -793.5, -1315, 3.5],
  wall: brick,
  eaves: 8.5,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 8) return false
    // The west range meets the first part of the court side.
    const corner: Vec2 = [-809.8, -1323.92]
    paintFace(k, site, { line: [p[5], p[6]], top, seed: 3, plinths: [[1.2, 63.8, 13.33]] })
    paintFace(k, site, { line: [p[6], p[7]], top, seed: 8, ends: [2.4, 2.4] })
    paintFace(k, site, { line: [p[7], corner], top, from: 20.4, style: 'plain' })
    paintFace(k, site, {
      line: [corner, p[4]],
      top,
      seed: 5,
      cloister: true,
      blank: [36.2, 45.6],
      doors: [
        [1.35, 'J'],
        [9.44, 'I'],
        [26.5, 'H'],
        [46.75, 'G'],
      ],
    })
    const roof = top - foundationLevel(site) - 0.2
    flatRoof(k, [p[4], p[5], p[6], p[7]], roof)
    k.at(-768.5, roof + 0.4, -1307.8, 2.642, () => k.box(0, 0, 0, 11, 0.8, 3.6, 'metal:#8f918d'))
    for (const t of [0.42, 0.62, 0.86])
      k.at(-758.5 - t * 57.2, roof + 0.2, -1301.9 - t * 31.1, 2.642, () =>
        k.box(0, 0, 0, 1.3, 0.4, 0.9, 'metal:#a5a7a4')
      )
    return true
  },
}
export default model
