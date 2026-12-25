import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  along,
  brick,
  concrete,
  doors,
  face,
  felt,
  light,
  lining,
  pierced,
  timber,
  umber,
  type Hole,
} from '../regional/lasdunHall'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Kitchen and service block of the Fitzwilliam College Hall, Denys Lasdun, 1960 to 1963.
// Roof levels, glass roof and the two-storey block: Environment Agency lidar,
// December 2019. Its west front: Dr John R A Cleaver's view on the architects' page.
// The survey puts the block 2 to 4 m further north-west than the map. It stands
// here on the mapped west wall, which includes a strip 1.5 m wide of w37915847.
// Estimated: all openings on the north and east, and the plant on the roof.
// https://www.cullinanstudio.com/projectfitzwilliam-college
const low = 3,
  top = 7.2,
  floor = 2.4,
  band = 2.88
const pale = 'paintedStock:#e6e0cf',
  glass = 'glass:#435253',
  steel = 'metal:#a3a8a8'

function fascia(k: Kit, from: number, to: number) {
  k.box((from + to) / 2, low - 0.12, 0, to - from, 0.42, 0.16, concrete)
}

/** Two tall storeys of brick piers and timber slots. X runs from the north. */
function serviceBlock(k: Kit, west: number) {
  const slots: Hole[] = [
    [west + 2, band + 0.05, 1.1, top - band],
    [west + 5.15, 0.15, 1.25, floor - 0.15],
    [west + 5.15, band + 0.05, 1.25, top - band],
    [west + 8.5, 0.15, 1.3, floor - 0.15],
    [west + 8.5, band + 0.05, 1.3, top - band],
  ]
  pierced(k, [west, west + 9.8], [-0.4, floor], slots, brick)
  face(k, west, west + 9.8, floor, band, 0.012, pale)
  pierced(k, [west, west + 9.8], [band, top], slots, brick)
  for (const [x, y, w, h] of slots) {
    lining(k, [x, y, w, h], 0.4, brick)
    if (y < 1) {
      light(k, [x, y, w, h], -0.38, { rails: [0.85], glass })
      continue
    }
    // Metal panels close the head of each upper slot and the strip below its light.
    const head = 5.5
    light(k, [x, y + 0.32, w, head - y - 0.32], -0.38, { rails: [1.2], glass })
    face(k, x, x + w, y, y + 0.32, -0.36, umber)
    face(k, x, x + w, head, top - 0.12, -0.34, umber)
    for (const s of [0.5, 1])
      k.box(x + w * s - 0.02, (head + top) / 2, -0.33, 0.03, top - head - 0.12, 0.05, umber)
  }
  for (const [a, b] of [
    [0, 2],
    [3.1, 5.15],
    [6.4, 8.5],
  ])
    k.box(west + (a + b) / 2, top + 0.04, -0.17, b - a + 0.04, 0.1, 0.42, 'matte:#6e5148')
  k.box(west + 3, 1.3, 0.012, 1, 0.34, 0.03, 'plaster:#cfc4a6')
}

/** Hipped glass roof on a low kerb, about its own centre. */
function glassRoof(k: Kit) {
  const [w, d, from, high] = [4.5, 3.5, 3.34, 4.7]
  k.box(0, 3.16, 0, 2 * w + 0.2, 0.36, 2 * d + 0.2, concrete)
  const ridge = 1.1
  const at = (s: number, t: number, y: number): P3 => [s, y, t]
  const pane = 'glass:#93a9ab'
  for (const s of [-1, 1]) {
    k.at(0, 0, 0, s > 0 ? 0 : Math.PI, () => {
      sheet(k, [at(-w, d, from), at(w, d, from), at(ridge, 0, high), at(-ridge, 0, high)], pane)
      sheet(k, [at(w, d, from), at(w, -d, from), at(ridge, 0, high)], pane)
      for (const x of [-3, -1.5, 0, 1.5, 3]) {
        // A bar beyond the ridge ends on the hip.
        const t = Math.abs(x) > ridge ? (Math.abs(x) - ridge) / (w - ridge) : 0
        k.rod(x, from, d, x, high - t * (high - from), d * t, 0.035, '#dcdcd4', 4)
      }
      for (const z of [-1.7, 0, 1.7]) {
        const t = Math.abs(z) / d
        k.rod(w, from, z, ridge + (w - ridge) * t, high - t * (high - from), z, 0.035, '#dcdcd4', 4)
      }
      for (const z of [-d, d]) k.rod(w, from, z, ridge, high, 0, 0.05, '#dcdcd4', 4)
    })
  }
  k.box(0, high, 0, 2 * ridge + 0.1, 0.1, 0.16, '#dcdcd4')
}

const model: BuildingDetail = {
  id: 'w155187231',
  name: 'Kitchen, Fitzwilliam College',
  partOf: 'w155187234',
  view: [-797.5, -1308, -783, -1297.5, 4],
  wall: brick,
  eaves: low,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    const level = foundationLevel(site),
      ground = (x: number) => (k.scope === 'building' ? 0 : k.ground(x, 0.3) - level),
      [east, north, corner, , yard, south] = site.points
    along(k, yard, south, (w) => {
      const west = w - 9.8,
        door: Hole = [2.2, ground(3.2), 2, 2.15]
      pierced(k, [0, west], [-0.4, low], [door], brick)
      lining(k, door, 0.25, brick)
      doors(k, door, -0.25, timber, 'glass:#4b4440', true)
      fascia(k, 0, west - 0.02)
      serviceBlock(k, west)
      // The other sides of the block stand over the low roof.
      for (const [x, yaw, width] of [
        [west, -Math.PI / 2, 8],
        [w, Math.PI, 9.8],
      ])
        k.at(x, 0, -8, yaw, () => {
          const slots: Hole[] = [2, 5.4].map((s) => [s, band + 0.8, 0.9, top - band - 0.8])
          pierced(k, [0, width], [low - 0.05, top], slots, brick)
          for (const slot of slots) {
            lining(k, slot, 0.3, brick)
            light(k, slot, -0.3, { rails: [1.4], glass })
          }
          k.box(width / 2, top + 0.04, -0.17, width, 0.1, 0.42, 'matte:#6e5148')
        })
      sheet(
        k,
        [
          [west, top - 0.12, -8],
          [west, top - 0.12, -0.3],
          [w, top - 0.12, -0.3],
          [w, top - 0.12, -8],
        ],
        felt
      )
    })
    along(k, east, north, (w) => {
      const door: Hole = [3, ground(4), 2, 2.15],
        strip: Hole = [6.4, 1.5, 5.4, 0.8]
      pierced(k, [0, w], [-0.4, low], [door, strip], brick)
      lining(k, door, 0.2, brick)
      doors(k, door, -0.2, timber, 'glass:#4b4440', true)
      lining(k, strip, 0.14, brick)
      light(k, strip, -0.14, { posts: [1.35, 2.7, 4.05], glass })
      fascia(k, 0, w + 0.08)
    })
    along(k, north, corner, (w) => {
      const strip: Hole = [2, 1.6, 3.6, 0.7],
        door: Hole = [8.5, ground(9), 1.1, 2.1]
      pierced(k, [0, w], [-0.4, low], [strip, door], brick)
      lining(k, strip, 0.14, brick)
      light(k, strip, -0.14, { posts: [1.2, 2.4], glass })
      lining(k, door, 0.12, brick)
      light(k, door, -0.12, { glass: 'matte:#5b2f22', bar: 0.1 })
      fascia(k, 0, w)
    })
    along(k, corner, site.points[3], (w) => {
      face(k, 0, w, -0.4, low, 0, brick)
      fascia(k, 0, w)
    })
    // X follows the wall that the kitchen shares with the Hall, from its west end.
    along(k, south, east, (w) => {
      const roof = (l: number, r: number, back: number, front: number) =>
        sheet(
          k,
          [
            [l, low, back],
            [l, low, front],
            [r, low, front],
            [r, low, back],
          ],
          felt
        )
      roof(0, 9.1, -15.95, 0)
      roof(9.1, w, -13.9, 0)
      k.at(14.55, 0, -6, 0, () => glassRoof(k))
      k.box(11.4, 3.5, -11.4, 1.6, 1, 1.2, steel)
      k.box(20.8, 3.35, -10.9, 2.2, 0.7, 1.1, steel)
      k.cyl(11.2, 3.7, -4.5, 0.22, 0.22, 1.4, steel, 10)
    })
    return true
  },
}
export default model
