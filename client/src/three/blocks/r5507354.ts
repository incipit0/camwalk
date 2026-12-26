import { ShapeUtils, Vector2 } from 'three'
import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { band, casement, lining, pierced, type Hole } from '../regional/libraryParts'
import { pitched, sheet, threshold, walls, type P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import { glazedEntrance } from './shopDisplays'
import type { BuildingDetail, Elevation } from './types'

// Mayfield Primary School, Warwick Road. After the 2004 fire part of
// the school was rebuilt. The angled entrance looks down the path from
// the corner with Carisbrooke Road. See tools/buildings/sites/r5507354.json.
// https://mayfieldcambridge.org/?page_id=662
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20071213/Agenda/Agenda.pdf#page=47
// The roof ranges below follow a crop of TL4060 at 1 m resolution,
// Environment Agency 2022 DSM minus DTM, flight P_10771, 11 December 2019.
// Openings, colours, entrance canopy and the high roof's lantern are estimates.
const stock = 'stock:#c7a87c'
const brick = 'brick:#b37759'
const paint = 'metal:#355c69'
const white = '#ebece6'
const top = 'metal:#68747b'
const eaves = 3.2

// The vestibule sits on the chamfer at the end of the entrance path.
// The cantilevered canopy keeps the approach clear of posts.
function reception(k: Kit) {
  k.box(0, 2.77, 0.71, 3.91, 0.144, 1.78, top)
  for (const side of [-1, 1]) {
    k.box(1.68 * side, 2.71, 0.68, 0.087, 0.15, 1.72, paint)
    k.rod(1.68 * side, 3.1, 0.07, 1.68 * side, 2.82, 1.45, 0.031, 'metal:#b5bab9', 6)
    k.box(1.72 * side, 1.53, 0.1, 0.117, 0.34, 0.165, paint)
    k.box(1.72 * side, 1.56, 0.19, 0.085, 0.206, 0.035, '#e8e5c8')
  }
  k.box(0, 2.83, 1.61, 3.95, 0.366, 0.116, paint)
  k.sign(0, 2.831, 1.673, 3.72, 0.236, 'MAYFIELD PRIMARY SCHOOL', 'transparent', white, 0, {
    height: 0.78,
    tracking: 0.018,
    weight: 600,
  })
}

// W groups the low classroom lights. H is a high horizontal light,
// D an exit and E the recessed pair of main doors. A dot leaves a pier.
function elevation(k: Kit, site: Feature, face: Elevation, base: number, layout: string, finish: string) {
  const { w } = face,
    half = w / 2
  const bay = (w - 0.41) / layout.length
  const holes: Hole[] = []
  for (let i = 0; i < layout.length; i++) {
    const mark = layout[i]
    if (mark === '.') continue
    const x = (i + 0.5 - layout.length / 2) * bay
    const door = mark === 'E' || mark === 'D'
    const width = mark === 'E' ? 2.62 : mark === 'D' ? 1.55 : Math.min(bay - 0.36, mark === 'H' ? 1.85 : 3.3)
    const sill = door ? threshold(k, site, face, x) : mark === 'H' ? 1.58 : 0.72
    const head = mark === 'E' ? 2.61 : 2.54
    const hole: Hole = [x - width / 2, x + width / 2, sill, head]
    const back = door ? -0.29 : -0.122
    holes.push(hole)
    lining(k, hole, 0, back, finish)
    if (door) {
      k.at(x, sill, back, 0, () => glazedEntrance(k, width, head - sill, paint, mark === 'E'))
      if (mark === 'E') reception(k)
    } else {
      casement(k, hole, {
        frame: white,
        back,
        lights: width > 2.45 ? 3 : 2,
        rail: head - sill - 0.42,
        glass: i % 2 ? 'glass:#4e626c' : 'glass:#41535d',
      })
      band(k, hole[0] - 0.045, hole[1] + 0.045, sill - 0.079, sill, 0.094, 'stone:#c6bca7')
      if (mark === 'W') band(k, hole[0] - 0.076, hole[1] + 0.076, head, head + 0.102, 0.067, paint)
    }
  }
  pierced(k, [-half, half], [base, eaves], holes, finish)
  band(k, -half, half, 2.985, 3.17, 0.094, paint)
  band(k, -half, half, 3.17, 3.228, 0.11, top)
  if (w > 7) {
    const x = -half + 0.13
    k.cyl(x, (3.02 + base) / 2, 0.063, 0.048, 0.048, 3.02 - base, paint, 7)
    for (const y of [0.45, 2.27]) k.box(x, y, 0.057, 0.13, 0.042, 0.14, top)
  }
}

// The flat circulation spaces fill the gaps between the pitched roofs.
// Triangulate both rings together so the open court stays open to the sky.
function deck(k: Kit, site: Feature) {
  const rings = [site.points, ...(site.holes ?? [])].map((ring) => ring.map(([x, z]) => new Vector2(x, z)))
  const triangles = ShapeUtils.triangulateShape(rings[0], rings.slice(1))
  const flat = rings.flat().map(({ x, y }): P3 => [x, eaves, y])
  for (const [a, b, c] of triangles) k.tri(flat[a], flat[c], flat[b], 'metal:#777c7a')
}

// A near-square high return behind reception. Four slopes rise above
// the classroom roofs to a small central high point in the surface data.
function lantern(k: Kit) {
  const d = 5.24
  k.box(0, 3.5, 0, 2 * d, 0.61, 2 * d, brick)
  for (let side = 0; side < 4; side++)
    k.at(0, 0, 0, (side * Math.PI) / 2, () => {
      k.box(0, 4.15, d - 0.063, 2 * d, 0.75, 0.126, 'glass:#576c71')
      for (let i = -4; i <= 4; i++) k.box((i * d) / 4, 4.15, d + 0.015, 0.076, 0.79, 0.107, white)
      k.box(0, 4.53, d + 0.038, 2 * d + 0.14, 0.176, 0.177, paint)
      sheet(
        k,
        [
          [-d - 0.13, 4.62, d + 0.13],
          [d + 0.13, 4.62, d + 0.13],
          [0.78, 6.47, 0.78],
          [-0.78, 6.47, 0.78],
        ],
        top
      )
      k.rod(-d - 0.13, 4.64, d + 0.13, -0.78, 6.49, 0.78, 0.059, paint, 6)
    })
  k.box(0, 6.76, 0, 1.58, 0.62, 1.58, 'metal:#384748')
  for (const y of [6.55, 6.74, 6.93, 7.12]) k.box(0, y, 0, 1.77, 0.077, 1.77, top)
}

function ranges(k: Kit) {
  // X runs along edge 23, depth is measured from it into the school.
  function range(left: number, right: number, front: number, back: number, ridge: number, across = false) {
    const u = (right - left) / 2,
      v = (back - front) / 2
    k.at(left + u, 0, -front - v, across ? Math.PI / 2 : 0, () => {
      pitched(k, {
        w: across ? v : u,
        d: across ? u : v,
        eaves,
        ridge,
        finish: top,
        wall: stock,
        trim: paint,
        over: 0.033,
        verge: 0.026,
      })
    })
  }
  // Long ridges either side of the court. Three shorter spans turn
  // through ninety degrees. The higher hall is forward of the court.
  range(16.86, 66.52, 6.28, 15.72, 5.4)
  range(35.98, 66.53, 30.7, 42.05, 5.38)
  range(20.59, 30.85, 15.91, 30.32, 5.29, true)
  range(44.57, 54.99, 15.91, 30.48, 5.39, true)
  range(55.44, 65.94, 15.91, 30.48, 5.34, true)
  range(9.6, 20.22, 14.21, 29.43, 6.74, true)
  k.at(-5.24, 0, -26.26, 0, () => lantern(k))
  // Flat cap and vent over the short projection by the service drive.
  k.box(4.5, 3.3, -6.43, 8.68, 0.25, 12.44, top)
  k.box(1.68, 4.01, -7.44, 1.25, 1.29, 1.53, paint)
  k.box(1.68, 4.7, -7.44, 1.45, 0.14, 1.74, top)
}

// Count the walls from the southern projection at point zero in OSM.
// The entrance is on edge 19, opposite the end of path w1234018756.
const outside = [
  'H',
  'WWD',
  '.',
  'WWWWD',
  'H',
  'WWW',
  '.',
  'WW',
  'H',
  'WW',
  '.',
  '.',
  'WD',
  'WWWW',
  'WWH.HWDW',
  'HW',
  'WW',
  'H',
  'W',
  'E',
  'W',
  'WW',
  'WHH',
  'WDH',
  'HHWH',
  'WH',
  '.',
  'WWWDW',
  '.',
  'WW',
  '.',
  'WHW',
  'H',
  'WDW',
  '.',
  'W',
  'WWDW',
  '.',
  'WHW',
  '.',
  'WWHW',
  'H',
]
const court = ['WDW', 'WWW', 'WWD', 'WWW']

const model: BuildingDetail = {
  id: 'r5507354',
  name: 'Mayfield Primary School',
  // Public footway w126289968 at the Carisbrooke Road bend.
  view: [-512.36, -2011.55, -550.9, -2022.85, 2.41],
  wall: brick,
  roof: top,
  eaves,
  roofRise: 2.2,
  mass(k, site) {
    walls(k, site, eaves, (face, base, i) =>
      elevation(k, site, face, base, outside[i], i >= 12 && i <= 26 ? brick : stock)
    )
    for (const ring of site.holes ?? [])
      walls(k, site, eaves, (face, base, i) => elevation(k, site, face, base, court[i], stock), ring)
    deck(k, site)
    const a = site.points[23],
      b = site.points[24]
    k.at(a[0], 0, a[1], yawOf(a, b), () => ranges(k))
    return true
  },
}
export default model
