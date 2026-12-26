import { foundationLevel, wallFooting, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { archedSash, band, casement, lining, panel, pierced, wall, type Hole } from '../regional/libraryParts'
import { pitched } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import { glazedEntrance } from './shopDisplays'
import type { BuildingDetail } from './types'

// St Augustine's, Richmond Road. The old school hall rises above
// the glazed entrance and the lower side rooms. The 2012 conservation appraisal
// describes a single high storey of gault brick with a red tiled roof.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf#page=29
// The 2014 proposals, parish room dimensions and council polling station
// reference inform the entrance. See tools/buildings/sites/w161719302.json.
// https://stas.org.uk/facilities-at-st-augustines/
// https://www.cambridge.gov.uk/media/bsbfw2bv/st-augustines-church-01-720.jpg
const gault = 'stock:#dcc69d'
const arch = 'stock:#c9ab7b'
const tile = 'slate:#aa5f47'
const white = '#eeeae0'
const zinc = 'metal:#737b7b'
const iron = 'metal:#484946'
const eaves = 4.9
const ridge = 7.5

// Main hall and the lower returns. The pier between each pair is just wide
// enough for the two shallow brick arches to meet above the windows.
function schoolWall(k: Kit, width: number, foot: number, high: number, pairs: number) {
  const step = width / pairs
  const centres = Array.from({ length: pairs }, (_, i) => (i + 0.5) * step - width / 2)
  const lights = centres.flatMap((x) => [x - 0.87, x + 0.87])
  const sill = 1.05
  const head = high - 0.68
  const holes: Hole[] = lights.map((x) => [x - 0.57, x + 0.57, sill, head])
  pierced(k, [-width / 2, width / 2], [foot, high], holes, gault)
  for (const x of lights) archedSash(k, x, sill, 1.14, head - sill, gault, arch)
  band(k, -width / 2, width / 2, 0.31, 0.39, 0.042, arch)
  band(k, -width / 2, width / 2, high - 0.33, high - 0.19, 0.065, arch)
  for (const x of centres.slice(1)) {
    k.box(x - step / 2, (high + foot) / 2, 0.038, 0.38, high - foot, 0.115, gault)
    k.box(x - step / 2, 0.3, 0.058, 0.45, 0.17, 0.16, arch)
  }
}

function chimney(k: Kit) {
  const x = 3.64,
    z = -4.52
  k.box(x, 6.22, z, 0.84, 3.92, 1.14, gault)
  for (const y of [7.65, 8.01]) k.box(x, y, z, 0.96, 0.145, 1.26, arch)
  k.box(x, 8.2, z, 1.02, 0.13, 1.32, 'stone:#bcaf96')
  for (const d of [-0.27, 0.27]) {
    k.cyl(x, 8.5, z + d, 0.14, 0.17, 0.48, '#99543c', 10)
    k.cyl(x, 8.72, z + d, 0.17, 0.17, 0.09, '#ae6a4c', 10)
    k.cyl(x, 8.765, z + d, 0.116, 0.116, 0.01, '#3e3630', 10)
  }
}

function hall(k: Kit, foot: number) {
  // The TL4060 surface has a single long ridge from the street to
  // the rear wall. Its roof spans the width of the Canterbury Hall.
  // The stepped plan along the left side remains several metres lower.
  wall(k, [10.35, 0], [10.35, -30], (w) => schoolWall(k, w, foot, eaves, 7))
  wall(k, [10.35, -30], [2.5, -30], (w) => schoolWall(k, w, foot, eaves, 2))
  wall(k, [2.5, -30], [2.5, 0], (w) => panel(k, -w / 2, w / 2, 2.8, eaves, gault))
  for (const z of [-0.16, -12.85, -25.71, -29.85]) {
    k.cyl(10.5, (4.75 + foot) / 2, z, 0.046, 0.046, 4.75 - foot, iron, 8)
    for (const y of [0.75, 3.9]) k.box(10.44, y, z, 0.23, 0.035, 0.13, iron)
  }
  k.at(6.425, 0, 0, 0, () => {
    const high: Hole[] = [-1.62, 0, 1.62].map((x) => [x - 0.49, x + 0.49, 3.49, 4.55])
    pierced(k, [-3.925, 3.925], [3.08, eaves], high, gault)
    for (const hole of high) {
      lining(k, hole, 0, -0.14, arch)
      casement(k, hole, { frame: white, lights: 2, back: -0.14 })
      band(k, hole[0] - 0.08, hole[1] + 0.08, 3.41, 3.49, 0.075, 'stone:#c6bb9d')
    }
    band(k, -3.925, 3.925, 4.67, 4.81, 0.052, arch)
    // Louvred vent, coping and the small cross at the crown.
    k.box(0, 5.83, 0.022, 0.78, 0.99, 0.083, arch)
    k.box(0, 5.83, 0.067, 0.56, 0.82, 0.02, iron)
    for (let i = 0; i < 7; i++) k.box(0, 5.49 + i * 0.108, 0.097, 0.56, 0.053, 0.08, zinc, 0.3)
    k.box(0, 7.46, 0.08, 0.36, 0.31, 0.36, 'stone:#b8ab91')
    k.box(0, 8.06, 0.08, 0.106, 1.17, 0.109, iron)
    k.box(0, 8.28, 0.08, 0.73, 0.108, 0.114, iron)
  })
  k.at(6.425, 0, -15, Math.PI / 2, () =>
    pitched(k, {
      w: 15,
      d: 3.925,
      eaves,
      ridge,
      finish: tile,
      wall: gault,
      over: 0.2,
      verge: 0.12,
      trim: white,
    })
  )
  chimney(k)
  // Low paired returns behind the side passage. At this resolution
  // their two local peaks show clearly, but the valleys are estimates.
  wall(k, [-3.5, -19.64], [1.18, -19.64], (w) => schoolWall(k, w, foot, 3.31, 1))
  wall(k, [-3.5, -30], [-3.5, -19.64], (w) => schoolWall(k, w, foot, 3.31, 2))
  wall(k, [2.5, -30], [-3.5, -30], (w) => schoolWall(k, w, foot, 3.31, 1))
  k.box(-0.5, 3.253, -24.82, 6, 0.11, 10.36, zinc)
  for (const z of [-22.23, -27.41]) {
    k.at(-0.5, 0, z, 0, () =>
      pitched(k, {
        w: 3,
        d: 2.42,
        eaves: 3.31,
        ridge: 5.18,
        finish: tile,
        wall: gault,
        over: 0.04,
        verge: 0.08,
        trim: white,
      })
    )
  }
  wall(k, [1.18, -19.64], [1.18, -10.2], (w) => {
    const lights: Hole[] = [-2.24, 1.98].map((x) => [x - 1.08, x + 1.08, 0.84, 2.51])
    pierced(k, [-w / 2, w / 2], [foot, 2.92], lights, gault)
    for (const hole of lights) light(k, hole, 3)
  })
  k.box(1.81, 2.92, -14.92, 1.49, 0.14, 9.49, zinc)
}

function notices(k: Kit) {
  k.box(0, 1.53, 0.075, 1.36, 1.18, 0.14, 'metal:#335656')
  k.box(0, 1.47, 0.146, 1.25, 0.94, 0.016, '#293939')
  k.sign(0, 2.03, 0.15, 1.2, 0.115, "ST AUGUSTINE'S", 'transparent', white, 0, {
    height: 0.81,
    tracking: 0.025,
  })
  const sheets = ['#e2e1d8', '#cecba7', '#eeeacc', '#c4d7d5', '#d1b4aa', '#e3e0d2']
  for (const [i, stock] of sheets.entries()) {
    const x = ((i % 3) - 1) * 0.385
    const y = i < 3 ? 1.695 : 1.25
    k.box(x, y, 0.161, 0.306, 0.394, 0.01, stock)
    k.box(x, y + 0.096, 0.171, 0.231, 0.053, 0.01, i % 2 ? '#6c8e8c' : '#9a5d44')
    for (let j = 0; j < 3; j++)
      k.box(x, y - 0.014 - j * 0.047, 0.171, j === 2 ? 0.156 : 0.233, 0.013, 0.01, '#817b70')
  }
}

function light(k: Kit, hole: Hole, lights: number) {
  lining(k, hole, 0, -0.115, gault)
  casement(k, hole, {
    frame: white,
    back: -0.115,
    lights,
    rail: hole[3] - hole[2] - 0.37,
    glass: 'glass:#52656d',
  })
  band(k, hole[0] - 0.046, hole[1] + 0.046, hole[2] - 0.074, hole[2], 0.065, 'stone:#d6d0bf')
}

function entrance(k: Kit, foot: number, sill: number) {
  const door: Hole = [5.25, 7.6, sill, 2.69]
  const lights: Hole[] = [
    [1.8, 4.88, 0.39, 2.69],
    [7.97, 9.92, 0.39, 2.69],
  ]
  pierced(k, [0, 10.35], [foot, 3.08], [door, ...lights], gault)
  for (const hole of lights) light(k, hole, 3)
  lining(k, door, 0, -0.34, white)
  k.at(6.425, sill, -0.34, 0, () => glazedEntrance(k, 2.35, 2.69 - sill, white, true))
  k.box(6.425, 2.76, 0.225, 2.88, 0.104, 0.83, zinc)
  k.box(6.425, 2.7, 0.66, 2.89, 0.107, 0.055, white)
  k.at(0.89, 0, 0, 0, () => notices(k))
  wall(k, [0, -2.2], [0, 0], (w) => panel(k, -w / 2, w / 2, foot, 3.08, gault))
  k.box(1.25, 3.1, -1.07, 2.68, 0.17, 2.34, zinc)
  k.box(5.175, 2.986, 0.085, 10.53, 0.16, 0.092, white)
  for (const x of [0.1, 10.21]) {
    k.cyl(x, (2.96 + foot) / 2, 0.088, 0.043, 0.043, 2.96 - foot, zinc, 7)
    for (const y of [0.51, 2.39]) k.box(x, y, 0.066, 0.114, 0.04, 0.151, iron)
  }
  // A low side extension turns into the court behind the front wall.
  wall(k, [-2.7, -2.2], [0, -2.2], (w) => {
    const hole: Hole = [-0.87, 0.87, 0.9, 2.58]
    pierced(k, [-w / 2, w / 2], [foot, 3.08], [hole], gault)
    light(k, hole, 2)
  })
  wall(k, [-2.7, -10.2], [-2.7, -2.2], (w) => {
    const holes: Hole[] = [-2.54, 0, 2.54].map((x) => [x - 0.925, x + 0.925, 0.83, 2.58])
    pierced(k, [-w / 2, w / 2], [foot, 3.08], holes, gault)
    for (const hole of holes) light(k, hole, 2)
  })
  wall(k, [1.18, -10.2], [-2.7, -10.2], (w) => panel(k, -w / 2, w / 2, foot, 3.08, gault))
  k.box(-0.1, 3.072, -6.2, 5.37, 0.15, 8.15, zinc)
  k.at(1.12, 0, -4.45, 0, () =>
    pitched(k, {
      w: 1.38,
      d: 2.14,
      eaves: 3.15,
      ridge: 5.39,
      finish: tile,
      wall: gault,
      over: 0.08,
      verge: 0.09,
      trim: white,
    })
  )
  for (const z of [-4.4, -8.03]) {
    k.box(-1.51, 3.26, z, 1.28, 0.25, 1.71, white)
    k.box(-1.51, 3.39, z, 1.14, 0.03, 1.58, 'glass:#63777d')
  }
  if (k.scope !== 'building')
    terrain(k, () =>
      k.convexGround(
        [
          [0, -0.04],
          [0, 3.91],
          [10.35, 3.91],
          [10.35, -0.04],
        ],
        -0.03,
        'flags:#c6bdab'
      )
    )
}

const model: BuildingDetail = {
  id: 'w161719302',
  name: "St Augustine's",
  aliases: ["St Augustine's Church"],
  view: [-647.7, -1740.04, -657.1, -1751.9, 3.25],
  wall: gault,
  roof: tile,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points,
      a = p[6],
      b = p[7]
    const level = foundationLevel(site)
    const foot =
      k.scope === 'building'
        ? 0
        : Math.min(...p.map((v, i) => wallFooting(v, p[(i + 1) % p.length], level, -0.16)))
    const sill = k.scope === 'building' ? 0 : wallProfile(a, b, level, 0).high
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      hall(k, foot)
      entrance(k, foot, sill)
    })
    return true
  },
}
export default model
