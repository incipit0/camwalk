import { createContext, useContext, useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'

// Open walking lanes in the mapped city, measured in metres. The last three
// values describe the starting point in the round trip, m/s and party size.
const walks = [
  [223.1, -221.6, 238.4, -187.55, 0.16, 1.12, 2],
  [245.9, -170.5, 261.4, -157.77, 1.38, 0.93, 2],
  [226.8, -223.17, 237.51, -199.4, 1.35, 0.94, 1],
  [213.21, -243.81, 205.21, -272.02, 0.45, 1.11, 2],
  [191.92, -305.62, 179.9, -326.34, 0.76, 1.18, 2],
  [166.01, -346.31, 143.92, -383.14, 1.49, 1.04, 1],
  // Follow the clear strip on the road side of the Sidney Street benches.
  [225.14, -209.5, 236.28, -184.92, 0.12, 1.19, 1],
  [-3.5, -32, -1.8, -48, 0.65, 0.95, 2],
  [1.4, -31, 2.45, -48, 1.52, 1.09, 1],
  [12.9, -30, 15.3, -61, 0.35, 1.08, 2],
  [15.65, -70, 21.62, -114, 1.27, 1.02, 2],
  [8.4, -61, 15.35, -110, 0.53, 1.15, 1],
  [17.15, -114, 10.23, -68, 1.4, 0.95, 1],
  [22.2, -134, 22.1, -165, 0.32, 0.93, 2],
  [6, -133.2, 13.5, -133.8, 0.79, 0.89, 1],
  [32, -123.9, 76, -127.3, 1.55, 0.97, 2],
  [85.5, -132, 81.9, -167, 0.77, 1.12, 2],
  [97, -120.5, 125, -123.1, 0.62, 1.02, 2],
  [90.25, -132, 87.4, -163, 0.17, 0.92, 1],
  [111.7, -151.9, 124, -152, 1.42, 1.03, 1],
  [94, -103, 96.6, -72, 0.49, 0.97, 2],
  [135.5, -119.3, 105.7, -114.8, 0.88, 0.83, 1],
  [144.9, -108.73, 153.1, -85.9, 1.22, 1.16, 2],
  [137.3, -130.7, 133.6, -156, 0.53, 0.98, 1],
  [132.1, -149.5, 134.6, -128, 1.77, 0.92, 2],
  [3.7, -17, 5.96, -43, 0.08, 1.15, 1],
  // From the clock past the churchyard, and east towards the Corn Exchange.
  [16.3, 21.65, 44.2, 9.25, 1.54, 0.97, 1],
  [47.95, 4.93, 71.65, -7.44, 0.44, 1.07, 2],
  [62.4, 12.9, 69.7, 22.83, 1.18, 0.91, 1],
  [7.03, 15, 6.62, -5.48, 0.54, 0.86, 2],
  [-120.6, 216.18, -88, 200.67, 1.1, 0.93, 1],
  [42.4, -342.8, 44.1, -327.6, 0.74, 1.16, 1],
  [51.15, -283.1, 50, -303, 0.54, 0.99, 2],
  // Green Street. Separate the two flows between bollards, then single
  // file in the narrowest passage between the Trinity Street shops.
  [165, -326.79, 123, -301.73, 0.73, 1.06, 2],
  [106, -293.33, 154, -321.98, 1.38, 1.23, 1],
  [118, -298.72, 86, -279.62, 0.55, 0.94, 1],
  [89, -283.11, 102, -290.87, 0.12, 1.07, 1],
  [55, -274.45, 72, -275.51, 1.57, 1.11, 1],
] as const

const jackets = [
  0x344654, 0xad8056, 0x773f36, 0x536859, 0x2c3542, 0x906342, 0x446673, 0x302c33, 0x918272, 0x706745, 0x34333a,
]
const trousers = [0x2a3035, 0x38445c, 0x1f2528, 0x504846, 0x47596b, 0x373436, 0x9f8b6d]
const skinTones = [0xd6a07f, 0xbc805f, 0xe0af92, 0x89553e, 0xd39977, 0xeabc9c, 0xb57754]
const hairColors = [0x372720, 0x211b19, 0x70503c, 0x292322, 0xb19979, 0x48352b, 0x847c74, 0x1f1916]
const accessories = [0x8c4d38, 0x353036, 0x303e37, 0x644039, 0xb28951, 0x3f5066]
const tau = 2 * Math.PI
const clamp = (x: number) => T.MathUtils.clamp(x, 0, 1)
const ease = (x: number) => x * x * (3 - 2 * x)

function profile(points: [number, number][]) {
  return new T.LatheGeometry(
    points.map(([y, r]) => new T.Vector2(r, y)),
    10
  )
}

function joint(parent: T.Object3D, x: number, y: number, z = 0) {
  const bone = new T.Object3D()
  bone.position.set(x, y, z)
  parent.add(bone)
  return bone
}

type Part = { bone: T.Object3D; local: T.Matrix4; color: number }

function crowd() {
  const group = new T.Group()
  const fabric = new T.MeshStandardMaterial({ roughness: 0.88 })
  const sphere = new T.SphereGeometry(1, 10, 7)
  const box = new T.BoxGeometry()
  const coat = profile([
    [-0.085, 0],
    [-0.085, 1.04],
    [0.15, 0.9],
    [0.39, 0.97],
    [0.485, 1],
    [0.542, 0.82],
    [0.58, 0.44],
    [0.58, 0],
  ])
  const limb = profile([
    [-1, 0],
    [-1, 0.76],
    [-0.89, 0.8],
    [-0.83, 0.75],
    [-0.3, 0.98],
    [0, 1],
    [0.09, 0.68],
    [0.09, 0],
  ])
  const parts = new Map<T.BufferGeometry, Part[]>()
  const animate: ((t: number) => void)[] = []

  function add(
    geo: T.BufferGeometry,
    bone: T.Object3D,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    rz = 0
  ) {
    const local = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)),
      new T.Vector3(w, h, d)
    )
    if (!parts.has(geo)) parts.set(geo, [])
    parts.get(geo)!.push({ bone, local, color })
  }

  for (const [x, z, a, b, phase, speed, size] of walks) {
    const length = Math.hypot(a - x, b - z)
    const yaw = Math.atan2(x - a, z - b)
    const turnaround = 1.12
    const duration = length / speed + turnaround
    for (let n = 0; n < size; n++) {
      const id = animate.length
      const lane = (n - (size - 1) * 0.5) * 0.92
      const person = new T.Object3D()
      const scale = 0.934 + ((id * 7) % 13) * 0.011
      person.scale.setScalar(scale)
      const waist = joint(person, 0, 0.88)
      const torso = joint(waist, 0, 0)
      const head = joint(torso, 0, 0.645, -0.023)
      const skin = skinTones[id % skinTones.length]
      const hair = hairColors[id % hairColors.length]
      const top = jackets[id % jackets.length]
      const pants = trousers[id % trousers.length]
      const bag = accessories[id % accessories.length]
      const shoe = id % 3 === 2 ? 0x563a2e : 0x282526
      const sole = id % 4 === 0 ? 0xc4baa7 : 0x1c1b1b
      const width = 0.18 + ((id * 3) % 5) * 0.009
      const long = id % 3 === 1
      const hood = id % 3 === 0
      const pack = id % 4 === 0 || id % 4 === 3
      const hem = long ? 0.185 : 0
      add(coat, torso, top, 0, -hem, 0, width, 1 + hem / 0.58, 0.139)
      add(box, torso, 0x383336, 0, 0.21 - hem / 2, -0.133, 0.009, 0.54 + hem, 0.009)
      add(sphere, torso, skin, 0, 0.597, 0, 0.067, 0.094, 0.067)
      if (hood) add(sphere, torso, top, 0, 0.534, 0.1, 0.157, 0.091, 0.106, 0.4)
      if (long) {
        add(sphere, torso, bag, 0, 0.572, -0.017, 0.134, 0.071, 0.135)
        add(box, torso, bag, -0.051, 0.393, -0.14, 0.078, 0.329, 0.023, 0, -0.07)
      }
      if (pack) {
        add(box, torso, bag, 0, 0.285, 0.188, 0.292, 0.346, 0.131)
        add(sphere, torso, bag, 0, 0.457, 0.19, 0.147, 0.077, 0.071)
        add(box, torso, 0x2b2826, 0, 0.219, 0.273, 0.234, 0.181, 0.048)
        add(box, torso, bag, 0, 0.208, 0.28, 0.23, 0.161, 0.043)
        add(box, torso, 0xbf9c72, 0, 0.42, 0.259, 0.052, 0.037, 0.008)
      } else if (id % 2) {
        add(box, torso, bag, 0, 0.275, -0.141, 0.038, 0.664, 0.016, 0, 0.632)
        add(box, waist, bag, 0.202, -0.096, 0, 0.087, 0.226, 0.254)
        add(box, waist, 0x453a33, 0.242, -0.05, 0, 0.021, 0.138, 0.259)
      }
      // Layered hair, jaw, ears and a shallow nose keep the silhouette legible in profile.
      add(sphere, head, skin, 0, 0.119, 0, 0.089, 0.117, 0.1)
      add(sphere, head, skin, 0, 0.064, -0.026, 0.075, 0.072, 0.078)
      add(sphere, head, skin, 0, 0.086, -0.099, 0.014, 0.025, 0.021, 0.35)
      add(sphere, head, hair, 0, 0.177, 0.008, 0.097, 0.077, 0.107)
      add(sphere, head, hair, 0, 0.12, 0.056, 0.092, 0.111, 0.065)
      if (id % 3 === 1) {
        add(sphere, head, hair, 0, 0.03, 0.09, 0.117, 0.183, 0.074, -0.18)
      } else if (id % 4 === 0) {
        add(sphere, head, bag, 0, 0.211, 0, 0.102, 0.071, 0.112)
        add(sphere, head, bag, 0, 0.182, 0, 0.108, 0.027, 0.115)
      } else if (id % 3 === 2) {
        add(sphere, head, hair, 0, 0.036, -0.026, 0.077, 0.054, 0.079)
      }
      const legs = [-1, 1].map((side) => {
        add(sphere, head, skin, 0.087 * side, 0.09, 0.002, 0.013, 0.026, 0.017)
        add(sphere, head, 0x49372e, 0.035 * side, 0.114, -0.093, 0.009, 0.004, 0.005)
        if (pack) {
          add(box, torso, bag, side * 0.123, 0.39, -0.114, 0.041, 0.34, 0.037, -0.1)
          add(sphere, torso, bag, side * 0.123, 0.528, 0.011, 0.028, 0.04, 0.15)
        }
        const arm = joint(torso, side * width, 0.471)
        arm.rotation.z = 0.091 * side
        const elbow = joint(arm, 0, -0.291)
        add(sphere, arm, top, 0, 0, 0, 0.072, 0.076, 0.08)
        add(limb, arm, top, 0, 0, 0, 0.069, 0.296, 0.077)
        add(limb, elbow, top, 0, 0, 0, 0.058, 0.257, 0.066)
        add(sphere, elbow, skin, 0, -0.309, 0, 0.035, 0.076, 0.047)
        const thigh = joint(waist, side * 0.092, 0)
        const shin = joint(thigh, 0, -0.42)
        const ankle = joint(shin, 0, -0.41)
        add(limb, thigh, pants, 0, 0, 0, 0.097, 0.425, 0.109)
        add(limb, shin, pants, 0, 0, 0, 0.075, 0.416, 0.084)
        add(sphere, ankle, shoe, 0, -0.024, -0.02, 0.059, 0.06, 0.092)
        add(sphere, ankle, shoe, 0, -0.044, -0.089, 0.061, 0.039, 0.099)
        add(sphere, ankle, sole, 0, -0.073, -0.061, 0.064, 0.018, 0.134)
        return { arm, elbow, thigh, shin, ankle, side }
      })
      animate.push((t) => {
        const time = (t + duration * phase) % (2 * duration)
        const returning = time >= duration
        const local = time % duration
        const distance = Math.min(length, local * speed)
        const u = returning ? 1 - distance / length : distance / length
        const turn = ease(clamp((local - length / speed) / turnaround))
        const walking = clamp(Math.min(distance, length - distance) / 0.42)
        const gait = ((t * speed) / (1.15 * scale) + id * 0.317) % 1
        const sway = Math.cos(gait * tau) * walking
        person.position.set(
          x + (a - x) * u + Math.cos(yaw) * lane,
          x >= 22 ? -0.018 : -0.074,
          z + (b - z) * u - Math.sin(yaw) * lane
        )
        person.rotation.y = yaw + (returning ? Math.PI : 0) + turn * Math.PI
        const hip = 0.881 - 0.017 * walking * Math.cos(gait * tau * 2)
        waist.position.y = hip
        torso.rotation.set(0.041, sway * 0.083, 0.02 * walking * Math.sin(gait * tau))
        head.rotation.y =
          0.13 * Math.sin(0.93 * t + id) +
          lane * (returning ? -1 : 1) * 0.64 * (1 + Math.sin(0.71 * t + phase)) * 0.5
        for (const { arm, elbow, thigh, shin, ankle, side } of legs) {
          // Stance covers 54% of a stride. Solve both leg segments to keep
          // the planted foot still while the other swings through.
          const step = (gait + (side > 0 ? 0.5 : 0)) % 1
          const swing = clamp((step - 0.54) / 0.46)
          const reach = (step < 0.54 ? step / 0.54 : 1 - ease(swing)) - 0.5
          const footZ = 0.54 * 1.15 * reach * walking
          const lift = 0.115 * Math.sin(Math.PI * swing) ** 2 * walking
          const vertical = hip - 0.09 - lift
          const r = Math.hypot(vertical, footZ)
          const slope = Math.atan2(-footZ, vertical)
          const bend = Math.acos(clamp((0.42 ** 2 + r * r - 0.41 ** 2) / (0.84 * r)))
          thigh.rotation.x = slope + bend
          const shinAngle = Math.atan2(
            -footZ - 0.42 * Math.sin(thigh.rotation.x),
            vertical - 0.42 * Math.cos(thigh.rotation.x)
          )
          shin.rotation.x = shinAngle - thigh.rotation.x
          ankle.rotation.x = -shinAngle - 1.6 * lift
          arm.rotation.x = 0.286 * sway * side - 0.113
          elbow.rotation.x = 0.233 + 0.083 * sway * side
        }
        person.updateMatrixWorld(true)
      })
    }
  }

  // The invisible joint hierarchies drive one instance batch per shape.
  const batches = Array.from(parts, ([geometry, pieces]) => {
    const mesh = new T.InstancedMesh(geometry, fabric, pieces.length)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    pieces.forEach(({ color }, i) => mesh.setColorAt(i, new T.Color(color)))
    group.add(mesh)
    return { mesh, pieces }
  })
  const scratch = new T.Matrix4()
  function update(t: number) {
    for (const move of animate) move(t)
    for (const { mesh, pieces } of batches) {
      for (let i = 0; i < pieces.length; i++) {
        const { bone, local } = pieces[i]
        mesh.setMatrixAt(i, scratch.multiplyMatrices(bone.matrixWorld, local))
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  function dispose() {
    for (const { mesh } of batches) {
      mesh.geometry.dispose()
      mesh.dispose()
    }
    fabric.dispose()
  }
  return { group, update, dispose }
}

// A street comparison should show the same walking phase regardless of
// capture order or frame rate. Keep map thumbnails clear of passing figures.
export const CrowdMode = createContext<'live' | 'still' | 'hidden'>('live')

export function People() {
  const mode = useContext(CrowdMode)
  return mode === 'hidden' ? null : <Walkers still={mode === 'still'} />
}

function Walkers({ still }: { still: boolean }) {
  const people = useMemo(crowd, [])
  useEffect(() => people.dispose, [people])
  useFrame(({ clock }) => people.update(still ? 0 : clock.elapsedTime))
  return <primitive object={people.group} />
}
