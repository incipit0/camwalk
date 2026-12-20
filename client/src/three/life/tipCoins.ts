import * as T from 'three'
import { saxCase, saxCorner, saxYaw, type Pose } from '@camwalk/shared'
import { walkHeight } from '../walkHeight'

// The performer and the open case share one local frame. Sample it when
// mounted, so importing animation timings doesn't index all the pavements.
export const saxFloor = () => walkHeight(saxCorner.x, saxCorner.z)
export const tipRelease = 0.32
export const coinFlight = 0.93
const bounce = 0.16
const glint = 0.44
const capacity = 10

// More landing sites than coins so the next tip lands in a fresh spot.
const targets = [
  [0.023, -0.012],
  [-0.13, 0.061],
  [0.275, -0.062],
  [-0.38, -0.049],
  [0.072, 0.079],
  [-0.172, -0.075],
  [0.356, -0.034],
  [-0.047, 0.037],
  [0.123, -0.059],
  [-0.358, 0.066],
  [0.259, 0.042],
  [-0.105, -0.024],
  [0.395, 0.025],
  [-0.291, -0.082],
  [0.032, -0.09],
  [-0.22, 0.089],
]

export function tipCoins() {
  const group = new T.Group()
  const floor = saxFloor()
  const centre = new T.Vector3(saxCase.x, floor, saxCase.z)
  // Rest each centre 5 mm above the velvet.
  const spots = targets.map(([x, z]) =>
    new T.Vector3(x, 0.07, z).applyAxisAngle(T.Object3D.DEFAULT_UP, saxYaw).add(centre)
  )
  // A raised brass rim catches light as the twelve-sided coin flips.
  const geometry = new T.LatheGeometry(
    [
      [0, -0.003],
      [0.016, -0.003],
      [0.021, -0.005],
      [0.024, -0.003],
      [0.024, 0.003],
      [0.021, 0.005],
      [0.016, 0.003],
      [0, 0.003],
    ].map(([x, y]) => new T.Vector2(x, y)),
    12
  )
  const material = new T.MeshStandardMaterial({
    color: 0xffce55,
    emissive: 0x804108,
    metalness: 0.37,
    roughness: 0.26,
  })
  const coins = new T.InstancedMesh(geometry, material, capacity)
  coins.instanceMatrix.setUsage(T.DynamicDrawUsage)
  coins.boundingSphere = new T.Sphere(new T.Vector3(saxCase.x, floor + 1, saxCase.z), 5)
  group.add(coins)
  group.visible = false
  coins.count = 0
  const pose = new T.Object3D()
  const shine = new T.Color()
  const slots = Array.from({ length: capacity }, () => ({
    from: new T.Vector3(),
    to: spots[0],
    start: Infinity,
    landed: false,
  }))
  let next = 0
  let wake = Infinity

  function toss(x: number, y: number, z: number, seconds: number) {
    // Players and passers-by share one case. Replace only the oldest tip.
    const slot = slots[next % capacity]
    slot.to = spots[next % spots.length]
    next++
    slot.from.set(x, y, z)
    slot.start = seconds
    slot.landed = false
    wake = Math.min(wake, seconds)
  }

  function fromPlayer({ x, y, z }: Pose, now: number, carrying: boolean) {
    // The avatar turns toward the case and extends its free hand.
    const side = carrying ? -0.29 : 0.29
    const yaw = Math.atan2(x - saxCase.x, z - saxCase.z)
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    toss(x + side * c - 0.52 * s, y + 1.18, z - side * s - 0.52 * c, now + tipRelease)
  }

  function update(seconds: number) {
    // Settled tips stay put without buffer writes until the next toss.
    if (seconds < wake) return
    wake = Infinity
    let count = 0,
      contactSound = false
    for (const slot of slots) {
      const { start, from, to } = slot
      const age = seconds - start
      if (age < 0) {
        wake = Math.min(wake, start)
        continue
      }
      const t = Math.min(age, coinFlight)
      if (!slot.landed && age >= coinFlight) {
        slot.landed = true
        contactSound ||= age < coinFlight + 0.2
      }
      const u = t / coinFlight
      const contact = Math.min(bounce, age - t)
      const hop = Math.sin((Math.PI * contact) / bounce)
      pose.position.lerpVectors(from, to, u)
      pose.position.y += 4.905 * (t * (coinFlight - t) + contact * (bounce - contact))
      pose.rotation.set((1 - u) * Math.PI * 5 + 0.66 * hop, saxYaw, 0.45 * Math.sin(u * Math.PI), 'YXZ')
      // A legible silhouette above the shoulder, then a brief flash on
      // the velvet. The 6 cm discs stay clear of neighbouring coins.
      const flight = Math.sin(Math.PI * u)
      const flash = 1 - T.MathUtils.smoothstep(age - t, 0, glint)
      pose.scale.set(1.25 + 1.3 * flight, 1 + 1.6 * flight, 1.25 + 1.3 * flight)
      pose.updateMatrix()
      coins.setMatrixAt(count, pose.matrix)
      coins.setColorAt(count++, shine.setScalar(1 + 0.8 * flash + 2 * hop))
      if (age < coinFlight + glint) wake = seconds
    }
    group.visible = count > 0
    coins.count = count
    if (count) {
      coins.instanceMatrix.needsUpdate = true
      coins.instanceColor!.needsUpdate = true
    }
    return contactSound
  }

  function dispose() {
    coins.dispose()
    geometry.dispose()
    material.dispose()
  }

  return { group, toss, fromPlayer, update, dispose }
}
