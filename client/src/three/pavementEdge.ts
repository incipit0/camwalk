import type { Kit } from './kit'
import { infill } from './terrainMesh'

type Point = [number, number, number]
type Painter = Pick<Kit, 'tri'> & Partial<Pick<Kit, 'groundWall'>>

// The outer grass lies 15 mm below the centre’s stone infill. Continue
// the rear face of the paving into both, including on a dropped ramp.
const toe = ([x, , z]: Point): Point => [x, infill.grass - 0.005, z]

export function pavementEdge(k: Painter, a: Point, b: Point, material = 'stone:#8d887c') {
  const p = toe(a)
  const q = toe(b)
  if (k.groundWall) k.groundWall(a, p, q, b, material)
  else {
    k.tri(a, p, q, material)
    k.tri(a, q, b, material)
  }
}
