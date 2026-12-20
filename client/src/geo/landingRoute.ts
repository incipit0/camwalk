import {
  anchorLandingHeight,
  anchorPorch,
  dock,
  dockPoint,
  millGate,
  millLanding,
  millLandingHeight,
  millPoint,
  millQuayAt,
  millQueue,
  millStair,
  millStairHeight,
  millStairPoint,
  southLandingHeight,
  southPier,
  southPoint,
} from '@camwalk/shared'
import { anchorSteps } from '../three/bridgeProfile'
import { hostelSlip } from '../three/causeway'
import { nearest, onWater } from '../three/streetPlan'
import { millApproach } from '../three/life/millBerth'
import type { Vec2 } from './index'

// The 1.2 m street grid cannot distinguish the two sides of a narrow
// gangway or a stair rail. Join the grid at the public entrance and use
// the same local axes as the physical deck for the last few metres.
type Access = { street: Vec2; turns: Vec2[]; lane?: Vec2; stop?: Vec2 }
type Route = (start: Vec2, end: Vec2, fromY?: number, toY?: number) => Vec2[]
export const grantaApproach: Vec2 = [-103.2, 295.2]
const stairHead = anchorSteps.side(0, -0.15)
const anchorTurns = [anchorSteps.side(0, 1.08), dockPoint(1.4, 0.1)]

// Keep both ends of the flight so the guide reads its actual grade.
// The low landing forks at the ticket queue and again at the hire gate.
const lip = millStairPoint(millStair.top)
const steps = [lip, millStairPoint(millStair.bottom), millStair.turn]
const left = millGate.u - millGate.halfWidth,
  right = millGate.u + millGate.halfWidth
const bend = [...steps, millPoint(left - 0.35, 1.65)]
const gate = [...bend, millApproach]
const pontoon = [...gate, millPoint(millGate.u, -0.75)]
const shoreV = 1.23
const shore = [...gate, millPoint(right, shoreV)]
const queueX = (millQueue[0][0] + millQueue[3][0]) / 2
const queueTurn: Vec2 = [queueX + 0.07, millQueue[0][1] - 0.24]
const queue = [...steps, queueTurn]

function millAccess(x: number, z: number): Access | undefined {
  if (x < -122 || x > -103 || z < 243 || z > 281) return
  const street = millStair.entrance
  const { yaw } = millLanding
  const dx = x - millLanding.x,
    dz = z - millLanding.z
  const u = dx * Math.cos(yaw) - dz * Math.sin(yaw),
    v = dx * Math.sin(yaw) + dz * Math.cos(yaw)
  // The public footway w165371916 passes the hire gate between
  // Laundress Lane Buildings and the water. It ends before the corner.
  if (u >= right && u <= 10.6 && v > 0.32 && v < 2.2)
    return { street, turns: shore, stop: millPoint(u, shoreV) }
  if (millStairHeight(x, z) !== undefined) return { street, turns: [lip] }
  // Keep the last part of the upper landing on the stair route.
  // Otherwise a fresh plan here leads back to the nearest grid cell.
  if (millStairHeight(x, z, millStair.approach) !== undefined) return { street, turns: [] }
  const area = millQuayAt(x, z)
  if (area && z >= queueTurn[1] && x <= millQueue[3][0])
    return { street, turns: queue, stop: [queueX, Math.min(z, millQueue[1][1] - 0.45)] }
  if (area) return { street, turns: u < 0 ? steps : u < left ? bend : gate }
  if (millLandingHeight(x, z) === undefined) return
  if (v > 1e-8) return { street, turns: gate }
  return { street, turns: pontoon, lane: millPoint(u, -0.75) }
}

// The street-level porch runs beside the staircase. Its 83 cm clear
// width leaves little room to miss the centreline at the far rail.
const porchPoint = (u: number) => dockPoint(u, (anchorPorch.back(u) + anchorPorch.front(u)) / 2)
const porchHead = porchPoint(anchorPorch.left - 0.55)

function access([x, z]: Vec2): Access | undefined {
  const along = (p: { x: number; z: number; yaw: number }) =>
    (x - p.x) * Math.cos(p.yaw) - (z - p.z) * Math.sin(p.yaw)
  if (anchorSteps.heightAt(x, z) !== undefined) return { street: stairHead, turns: [] }
  const quay = anchorLandingHeight(x, z)
  if (quay === anchorPorch.height)
    return { street: porchHead, turns: [], stop: porchPoint(Math.min(along(dock), anchorPorch.right - 0.44)) }
  if (quay !== undefined) return { street: stairHead, turns: anchorTurns, lane: dockPoint(along(dock), 0.1) }
  const slip = hostelSlip.access(x, z)
  if (slip && !onWater(x, z, 0)) return slip
  const mill = millAccess(x, z)
  if (mill) return mill
  if (southLandingHeight(x, z) !== undefined) {
    const u = along(southPier)
    return { street: grantaApproach, turns: [southPoint(u, -2.2)], lane: southPoint(u, 0.12) }
  }
}

export function landingStop(point: Vec2) {
  return access(point)?.stop
}

// A fresh plan at a fork should not send a walker back to a turn
// they have passed. Use the guide's 15 cm waypoint tolerance.
function skipPassedTurn(path: Vec2[], from?: Access) {
  if (
    from?.street === millStair.entrance &&
    path.length > 2 &&
    nearest(...path[0], path[1], path[2]) < 0.15 ** 2
  )
    path.splice(1, 1)
  return path
}

export function landingRoute(route: Route, start: Vec2, end: Vec2, fromY?: number, toY?: number): Vec2[] {
  const a = access(start),
    b = access(end)
  if (b?.stop) end = b.stop
  if (!a && !b) return route(start, end, fromY, toY)
  // Two people already on the same deck can follow its centreline.
  // If one is on the stairs, retain just the turns at their foot.
  if (a && b && a.street === b.street) {
    if (Math.hypot(start[0] - end[0], start[1] - end[1]) < 0.4) return [start]
    if (a.lane && b.lane) return [start, a.lane, b.lane, end]
    // Omit the common approach. On the branched Mill Lane walk,
    // keep the junction itself to avoid cutting a rail at either turn.
    if (a.turns === b.turns) return [start, end]
    let i = 0
    while (a.turns[i] && a.turns[i] === b.turns[i]) i++
    return skipPassedTurn(
      [
        start,
        ...(a.lane ? [a.lane] : []),
        ...a.turns.slice(i).reverse(),
        ...b.turns.slice(i >= steps.length && a.street === millStair.entrance ? i - 1 : i),
        ...(b.lane ? [b.lane] : []),
        end,
      ],
      a
    )
  }
  const path = route(a?.street ?? start, b?.street ?? end, a ? undefined : fromY, b ? undefined : toY)
  if (!path.length) return []
  if (a) path.unshift(start, ...(a.lane ? [a.lane] : []), ...a.turns.slice().reverse())
  if (b) {
    path.push(b.street, ...b.turns)
    if (b.lane) path.push(b.lane)
    path.push(end)
  }
  return skipPassedTurn(path, a)
}
