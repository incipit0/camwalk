import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { pave, sheet, type P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Sports pavilion of Corpus Christi College at Leckhampton, on the ground begun in 1939.
// Name and place: map of Leckhampton, 2024.
//   https://www.corpus.cam.ac.uk/sites/default/files/downloads/leckhampton_map2024.pdf
// Seen from above: grey slates, a small gable over the front, a flat dormer behind, roof
// lights at both sides and the tarmac yard. Graduate guide of the college, 2020, page 15.
//   http://corpusmcr.soc.srcf.net/wp-content/uploads/2020/10/Freshers-Guide-2020.pdf
// The pale posts and dark openings of the front: aerial view, April 2025.
//   https://www.rightmove.co.uk/properties/158819777
// Heights: Environment Agency 1 m survey, 11 December 2019.
// Estimated, as no photograph from the ground was found: all doors and windows, the
// number of posts, the depth of the veranda and the finish of the walls.
const wall = 'paintedStock:#e9e5d9',
  white = 'matte:#eceae2',
  slates = 'slate:#7d8790',
  lead = 'metal:#8b9196',
  dark = 'matte:#2f3b36',
  glass = 'glass:#46505a',
  floor = 'pavement:#c4bfb3'
const half = 6.35,
  back = -12.5,
  veranda = -2,
  eaves = 3.1,
  peak = 8.5,
  out = 0.5
const slope = (peak - eaves) / (half + out)
/** Where the front or rear slope reaches a height. */
const forward = (y: number) => out - (y - eaves) / slope,
  behind = (y: number) => back - out + (y - eaves) / slope

/** Window or glazed door in a white frame on a wall that faces +Z. */
function light(k: Kit, x: number, low: number, w: number, h: number, count: number) {
  k.box(x, low + h / 2, 0.02, w + 0.12, h + 0.12, 0.05, white)
  for (let i = 0; i < count; i++)
    k.box(x + ((i + 0.5) / count - 0.5) * w, low + h / 2, 0.045, w / count - 0.07, h - 0.05, 0.02, glass)
}
function door(k: Kit, x: number, w = 0.95) {
  k.box(x, 1.08, 0.02, w + 0.14, 2.2, 0.05, white)
  k.box(x, 1.06, 0.045, w, 2.08, 0.03, dark)
}
function roof(k: Kit) {
  const [l, r, f, b] = [-half - out, half + out, out, back - out]
  // The slopes are a little steeper at the sides than in front and behind.
  const top: P3 = [0, peak, (f + b) / 2]
  const at = (x: number, z: number): P3 => [x, eaves, z]
  for (const [p, q] of [
    [at(l, f), at(r, f)],
    [at(r, f), at(r, b)],
    [at(r, b), at(l, b)],
    [at(l, b), at(l, f)],
  ]) {
    sheet(k, [p, q, top], slates)
    k.rod(p[0], p[1] + 0.03, p[2], ...top, 0.06, lead, 5)
  }
  // One boarded ceiling under the eaves and the veranda, and a white edge round it.
  sheet(
    k,
    [at(l, b), at(r, b), at(r, f), at(l, f)].map(([x, , z]): P3 => [x, eaves - 0.16, z]),
    white
  )
  for (const z of [f, b]) k.box(0, eaves - 0.07, z, r - l, 0.2, 0.05, white)
  for (const x of [l, r]) k.box(x, eaves - 0.07, (f + b) / 2, 0.05, 0.2, f - b, white)
}
/** Small gable over the middle of the front. */
function gablet(k: Kit) {
  const [low, high, ridge, w] = [4.3, 5.4, 6.4, 1.1]
  const z = forward(low)
  sheet(
    k,
    [
      [-w, low, z],
      [w, low, z],
      [w, high, z],
      [0, ridge, z],
      [-w, high, z],
    ],
    white
  )
  k.at(0, 0, z, 0, () => light(k, 0, low + 0.25, 1.1, 0.85, 2))
  for (const s of [-1, 1]) {
    const cheek: P3[] = [
      [s * w, low, z],
      [s * w, high, forward(high)],
      [s * w, high, z],
    ]
    sheet(k, s > 0 ? cheek : cheek.reverse(), slates)
    const eave = high - 0.15,
      x = s * (w + 0.16)
    const pitch: P3[] = [
      [x, eave, z + 0.18],
      [x, eave, forward(eave)],
      [0, ridge, forward(ridge)],
      [0, ridge, z + 0.18],
    ]
    sheet(k, s > 0 ? pitch : pitch.reverse(), slates)
    k.box(
      (s * (w + 0.16)) / 2,
      (eave + ridge) / 2 - 0.06,
      z + 0.17,
      1.72,
      0.16,
      0.05,
      white,
      0,
      0,
      -s * Math.atan2(ridge - eave, w + 0.16)
    )
  }
}
/** Rear wing under a hip of its own. */
function wing(k: Kit) {
  const [l, r, b] = [0.65, 5.95, -15.3],
    low = 2.95,
    m = (l + r) / 2,
    reach = m - l + 0.4,
    high = low + reach * 0.69
  k.box(m, (low - 0.5) / 2, (back + b) / 2, r - l, low + 0.5, back - b, wall)
  const end = b - 0.4 + reach,
    into = behind(high)
  const [a, c, d]: P3[] = [
    [l - 0.4, low, b - 0.4],
    [r + 0.4, low, b - 0.4],
    [m, high, end],
  ]
  sheet(k, [c, a, d], slates)
  sheet(k, [a, [l - 0.4, low, back - out + 0.1], [m, high, into], d], slates)
  sheet(k, [[r + 0.4, low, back - out + 0.1], c, d, [m, high, into]], slates)
  k.box(m, low - 0.07, b - 0.4, r - l + 0.8, 0.16, 0.05, white)
  for (const x of [l - 0.4, r + 0.4]) k.box(x, low - 0.07, (b - 0.4 + back - out) / 2, 0.05, 0.16, 2.7, white)
  k.at(m, 0, b, Math.PI, () => {
    door(k, 1.2, 1.1)
    light(k, -1, 1.6, 1.3, 0.6, 2)
  })
}

const model: BuildingDetail = {
  id: 'w148617103',
  name: 'Corpus Christi Sports Pavilion',
  aliases: ['Leckhampton Sports Pavilion'],
  view: [-1238, 283, -1241.2, 259.4, 3],
  wall,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    const [a, b] = [site.points[7], site.points[0]]
    const middle: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    // X runs along the front from the west, and Z out over the pitch.
    k.at(middle[0], 0, middle[1], yawOf(a, b), () => {
      k.box(0, (eaves - 0.6) / 2, (veranda + back) / 2, 2 * half, eaves + 0.4, veranda - back, wall)
      // Floor of the veranda with its posts and the beam that they carry.
      k.box(0, -0.18, veranda / 2, 2 * half, 0.6, -veranda, floor)
      for (let i = 0; i < 6; i++) {
        const x = (i / 5 - 0.5) * (2 * half - 0.3)
        k.box(x, 1.45, -0.15, 0.16, 2.7, 0.16, white)
      }
      k.box(0, 2.78, -0.15, 2 * half - 0.1, 0.24, 0.12, white)
      k.at(0, 0, veranda, 0, () => {
        k.at(0, 0.12, 0, 0, () => {
          light(k, 0, 0.06, 2.4, 2.15, 4)
          for (const s of [-1, 1]) {
            light(k, s * 2.9, 0.9, 1.9, 1.3, 3)
            door(k, s * 5.1)
          }
        })
      })
      for (const [x, turn] of [
        [-half, -Math.PI / 2],
        [half, Math.PI / 2],
      ])
        k.at(x, 0, (veranda + back) / 2, turn, () => {
          for (const at of [-3.6, -1.2, 1.2, 3.6]) light(k, at, 1.7, 1.2, 0.65, 2)
        })
      k.at(-3.2, 0, back, Math.PI, () => {
        door(k, 1.6)
        light(k, -1, 1.6, 1.5, 0.65, 2)
      })
      roof(k)
      gablet(k)
      wing(k)
      // Flat dormer behind.
      k.box(-1, 5, behind(5.95) - 1.1, 2.6, 1.9, 2.4, 'metal:#5d646a')
      k.box(-1, 5.98, behind(5.95) - 1.15, 2.8, 0.1, 2.6, lead)
      k.at(-1, 0, behind(5.95) - 2.3, Math.PI, () => light(k, 0, 5, 1.8, 0.7, 3))
      // Roof lights in both side slopes.
      const side = Math.atan2(peak - eaves, half + out)
      for (const s of [-1, 1])
        k.box(
          s * 4,
          eaves + (half + out - 4) * Math.tan(side) + 0.03,
          -6.6,
          1.1,
          0.08,
          1.4,
          glass,
          0,
          0,
          -s * side
        )
    })
    if (k.scope !== 'district') return true
    // Yard at the end of the drive, as far as the gym, and a paved strip before the veranda.
    terrain(k, () => {
      const [ux, uz] = [
        (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]),
        (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]),
      ]
      const at = ([x, z]: Vec2): Vec2 => [middle[0] + x * ux - z * uz, middle[1] + x * uz + z * ux]
      const outline: Vec2[] = [
        [-19.4, -10.6],
        [25, -10.6],
        [25, -27],
        [-1.6, -27],
        [-1.6, -20],
        [-19.4, -20],
      ]
      pave(k, outline.map(at), -0.034, 'asphalt:#a19d97')
      const front: Vec2[] = [
        [-7.4, 1.6],
        [7.4, 1.6],
        [7.4, -0.05],
        [-7.4, -0.05],
      ]
      pave(k, front.map(at), -0.03, floor)
    })
    return true
  },
}
export default model
