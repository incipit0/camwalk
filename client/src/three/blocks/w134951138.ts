import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  along,
  apron,
  doorway,
  elevation,
  flank,
  glazing,
  iron,
  limed,
  masonry,
  opening,
  panel,
  pendant,
  room,
  sashPaint,
  type Opening,
} from '../regional/millTenisonShops'
import type { BuildingDetail } from './types'

// 88 Mill Road. A plain white-painted box with a flat roof, a splayed corner
// and one wide window, from views of 2009 and December 2020. The energy
// certificate gives 1983–90. The takeaway on the map has no photographed
// sign, so its board is blank. Depth of the upper floor is an estimate.
// https://www.geograph.org.uk/photo/6713632
// https://www.geograph.org.uk/photo/1632836
const high = 6.3,
  low = 3.8
const frame = '#5d5a55',
  coping = '#c4c2ba',
  felt = 'metal:#77797b'

function lid(k: Kit, ring: Vec2[], y: number) {
  const [a, ...rest] = ring.map(([x, z]): [number, number, number] => [x, y, z])
  for (let i = 1; i < rest.length; i++) k.tri(a, rest[i - 1], rest[i], felt)
}

function casement(k: Kit, o: Opening, lights: number) {
  const z = -o.depth + 0.02
  k.box(o.x, (o.sill + o.head) / 2, z, o.w, o.head - o.sill, 0.03, 'glass:#3d4a57')
  const h = o.head - o.sill
  for (let i = 0; i <= lights; i++)
    k.box(o.x + (i / lights - 0.5) * (o.w - 0.06), (o.sill + o.head) / 2, z + 0.03, 0.065, h, 0.06, sashPaint)
  for (const y of [o.sill + 0.035, o.head - 0.035]) k.box(o.x, y, z + 0.03, o.w, 0.07, 0.06, sashPaint)
  if (lights === 3) k.box(o.x, o.head - 0.38, z + 0.034, o.w / 3, 0.06, 0.06, sashPaint)
  k.box(o.x, o.sill - 0.03, 0.0, o.w + 0.08, 0.06, 0.14, '#dcdad2')
}

const model: BuildingDetail = {
  id: 'w134951138',
  name: '88 Mill Road',
  view: [1332.8, 426, 1328.95, 432.5, 3.2],
  wall: limed,
  roof: felt,
  eaves: high,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    // Two storeys on Mill Road, then one long low room down Tenison Road.
    const right = along(p[4], p[5], 6.2),
      left = along(p[2], p[1], 6.2)
    const rim = (w: number, y: number) => k.box(0, y + 0.02, -0.06, w + 0.12, 0.09, 0.3, coping)
    elevation(k, site, p[2], p[3], (w, base) => {
      const shop = opening(0.12, 3.42, 0.72, 2.92, 0.08),
        upper = opening(-0.86, 1.66, 4.42, 5.62, 0.08)
      masonry(k, w, base, high, limed, [shop, upper], '#cfccc2')
      casement(k, upper, 3)
      room(k, { l: -w / 2 + 0.15, r: w / 2 - 0.05, depth: 2.6, head: 2.95, tint: '#8b8274', floor: '#7f7466' })
      k.box(-0.3, 0.55, -1.9, 3, 1.08, 0.55, '#3b3835')
      k.box(-0.3, 1.11, -1.9, 3.1, 0.05, 0.62, '#b9a686')
      for (const x of [-1.2, 0, 1.2]) {
        k.box(x, 2.2, -2.55, 0.95, 0.55, 0.04, '#26282a')
        for (const y of [2.05, 2.2, 2.35]) panel(k, x, y, -2.525, 0.7, 0.045, '#c9b98f')
        pendant(k, x, -1.4, 2.95, 0.5)
      }
      for (const x of [-1.2, 1.3]) {
        k.box(x, 0.92, -0.42, 0.9, 0.05, 0.4, '#a77c4d')
        k.cyl(x, 0.46, -0.42, 0.03, 0.03, 0.9, '#2f3032', 7)
      }
      k.at(shop.x, 0, -0.05, 0, () =>
        glazing(k, shop.w, shop.sill, shop.head, frame, {
          mullions: [-shop.w / 4, 0, shop.w / 4],
          stile: 0.045,
          rail: 0.05,
          deep: 0.07,
        })
      )
      k.box(shop.x, shop.sill - 0.03, 0.02, shop.w + 0.06, 0.06, 0.14, frame)
      k.box(0.08, 3.42, 0.035, 3.3, 0.5, 0.07, '#d9d7cf')
      k.box(0, 0.12, 0.012, w, 0.4, 0.03, '#2c2d2e')
      k.box(-w / 2 + 0.3, 2.62, 0.05, 0.2, 0.22, 0.09, '#d5a02f')
      rim(w, high)
    })
    elevation(k, site, p[3], p[4], (w, base) => {
      const door = opening(0, 0.98, 0.03, 2.35, 0.12)
      masonry(k, w, base, high, limed, [door], '#cfccc2')
      doorway(k, 0, 0.98, 2.35, frame, { transom: 2.06, kick: 0.3, z: -0.07, glass: 'glass:#4b5558' })
      rim(w, high)
    })
    flank(k, site, p[4], right, high, high, limed, {
      holes: [opening(0.2, 1.2, 4.42, 5.5, 0.08)],
      lining: '#cfccc2',
      paint: (w) => {
        casement(k, opening(0.2, 1.2, 4.42, 5.5, 0.08), 2)
        rim(w, high)
      },
    })
    flank(k, site, right, left, high, high, limed, { paint: (w) => rim(w, high) })
    flank(k, site, left, p[2], high, high, limed, { paint: (w) => rim(w, high) })
    lid(k, [p[2], p[3], p[4], right, left], high)
    const yard = opening(1.9, 0.92, 0.03, 2.12, 0.1),
      small = [-1.9, 0.2].map((x) => opening(x, 0.9, 1.5, 2.35, 0.08))
    flank(k, site, right, p[5], low, low, limed, {
      holes: [yard, ...small],
      lining: '#cfccc2',
      paint: (w) => {
        doorway(k, yard.x, yard.w, 2.12, '#55595b', { leaf: '#666b6d', solid: true, transom: 2.12, z: -0.06 })
        for (const o of small) casement(k, o, 2)
        rim(w, low)
        k.cyl(w / 2 - 0.2, 1.9, 0.06, 0.04, 0.04, 3.7, iron, 7)
      },
    })
    flank(k, site, p[5], p[0], low, low, limed, { paint: (w) => rim(w, low) })
    flank(k, site, p[0], p[1], low, low, limed, { paint: (w) => rim(w, low) })
    lid(k, [left, right, p[5], p[0], p[1]], low)
    apron(k, site, p[2], p[3], 'w1530338643', [0, 1.2])
    apron(k, site, p[3], p[4], 'w1530338643')
    apron(k, site, p[4], p[5], 'w143954797', [0.6, 0])
    return true
  },
}
export default model
