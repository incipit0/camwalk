import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { boundarySpan } from './boundarySpan'

// A bay is anchored to the complete mapped segment. The same points
// define the visible vehicle and the independent walking obstacles.
// Positions and occupancy are illustrative, with the drives, trees,
// junctions and a continuous through lane kept clear.
// https://www.theedkins.co.uk/jo/gwydir/tour.htm
// https://www.classics.cam.ac.uk/museum/visit-us/access
// https://www.geograph.org.uk/photo/5011540
type Bay = [segment: number, along: number, offset: number, paint: number]
const parking: Record<string, Bay[]> = {
  w1113762764: [
    [1, 11.7, 1.9, 5],
    [1, 32.1, -1.91, 1],
    [1, 38.35, -1.899, 2],
    [1, 62.28, 1.91, 6],
    [1, 74.4, 1.87, 0],
    [1, 80.04, 1.91, 4],
    [2, 17.34, -1.92, 3],
    [2, 34.67, -1.897, 2],
  ],
  w1590428804: [
    [1, 25.7, -1.86, 4],
    [1, 31.55, -1.907, 3],
    [1, 47.3, -1.92, 0],
    [1, 64.81, -1.939, 6],
    [1, 70.55, -1.9, 2],
    [2, 15.81, -1.91, 1],
    [2, 33.17, -1.918, 4],
  ],
}

const ids = new Set([...Object.keys(parking), 'w134757107'])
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

export const parkedCars = Object.entries(parking).flatMap(([way, bays]) =>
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
export const parkingGuards = [...parkedCars.flatMap((car) => car.panels), ...burleighStands]
