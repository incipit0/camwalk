import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { boundarySpan } from './boundarySpan'
import { placeGuards } from './places'
import { collegeGuards } from './stEdmundsPlan'
import { studies } from './streetStudies'

// A bay is anchored to the complete mapped segment. The same points
// define the visible vehicle and the independent walking obstacles.
// Positions and occupancy are illustrative, with the drives, trees,
// junctions and a continuous through lane kept clear.
const parking = [...studies].flatMap(([id, data]) => (data.parking ? [[id, data.parking] as const] : []))
const ids = new Set([...parking.map(([id]) => id), 'w134757107'])
const ways = new Map(region.roads.filter((f) => ids.has(f.id)).map((f) => [f.id, f]))
function bay(id: string, i: number, along: number, offset: number) {
  const points = ways.get(id)!.points
  const [x, z] = points[i],
    [u, v] = points[i + 1]
  const d = Math.hypot(u - x, v - z),
    dx = (u - x) / d,
    dz = (v - z) / d
  function at(s: number, r = 0): Vec2 {
    return [x + dx * (along + s) - dz * (offset + r), z + dz * (along + s) + dx * (offset + r)]
  }
  return { at, centre: at(0), yaw: Math.atan2(-dz, dx) }
}

export const parkedCars = parking.flatMap(([way, bays]) =>
  bays.map(([segment, s, r, paint], i) => {
    const { at, centre, yaw } = bay(way, segment, s, r)
    const scale = 1 - (paint % 3) * 0.058
    const height = paint % 2 ? 1.05 : 0.982
    const direction = r > 0 ? -1 : 1
    function part(name: string, a: number, b: number, h: number) {
      const left = direction > 0 ? a : -b,
        right = direction > 0 ? b : -a
      return {
        ...boundarySpan(at(left * scale), at(right * scale), 1.81),
        height: h * height,
        id: way + '-car-' + i + '-' + name,
      }
    }
    return {
      way,
      segment,
      centre,
      yaw: yaw + (direction * Math.PI) / 2,
      paint,
      scale,
      height,
      panels: [
        part('boot', -2.2, -1.69, 1.01),
        part('cabin', -1.69, 0.878, 1.465),
        part('bonnet', 0.878, 2.2, 0.862),
      ],
    }
  })
)

// Three Sheffield stands in the broad apron at the Grafton end of
// Burleigh Street. Leave the centre stand empty.
// https://www.greatercambridgeplanning.org/media/vtzjorw0/grafton-area-masterplan-spd.pdf#page=35
export const burleighStands = [27.54, 28.72, 29.9].map((s, i) => {
  const { at } = bay('w134757107', 0, s, -3.046)
  const bike = i !== 1
  return {
    ...boundarySpan(at(bike ? -0.16 : -0.064), at(bike ? 0.35 : 0.064), bike ? 1.83 : 0.902),
    id: 'w134757107-stand-' + i,
    height: bike ? 1.081 : 0.853,
    bike,
  }
})
// The western places and the college grounds share this list to reach the
// walking grid, the landing checks and the colliders without a separate map import.
export const parkingGuards = [
  ...parkedCars.flatMap((car) => car.panels),
  ...burleighStands,
  ...placeGuards,
  ...collegeGuards,
]
