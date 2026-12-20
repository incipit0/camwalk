import { poseDistance, type Pose, type TeleportPhase } from '@camwalk/shared'

type Spot = Pick<Pose, 'x' | 'y' | 'z'>
type Voice = (part: 'rise' | 'fall', spot: Spot, continuing?: boolean) => (() => void) | undefined
type Beam = Spot & { start: number; stop?: () => void; landed?: boolean }

export const lightRiseMs = 520
export const lightFallMs = 660
export const maxLights = 8

function smooth(t: number) {
  return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)
}

// Keep both endpoints independently. A player may leave our public zone
// during a lift or enter it after the server has already sent the landing.
export function visitorTeleports(reducedMotion: () => boolean) {
  const leaving = new Map<string, Beam>()
  const arriving = new Map<string, Beam>()
  const endpoints = [leaving, arriving]
  let lastSweep = 0

  function clear() {
    for (const ends of endpoints) {
      for (const beam of ends.values()) beam.stop?.()
      ends.clear()
    }
  }

  function observe(id: string, phase: TeleportPhase, point: Spot, now: number, voice?: Voice) {
    if (phase === 'cancel') {
      leaving.get(id)?.stop?.()
      leaving.delete(id)
      return
    }
    // XR never samples the postprocessing buffer.
    // Bound old visitors even if that draw path is inactive for a long walk.
    if (now - lastSweep > 2500) {
      lastSweep = now
      for (const group of endpoints) {
        for (const [key, beam] of group) if (now - beam.start > 2500) group.delete(key)
      }
    }
    const ends = phase === 'rise' ? leaving : arriving
    ends.get(id)?.stop?.()
    if (phase === 'rise') {
      arriving.get(id)?.stop?.()
      arriving.delete(id)
    }
    const origin = phase === 'fall' ? leaving.get(id) : undefined
    if (origin) origin.landed = true
    // One listener can now hear both ends of a short jump. Replace the
    // quiet departure tail only if the arrival is actually audible.
    const continuing = !!origin?.stop && now - origin.start < 900
    const stop = voice?.(phase, point, continuing)
    if (stop && continuing) origin?.stop?.()
    ends.set(id, { x: point.x, y: point.y, z: point.z, start: now, stop })
  }

  function avatarOpacity(id: string, p: Spot, now: number) {
    const landing = arriving.get(id)
    const beam = leaving.get(id)
    // The landing and updated pose can arrive on adjacent frames. Match
    // the closer end when their ranges overlap, even directly overhead.
    const distance = landing ? poseDistance(p, landing) : Infinity
    if (landing && distance <= 5 && (!beam || distance <= poseDistance(p, beam))) {
      return reducedMotion() ? 1 : smooth(((now - landing.start) / lightFallMs - 0.06) / 0.68)
    }
    if (!beam || (beam.landed && !landing) || poseDistance(p, beam) > 5 || reducedMotion()) return 1
    const age = now - beam.start
    // Ease out behind the rising threads. Give movement packets time to
    // catch up without briefly showing the departing player again.
    return age > 2500 ? 1 : 1 - smooth((age / lightRiseMs - 0.16) / 0.76)
  }

  // Pack each active light as xyz + height. Keep the local player's slot
  // first. The same bounded buffer is reused on every frame.
  function write(buffer: Float32Array, count: number, eye: Spot, now: number) {
    if (!leaving.size && !arriving.size) return count
    const reduced = reducedMotion()
    for (const ends of endpoints) {
      const rise = ends === leaving
      for (const [id, b] of ends) {
        const age = now - b.start
        if (age > (rise ? (b.landed ? 1.4 * lightRiseMs : 2500) : lightFallMs)) {
          ends.delete(id)
          continue
        }
        // A departure dissolves at full height after the player vanishes.
        const height = rise ? age / lightRiseMs : 1 - age / lightFallMs
        if (reduced || height > 1.4 || count >= maxLights || Math.hypot(eye.x - b.x, eye.z - b.z) > 120)
          continue
        const i = count++ * 4
        buffer[i] = b.x
        buffer[i + 1] = b.y
        buffer[i + 2] = b.z
        buffer[i + 3] = height
      }
    }
    return count
  }
  return { observe, avatarOpacity, write, clear }
}
