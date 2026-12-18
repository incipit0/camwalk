import type { Vec2 } from '../../geo'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Cheddars Lane pumping station (1894). The Museum gives the 175 ft height,
// four lifts of 35 ft 6 in and a six-foot clear opening. The five intermediate
// hoops, contrasting brick courses, slotted neck and two points on the coping
// follow Steve Crammond's November 2018 panorama south-east of the station.
// https://www.museumoftechnology.com/the-chimney
// https://www.greatercambridgeplanning.org/media/ovqnizjj/cd240b-heritage-assessment-part-2.pdf#page=1
// https://historicengland.org.uk/listing/the-list/list-entry/1006896
// https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDqjbv9TA&heading=322&pitch=45&fov=15
const brick = 'stock:#ebe5d8',
  fired = 'brick:#e7ae87',
  soot = 'stock:#958a82',
  iron = 'metal:#493e38',
  edge = 'metal:#28272a'
type Level = [height: number, scale: number, facing: string]

function centre(points: Vec2[]): Vec2 {
  return points.reduce<Vec2>(([x, z], [u, v]) => [x + u / points.length, z + v / points.length], [0, 0])
}

// The surrounding mapped building (w115606600) hides the square pedestal.
// Keep the buried transition inside the mapped octagon. Each level specifies
// the finish of the preceding strip, including the bevels on the iron straps.
function profile(h: number) {
  const throat = h - 5.34,
    plinth = throat - 4 * 35.5 * 0.3048,
    radius = (y: number) => 1 - (0.335 * (y - plinth)) / (throat - plinth)
  const levels: Level[] = [
    [0, 1, brick],
    [plinth, 1, brick],
  ]
  for (let i = 1; i < 6; i++) {
    const y = plinth + ((throat - plinth) * i) / 6,
      r = radius(y)
    levels.push(
      [y - 0.315, radius(y - 0.315), i === 5 ? 'stock:#c8c0b6' : brick],
      [y - 0.046, r, i % 2 ? 'stock:#b8ada2' : fired],
      [y - 0.023, r + 0.022, edge],
      [y + 0.062, r + 0.022, iron],
      [y + 0.086, r, edge]
    )
  }
  levels.push(
    [throat, 0.665, soot],
    [throat + 0.112, 0.704, 'brick:#89604b'],
    [throat + 0.216, 0.726, edge],
    [throat + 0.437, 0.726, iron],
    [throat + 0.475, 0.673, edge],
    [throat + 0.956, 0.658, 'brick:#b58975'],
    [throat + 1.047, 0.649, soot],
    [h - 2.642, 0.649, 'stock:#d6cbb4'],
    [h - 2.543, 0.682, soot],
    [h - 2.423, 0.706, iron],
    [h - 1.696, 0.737, fired],
    [h - 1.597, 0.783, 'brick:#a66b56'],
    [h - 1.444, 0.783, iron],
    [h - 1.306, 0.798, fired],
    [h - 0.959, 0.808, 'brick:#d69b7e'],
    [h - 0.855, 0.829, 'brick:#855442'],
    [h - 0.721, 0.829, edge],
    [h - 0.648, 0.681, soot],
    [h - 0.223, 0.681, 'brick:#926753'],
    [h - 0.17, 0.713, iron],
    [h, 0.713, edge],
    [h, 0.488, soot],
    [h - 0.059, 0.458, edge]
  )
  return levels
}

const model: BuildingDetail = {
  id: 'w115607786',
  name: 'Cheddars Lane chimney',
  aliases: ['Pumping station chimney', 'Museum of Technology chimney'],
  view: [1732.1, -1017.2, 1762.6, -988.3, 21],
  wall: brick,
  roofRise: 0,
  roof: 'metal:#292521',
  shell(f) {
    const [x, z] = centre(f.points)
    return { ...f, points: f.points.map(([u, v]): Vec2 => [x + (u - x) * 0.46, z + (v - z) * 0.46]) }
  },
  facade: () => true,
  extra(k, f, h) {
    const [x, z] = centre(f.points),
      levels = profile(h)
    f.points.forEach((a, i) => {
      const b = f.points[(i + 1) % f.points.length],
        width = length(a, b)
      const point = ([u, v]: Vec2, y: number, scale: number): [number, number, number] => [
        x + (u - x) * scale,
        y,
        z + (v - z) * scale,
      ]
      // Close every arris at the same vertex. Use metres along the slope for
      // the courses, even at the horizontal returns under the overhanging cap.
      let offset = 0
      for (let j = 1; j < levels.length; j++) {
        const [y, r] = levels[j - 1],
          [top, s, finish] = levels[j],
          p = point(a, y, r),
          q = point(b, y, r),
          u = point(a, top, s),
          v = point(b, top, s),
          next = offset + Math.hypot(top - y, 1.85 * (s - r)),
          half = 0.5 * width * r,
          end = 0.5 * width * s
        k.tri(p, q, v, finish, [
          [-half, offset],
          [half, offset],
          [end, next],
        ])
        k.tri(p, v, u, finish, [
          [-half, offset],
          [end, next],
          [-end, next],
        ])
        offset = next
      }
      // Interleaved dark ribs on the pale neck. The support runs of the
      // opposing roof conductors end behind the projecting courses.
      const [u, , v] = point([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0, 0.649)
      k.at(u, h - 3.47, v, yawOf(a, b), () => {
        for (const step of [-1, 0, 1]) {
          const side = width * step * 0.19
          k.box(side, 0, 0.024, 0.089, 1.664, 0.076, 'stock:#645851')
        }
        if (i === 2 || i === 6) k.box(0, 3.42, 0.15, 0.036, 1.772, 0.036, iron)
      })
    })
  },
}
export default model
