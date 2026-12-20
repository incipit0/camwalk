import { Euler, MathUtils, Quaternion, type Vector3, type Object3D } from 'three'
import { rizzImpactMs } from '@camwalk/shared'

const { lerp, smoothstep } = MathUtils
const impact = rizzImpactMs / 1000
const recovery = 0.3
const swing = new Euler(0, 0, 0, 'ZXY')
const goal = new Quaternion()
type Body = { torso: Object3D; upper: Object3D[]; lower: Object3D[] }

export function rizzGesture() {
  let start = -Infinity,
    moved = Infinity,
    carry = 0

  // Recovery never locks input. Rejoin the stride over a few frames when
  // walking starts, or use the current bow as the next cast's opening pose.
  function remaining(now: number) {
    const stand = smoothstep(now - start - impact, 0.025, recovery)
    return (1 - stand) * (1 - smoothstep(now - moved, 0, 0.08))
  }

  return function animate(
    { torso, upper, lower }: Body,
    face: Object3D,
    now: number,
    cast: number,
    moving: boolean,
    reduced: boolean,
    grip?: Vector3
  ) {
    const age = now - cast
    if (age < 0 || age >= impact + recovery) return
    if (cast !== start) {
      carry = remaining(cast)
      start = cast
      moved = Infinity
    }
    if (moving && age >= impact && moved === Infinity) moved = now
    const release = (reduced ? 0.28 : 1) * remaining(now)
    if (!release) return

    // Pivot the coat, head and shoulders at the waist so neither the
    // boots nor the camera leave their normal path.
    const t = age / impact
    const raise = smoothstep(t, 0, 0.55)
    const lift = lerp(carry, 1, raise) * release
    const down = smoothstep(t, 0.55, 1)
    const strike = 1 - raise + down
    const bob = torso.position.y
    torso.rotation.x = (0.26 - 1.04 * strike) * lift
    torso.position.set(0, -0.82, 0).applyQuaternion(torso.quaternion)
    torso.position.y += 0.82 + bob
    face.position.y -= bob
    face.position.applyQuaternion(torso.quaternion).add(torso.position)
    face.rotation.x = lerp(face.rotation.x, 0.18 - 0.62 * strike, lift)

    // Lead with the elbows, fan both hands up past the ears, then sweep
    // forward and down together. The wrists catch up on the impact frame.
    const open = smoothstep(t, 0.09, 0.6)
    const reach = lerp(carry, 1, open) * release
    const snap = smoothstep(t, 0.64, 1)
    const follow = 1 - open + snap
    const drive = -0.33 + 0.73 * strike + 0.72 * Math.sin(Math.PI * down)
    const flick = 0.23 + 0.57 * follow + 0.73 * Math.sin(Math.PI * snap)
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1
      const arm = upper[i],
        sleeve = lower[i]
      const length = lerp(arm.position.distanceTo(sleeve.position), 0.286, lift)
      arm.position.y -= bob
      arm.position.applyQuaternion(torso.quaternion).add(torso.position)
      arm.quaternion.slerp(goal.setFromEuler(swing.set(drive, 0, side * (2.31 - 1.53 * strike))), lift)
      sleeve.position.set(0, -length, 0).applyQuaternion(arm.quaternion).add(arm.position)
      sleeve.quaternion.slerp(goal.setFromEuler(swing.set(flick, 0, side * (2.75 - 2.64 * follow))), reach)
      sleeve.scale.y = lerp(sleeve.scale.y, 1, reach)
      if (i === 1 && grip)
        grip
          .set(0, -0.275 * sleeve.scale.y, 0)
          .applyQuaternion(sleeve.quaternion)
          .add(sleeve.position)
    }
  }
}
