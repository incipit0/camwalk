import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'

// West edges of the two Front Slips. Keep the opening between the polygons
// clear for w161131108 and n1731266534. No deferred geometry imports here.
type Rail = {
  id: string
  tags: Record<string, string>
  points: Vec2[]
  centre: Vec2
  width: number
  yaw: number
  height: number
  gate: number
  north: boolean
}
export const emmanuelRails: Rail[] = []

function run(a: Vec2, b: Vec2, north: boolean, gate = 0) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const length = Math.hypot(dx, dz)
  // Short sections keep coping, pickets and the solid guard on the same
  // ground, even where the pavement turns up towards Emmanuel Street.
  const n = Math.ceil(length / 2.8)
  const width = length / n
  for (let i = 0; i < n; i++) {
    const end = gate === -1 && !i ? -1 : gate === 1 && i === n - 1 ? 1 : 0
    const point = (along: number, street: number): Vec2 => [
      a[0] + (dx * (i / n + along / length) + (dz * (0.14 - street)) / length),
      a[1] + (dz * (i / n + along / length) - (dx * (0.14 - street)) / length),
    ]
    const half = end ? 0.255 : 0.18
    emmanuelRails.push({
      id: 'emmanuel-rail-' + emmanuelRails.length,
      tags: {},
      points: [point(0, half), point(0, -half), point(width, -half), point(width, half)],
      height: 2.06,
      centre: point(width / 2, 0),
      yaw: Math.atan2(-dz, dx),
      width,
      gate: end,
      north,
    })
  }
}
const north = region.grass.find((f) => f.id === 'w161131138')!.points
const south = region.grass.find((f) => f.id === 'w161131135')!.points
const corner = [...north.slice(-3), ...north.slice(0, 3)]
for (let i = 1; i < corner.length; i++) run(corner[i - 1], corner[i], true, i === corner.length - 1 ? 1 : 0)
run(south.at(-1)!, south[0], false, -1)
