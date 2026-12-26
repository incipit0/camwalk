import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel } from '../wallPanel'
import { ashlar, brick, casement, elevation, steel } from './hillsCollege'
import { glazedEntrance } from './shopDisplays'
import type { BuildingDetail } from './types'

// Cambridge City Council's Hills Road appraisal (2012), section on the college
// and lodge. The steps on w346038948 locate bay 8 of the east elevation.
// https://www.greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf
// https://www.cambridge2000.com/cambridge2000/html/0008/P8292242.html (29 August 2000)
// The quadrangle, projecting cants and later reception follow the December
// 2026 OSM extract. Ridge breaks behind the frontage and glazing are estimates.
const eaves = 7.5
const tiles = 'slate:#a3634c'
const clay = '#8c4b37'

// Each range has its own ridge over the common deck. Its ends are vertical
// triangles with UVs measured along the return, including the court side.
function range(k: Kit, w: number, deep: number, rise: number, crest = false) {
  const half = deep / 2,
    top = eaves + rise
  for (const sign of [-1, 1]) {
    const x = (sign * w) / 2
    k.tri([x, eaves, -half - sign * half], [x, top, -half], [x, eaves, -half + sign * half], brick, [
      [0, eaves],
      [half, top],
      [deep, eaves],
    ])
    const angle = sign * Math.atan2(rise, half)
    k.box(
      0,
      eaves + rise / 2,
      -half + (sign * half) / 2,
      w + 0.18,
      0.115,
      Math.hypot(half, rise) + 0.15,
      tiles,
      angle
    )
  }
  k.box(0, top + 0.035, -half, w + 0.17, 0.14, 0.22, clay)
  if (crest) {
    const count = Math.floor(w / 0.42)
    for (let i = 0; i < count; i++)
      k.box(w * ((i + 0.5) / count - 0.5), top + 0.16, -half, 0.17, 0.15, 0.082, clay)
    k.box(0, top + 0.235, -half, w, 0.045, 0.083, clay)
  }
}

// The two triangular stone-edged pediments stand forward of the tiles.
// A pair of spherical finials terminates each horizontal band.
function pediment(k: Kit) {
  const half = 2.39,
    rise = 2.14,
    top = eaves + rise
  k.tri([-half, eaves, 0.18], [half, eaves, 0.18], [0, top, 0.18], brick)
  k.box(0, eaves - 0.04, 0.13, half * 2 + 0.31, 0.2, 0.37, ashlar)
  k.box(0, eaves + 0.3, 0.181, half * 1.73, 0.104, 0.094, ashlar)
  for (const sign of [-1, 1]) {
    const x = sign * half
    k.box(
      x / 2,
      eaves + rise / 2,
      0.13,
      Math.hypot(half, rise) + 0.2,
      0.17,
      0.46,
      ashlar,
      0,
      0,
      -sign * Math.atan2(rise, half)
    )
    k.box(x, eaves + 0.17, 0.14, 0.27, 0.38, 0.32, ashlar)
    k.ball(x, eaves + 0.47, 0.14, 0.177, 0.177, 0.177, ashlar)
  }
  k.box(0, eaves + 0.94, 0.19, 0.62, 0.77, 0.09, ashlar)
  panel(k, 0, eaves + 0.94, 0.245, 0.34, 0.55, '#74483a')
}

// Historic raised entrance with a radial stained transom under the arch.
function entrance(k: Kit) {
  const timber = '#63392a'
  for (let i = 0; i < 6; i++) {
    const top = (i + 1) * 0.1275
    k.box(0, (top - 0.12) / 2, 1.677 - i * 0.307, 3.16, top + 0.12, 0.316, 'stone:#bfae97')
  }
  k.box(0, 1.93, 0.047, 2.38, 2.34, 0.14, '#352a23')
  for (const side of [-1, 1]) {
    k.box(side * 0.967, 1.933, 0.119, 0.31, 2.34, 0.139, ashlar)
    const x = side * 0.404
    k.box(x, 1.91, 0.123, 0.79, 2.25, 0.097, timber)
    panel(k, x, 2.44, 0.179, 0.627, 0.91, 'glass:#6d8586')
    for (const dx of [-0.151, 0.151]) {
      k.box(x + dx, 1.37, 0.172, 0.267, 0.79, 0.042, '#80523b')
      panel(k, x + dx, 2.44, 0.183, 0.034, 0.91, '#d5b580')
    }
    k.box(side * 0.125, 1.81, 0.228, 0.046, 0.31, 0.065, 'metal:#ba9761')
    k.box(side * 1.41, 1.61, 0.317, 0.388, 3.25, 0.65, brick)
    k.box(side * 1.41, 1.32, 0.765, 0.418, 1.15, 0.41, brick)
    k.cyl(side * 1.41, 2.41, 0.765, 0.17, 0.187, 1.16, ashlar)
    for (const y of [1.862, 2.991]) k.box(side * 1.41, y, 0.765, 0.511, 0.15, 0.514, ashlar)
    k.box(side * 1.41, 3.118, 0.397, 0.58, 0.24, 1.32, ashlar)
  }
  k.box(0, 3.29, 0.48, 3.53, 0.16, 1.417, ashlar)
  k.box(0, 3.397, 0.49, 3.59, 0.062, 1.44, steel)
  const spring = 3.43
  for (let i = 0; i < 14; i++) {
    const arc = (j: number, r: number): [number, number, number] => [
      r * Math.cos((j * Math.PI) / 14),
      spring + r * Math.sin((j * Math.PI) / 14),
      0.079,
    ]
    const a = arc(i, 1.067),
      b = arc(i + 1, 1.067)
    k.tri([0, spring, 0.079], a, b, i % 4 === 1 ? 'glass:#a2814e' : 'glass:#477168')
    k.tri(a, arc(i, 1.287), arc(i + 1, 1.287), clay)
    k.tri(a, arc(i + 1, 1.287), b, clay)
    k.rod(0, spring, 0.093, a[0], a[1], 0.093, 0.016, '#4c3429', 4)
  }
}

const model: BuildingDetail = {
  id: 'r2201037',
  name: 'Hills Road Sixth Form College',
  aliases: [
    'HRSFC',
    'Hills Road Assembly Hall',
    'The Robinson Theatre',
    'Robinson Theatre',
    'Linda Sinclair Building',
    'Margaret Ingram Guidance Centre',
  ],
  // West footway on Hills Road. Keep out of the private entrance drive.
  view: [1289.85, 1728.9, 1274.4, 1744.3, 4.56],
  eaves,
  roofRise: 0,
  wall: brick,
  roof: 'metal:#77716b',
  // The guidance centre w1323451306 lies *inside* the school relation.
  // Follow its other three sides with the inner wall to expose its own
  // pitched roof and avoid two skins on its court face (vertices 8–13).
  shell(site) {
    const court = site.holes![0]
    const behind: Vec2[] = [
      [1261, 1762.2],
      [1260.6, 1762.4],
      [1261, 1763.5],
      [1262.6, 1762.9],
      [1263.7, 1765.9],
      [1258.2, 1768],
      [1257.9, 1767.2],
      [1228.3, 1778.4],
      [1226.8, 1774.4],
      [1228.8, 1773.6],
    ]
    return { ...site, holes: [[...court.slice(0, 19), ...behind, ...court.slice(23)]] }
  },
  // Keep the built-in shell and triangulated deck around the court. The
  // openings below are addressed by edge number, including the inside ring.
  facade: () => true,
  extra(k, { points: p, holes }) {
    elevation(k, p, 23, (w) => range(k, w, 15.2, 4.8, true), 32)
    elevation(k, p, 33, (w) => range(k, w, 10.1, 3.15), 45)
    elevation(k, p, 47, (w) => range(k, w, 11.13, 3.52), 52)
    elevation(k, p, 52, (w) => range(k, w, 13.95, 2.43))
    elevation(k, p, 60, (w) => range(k, w, 19.71, 1.39))
    // The two three-bay sections of 1903. Below the casements are small
    // basement lights. Only the north pediment shelters an entrance.
    for (const edge of [23, 31]) {
      elevation(k, p, edge, (w) => {
        k.box(0, 0.94, 0.055, w, 0.17, 0.21, ashlar)
        k.box(0, 4.23, 0.039, w, 0.178, 0.151, ashlar)
        k.box(0, 7.388, 0.039, w, 0.178, 0.215, ashlar)
        for (const side of [-1, 1]) {
          const x = side * w * 0.326
          casement(k, x, 0.476, 1.5, 0.51, 3)
          casement(k, x, 2.603, 2.17, 2.27, 3, true)
          casement(k, x, 5.891, 2.17, 2.27, 3, true)
          k.box(side * 2.317, 3.61, 0.072, 0.282, 7.42, 0.197, brick)
          k.cyl(side * (w / 2 - 0.216), 3.61, 0.12, 0.055, 0.055, 7.5, steel, 7)
        }
        if (edge === 31) entrance(k)
        else {
          casement(k, 0, 0.476, 1.89, 0.51, 4)
          casement(k, 0, 2.603, 2.822, 2.27, 4, true)
        }
        casement(k, 0, 5.98, 2.822, 2.106, 4, true)
        pediment(k)
      })
    }
    // The mapped splays belong to the 1924 infill and the 1997 link.
    for (const edge of [24, 25, 26, 27, 28, 29, 30, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43]) {
      elevation(k, p, edge, (w) => {
        const large = w > 2.12
        k.box(0, 7.44, 0.034, w + 0.08, 0.17, 0.23, ashlar)
        k.box(0, 4.132, 0.031, w + 0.058, 0.132, 0.134, ashlar)
        if (edge === 38) k.at(0.223, 0, 0, 0, () => glazedEntrance(k, 2.72, 3.31, steel, true))
        else casement(k, 0, 2.58, w * (large ? 0.706 : 0.52), 2.22, large ? 3 : 1, true)
        casement(k, 0, 5.86, w * (large ? 0.706 : 0.52), 2.22, large ? 3 : 1, true)
      })
    }
    // Return classrooms, north range and inner walls. The assembly hall,
    // guidance centre and workshop party walls have no openings.
    // OSM w346038951 and w346038952 mark private links through the
    // school. Align closed doors with both ends of each line. The
    // teaching ranges and inner court stay separate from the street.
    function classrooms(ring: typeof p, rows: [number, number, number?, number?][]) {
      for (const [edge, count, door, shift = 0] of rows)
        elevation(k, ring, edge, (w) => {
          k.box(0, 7.41, 0.038, w, 0.18, 0.18, steel)
          const width = Math.min(2.24, (w / count) * 0.67)
          for (let i = 0; i < count; i++) {
            const x = w * ((i + 0.5) / count - 0.5)
            if (i === door)
              k.at(x + shift, 0, 0, 0, () => glazedEntrance(k, Math.min(width, 1.93), 2.73, steel, true))
            else casement(k, x, 1.958, width, 1.933, 3)
            casement(k, x, 5.742, width, 2.09, 3)
          }
        })
    }
    classrooms(p, [
      [0, 5],
      [7, 2],
      [9, 4],
      [11, 2],
      [22, 2],
      [32, 1],
      [44, 2],
      [45, 2],
      [47, 2],
      [49, 9],
      [51, 5, 3],
      [52, 4],
      [53, 2],
      [54, 5, 2, -0.732],
      [55, 3],
      [57, 1],
      [59, 5],
      [60, 4],
    ])
    if (holes?.[0])
      classrooms(holes[0], [
        [1, 7, 3],
        [5, 2],
        [6, 1, 0, -0.603],
        [8, 1],
        [9, 1],
        [10, 1],
        [13, 2],
        [15, 1],
        [17, 5, 1],
        [23, 2],
        [25, 2],
        [27, 6, 3, -0.195],
      ])
  },
}
export default model
