import { hullGap } from '@camwalk/shared'
import type { Hull } from './hireFleet'
import type { PuntPose, puntRoutes } from './puntMotion'

// Only the guides currently on the water obstruct the hire punt. Keep them
// here even when behind the camera, and clear them on nightfall or unmount.
const guides: PuntPose[] = []
let count = 0
const margin = 0.15

// Guided punts run along local +X. Include the tops of the cap rails.
function gap(x: number, z: number, yaw: number, g: PuntPose) {
  return hullGap(x - g.x, z - g.z, Math.cos(yaw), Math.sin(yaw), Math.cos(g.yaw), Math.sin(g.yaw), 3.55, 0.73)
}

// Include unattended punts until they return home. Only project hulls
// close enough to overlap or to be in the guide's braking distance.
function clearance(g: PuntPose, hires: readonly Hull[]) {
  let room = Infinity
  for (const h of hires) {
    if ((h.x - g.x) ** 2 + (h.z - g.z) ** 2 < 12 ** 2) room = Math.min(room, gap(h.x, h.z, h.yaw, g))
  }
  return room
}

export function overlapsGuide(x: number, z: number, yaw: number) {
  for (let i = 0; i < count; i++) {
    const g = guides[i]
    if ((x - g.x) ** 2 + (z - g.z) ** 2 < 8 ** 2 && gap(x, z, yaw, g) < margin) return true
  }
  return false
}

export function puntSpace(routes: ReturnType<typeof puntRoutes>) {
  const clocks = routes.map(() => ({ last: -1, before: 0, at: 0, rate: 1, target: 1 }))
  // Preserve the spacing of the two pairs sharing the longer reaches.
  clocks[6] = clocks[1]
  clocks[7] = clocks[2]
  function clear() {
    count = 0
  }

  function sample(id: number, t: number, hires?: readonly Hull[]) {
    const r = routes[id],
      clock = clocks[id]
    if (clock.last !== t) {
      const dt = t - clock.last
      clock.before = clock.at
      if (clock.last < 0 || dt < 0) {
        clock.before = clock.at = t
        clock.rate = 1
      } else {
        clock.rate += Math.min(dt, Math.max(-dt, clock.target - clock.rate))
        clock.at += dt * clock.rate
      }
      clock.target = 1
      clock.last = t
    }
    const pose = r.sample(clock.at)
    if (hires?.length) {
      let room = clearance(pose, hires)
      if (room < margin) {
        // Hold the last clear pose if the player closes the gap suddenly.
        // A guide reappearing after rain may need a clear point further back.
        clock.at = Math.max(clock.at - 1, clock.before)
        for (let back = 0; back < r.duration; back++) {
          room = clearance(r.sample(clock.at), hires)
          if (room >= margin) break
          clock.at = (clock.at + r.duration - 1) % r.duration
        }
        clock.rate = 0
      }
      if (room < 2.5) {
        // Look along the actual curved path. Keep going when passing
        // broadside or moving away, brake before a crossing or tight turn.
        for (let i = 1; i <= 3; i++) {
          if (clearance(r.sample(clock.at + i), hires) < Math.min(0.4, room)) {
            clock.target = Math.min(clock.target, Math.sqrt(Math.max(0, room - 0.4) / 2))
            break
          }
        }
        r.sample(clock.at) // each route reuses its pose
      }
    }
    pose.speed *= clock.rate
    guides[count++] = pose
    return pose
  }
  return { clear, sample }
}
