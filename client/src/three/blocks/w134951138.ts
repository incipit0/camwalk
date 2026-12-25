import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  along,
  apron,
  doorway,
  elevation,
  flank,
  glazing,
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

// 88 Mill Road. A plain white-painted box with a flat roof, a glazed door on
// the splayed corner and a wide window to each road. A low painted brick range
// runs back along Tenison Road. The energy certificate gives 1983–90. Views:
// https://www.geograph.org.uk/photo/6713632 (25 December 2020)
// https://www.geograph.org.uk/photo/7169375 (26 June 2021, corner)
// https://www.geograph.org.uk/photo/7867473 (28 July 2023, Tenison Road side)
// https://www.geograph.org.uk/photo/6544144 (16 February 2019, rear range)
// The hygiene register names a new tenant from November 2025. No photograph
// shows that sign, so the boards are blank.
const high = 6.3,
  low = 3.8
// Scaled from the side windows, which match the one on the front.
const depth = 4.85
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

/** White half-glazed door under a small top light. */
function half(k: Kit, o: Opening) {
  const bar = Math.min(o.head - 0.12, 2.12)
  doorway(k, o.x, o.w, o.head, sashPaint, { transom: bar, kick: 0.72, z: -0.05, glass: 'glass:#56646c' })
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
    const right = along(p[4], p[5], depth),
      left = along(p[2], p[1], depth)
    // Openings on Tenison Road, measured from the splay.
    const wide = opening(-depth / 2 + 1.35, 1.66, 4.42, 5.8, 0.08),
      pair = opening(depth / 2 - 1.42, 0.76, 4.5, 5.72, 0.08),
      shop = opening(-depth / 2 + 1.54, 2.26, 1.0, 3.06, 0.08),
      service = opening(depth / 2 - 1.54, 0.8, 0.03, 2.7, 0.08)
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
      const door = opening(-0.08, 1.16, 0.03, 2.45, 0.12)
      masonry(k, w, base, high, limed, [door], '#cfccc2')
      doorway(k, door.x, door.w, 2.45, '#77797a', {
        leaf: '#3a3c3e',
        transom: 2.45,
        kick: 0.16,
        z: -0.07,
        glass: 'glass:#4b5558',
      })
      rim(w, high)
    })
    flank(k, site, p[4], right, high, high, limed, {
      holes: [wide, pair, shop, service],
      lining: '#cfccc2',
      paint: (w) => {
        casement(k, wide, 3)
        casement(k, pair, 2)
        // Dark shop behind the glass, closed off from the front room.
        room(k, {
          l: shop.x - shop.w / 2 - 0.05,
          r: shop.x + shop.w / 2 + 0.05,
          depth: 0.9,
          head: 3.2,
          tint: '#4f4a44',
          floor: '#5c554b',
        })
        k.box(shop.x, 0.94, -0.32, shop.w, 0.05, 0.5, '#8b7355')
        k.at(shop.x, 0, -0.05, 0, () =>
          glazing(k, shop.w, shop.sill, shop.head, '#3d3a37', { stile: 0.05, rail: 0.05, deep: 0.07 })
        )
        k.box(shop.x, shop.sill - 0.03, 0.02, shop.w + 0.06, 0.06, 0.14, '#dcdad2')
        half(k, service)
        // Trough lights over the two blank boards, and the alarm box.
        k.box(shop.x + 0.2, 3.92, 0.06, 1.5, 0.06, 0.12, '#e3e1da')
        k.box(w / 2 - 0.42, 2.5, 0.05, 0.2, 0.22, 0.09, '#d5a02f')
        k.box(0, 0.1, 0.012, w, 0.36, 0.03, '#2c2d2e')
        rim(w, high)
      },
    })
    flank(k, site, right, left, high, high, limed, { paint: (w) => rim(w, high) })
    flank(k, site, left, p[2], high, high, limed, { paint: (w) => rim(w, high) })
    lid(k, [p[2], p[3], p[4], right, left], high)
    const rear = Math.hypot(p[5][0] - right[0], p[5][1] - right[1]),
      first = opening(-rear / 2 + 0.62, 0.84, 0.03, 2.62, 0.08),
      last = opening(rear / 2 - 0.95, 0.86, 0.03, 2.32, 0.08)
    flank(k, site, right, p[5], low, low, limed, {
      holes: [first, last],
      lining: '#cfccc2',
      paint: (w) => {
        half(k, first)
        half(k, last)
        // Bare brick infill over the far door, and a red tile coping.
        k.box(last.x, 2.58, 0.004, 1.0, 0.3, 0.012, 'stock:#b9b2a0')
        k.box(0, 0.08, 0.012, w, 0.3, 0.03, '#2c2d2e')
        k.box(0, low + 0.04, -0.06, w, 0.07, 0.3, 'stock:#c98a72')
        k.rod(2.2, 3.05, 0.02, 2.2, 3.05, 0.24, 0.02, '#d9d7cf', 6)
        k.box(2.2, 3.03, 0.3, 0.09, 0.09, 0.2, '#e3e1da')
        k.cyl(w / 2 - 0.1, 1.9, 0.06, 0.04, 0.04, 3.7, '#a9a69d', 7)
      },
    })
    flank(k, site, p[5], p[0], low, low, limed, { paint: (w) => rim(w, low) })
    flank(k, site, p[0], p[1], low, low, limed, { paint: (w) => rim(w, low) })
    lid(k, [left, right, p[5], p[0], p[1]], low)
    apron(k, site, p[2], p[3], 'w1530338643', [0, 1.2])
    apron(k, site, p[3], p[4], 'w1530338643')
    apron(k, site, p[4], p[5], 'w143954797', [0.6, 0.6])
    return true
  },
}
export default model
