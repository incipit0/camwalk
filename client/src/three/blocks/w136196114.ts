import type { Kit } from '../kit'
import { glazed } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// The Grapes, 19 Histon Road, a public house of about 1885. Walls and roofs are in
// regional/streets/w4076093.ts. This file draws the openings and signs of the front.
//
// Front in its present grey and the lower room to the north, 27 April 2024:
//   https://www.geograph.org.uk/photo/7796847
// The whole front seen from the south, 7 September 2013:
//   https://commons.wikimedia.org/wiki/File:The_Grapes,_Cambridge.JPG
// Open under this name: food hygiene inspection of 29 September 2026,
//   https://ratings.food.gov.uk/business/1473248
// Date: https://www.cambridge2000.com/cambridge2000/html/0006/P6271534.html
// Heights: Environment Agency 1 m height survey, 11 December 2019.
// Estimated: the rear and south walls.
const frame = '#6b665c',
  render = '#c6c9bf',
  black = '#25282a',
  timber = 'matte:#5f5a50'

function lantern(k: Kit, u: number) {
  k.rod(u, 2.55, 0.02, u, 2.55, 0.42, 0.018, black, 6)
  k.cyl(u, 2.28, 0.42, 0.15, 0.09, 0.36, 'glass:#8d8c7c', 6)
  k.cyl(u, 2.52, 0.42, 0.03, 0.18, 0.14, black, 6)
}

function front(k: Kit) {
  const sill = render,
    look = { frame, sill }
  for (const u of [1.6, 3.95, 6.5, 9.2, 11.1])
    glazed(k, u, 2.98, 0.92, 1.55, { ...look, lights: 2, transom: 0.5 })
  glazed(k, 3.6, 0.95, 2.6, 1.35, { ...look, lights: 5, transom: 0.74 })
  glazed(k, 9.4, 0.95, 2.6, 1.35, { ...look, lights: 5, transom: 0.74 })
  glazed(k, 15, 0.98, 3, 1.4, { ...look, lights: 5, transom: 0.76 })
  // Side door, then the main door under a flat pointed head.
  k.box(0.85, 1.08, 0.02, 0.95, 2.16, 0.05, frame)
  k.box(0.85, 1.05, 0.045, 0.8, 2.05, 0.03, timber)
  k.box(6.3, 1.18, 0.03, 1.5, 2.36, 0.07, frame)
  for (const s of [-1, 1]) {
    k.box(6.3 + s * 0.29, 1.02, 0.07, 0.56, 1.98, 0.03, timber)
    k.box(6.3 + s * 0.29, 1.45, 0.09, 0.36, 0.8, 0.01, 'glass:#4a5358')
    k.box(6.3 + s * 0.3, 2.04, 0.085, 0.62, 0.16, 0.03, frame, 0, 0, s * -0.3)
  }
  k.box(8.85, 0.13, 0.02, 17.7, 0.26, 0.05, black)
  k.sign(6.55, 2.68, 0.05, 3.1, 0.42, 'THE GRAPES', 'transparent', black, 0, {
    font: 'Arial,sans-serif',
    height: 0.92,
    weight: 800,
  })
  for (const u of [1.7, 11.75]) lantern(k, u)
  k.box(12.32, 2.55, 0.06, 0.09, 5, 0.09, black)
}

const model: BuildingDetail = {
  id: 'w136196114',
  name: 'The Grapes',
  view: [-448.6, -1229.5, -458.9, -1223, 3],
  extra(k, site) {
    const wall = (i: number, paint: () => void) => {
      const [a, b] = [site.points[i], site.points[(i + 1) % site.points.length]]
      k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), paint)
    }
    wall(2, () => front(k))
    // Roughcast side of the lower room.
    wall(3, () => {
      for (const u of [1.9, 5.6]) glazed(k, u, 1.15, 1.15, 1.05, { frame, lights: 3, transom: 0.5, sill: '' })
      k.box(0.7, 1.85, 0.03, 0.5, 0.5, 0.04, '#26463c')
    })
  },
}
export default model
