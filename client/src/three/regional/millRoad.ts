import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { roadWidth } from '../streetPlan'

// The terrace on the south side of Mill Road is one run of slate roofs,
// with an oriel climbing through the eaves into each projecting gable.
// The aerial and the street photograph are on p.4 of the March 2025 statement.
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=4
const eaves = 6.36,
  ridge = 9.34,
  brick = 'stock:#ead19b',
  slate = 'slate:#848285',
  oak = '#30282a',
  frame = '#f3eee1',
  render = 'plaster:#e2d4b8'

type Point = [number, number, number]

// The photograph shows continuous paving to the shop doors. All five sites
// face the same straight section of Mill Road. Project each party line onto
// the back of the existing 1.88 m footway, so both shops use the same seam
// even where the frontage splays away from the road at the optician's.
const street = region.roads.find((f) => f.id === 'w1530338643')
function shopPaving(k: Kit, a: Point, b: Point) {
  if (!street) return
  const index = street.points.findIndex((p) => near(p, 1384.3, 463.6))
  if (index < 0 || !street.points[index + 1]) return
  const [x, z] = street.points[index],
    [u, v] = street.points[index + 1]
  const length = Math.hypot(u - x, v - z)
  const nx = (z - v) / length,
    nz = (u - x) / length
  const edge = roadWidth(street) / 2 + 1.88
  const y = -0.037,
    finish = 'pavement:#cbc5b9'
  function join([px, , pz]: Point): Point {
    const gap = (px - x) * nx + (pz - z) * nz - edge
    return [px - gap * nx, y, pz - gap * nz]
  }
  const left: Point = [a[0], y, a[2]],
    right: Point = [b[0], y, b[2]]
  const outer = join(a)
  k.tri(left, outer, right, finish)
  k.tri(right, outer, join(b), finish)
}

// Use the actual party walls for the rake of the main roof. Each pair of
// neighbours shares both ends of the rake, even at the splay by No. 92A.
function rake(start: Vec2, end: Vec2): [Point, Point, Point] {
  // 98A breaks the party wall at its rear return. Use that same vertex
  // from 96A too, avoiding a 4 cm sliver between the two back slopes.
  const [x, z] = start
  const [u, v] = near(start, 1447.6, 511.1) ? [1442, 519.9] : end
  const scale = 4.23 / Math.hypot(u - x, v - z)
  const dx = (u - x) * scale,
    dz = (v - z) * scale
  return [
    [x, eaves, z],
    [x + dx, ridge, z + dz],
    [x + 2 * dx, eaves, z + 2 * dz],
  ]
}

function oriel(k: Kit, pale: boolean) {
  const infill = pale ? render : 'plaster:#bda380'
  // Projecting box with glazed cheeks, four front lights and a separate
  // transom to the lower floor. The side walls die into the main slope.
  k.box(0, 5.98, 0.258, 2.45, 4.98, 0.69, infill)
  k.box(0, 7.32, -1.12, 2.44, 2.32, 2.33, infill)
  for (const [y, h] of [
    [4.87, 1.96],
    [7.58, 1.38],
  ]) {
    k.box(0, y, 0.62, 2.48, h, 0.103, frame)
    k.box(0, y, 0.683, 2.32, h - 0.16, 0.04, 'glass:#95aab5')
    for (const i of [-1, 0, 1]) k.box(i * 0.587, y, 0.727, 0.065, h - 0.1, 0.057, frame)
    if (y < eaves) k.box(0, y + 0.441, 0.737, 2.37, 0.074, 0.068, frame)
    for (const s of [-1, 1]) {
      k.box(1.233 * s, y, 0.29, 0.047, h, 0.69, frame)
      k.box(1.266 * s, y, 0.29, 0.028, h - 0.16, 0.471, 'glass:#869799')
      if (y < eaves) k.box(1.289 * s, y + 0.441, 0.29, 0.025, 0.067, 0.555, frame)
    }
    k.box(0, y - h / 2, 0.349, 2.643, 0.084, 0.88, frame)
  }
  for (const y of [3.51, 5.9, 6.82, 8.36]) k.box(0, y, 0.314, 2.58, 0.105, 0.78, oak)
  for (let j = -2; j <= 2; j++) {
    k.box(j * 0.606, 3.715, 0.633, 0.077, 0.31, 0.092, oak)
    if (j % 2 === 0) k.box(j * 0.606, 6.355, 0.633, 0.077, 0.887, 0.092, oak)
  }
  k.tri([-1.23, 8.35, 0.606], [1.23, 8.35, 0.606], [0, 9.54, 0.606], infill)
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) k.box(s * 0.6, 6.36, 0.643, 1.385, 0.082, 0.078, oak, 0, 0, 0.608 * d)
    k.box(s * 0.315, 8.67, 0.642, 0.832, 0.091, 0.085, oak, 0, 0, 0.75 * s)
    // Pitched dormer cheeks and bargeboards, capped with a ridge finial.
    k.box(s * 0.705, 8.945, -1.56, 2.04, 0.134, 4.89, slate, 0, 0, -s * 0.77)
    k.box(s * 0.705, 8.905, 0.901, 2.08, 0.174, 0.115, oak, 0, 0, -s * 0.77)
  }
  k.box(0, 8.937, 0.655, 0.112, 1.158, 0.115, oak)
  k.cyl(0, 9.735, 0.79, 0.043, 0.114, 0.35, 'brick:#aa6244', 7)
}

export function millRoadShop(
  front: Vec2,
  shop: (k: Kit, w: number) => void,
  bays: number,
  pale = true
): Pick<BuildingDetail, 'wall' | 'roof' | 'eaves' | 'roofRise' | 'extra' | 'facade'> {
  return {
    wall: brick,
    roof: slate,
    eaves,
    roofRise: 0,
    extra(k, { points }) {
      const i = points.findIndex((p) => near(p, ...front))
      if (i < 0) return
      const [a, b, c] = rake(points[i], points.at(i - 1)!)
      const [d, e, f] = rake(points[(i + 1) % points.length], points[(i + 2) % points.length])
      shopPaving(k, a, d)
      k.tri(a, d, b, slate)
      k.tri(b, d, e, slate)
      k.tri(b, e, c, slate)
      k.tri(c, e, f, slate)
      k.rod(...b, ...e, 0.094, '#736863')
      // The two outer ends meet a different roof profile next door.
      if (near(front, 1437.9, 505.1)) k.tri(d, f, e, brick)
      if (near(front, 1462.6, 520.6)) k.tri(a, b, c, brick)
    },
    facade(k, { a, b, w }) {
      if (!near(a, ...front)) {
        // Blank party walls, with small service windows only on rear returns.
        if (b[0] > a[0] && b[1] > a[1] && w > 3) {
          for (const s of [-1, 1]) {
            k.box(s * w * 0.22, 4.61, 0.032, 1.067, 1.54, 0.092, 'sash:#ddd6bf')
            k.box(s * w * 0.22, 3.809, 0.07, 1.296, 0.094, 0.204, 'stone:#c8b99f')
          }
          k.box(0, 1.089, 0.037, 1.1, 2.23, 0.08, oak)
        }
        return true
      }
      for (const y of [3.94, 5.57, 6.16]) k.box(0, y, 0.019, w, 0.119, 0.064, 'brick:#a8654e')
      k.box(0, eaves, 0.04, w, 0.127, 0.237, 'metal:#484145')
      k.cyl(0.078 - w / 2, 4.913, 0.106, 0.049, 0.049, 2.84, 'metal:#484145', 7)
      for (let j = 0; j < bays; j++) k.at(w * ((j + 0.5) / bays - 0.5), 0, 0, 0, () => oriel(k, pale))
      shop(k, w)
      return true
    },
  }
}

// Fascia, mouldings, pilasters and stall riser of the traditional shopfronts.
export function shopFrame(k: Kit, w: number, paint: string) {
  k.box(0, 1.69, 0.033, w - 0.027, 3.5, 0.082, paint)
  k.box(0, 3.131, 0.163, w - 0.087, 0.584, 0.204, paint)
  for (const y of [2.83, 3.434]) k.box(0, y, 0.191, w - 0.019, 0.088, 0.393, paint)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.114)
    k.box(x, 1.628, 0.152, 0.205, 3.29, 0.219, paint)
    k.box(x, 3.206, 0.257, 0.223, 0.678, 0.328, paint)
    k.box(x, 0.325, 0.188, 0.216, 0.708, 0.226, paint)
    for (const y of [2.768, 3.48]) k.box(x, y, 0.239, 0.274, 0.131, 0.444, paint)
  }
}
