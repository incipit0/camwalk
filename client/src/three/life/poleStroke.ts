import { Euler, MathUtils, Quaternion, Vector3 } from 'three'
import { till } from './puntDeck'

const { lerp, smoothstep } = MathUtils
export const poleLength = 4.1

// Matches the reach of the local first-person hands in Characters.tsx.
export const poleViewReach = (low: number) => 0.39 - 0.24 * low

// Rig-local metres above the till, -Z forward. Keep the visible shaft and
// its water intersection on the same curve without running the arm IK twice.
export function polePath() {
  const motion = { push: 0, rudder: 0, lift: 0 }
  const heel = new Vector3(),
    tip = new Vector3(),
    shaft = new Vector3(),
    grip = new Vector3()

  // Drop beside the rear foot, drive with bent knees, trail the shoe like a
  // rudder and feed the pole back up. https://www.scudamores.com/how-to-punt
  function sample(phase: number, stroke: number, drive = 1, steer = 0, low = 0) {
    const push = Math.sin(Math.PI * smoothstep(phase, 0, 0.61)) * (1 - low)
    // The shorter backing stroke leaves time to set the rudder before
    // driving forward. Steering changes the reach, never the timing.
    const recovery = (phase - 0.53) / (drive < 0 ? 0.35 : 0.47)
    const lift = smoothstep(recovery, 0, 0.66) - smoothstep(recovery, 0.68, 1)
    const trail = Math.min(stroke, 2.36) * drive * (1 - smoothstep(recovery, 0, 0.79))
    const rudder = steer * (1 - low) ** 3 * (1 - smoothstep(phase, 0, 0.2) + smoothstep(recovery, 0.17, 0.91))
    heel.set(
      0.566 + rudder * (rudder > 0 ? 0.15 : 0.02),
      -1.49 + 1.34 * lift,
      0.15 + Math.min(2.36, trail + 0.69 * Math.abs(rudder))
    )
    grip.set(
      lerp(0.449 + 0.008 * rudder, 0.478, low),
      lerp(1.156 - 0.181 * push + 0.105 * lift - 0.025 * Math.abs(rudder), 0.754, low),
      lerp(-0.14 + (drive > 0 ? 0.062 : 0.004) * push + 0.014 * rudder, -0.285, low)
    )
    shaft.subVectors(grip, heel)
    const length = shaft.length()
    shaft.multiplyScalar(1 / length)
    if (low > 0) {
      // Slide the pole through the hands before laying it alongside. Ease
      // the angle itself to avoid whipping through vertical in reverse.
      const tuck = smoothstep(low, 0, 1)
      const angle = lerp(Math.atan2(shaft.z, shaft.y), -1.43, tuck)
      const x = shaft.x * (1 - tuck)
      const radius = Math.sqrt(1 - x * x)
      shaft.set(x, radius * Math.cos(angle), radius * Math.sin(angle))
      const held = lerp(length, 2.6, smoothstep(low, 0, 0.48))
      heel.copy(grip).addScaledVector(shaft, -held)
    }
    tip.copy(heel).addScaledVector(shaft, poleLength)
    motion.push = push
    motion.rudder = rudder
    motion.lift = lift * (1 - low)
    return motion
  }

  function contact(out: Vector3, deckHeight = till.height) {
    if (heel.y > -deckHeight || tip.y < -deckHeight) return false
    out.copy(heel).addScaledVector(shaft, (-deckHeight - heel.y) / shaft.y)
    return true
  }

  return { sample, heel, tip, shaft, grip, contact }
}

// Both the player's coat and the simpler instanced guide use these anchors.
function limb(side: number) {
  return {
    side,
    ankle: new Vector3(side * 0.15, 0.15, side * 0.156),
    knee: new Vector3(),
    hip: new Vector3(),
    shoulder: new Vector3(),
    elbow: new Vector3(),
    hand: new Vector3(),
  }
}

export function poleStroke() {
  const limbs = [limb(-1), limb(1)]
  const waist = new Vector3(),
    head = new Vector3(),
    torso = new Quaternion(),
    angles = new Euler(0, 0, 0, 'ZXY')
  const path = polePath()
  const { heel, tip, shaft, grip } = path
  const direction = new Vector3()

  // Intersect two spheres about fixed endpoints. Project the preferred bend
  // onto their intersection plane to keep elbows out and knees facing forward.
  function bend(joint: Vector3, start: Vector3, end: Vector3, upper: number, lower: number) {
    const span = direction.subVectors(end, start).length()
    direction.normalize()
    const along = (upper * upper - lower * lower + span * span) / (2 * span)
    joint.addScaledVector(direction, -joint.dot(direction)).normalize()
    joint.multiplyScalar(Math.sqrt(Math.max(0, upper * upper - along * along)))
    joint.add(start).addScaledVector(direction, along)
  }

  function sample(phase: number, stroke: number, drive = 1, steer = 0, low = 0) {
    const { push, rudder, lift } = path.sample(phase, stroke, drive, steer, low)
    waist.set(
      0.043 + 0.012 * push,
      0.774 - 0.093 * push - 0.27 * low,
      0.023 * drive * push + 0.078 * low + 0.018 * Math.abs(rudder)
    )
    angles.set(
      -0.14 - 0.155 * push - 0.64 * low,
      -1.18 + 0.115 * drive * push - 0.11 * rudder,
      -0.086 - 0.019 * rudder
    )
    torso.setFromEuler(angles)
    head.set(0, 0.77, 0).applyQuaternion(torso).add(waist)

    // Stagger the palms as they draw the pole up. Keep the elbows clear of
    // the shaft when it tilts across the forearms during recovery.
    const feed = phase * Math.PI * 4
    const spacing = 0.14 + 0.033 * Math.sin(feed) * (1 - low)
    const slide = 0.014 * Math.sin(feed * 2) * (1 - low)
    for (const { side, ankle, knee, hip, shoulder, elbow, hand } of limbs) {
      hip.copy(waist).x += side * 0.111
      bend(knee.set(side * 0.21, 0, -1), hip, ankle, 0.36, 0.31)
      shoulder
        .set(side * 0.253, 0.464, 0)
        .applyQuaternion(torso)
        .add(waist)
      hand.copy(grip).addScaledVector(shaft, slide - side * spacing)
      bend(elbow.set(-0.06 - 0.52 * lift, -0.75, side), shoulder, hand, 0.286, 0.275)
    }
  }

  return { sample, limbs, waist, torso, head, heel, tip, shaft }
}
