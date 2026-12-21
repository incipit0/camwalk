import { createContext, useContext } from 'react'
import type { Pose } from '@camwalk/shared'
import type { travelEffect } from './travelEffect'

// A follow command can teleport many times under one travel id. Give each
// landing its own token so a late draw never clears the next transition.
export function travelTransition(
  show: (active: boolean) => void,
  arrive: (pose: Pose) => void,
  effect?: ReturnType<typeof travelEffect>,
  capture?: (source: HTMLCanvasElement) => void
) {
  let sequence = 0
  let phase: 'requested' | 'landed' | undefined
  let watchdog: ReturnType<typeof setTimeout>

  function reset() {
    if (!phase) return
    if (phase === 'requested') effect?.clear()
    clearTimeout(watchdog)
    phase = undefined
    show(false)
  }
  function begin() {
    effect?.clear()
    if (phase) clearTimeout(watchdog)
    else show(true)
    sequence++
    phase = 'requested'
    // Never leave a frozen frame after an interrupted or suspended render.
    watchdog = setTimeout(() => {
      if (phase === 'landed') effect?.clear()
      reset()
    }, 2500)
  }
  return {
    effect,
    capture,
    avatarOpacity: effect?.visitors.avatarOpacity ?? (() => 1),
    begin,
    reset,
    depart(from: Pose, to: Pick<Pose, 'x' | 'y' | 'z'> & { yaw?: number }) {
      if (!effect) return false
      if (phase !== 'requested') begin()
      return effect.rise(from, to, performance.now())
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
      // Start the dissolve only after the destination has reached the
      // compositor. A late draw must never release a newer trip's snapshot.
      if (effect?.active) {
        requestAnimationFrame(() => {
          if (id === sequence) reset()
        })
        return
      }
      reset()
    },
  }
}

// Like the opening milestones, this context crosses the Canvas boundary.
// Survey views can render without a player or a transition layer.
type Landing = Pick<
  ReturnType<typeof travelTransition>,
  'depart' | 'commit' | 'ready' | 'effect' | 'avatarOpacity' | 'capture'
>
export const TravelTransition = createContext<Landing>({
  depart: () => false,
  commit: () => 0,
  ready: () => {},
  effect: undefined,
  capture: undefined,
  avatarOpacity: () => 1,
})
export const useTravelTransition = () => useContext(TravelTransition)
