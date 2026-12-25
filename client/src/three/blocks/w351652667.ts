import { quad } from '../regional/churchillGlass'
import { blocksOf, doors, library, lobby } from '../regional/churchillCollegeCentre'
import {
  bay,
  blades,
  blank,
  brick,
  concrete,
  felt,
  lights,
  shell,
  within,
  type Wall,
} from '../regional/churchillCollegeParts'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Wolfson Hall, Churchill College, by Richard Sheppard, Robson and Partners, 1960s.
// Round stair tower, concrete blades, brick piers and the entrance below the covered way:
// "Wolfson Hall, Bracken Library And Bevin Rooms", undated, Geograph 685497, 8 February
// 2008, 3108971, 26 August 2012, and 6067890, 20 February 2019, all on Wikimedia Commons.
// Levels of the hall roof and the tower: Environment Agency 1 m lidar, December 2019.
// Estimated: the north side away from the entrance.
const id = 'w351652667'

/** Rounded end of the stair tower. */
function drum(k: Kit) {
  const [u, v, r, top] = [21.2, -40.82, 2.48, 8.2],
    n = 14
  const at = (i: number): [number, number] => {
    const a = -Math.PI / 2 + (Math.PI * i) / n
    return [u + r * 1.08 * Math.cos(a), v + r * Math.sin(a)]
  }
  let run = 0
  for (let i = 0; i < n; i++) {
    const [a, b] = at(i + 1),
      [c, d] = at(i),
      w = Math.hypot(a - c, b - d)
    // From left to right as seen from outdoors
    const uv = (x: number, y: number): [number, number] => [x, y]
    k.tri([a, -0.3, b], [c, -0.3, d], [c, top, d], brick, [uv(-run - w, -0.3), uv(-run, -0.3), uv(-run, top)])
    k.tri([a, -0.3, b], [c, top, d], [a, top, b], brick, [uv(-run - w, -0.3), uv(-run, top), uv(-run - w, top)])
    k.tri([u, top - 0.02, v], [a, top - 0.02, b], [c, top - 0.02, d], concrete)
    run += w
  }
}

/** Brick piers with two floors of timber lights between them, above the way in. */
function front(k: Kit, wall: Wall, base: number) {
  const { w, top } = wall
  blank(k, wall, base)
  for (const [x, half] of w > 6
    ? [[w * 0.3, 1.5] as const, [w * 0.74, 1.3] as const]
    : [[w / 2, w / 2 - 0.7] as const]) {
    lights(k, x - half, x + half, 4.5, top - 1.5, { pitch: 1.1, z: 0.02 })
    k.box(x, top - 1.1, 0.03, 2 * half + 0.3, 0.7, 0.14, concrete)
    lights(k, x - half, x + half, top - 0.75, top - 0.2, { pitch: 1.1, z: 0.02 })
    quad(k, x - half, x + half, 0.1, 2.9, 0.012, 'glass:#2a3033')
    k.box(x, 3.35, 0.05, 2 * half + 0.3, 0.8, 0.18, concrete)
  }
  if (w > 3) doors(k, w > 6 ? w * 0.3 : w / 2, 0.12)
}

const model: BuildingDetail = {
  id,
  name: 'Wolfson Hall, Churchill College',
  view: [-989.5, -953, -1004, -953.5, 4],
  wall: brick,
  roof: felt,
  eaves: 8.1,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 21) return false
    shell(k, site, library, blocksOf(id), (wall, base) => {
      const { look, side, w, line } = wall
      if (look === 'blades' && side === 'e') blades(k, wall, base)
      else if (look === 'drum' && side === 'e') return
      else if (look === 'bay' && side === 'e' && line > 12) front(k, wall, base)
      else if (look === 'bay' && wall.top < 4) lobby(k, w, base, wall.top)
      else if (look === 'bay' && w > 1.4) bay(k, wall, base, 4)
      else blank(k, wall, base)
    })
    within(k, library, () => drum(k))
    return true
  },
}
export default model
