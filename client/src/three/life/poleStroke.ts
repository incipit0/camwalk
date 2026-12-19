import { Euler, MathUtils, Quaternion, Vector3 } from 'three'

const { lerp, smoothstep } = MathUtils
export const poleLength = 4.1

// Metres above the till, -Z forward. Both the player's coat and the simpler
// instanced guide use these anchors. Reuse one skeleton across the fleet.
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
  const heel = new Vector3(),
    tip = new Vector3(),
    shaft = new Vector3(),
    grip = new Vector3(),
    direction = new Vector3()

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
    const push = Math.sin(Math.PI * smoothstep(phase, 0, 0.63)) * (1 - low)
    const recover = smoothstep(phase, 0.57, 0.92)
    const lift = smoothstep(phase, 0.53, 0.86) - smoothstep(phase, 0.88, 1)
    waist.set(0.039, 0.782 - 0.073 * push - 0.28 * low, 0.023 * drive * push + 0.078 * low)
    angles.set(-0.14 - 0.125 * push - 0.64 * low, -1.13 + 0.13 * drive * push, -0.086)
    torso.setFromEuler(angles)
    head.set(0, 0.77, 0).applyQuaternion(torso).add(waist)

    // Leave the shoe planted while the boat runs past it. Sweep the trailing
    // end like a rudder to turn, then lift, recover and drop beside the till.
    // Under a bridge the whole pole lies along the outside of the gunwale.
    const trail = Math.min(stroke, 2.29) * drive * (1 - recover)
    heel.set(
      0.555 + steer * (steer > 0 ? 0.24 : 0.055),
      lerp(-1.49 + 1.33 * lift, 0.55, low),
      lerp(0.12 + Math.min(2.29, trail + 0.95 * Math.abs(steer) * (1 - push)), 1.73, low)
    )
    grip.set(
      0.448 + 0.018 * steer,
      lerp(1.148 - 0.175 * push + 0.121 * lift, 0.78, low),
      lerp(-0.142 + (drive > 0 ? 0.063 : 0.013) * push, -0.36, low)
    )
    shaft.subVectors(grip, heel).normalize()
    tip.copy(heel).addScaledVector(shaft, poleLength)
    const spacing = 0.138 + 0.044 * Math.sin(phase * Math.PI * 4) * (1 - low)
    for (const { side, ankle, knee, hip, shoulder, elbow, hand } of limbs) {
      hip.copy(waist).x += side * 0.111
      bend(knee.set(side * 0.21, 0, -1), hip, ankle, 0.36, 0.31)
      shoulder
        .set(side * 0.253, 0.464, 0)
        .applyQuaternion(torso)
        .add(waist)
      hand.copy(grip).addScaledVector(shaft, -side * spacing)
      bend(elbow.set(0.1, -0.78, side), shoulder, hand, 0.286, 0.275)
    }
  }

  return { sample, limbs, waist, torso, head, heel, tip, shaft }
}
