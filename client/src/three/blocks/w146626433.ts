import type { Kit } from '../kit'
import { ridgeTile, smallPanes, tile, white } from '../regional/kettlesYard'
import { arc } from '../regional/stGilesMasonry'
import { slope, surveyFrame, type Plan, type Wall } from '../regional/surveyFrame'
import { masonry, opening, sheet, type Point } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The former No 8, Kettle’s Yard: one storey and an attic under a steep
// tiled mansard between the House and the galleries. Its rendered gable
// closes the visitor yard and a brick gable looks over the green.
// https://historicengland.org.uk/listing/the-list/list-entry/1126115
// https://www.geograph.org.uk/photo/5679728 (yard gable, 14 February 2018)
// https://www.geograph.org.uk/photo/5905716 (yard gable, 23 August 2018)
// https://cambridge2000.com/cambridge2000/html/0002/P2260173.html (south gable, February 2000)
const orange = 'stock:#d3a184',
  buff = 'stock:#cdb898',
  render = 'plaster:#d2c3a1',
  lining = '#a58e78'
const eaves = 3,
  kink = 4.72,
  ridge = 6.2,
  inset = 0.42
// The plan follows the west wall from the yard (u -5.9) to the green.
const north = -5.9,
  south = 3.8,
  left = -0.15,
  right = 2.65,
  axis = (left + right) / 2
const sides = [-1, 1]

function gable(k: Kit, w: number, tint: string) {
  const p: Point[] = [
    [-w / 2, eaves, 0],
    [w / 2, eaves, 0],
    [w / 2 - inset, kink, 0],
    [0, ridge, 0],
    [-w / 2 + inset, kink, 0],
  ]
  for (let i = 2; i < p.length; i++) k.tri(p[0], p[i - 1], p[i], tint)
}

// Tall round-headed window with radiating bars, in a ring of gauged brick.
function fanlight(k: Kit, sill: number, spring: number, r: number) {
  const curve = arc(r, r, 6),
    outer = arc(r + 0.19, r + 0.19, 6)
  const h = spring - sill
  k.box(0, sill + h / 2, 0.02, 2 * r, h, 0.06, 'glass:#4d5a60')
  for (let i = 1; i < curve.length; i++) {
    const [a, b] = curve[i - 1],
      [c, d] = curve[i],
      [p, q] = outer[i - 1],
      [s, t] = outer[i]
    k.tri([0, spring, 0.05], [c, spring + d, 0.05], [a, spring + b, 0.05], 'glass:#4d5a60')
    sheet(
      k,
      [a, spring + b, 0.035],
      [c, spring + d, 0.035],
      [s, spring + t, 0.035],
      [p, spring + q, 0.035],
      orange
    )
    k.rod(a, spring + b, 0.06, c, spring + d, 0.06, 0.035, white, 6)
  }
  for (const s of sides) k.box(s * (r - 0.01), sill + h / 2, 0.06, 0.07, h, 0.07, white)
  for (const y of [sill, sill + h / 3, sill + (2 * h) / 3, spring]) k.box(0, y, 0.06, 2 * r, 0.05, 0.06, white)
  for (const x of [-r / 3, r / 3]) k.box(x, sill + h / 2, 0.06, 0.026, h, 0.04, white)
  for (const a of [0.8, Math.PI / 2, Math.PI - 0.8])
    k.rod(
      0.36 * r * Math.cos(a),
      spring + 0.36 * r * Math.sin(a),
      0.06,
      r * Math.cos(a),
      spring + r * Math.sin(a),
      0.06,
      0.014,
      white,
      5
    )
  const inner = arc(0.36 * r, 0.36 * r, 3)
  for (let i = 1; i < inner.length; i++)
    k.rod(
      inner[i - 1][0],
      spring + inner[i - 1][1],
      0.06,
      inner[i][0],
      spring + inner[i][1],
      0.06,
      0.014,
      white,
      5
    )
  k.box(0, sill - 0.07, 0.07, 2 * r + 0.24, 0.09, 0.18, white)
}

// The House reaches across the lane at first-floor level. Iron gates stand
// under both ends of the bridge, so the lane stays closed to the walk. No
// clear photograph was found, so the bridge and gates are estimates.
function bridge(k: Kit, put: Wall) {
  const low = 3.05,
    high = 5.46,
    a = -4.4,
    b = -0.35,
    far = -1.24
  put(
    [b, far],
    [b, left + 0.3],
    (w) => {
      masonry(k, w, low, high, buff, [], lining)
      smallPanes(k, -0.1, 4.35, 0.02, 0.92, 1.2, 2, 2, 3)
      k.box(0, low, 0.02, w, 0.18, 0.12, '#4a3d31')
    },
    low
  )
  put(
    [a, left + 0.3],
    [a, far],
    (w) => {
      masonry(k, w, low, high, buff, [], lining)
      k.box(0, low, 0.02, w, 0.18, 0.12, '#4a3d31')
    },
    low
  )
  k.box((a + b) / 2, low - 0.03, 0.6, b - a, 0.08, 1.1, '#54473a')
  k.box((a + b) / 2, high + 0.04, 0.55, b - a + 0.3, 0.1, 1.5, 'metal:#8d9498')
  for (const [from, to] of [
    [
      [b, far],
      [b, left],
    ],
    [
      [a, left],
      [a, far],
    ],
  ] as [Plan, Plan][])
    put(from, to, (w, _base, grade) => {
      const foot = grade(0)
      for (const y of [foot + 0.16, foot + 1.15, foot + 2.05])
        k.box(0, y, -0.12, w - 0.04, 0.045, 0.03, '#202224')
      for (let i = 0; i <= 8; i++)
        k.box(-w / 2 + 0.04 + (i * (w - 0.08)) / 8, foot + 1.1, -0.12, 0.02, 2, 0.02, '#202224')
    })
}

const model: BuildingDetail = {
  id: 'w146626433',
  name: 'Kettle’s Yard Cottage',
  partOf: 'w146626435',
  view: [-224.4, -773.9, -226.8, -768.9, 3],
  wall: buff,
  roof: tile,
  roofRise: 0,
  mass(k, site) {
    surveyFrame(k, site, 7, (put) => {
      put([north, right], [north, left], (w, base, grade) => {
        const sill = Math.max(1.15, grade(0) + 0.95)
        const o = opening(-0.05, 1.16, sill, sill + 1.2, 0.09)
        masonry(k, w, base, eaves, orange, [o], lining)
        smallPanes(k, o.x, sill + 0.6, -0.05, o.w, 1.2, 3, 1, 3)
        k.box(o.x, sill - 0.05, 0.05, o.w + 0.14, 0.08, 0.22, white)
        for (const s of sides) {
          const x = o.x + s * 0.88
          k.box(x, sill + 0.6, 0.04, 0.5, 1.2, 0.045, '#eeebe2')
          for (let i = 0; i < 4; i++)
            k.box(x - 0.19 + i * 0.125, sill + 0.6, 0.064, 0.012, 1.14, 0.006, '#c9c6bb')
        }
        // Pale render stands a little in front of the brick underbuild.
        k.at(0, 0, 0.05, 0, () => {
          gable(k, w, render)
          smallPanes(k, 0.05, 4.14, 0.01, 0.98, 0.92, 2, 2, 3)
          k.box(0.05, 3.65, 0.05, 1.1, 0.07, 0.17, white)
        })
        k.box(0, eaves, 0.03, w + 0.04, 0.05, 0.12, '#8b7f69')
      })
      put([south, left], [south, right], (w, base) => {
        masonry(k, w, base, eaves, buff, [], lining)
        gable(k, w, buff)
        fanlight(k, 2.35, 3.98, 0.42)
      })
      put([north, left], [south, left], (w, base) => {
        masonry(k, w, base, eaves, buff, [], lining)
        k.box(0, eaves - 0.05, 0.17, w, 0.1, 0.12, '#2c2a28')
      })
      put([south, right], [north, right], (w, base) => masonry(k, w, base, eaves, buff, [], lining))
      for (const [d, s] of [
        [left, 1],
        [right, -1],
      ]) {
        const z = (v: number) => -(d + s * v)
        slope(k, north - 0.13, south + 0.1, [z(-0.16), eaves - 0.12], [z(inset), kink], tile, 0.1)
        slope(k, north - 0.13, south + 0.1, [z(inset - 0.08), kink - 0.05], [-axis, ridge + 0.05], tile, 0.1)
        // The white flashing at the change of pitch shows from the green.
        k.box((north + south) / 2, kink - 0.1, z(inset - 0.1), south - north, 0.12, 0.05, white)
      }
      bridge(k, put)
      k.box((north + south) / 2, ridge + 0.06, -axis, south - north + 0.24, 0.12, 0.22, ridgeTile)
    })
    return true
  },
}
export default model
