import { poseDistance, puntArrival, type Pose } from '@camwalk/shared'
import type { Vec2 } from '../geo'
import { sameLevel } from './motor'
import type { safeLanding, Travel } from './navigation'

type Position = Pick<Pose, 'x' | 'y' | 'z'>

export function besideLeader(walker: Position, leader: Position, range: number) {
  return sameLevel(walker.y, leader.y) && poseDistance(walker, leader) < range
}

export function invitationTrip(id: number, slot: number, host: Pose & { id: string; name: string }): Travel {
  return {
    id,
    kind: 'teleport',
    label: host.name,
    point: [host.x, host.z],
    meet: { id: host.id, pose: host, slot },
  }
}

// Recheck the latest pose at handoff, including a moving deck. A map
// pin on the river still uses the ordinary search for safe ground.
export function companionLanding(
  travel: Travel,
  land: (point: Vec2, feet?: number) => ReturnType<typeof safeLanding>
) {
  const friend = travel.leader ?? travel.meet
  if (!friend) return land(travel.point)
  const { pose, slot } = friend
  if (pose.punt) return puntArrival(pose, slot)
  const centre: Vec2 = [pose.x, pose.z]
  const y = pose.y
  const angle = (slot * Math.PI) / 3
  const offset: Vec2 = [centre[0] + 1.65 * Math.cos(angle), centre[1] + 1.65 * Math.sin(angle)]
  // The slot can lie beyond the parapet, with a perfectly safe path on
  // the wrong side of the deck. Retry at the person's own coordinates.
  for (const candidate of [offset, centre]) {
    const to = land(candidate, y)
    if (to && sameLevel(to.y, y)) return to
  }
}
