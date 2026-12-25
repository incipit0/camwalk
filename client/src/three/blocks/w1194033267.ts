import type { Kit } from '../kit'
import { onSite, sides, wall } from '../regional/hillsVillas'
import { door, foot, gault, hood, roundLight, slate, stone } from '../regional/pantonSouthParts'
import { pitched } from '../regional/placeParts'
import { length } from '../streetPlan'
import type { BuildingDetail } from './types'

// The Sunday School behind the church, on St Eligius Street. Its stone of
// 23 June 1874 and the arched windows are described in the New Town and
// Glisson Road Conservation Area Appraisal, Cambridge City Council, 2012.
// Eaves and ridge: Environment Agency 1 m lidar, December 2019. No photograph
// of the street front was found, so the places of its openings are estimated.
const eaves = 3.5,
  ridge = 5.95

function front(k: Kit, w: number, base: number) {
  const windows = [-1.35, 1.35]
  wall(
    k,
    [
      [-w / 2, base],
      [w / 2, base],
      [w / 2, eaves],
      [0, ridge],
      [-w / 2, eaves],
    ],
    gault,
    windows.map((x) => roundLight(x, 1.05, 1.15, 2.35, { cols: [0.5], rows: [0.36, 0.72] }))
  )
  for (const x of windows) {
    hood(k, x, 1.05, 1.15, 2.35, 0.22, 'brick:#a5523f')
    k.box(x, 0.99, 0.04, 1.4, 0.12, 0.18, stone)
  }
  door(k, w / 2 - 0.85, 0.05, [0.95, 2.1], '#33493d', '#e2ded2', false)
  k.box(0, 4.35, 0.02, 1.5, 0.5, 0.06, stone)
  k.sign(0, 4.35, 0.057, 1.36, 0.4, 'JUNE 23RD 1874', '#d3c6a8', '#6f6248', 0, {
    height: 0.34,
    border: false,
    weight: 500,
  })
}

const model: BuildingDetail = {
  id: 'w1194033267',
  name: 'Christian Science Sunday School',
  partOf: 'w172026946',
  view: [469.4, 916.4, 473.6, 924.4, 2.6],
  wall: gault,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4) return false
    const w = length(p[3], p[0]),
      d = length(p[0], p[1]),
      base = foot(k)
    onSite(k, p[3], p[0], () =>
      k.at(w / 2, 0, 0, 0, () => {
        front(k, w, base)
        sides(k, [-w / 2, w / 2], [-d, 0], (s, which) => {
          if (which !== 'front') wall(k, [-s / 2, s / 2, base, eaves], gault)
        })
        k.at(0, 0, -d / 2 - 0.03, Math.PI / 2, () =>
          pitched(k, {
            w: d / 2 - 0.03,
            d: w / 2,
            eaves,
            ridge,
            finish: slate,
            wall: gault,
            over: 0.2,
            verge: 0.1,
          })
        )
      })
    )
    return true
  },
}
export default model
