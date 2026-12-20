import { poseDistance, type Pose } from '@camwalk/shared'
import type { Vec2 } from '../geo'
import { axisHeight } from './motor'
import type { safeLanding, Travel } from './navigation'

type Position = Pick<Pose, 'x' | 'y' | 'z'>

// Allow uneven paving, steps and a jumping leader. Two clear walking
// levels at the same map point are separated by at least one capsule.
const sameLevel = (a: number, b: number) => Math.abs(a - b) < 2 * axisHeight

export function besideLeader(walker: Position, leader: Position, range: number) {
  return sameLevel(walker.y, leader.y) && poseDistance(walker, leader) < range
}

export function invitationTrip(id: number, slot: number, host: Pose & { name: string }): Travel {
  return {
    id,
    kind: 'teleport',
    label: host.name,
    point: [host.x, host.z],
    meetSlot: slot,
    meetY: host.punt ? undefined : host.y,
  }
}

// Use the latest mirrored pose during a lift, or the inviter's snapshot
// for a one-off meeting. Keep the existing shore search for friends afloat.
export function companionLanding(
  travel: Travel,
  land: (point: Vec2, feet?: number) => ReturnType<typeof safeLanding>
) {
  const { leader, point } = travel
  const slot = leader?.slot ?? travel.meetSlot
  if (slot === undefined) return land(point)
  const centre: Vec2 = leader ? [leader.pose.x, leader.pose.z] : point
  const y = leader ? (leader.pose.punt ? undefined : leader.pose.y) : travel.meetY
  const angle = (slot * Math.PI) / 3
  const offset: Vec2 = [centre[0] + 1.65 * Math.cos(angle), centre[1] + 1.65 * Math.sin(angle)]
  // The slot can lie beyond the parapet, with a perfectly safe path on
  // the wrong side of the deck. Retry at the person's own coordinates.
  for (const candidate of [offset, centre]) {
    const to = land(candidate, y)
    if (to && (y === undefined || sameLevel(to.y, y))) return to
  }
}
