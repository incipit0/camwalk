import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { near } from '../blocks/regionalDetails'
import { type Kit, terrain } from '../kit'
import { roadWidth } from '../streetPlan'
import { shopRoof, type Point } from './millParadeRoof'

// The terrace on the south side of Mill Road is one run of slate roofs,
// with an oriel climbing through the eaves into each projecting gable.
// The aerial and the street photograph are on p.4 of the March 2025 statement.
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=4
export const eaves = 6.36,
  slate = 'slate:#848285'
const brick = 'stock:#ead19b'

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

const pitch = { eaves, ridge: 9.34, run: 4.23, slate, radius: 0.094, cap: '#736863' }

export function millRoadRoof(k: Kit, points: Vec2[], front: Vec2) {
  const roof = shopRoof(k, points, front, pitch)
  if (!roof) return
  const { a, b, c, d, e, f } = roof
  terrain(k, () => shopPaving(k, a, d))
  // The two outer ends meet a different roof profile next door.
  if (near(front, 1437.9, 505.1)) k.tri(d, f, e, brick)
  if (near(front, 1462.6, 520.6)) k.tri(a, b, c, brick)
}
