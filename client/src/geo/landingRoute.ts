import {
  anchorLandingHeight,
  anchorPorch,
  dock,
  dockPoint,
  millGate,
  millLanding,
  millLandingHeight,
  millPoint,
  southLandingHeight,
  southPier,
  southPoint,
} from '@camwalk/shared'
import { anchorSteps } from '../three/bridgeProfile'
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
const millTurns = [millPoint(millGate.u, -0.75)]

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
  const mill = millLandingHeight(x, z)
  if (mill !== undefined)
    return mill < millGate.height
      ? { street: millApproach, turns: [] }
      : { street: millApproach, turns: millTurns, lane: millPoint(along(millLanding), -0.75) }
  if (southLandingHeight(x, z) !== undefined) {
    const u = along(southPier)
    return { street: grantaApproach, turns: [southPoint(u, -2.2)], lane: southPoint(u, 0.12) }
  }
}

export function landingStop(point: Vec2) {
  return access(point)?.stop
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
    if (a.lane) return [start, a.lane, ...a.turns.slice().reverse(), end]
    if (b.lane) return [start, ...b.turns, b.lane, end]
    return [start, end]
  }
  const path = route(a?.street ?? start, b?.street ?? end, a ? undefined : fromY, b ? undefined : toY)
  if (!path.length) return []
  if (a) path.unshift(start, ...(a.lane ? [a.lane] : []), ...a.turns.slice().reverse())
  if (b) {
    path.push(b.street, ...b.turns)
    if (b.lane) path.push(b.lane)
    path.push(end)
  }
  return path
}
