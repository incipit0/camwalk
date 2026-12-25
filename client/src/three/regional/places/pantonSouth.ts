import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { pier, railings } from '../hillsVillas'
import { black, gault, stone } from '../pantonSouthParts'
import type { Place } from '../placePainters'
import { boardFence, gardenWall, pave, shrub } from '../placeParts'
import { alma, church, gates, leaves, tables, tableYaw, yard } from './plans/pantonSouth'

// Yard of the Panton Arms, forecourt of the church on Panton Street and the board
// and sign of The Alma, whose building is described with the houses of Russell Court.
// Yard with its iron gates, dark paving, red bench tables and lime tree, spring
// 2022: https://www.thepantonarms.co.uk/
// Church wall, gate and planting, October 2025:
// https://www.myprimitivemethodists.org.uk/content/chapels/cambridgeshire/a-g-cambridgeshire/cambridge-panton-street-primitive-methodist-chapel
// The Alma, 2017: https://pintsandpubs.wordpress.com/2017/02/20/cambridge-pubs-alma/
// Estimated: the walls round the south and east of the yard, the width of the
// gates, the places of the tables, and the depth of the church forecourt.
const wood = 'matte:#8f4a34'

/** Tall iron post with a ball. */
function post(k: Kit, [x, z]: Vec2) {
  terrain(k, () => {
    k.box(x, 1.12, z, 0.15, 2.5, 0.15, black)
    k.cyl(x, 2.44, z, 0.13, 0.13, 0.08, black, 8)
    k.ball(x, 2.58, z, 0.09, 0.11, 0.09, black)
  })
}
function table(k: Kit, [x, z]: Vec2) {
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0.02, z, tableYaw, () => {
      k.box(0, 0.73, 0, 1.75, 0.05, 0.7, wood)
      for (const v of [-0.62, 0.62]) k.box(0, 0.44, v, 1.75, 0.05, 0.25, wood)
      for (const u of [-0.62, 0.62]) {
        k.box(u, 0.38, 0, 0.05, 0.08, 1.4, wood)
        for (const s of [-1, 1]) k.box(u, 0.35, s * 0.38, 0.05, 0.86, 0.09, wood, s * -0.62)
      }
    })
  )
}

/** Dark board across the front with lanterns above it, and a sign to both directions of the street. */
function almaBoard(k: Kit) {
  const [a, b] = alma,
    board = '#26282a',
    ink = '#e8e2cc'
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, 2.95, 0.09, 11.8, 0.5, 0.16, 'matte:' + board)
      k.box(0, 3.23, 0.14, 12, 0.07, 0.3, 'matte:' + board)
      const style = { weight: 700, height: 0.66, border: false, tracking: 0.06 }
      k.sign(1.6, 2.95, 0.175, 3.2, 0.42, 'THE ALMA', board, ink, 0, style)
      for (const x of [-4.6, -0.6, 4.6]) {
        k.rod(x, 3.3, 0.1, x, 3.5, 0.42, 0.018, black, 5)
        k.cyl(x, 3.32, 0.42, 0.13, 0.08, 0.32, 'glass:#a9b7ae', 6)
        k.cyl(x, 3.53, 0.42, 0.02, 0.16, 0.12, black, 6)
      }
      k.rod(1.75, 5.1, 0, 1.75, 5.1, 0.95, 0.025, black, 5)
      k.box(1.75, 4.5, 0.55, 0.06, 1, 0.75, 'enamel:' + board)
      for (const s of [-1, 1])
        k.sign(1.75 + s * 0.036, 4.5, 0.55, 0.66, 0.34, 'THE ALMA', board, ink, (s * Math.PI) / 2, {
          weight: 700,
          height: 0.5,
          border: false,
        })
    })
  )
}

const link = (side: number, near: number, far: number): Vec2[] => {
  const at = ([x, z]: Vec2, out: number): Vec2 => [x + 0.208 * side * out, z + 0.978 * side * out]
  return [at([489.1, 839.4], near), at([489.1, 839.4], far), at([495.4, 838.1], far), at([495.4, 838.1], near)]
}

/** Yard between the modern rows north of Norwich Street, open to the street. Its tarmac is an estimate. */
const mews: Vec2[] = [
  [533.9, 914.4],
  [544.9, 911.9],
  [546.8, 922.1],
  [548.1, 929.5],
  [548.1, 930.2],
  [536, 932.1],
  [534.1, 922.7],
  [535.4, 922.4],
]

const place: Place = {
  *paint(k) {
    pave(k, yard, -0.016, 'setts:#8b8a86')
    pave(k, mews, -0.03, 'asphalt:#c6c1b7')
    // Tarmac and flags beside the short cycle path into Coronation Street
    for (const side of [-1, 1]) {
      pave(k, link(side, 1.3, 3), -0.034, 'asphalt:#c6c1b7')
      pave(k, link(side, 3, 4.45), -0.03, 'flags:#cfc6b5')
    }
    yield
    for (const [a, b] of [
      [gates.post, gates.hinges[0]],
      [gates.hinges[0], leaves[0]],
      [gates.hinges[1], leaves[1]],
    ])
      railings(k, a, b, 2, { pitch: 0.14, posts: 3 })
    for (const at of [gates.post, ...gates.hinges]) post(k, at)
    yield
    gardenWall(k, [gates.hinges[1], gates.corner, [512.1, 856.4]], 1.85, gault)
    boardFence(k, [yard[4], yard[5], yard[6]], 1.8)
    for (const at of tables) table(k, at)
    yield

    // Church
    const [south, north] = church.gate
    pave(k, [[504.2, 920.55], south, north, [503.8, 918.25]], -0.016, 'flags:#cfc6b5')
    for (const line of [...church.wall, church.north]) gardenWall(k, line, 0.85, gault, stone, 0.24)
    const yaw = yawOf(south, north)
    for (const at of church.gate) pier(k, at, yaw, 0.42, 1.15, gault, stone)
    for (const [a, b] of [
      [south, [510.62, 919.5]],
      [north, [510.2, 917.15]],
    ] as [Vec2, Vec2][])
      railings(k, a, b, 1, { pitch: 0.14, posts: 3 })
    yield
    // Notice board, blank because its text could not be read
    terrain(k, () =>
      k.at(509.2, 0, 921.3, yaw, () => {
        for (const x of [-0.85, 0.85]) k.box(x, 0.85, 0, 0.08, 1.8, 0.08, 'metal:#8d9292')
        k.box(0, 1.2, 0.02, 1.7, 0.85, 0.09, 'metal:#8d9292')
        k.box(0, 1.2, 0.07, 1.54, 0.69, 0.02, 'matte:#c9cdc9')
      })
    )
    for (const [x, z, size, tint] of [
      [510.6, 921.6, 1.1, '#6b3a3c'],
      [510.3, 920.3, 0.9, '#6b3a3c'],
      [507.4, 922.4, 1, '#5d7f45'],
      [509.4, 915.1, 1.2, '#5d7f45'],
      [506.4, 915.7, 1, '#6c8a4c'],
    ] as const)
      shrub(k, x, z, size, tint)
    yield
    almaBoard(k)
  },
}
export default place
