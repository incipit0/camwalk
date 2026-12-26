import type { Kit } from '../kit'
import { foundationLevel } from '../foundations'
import { glazed, pitched, sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// French's smock mill. The listed height of about fifty feet is for the
// tower. The 5.4 / 8.8 m regional survey range fits the long roller mill.
// https://historicengland.org.uk/listing/the-list/list-entry/1337012
// The Mills Archive survey (published 13 September 2019) locates the
// triangular lights in the cross braces and distinguishes the steep
// brick batter from the slighter taper of the tarred timber above.
// https://millsarchive.org/2019/09/13/technical-descriptions-of-english-windmills/4/
// White replica cap with the windshaft, sails and fantail gone:
// https://www.geograph.org.uk/photo/7014273 (2021).
// The octagon follows OSM points 6–12. The section, cap curvature,
// small roof to the south and openings in the roller mill are estimates.

const brick = 'stock:#c4aa7e'
const red = 'brick:#a05d45'
const iron = 'enamel:#353a38'
const white = '#e9e6db'
const tar = '#302f2d'
const slate = 'slate:#787b7c'
const glass = 'glass:#465562'
const flash = 'metal:#777878'

// One side of a regular polygon. Distances are measured to the face,
// not the corner. Stepping in at the same height closes a ledge.
function facet(k: Kit, sides: number, y0: number, a: number, y1: number, b: number, finish: string) {
  const tan = Math.tan(Math.PI / sides)
  sheet(
    k,
    [
      [-a * tan, y0, a],
      [a * tan, y0, a],
      [b * tan, y1, b],
      [-b * tan, y1, b],
    ],
    finish
  )
}

function baseWindow(k: Kit, y: number) {
  const depth = (h: number) => 2.98 - (h * 0.4) / 5.7
  const h = 1.31,
    top = y + h
  sheet(
    k,
    [
      [-0.46, y, depth(y) + 0.02],
      [0.46, y, depth(y) + 0.02],
      [0.46, top, depth(top) + 0.02],
      [-0.46, top, depth(top) + 0.02],
    ],
    glass
  )
  const mid = y + h / 2
  for (const u of [-0.46, 0, 0.46])
    k.box(u, mid, depth(mid) + 0.046, 0.058, h, 0.06, white, -Math.atan(0.4 / 5.7))
  for (const v of [y, mid, top]) k.box(0, v, depth(v) + 0.046, 0.95, 0.052, 0.068, white)
  k.box(0, y - 0.05, depth(y) + 0.074, 1.12, 0.1, 0.19, 'stone:#ccc2ad')
  k.box(0, top + 0.1, depth(top) + 0.017, 1.15, 0.18, 0.074, red)
}

const timberDepth = (y: number) => 2.06 - (0.3 * (y - 5.7)) / 7.3

function light(k: Kit, y: number) {
  const point = (x: number, h: number): P3 => [x, h, timberDepth(h) + 0.053]
  const a = point(-0.62, y),
    b = point(0.62, y),
    c = point(0, y + 0.91)
  sheet(k, [a, b, c], glass)
  for (const [p, q] of [
    [a, b],
    [b, c],
    [c, a],
  ])
    k.rod(...p, ...q, 0.047, white, 5)
  k.rod(...point(0, y), ...c, 0.021, white, 5)
  k.box(0, y - 0.038, timberDepth(y) + 0.069, 1.4, 0.065, 0.14, white)
}

function smock(k: Kit) {
  for (let face = 0; face < 8; face++)
    k.at(0, 0, 0, (face * Math.PI) / 4, () => {
      facet(k, 8, -0.48, 3.014, 5.7, 2.58, brick)
      facet(k, 8, 5.56, 2.63, 5.73, 2.63, flash)
      facet(k, 8, 5.73, 2.63, 5.73, 2.01, flash)
      // Diagonal first-floor windows. The west pair disappear into the
      // pitched roof of the roller mill. Keep both workshops free of glass.
      if (face === 1 || face === 3) baseWindow(k, 3.28)
      if (face === 1 || face === 2 || face === 3) baseWindow(k, 0.88)
      // Lapped boards along each facet, with the lower edge standing proud.
      for (let i = 0; i < 34; i++) {
        const a = 5.7 + (7.3 * i) / 34,
          b = 5.7 + (7.3 * (i + 1)) / 34
        facet(k, 8, a, timberDepth(a) + 0.032, b, timberDepth(b), i % 2 ? tar : '#353431')
        facet(k, 8, a, timberDepth(a), a, timberDepth(a) + 0.032, '#201f1f')
      }
      if (face === 0 || face === 4) light(k, 6.42)
      if (face === 2) light(k, 9.04)
    })
  // A rounded boarded cap above the octagonal curb. The surviving
  // mill has no lower sailing stage or finial.
  for (let i = 0; i < 24; i++)
    k.at(0, 0, 0, (i * Math.PI) / 12, () => {
      facet(k, 24, 12.94, 1.57, 12.94, 1.99, tar)
      facet(k, 24, 12.94, 1.99, 13.12, 1.99, iron)
      facet(k, 24, 13.12, 1.99, 13.23, 1.95, white)
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 12,
          b = ((j + 1) * Math.PI) / 12
        facet(
          k,
          24,
          13.23 + 2.01 * Math.sin(a),
          1.95 * Math.cos(a),
          13.23 + 2.01 * Math.sin(b),
          1.95 * Math.cos(b),
          i % 3 === 0 ? '#dedcd4' : white
        )
      }
    })
  // Small hood at the back of the cap. The fan cradle is absent.
  sheet(
    k,
    [
      [-0.59, 13.24, 2.07],
      [0.59, 13.24, 2.07],
      [0, 14.07, 2.07],
    ],
    white
  )
  for (const s of [-1, 1]) {
    const side: P3[] = [
      [s * 0.59, 13.24, 2.07],
      [s * 0.59, 13.24, 0.37],
      [0, 15.11, 0.37],
      [0, 14.07, 2.07],
    ]
    // Split the twisted roof at its diagonal.
    const [a, b, c, d] = s > 0 ? side : side.reverse()
    sheet(k, [a, b, d], white)
    sheet(k, [b, c, d], white)
  }
}

function rollerMill(k: Kit, datum: number) {
  // The slim porch projects through the middle of the west gable.
  k.box(6.87, 2.46, 3.62, 13.74, 5.88, 7.24, brick)
  k.at(6.87, 0, 3.62, 0, () =>
    pitched(k, {
      w: 6.87,
      d: 3.62,
      eaves: 5.4,
      ridge: 8.8,
      finish: slate,
      wall: brick,
      trim: iron,
      over: 0.22,
      verge: 0.12,
    })
  )
  const frame = { frame: iron, lights: 3, transom: 0.57, lintel: red }
  k.at(0, 0, 3.62, -Math.PI / 2, () => {
    for (const x of [-2.21, 2.21]) for (const y of [0.82, 3.42]) glazed(k, x, y, 1.27, 1.39, frame)
    glazed(k, 0, 5.79, 1.25, 1.43, frame)
    const step = k.scope === 'building' ? 0 : k.ground(-0.23, 3.12) - datum
    k.box(-0.23, 1.13, 1.41, 1.42, 3.22, 2.86, brick)
    k.box(-0.23, 2.78, 1.45, 1.62, 0.12, 3.04, flash)
    k.at(-0.23, step, 2.84, 0, () => {
      glazed(k, 0, 0.045, 1.06, 2.22, { frame: iron, lights: 1, transom: 0.78, sill: '' })
      k.box(0, 0.21, 0.04, 1, 0.33, 0.056, iron)
      k.box(0.34, 1.04, 0.105, 0.034, 0.43, 0.055, white)
    })
    for (const x of [-3.29, 3.29]) k.rod(x, -0.28, 0.09, x, 5.27, 0.09, 0.062, iron, 6)
  })
  // North and south annexes hide the ground-floor bays up to the eaves
  // of each shed. The short southern return is under its own lean-to.
  k.at(0, 0, 7.24, 0, () => {
    for (const x of [1.39, 3.76, 6.11]) glazed(k, x, 3.54, 1.22, 1.19, frame)
  })
  k.at(13.74, 0, 0, Math.PI, () => {
    for (const x of [1.59, 4.22, 6.87, 9.52, 12.15]) glazed(k, x, 4.45, 1.17, 0.55, { frame: iron, lights: 3 })
  })
  k.box(10.75, 1.92, 7.8, 6.49, 4.8, 1.22, brick)
  sheet(
    k,
    [
      [7.4, 4.28, 8.65],
      [14.09, 4.28, 8.65],
      [14.09, 5.41, 7.13],
      [7.4, 5.41, 7.13],
    ],
    slate
  )
  k.box(10.75, 4.24, 8.66, 6.75, 0.15, 0.13, iron)
  for (const s of [-1, 1]) {
    const x = 10.75 + s * 3.245
    const triangle: P3[] = [
      [x, 4.28, 8.59],
      [x, 4.28, 7.13],
      [x, 5.41, 7.13],
    ]
    sheet(k, s > 0 ? triangle : triangle.reverse(), brick)
  }
  k.at(0, 0, 8.41, 0, () => {
    for (const x of [8.71, 10.75, 12.79]) glazed(k, x, 2.02, 1.23, 1.76, frame)
  })
}

const model: BuildingDetail = {
  id: 'w167079857',
  name: 'Chesterton Mill',
  aliases: ["French's Mill"],
  // View over the lower ranges from the public end of French's Road.
  view: [-173.6, -1593.1, -192.95, -1646.55, 10.6],
  wall: brick,
  roof: slate,
  eaves: 5.4,
  roofRise: 3.4,
  mass(k, site) {
    const [x, z] = site.points[14]
    k.at(x, 0, z, -Math.atan2(2.5, 13.5), () => {
      rollerMill(k, foundationLevel(site))
      k.at(16.25, 0, 3.63, 0, () => smock(k))
    })
    return true
  },
}
export default model
