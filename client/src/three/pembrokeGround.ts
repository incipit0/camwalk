import { terrainHeight } from '@camwalk/shared'
import { collegeLocal, collegePoint, courtPaving, lawn } from './pembrokePlan'
import { drapeTriangle } from './terrainDrape'

type Vec = [number, number, number]
type Face = (a: Vec, b: Vec, c: Vec, colour: string) => void

export function courtLevel(x: number, z: number) {
  return terrainHeight(...collegePoint(x, z))
}

// The connected ranges, arches and photographic panels share one rigid
// frame, anchored at the court end of the lodge. Only the floor follows
// the slope through the gate and up to the chapel.
export const collegeBase = courtLevel(7, 0)

function world(x: number, y: number, z: number): Vec {
  const [u, v] = collegePoint(x, z)
  return [u, y, v]
}
function local([x, y, z]: Vec): Vec {
  const [u, v] = collegeLocal(x, z)
  return [u, y, v]
}

// Work in the survey grid for clipping. Both the visual and collision
// meshes keep the original court-local XZ axes and absolute Y in metres.
export function courtFloor(mode: 'visual' | 'collision', emit: Face) {
  function slab(x: number, z: number, u: number, v: number, y: number, colour: string, sides = false) {
    const face = (a: Vec, b: Vec, c: Vec) => emit(local(a), local(b), local(c), colour)
    const a = world(x, y, z),
      b = world(x, y, v),
      c = world(u, y, v),
      d = world(u, y, z)
    drapeTriangle(a, b, c, face)
    drapeTriangle(a, c, d, face)
    if (!sides) return
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, d],
      [d, a],
    ]) {
      const l: Vec = [p[0], 0, p[2]],
        r: Vec = [q[0], 0, q[2]]
      drapeTriangle(p, l, r, face)
      drapeTriangle(p, r, q, face)
    }
  }
  for (const panel of courtPaving) slab(...panel, 'pavement:#c6bcac')
  const { west, east, north, south, height } = lawn
  if (mode === 'collision') {
    slab(west, north, east, south, height, 'grass:#619545')
    return
  }
  const width = (east - west) / 10
  for (let i = 0; i < 10; i++) {
    slab(
      west + i * width,
      north,
      west + (i + 1) * width,
      south,
      height,
      i % 2 ? 'grass:#679948' : 'grass:#649348'
    )
  }
  for (const x of [west, east]) slab(x - 0.049, north - 0.075, x + 0.049, south + 0.075, 0.096, '#4b4634', true)
  for (const z of [north, south]) slab(west + 0.049, z - 0.049, east - 0.049, z + 0.049, 0.096, '#4b4634', true)
  for (const s of [-1, 1]) {
    const x = 16 + s * 7.12
    slab(x - 5.9735, -3.066, x + 5.9735, -2.114, 0.2055, '#392a27', true)
  }
  // Dark flagstones along the chapel and within the west arcade.
  for (const [x, z, w, d] of [
    [21, 33.76, 27.65, 2.05],
    [5.276, 23.912, 3.439, 23.11],
    [8.936, 17.986, 1.97, 35.07],
    [21.6, -0.074, 27.58, 1.687],
  ])
    slab(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.045, 'pavement:#92816e')
}
