import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { eaves, paradeRoof, type Point } from './millParadeRoof'
import { baySections, bevel, face, largeSash, quad, stripe } from './millWillisJoinery'

// Nos. 8, 10 and 12, on the south side opposite Willis Road. The measured
// single sash at 8 contrasts with the two three-light oriels to its east.
// https://democracy.cambridge.gov.uk/documents/s40925/Drawing%20Pack%20December%202017.pdf#page=73
// https://capturingcambridge.org/mill-road-area/mill-road/7-mill-road-waverley-house/
// https://www.zoopla.co.uk/to-rent/details/56546736
const slate = 'slate:#87868b',
  stock = 'stock:#c2b59d',
  lead = '#48454a',
  white = '#eeeadd'

type Shop = {
  number: 8 | 10 | 12
  front: Vec2
  bay: string
  span: number
  dormer: number
}

// Moving the backing a few centimetres under a reveal selects a different
// part of the shared interior panorama. The glazed openings stay fixed.
type Interior = {
  finish: string
  left: number
  door: number
  right: number
}

function stack(k: Kit, [x, y, z]: Point, yaw: number) {
  k.at(x, y, z, yaw, () => {
    k.box(0, 0.102, 0, 0.674, 1.894, 1.346, stock)
    k.box(0, 0.778, 0, 0.755, 0.092, 1.438, stock)
    k.box(0, 1.039, 0, 0.805, 0.143, 1.465, stock)
    k.box(0, 1.126, 0, 0.747, 0.061, 1.416, '#77645b')
    for (const s of [-1.5, -0.5, 0.5, 1.5]) {
      k.cyl(0, 1.339, 0.302 * s, 0.117, 0.117, 0.405, '#a56449', 8)
      k.cyl(0, 1.534, 0.302 * s, 0.134, 0.134, 0.071, '#91583d', 8)
    }
  })
}

function dormer(k: Kit, shop: Shop) {
  const half = shop.dormer / 2,
    timber = shop.number === 10 ? shop.bay : white
  const h = 7.857,
    ridge = 8.552,
    toe = -0.44
  const apex: Point = [0, ridge, 0.133]
  k.at(0, 0, toe, 0, () => {
    face(k, 0, (h + 6.578) / 2, 0, half * 2, h - 6.578, timber)
    k.tri([-half, h, 0], [half, h, 0], [0, ridge, 0], lead)
    k.box(0, 6.655, 0.045, half * 2 + 0.117, 0.118, 0.157, lead)
    for (const s of [-1, 1]) {
      const x = s * half,
        edge = s * (half + 0.097)
      largeSash(k, x * 0.49, 7.254, 0, half - 0.096, 1.177, timber, s === -1 ? 'curtains' : 'clear')
      // Cut each cheek into the common roof slope instead of leaving a
      // rectangular box visible above the slates at the valley.
      k.tri([x, 6.578, 0], [x, h, 0], [x, h, -2.116], slate, [
        [0, 0],
        [0, 1.279],
        [2.116, 1.279],
      ])
      const verge: Point = [edge, h - 0.055, 0.133]
      const valley: Point = [edge, h - 0.055, -2.055],
        back: Point = [0, ridge, -3.34]
      const run = Math.hypot(edge, ridge - h + 0.055)
      k.tri(apex, verge, valley, slate, [
        [0, 0],
        [run, 0],
        [run, 2.188],
      ])
      k.tri(apex, valley, back, slate, [
        [0, 0],
        [run, 2.188],
        [0, 3.473],
      ])
      k.box(
        edge / 2,
        (ridge + h - 0.055) / 2,
        0.119,
        run + 0.058,
        0.11,
        0.097,
        timber,
        0,
        0,
        -s * Math.atan2(ridge - h + 0.055, Math.abs(edge))
      )
      stripe(k, 0, h + 0.026, x * 0.53, h + 0.307, 0.043, 0.081, timber)
      face(k, x * 0.965, 7.271, 0.046, 0.082, 1.209, timber)
    }
    face(k, 0, h + 0.297, 0.063, 0.072, 0.623, timber)
    face(k, 0, h - 0.011, 0.076, 2 * half, 0.083, timber)
    k.box(0, ridge + 0.016, -1.607, 0.085, 0.059, 3.495, lead)
    k.box(0, ridge + 0.089, 0.084, 0.049, 0.226, 0.064, lead)
    for (const s of [-1, 1])
      k.tri([0, ridge + 0.294, 0.089], [s * 0.059, ridge + 0.184, 0.08], [0, ridge + 0.124, 0.089], lead)
  })
}

function oriel(k: Kit, shop: Shop) {
  const half = shop.span / 2,
    run = shop.number === 8 ? 0.481 : 0.414,
    depth = 0.623
  const paint = shop.bay,
    bay = baySections(k, half, run, depth)
  const bonnet = shop.number === 10,
    head = bonnet ? 5.684 : 5.79
  // Swept convex apron, fine bead below the lights and stepped architrave.
  bay.close(3.466, -0.223, paint)
  bay.sweep(3.466, -0.223, 3.508, -0.109, paint)
  bay.sweep(3.508, -0.109, 3.601, -0.034, paint)
  bay.sweep(3.601, -0.034, 3.694, 0, paint)
  bay.sweep(3.694, 0, 3.731, 0.041, paint)
  bay.sweep(3.731, 0.041, 3.776, 0.041, paint)
  bay.sweep(3.776, 0.041, 3.783, 0, lead)
  bay.sweep(3.783, 0, head, 0, paint)
  bay.each((w, side) => {
    const count = side || shop.number === 8 ? 1 : 3,
      pitch = (w - 0.084) / count
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * pitch
      const curtains = shop.number === 10 ? 'blind' : side || i === 1 ? 'curtains' : 'clear'
      largeSash(
        k,
        x,
        (3.783 + head) / 2,
        0.007,
        pitch - 0.024,
        head - 3.861,
        paint,
        curtains,
        shop.number === 8 ? 0.023 : -0.068
      )
    }
    for (const s of [-1, 1]) face(k, s * (w / 2 - 0.049), (3.783 + head) / 2, 0.046, 0.056, head - 3.789, paint)
  })
  bay.sweep(head, 0, head + 0.092, 0.041, paint)
  bay.sweep(head + 0.092, 0.041, head + 0.123, 0.052, lead)
  bay.sweep(head + 0.123, 0.052, head + 0.181, 0.073, paint)
  const top = head + 0.181
  if (bonnet) {
    const a = bay.corner(-1, top, 0.073),
      b = bay.corner(1, top, 0.073)
    const l: Point = [-half + 0.145, 6.218, 0],
      r: Point = [half - 0.145, 6.218, 0]
    quad(k, a, b, r, l, slate)
    for (const s of [-1, 1]) {
      const start = s === -1 ? a : b,
        end = s === -1 ? l : r
      k.tri(start, bay.edge(s, top, 0.073), end, slate)
      quad(
        k,
        [start[0] - 0.032, top + 0.015, 0.696],
        [start[0] + 0.032, top + 0.015, 0.696],
        [end[0] + 0.032, 6.233, 0],
        [end[0] - 0.032, 6.233, 0],
        '#9b968b'
      )
    }
    // The small roof light is west of the dark dormer.
    k.box(1.654, 7.572, -1.914, 0.921, 0.083, 0.71, lead, 0.535)
    quad(
      k,
      [1.255, 7.478, -1.628],
      [2.053, 7.478, -1.628],
      [2.053, 7.783, -2.142],
      [1.255, 7.783, -2.142],
      'glass:#a2abae'
    )
    face(k, 0, 6.255, 0.123, shop.span - 0.223, 0.097, lead)
  } else {
    bay.sweep(top, 0.073, 6.085, 0.097, paint)
    bay.sweep(6.085, 0.097, 6.124, 0.113, lead)
    bay.close(6.124, 0.113, lead)
  }
}

// Retain the two service doors already mapped on the wide rear walls.
// No openings on party walls or additional doors in the return at No. 12.
function service(k: Kit, w: number, number: Shop['number']) {
  const hasServiceDoor = number !== 12
  k.box(0, 6.321, 0.052, w, 0.136, 0.193, lead)
  k.cyl(w / 2 - 0.186, 3.146, 0.089, 0.05, 0.05, 6.336, lead, 8)
  for (const s of hasServiceDoor ? [-1, 1] : [0]) {
    const x = s * w * 0.22
    largeSash(k, x, 4.62, 0.016, 1.1, 1.43, white, s > 0 ? 'blind' : 'clear')
    k.box(x, 3.862, 0.062, 1.24, 0.101, 0.185, '#b9ad9a')
    face(k, x, 5.404, 0.059, 1.283, 0.123, '#91755c')
  }
  for (const y of [1.098, 3.289, 5.834]) face(k, w / 2 - 0.186, y, 0.145, 0.147, 0.048, lead)
  if (hasServiceDoor) {
    face(k, 0, 1.029, 0.071, 1.035, 2.18, '#554d47')
    bevel(k, 0, 1.047, 0.118, 1.066, 2.175, 0.063, 0.043, '#938878')
    face(k, 0, 1.617, 0.084, 0.787, 0.656, 'glass:#5d6868')
    face(k, 0, 0.693, 0.085, 0.728, 0.778, '#47413e')
    bevel(k, 0, 0.693, 0.098, 0.756, 0.811, 0.031, 0.012, '#71645a')
    face(k, 0, 2.197, 0.085, 1.339, 0.144, '#91755c')
    face(k, 0.337, 1.018, 0.093, 0.118, 0.048, '#b6aa99')
  }
}

export function willisShop(
  shop: Shop,
  paint: (k: Kit, w: number) => void
): Pick<BuildingDetail, 'wall' | 'roof' | 'roofRise' | 'eaves' | 'extra' | 'facade'> {
  return {
    wall: stock,
    roof: slate,
    roofRise: 0,
    eaves,
    extra: paradeRoof(shop.front, stock, slate, shop.number === 10 ? undefined : stack),
    facade(k, { a, b, w }) {
      if (near(a, ...shop.front)) {
        k.box(0, 6.23, 0.039, w, 0.159, 0.139, shop.number === 8 ? 'brick:#a65d47' : stock)
        k.box(0, 6.377, 0.061, w, 0.135, 0.245, lead)
        for (const y of [6.179, 6.298]) face(k, 0, y, 0.112, w, 0.029, '#5d5046')
        const pipe = 0.091 - w / 2
        k.cyl(pipe, 4.865, 0.098, 0.049, 0.049, 2.994, lead, 8)
        for (const y of [3.679, 5.996]) face(k, pipe, y, 0.155, 0.131, 0.075, '#343236')
        dormer(k, shop)
        oriel(k, shop)
        paint(k, w)
      } else if (b[0] > a[0] && b[1] > a[1] && (w > 3 || near(a, 1076.4, 296.9))) service(k, w, shop.number)
      return true
    },
  }
}

// Separate side entrances sit under the shop cornices. All three are
// panelled, but the field colours, proportions and fanlights differ.
export function privateDoor(k: Kit, x: number, w: number, paint: string, shadow: string) {
  face(k, x, 1.349, 0.031, w + 0.107, 2.8, shadow)
  face(k, x, 1.076, 0.053, w, 2.239, paint)
  face(k, x, 2.447, 0.061, w - 0.074, 0.499, 'glass:#51494a')
  for (const s of [-1, 1]) {
    const u = x + s * w * 0.222
    for (const [y, h] of [
      [0.513, 0.708],
      [1.423, 0.762],
      [1.994, 0.252],
    ]) {
      face(k, u, y, 0.069, w * 0.363, h, shadow)
      bevel(k, u, y, 0.086, w * 0.348, h - 0.019, 0.034, 0.014, shadow)
      face(k, u, y, 0.078, w * 0.348 - 0.068, h - 0.086, paint)
    }
    k.box(x + s * (w / 2 + 0.009), 1.349, 0.077, 0.071, 2.8, 0.156, paint)
  }
  face(k, x, 2.184, 0.095, w, 0.078, paint)
  face(k, x, 0.961, 0.092, w * 0.359, 0.075, '#b59156')
  face(k, x, 0.972, 0.099, w * 0.294, 0.024, '#573f2a')
  k.box(x + w * 0.328, 1.116, 0.1, 0.06, 0.103, 0.069, '#b59156')
}

export function post(k: Kit, x: number, timber: string, cap: string, depth: number) {
  k.box(x, 1.361, depth / 2, 0.219, 2.831, depth, timber)
  k.box(x, 0.283, depth / 2 + 0.012, 0.256, 0.668, depth + 0.035, timber)
  bevel(k, x, 0.344, depth + 0.052, 0.182, 0.424, 0.021, 0.012, timber)
  for (const s of [-1, 0, 1]) face(k, x + s * 0.052, 1.617, depth + 0.006, 0.014, 1.886, '#bdb7ad')
  k.box(x, 3.101, depth / 2 + 0.029, 0.239, 0.669, depth + 0.152, cap)
  k.box(x, 2.735, depth - 0.014, 0.158, 0.306, 0.154, cap, -0.34)
  for (const y of [2.845, 3.398]) k.box(x, y, depth / 2 + 0.054, 0.269, 0.069, depth + 0.169, cap)
  k.tri([x - 0.124, 3.422, depth + 0.111], [x + 0.124, 3.422, depth + 0.111], [x, 3.59, depth + 0.111], cap)
  for (const s of [-1, 1]) k.box(x + s * 0.063, 3.504, depth + 0.028, 0.208, 0.04, 0.221, cap, 0, 0, -s * 0.915)
  bevel(k, x, 3.219, depth + 0.123, 0.158, 0.306, 0.021, 0.014, cap)
  k.box(x, 2.591, depth + 0.029, 0.136, 0.069, 0.144, cap)
}

export function shopDoor(k: Kit, x: number, w: number, timber: string, room: Interior, bottom: number) {
  face(k, x, 1.35, 0.061, w, 2.8, timber)
  const mid = (bottom + 2.133) / 2
  k.box(x + room.door, mid, 0.079, w - 0.118, 2.133 - bottom, 0.013, room.finish)
  bevel(k, x, mid, 0.122, w - 0.1, 2.18 - bottom, 0.032, 0.031, timber)
  face(k, x, 2.457, 0.073, w - 0.133, 0.435, 'glass:#514d48')
  k.box(x, 0.047, 0.124, w - 0.067, 0.08, 0.156, '#8d8175')
  k.box(x - w * 0.357, 1.107, 0.144, 0.032, 0.321, 0.067, '#bc9760')
  if (bottom > 0.4) {
    bevel(k, x, 0.239, 0.091, w - 0.256, 0.229, 0.038, 0.026, timber)
    face(k, x, 0.443, 0.101, w * 0.333, 0.074, '#aa8653')
    face(k, x, 0.445, 0.106, w * 0.284, 0.021, '#584734')
  }
}

// Place the room backplane against the surveyed wall and the physical
// display in front. The visible plate and the entrance return are separate
// from the stock so the sill and contents have depth from either pavement.
export function display(
  k: Kit,
  side: number,
  a: number,
  b: number,
  sill: number,
  depth: number,
  timber: string,
  base: string,
  room: Interior,
  glazedReturn: boolean
) {
  const x = (a + b) / 2,
    w = b - a,
    top = 2.744,
    mid = (top + sill) / 2
  k.box(x + (side < 0 ? room.left : room.right), mid, 0.025, w, top - sill, 0.031, room.finish)
  k.box(x, (sill - 0.054) / 2, depth / 2, w, sill + 0.054, depth, base)
  k.box(x, sill, depth / 2 + 0.008, w + 0.031, 0.077, depth + 0.083, timber)
  k.box(x, mid, depth - 0.016, w - 0.066, top - sill, 0.012, 'plateGlass:#acb5b2')
  for (const s of [-1, 1]) {
    const d = glazedReturn && s !== side ? 0.047 : depth + 0.012
    k.box(x + s * (w / 2 - 0.019), mid, depth + 0.006 - d / 2, 0.06, top - sill, d, timber)
  }
  k.box(x, top, depth / 2, w, 0.074, depth + 0.02, timber)
  if (glazedReturn) {
    const cheek = x - side * (w / 2 - 0.017)
    face(k, cheek, mid, 0.047, 0.068, top - sill, timber)
    k.at(cheek, 0, (depth + 0.058) / 2, (-side * Math.PI) / 2, () => {
      k.box(-side * 0.023, mid, 0.003, depth - 0.078, top - sill - 0.079, 0.019, room.finish)
      k.box(-side * 0.021, mid, 0.018, depth - 0.095, top - sill - 0.102, 0.01, 'plateGlass:#a7adaf')
    })
  }
  return x
}
