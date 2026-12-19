import { createContext, useContext } from 'react'
import type { Pose } from '@camwalk/shared'

// A follow command can teleport many times under one travel id. Give each
// landing its own token so a late draw never clears the next transition.
export function travelTransition(show: (active: boolean) => void, arrive: (pose: Pose) => void) {
  let sequence = 0
  let phase: 'requested' | 'landed' | undefined
  let watchdog: ReturnType<typeof setTimeout>
  let scheduledAt = Infinity

  function reset() {
    if (!phase) return
    clearTimeout(watchdog)
    phase = undefined
    show(false)
  }
  function begin() {
    if (phase) clearTimeout(watchdog)
    else {
      scheduledAt = Infinity
      show(true)
    }
    sequence++
    phase = 'requested'
    // Never leave a dimmed view after an interrupted or suspended render.
    watchdog = setTimeout(reset, 2500)
  }
  return {
    begin,
    reset,
    // No transitionrun event for reduced motion or a request cancelled
    // before the browser scheduled the fade.
    scheduled() {
      if (phase) scheduledAt = performance.now()
    },
    // Pilot ends the travel command as soon as the pose is accepted.
    // Only the renderer can dismiss a successful landing.
    cancelPending() {
      if (phase === 'requested') reset()
    },
    commit(pose: Pose) {
      if (phase !== 'requested') begin()
      phase = 'landed'
      arrive(pose)
      return sequence
    },
    ready(id: number) {
      if (phase !== 'landed' || sequence !== id) return
      // The compositor may have faded past halfway (120 ms delay + 80 ms)
      // while the document clock is still inside the delay. Reversing it
      // in that stale frame snaps to clear. Let the clock catch up once.
      const now = performance.now()
      if (now - scheduledAt >= 200) {
        const frame = document.timeline?.currentTime
        if (typeof frame === 'number' && (frame - scheduledAt < 120 || now - frame > 120)) {
          requestAnimationFrame(() => {
            if (id === sequence) reset()
          })
          return
        }
      }
      reset()
    },
  }
}

// Like the opening milestones, this context crosses the Canvas boundary.
// Survey views can render without a player or a transition layer.
type Landing = Pick<ReturnType<typeof travelTransition>, 'commit' | 'ready'>
export const TravelTransition = createContext<Landing>({ commit: () => 0, ready: () => {} })
export const useTravelTransition = () => useContext(TravelTransition)
