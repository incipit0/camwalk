import * as T from 'three'
import { camDeckHeight, silverFootway } from '../bridgeProfile'
import type { Hull } from './hireFleet'
import { riverFigures } from './riverFigures'

// Pond side of w13488289. The two visitors stand in one balustrade bay,
// between the cart and the centre pier. Local +Z faces out over the river.
const paving = (x: number, z: number) => (camDeckHeight(x, z) ?? 0) + silverFootway.flags

function spot(x: number, z: number, yaw: number) {
  const root = new T.Object3D()
  root.position.set(x, paving(x, z), z)
  root.rotation.y = yaw
  root.updateMatrix()
  return root
}

export function silverVisitors() {
  const { mesh, oval, moved, dispose } = riverFigures(56)
  mesh.castShadow = mesh.receiveShadow = true
  const photo = spot(-140.9984, 236.4821, 0.7),
    friend = spot(-141.6705, 237.0261, 0.81)
  const head = new T.Object3D(),
    foot = new T.Vector3()
  const oat = 0xffedc5,
    gold = 0xe39830,
    navy = 0x264865,
    leather = 0x543629
  const dark = 0x331f20,
    fair = 0xf0b08a,
    tan = 0xb97049,
    red = 0xb54c3c
  const sides = [-1, 1]
  for (const person of [photo, friend]) {
    const upright = person === photo
    for (const s of sides) {
      foot.set(0.1 * s, 0, 0.05).applyMatrix4(person.matrix)
      const y = paving(foot.x, foot.z) - person.position.y
      oval(leather, s * 0.1, 0.073 + y, 0.067, 0.087, 0.08, 0.142, 0, 0, person)
      oval(upright ? 0x31415e : 0x625a48, s * 0.1, 0.47 + y, 0.032, 0.095, 0.434, 0.094, -0.04, 0, person)
    }
    oval(upright ? gold : navy, 0, 0.854, upright ? 0.022 : 0.032, 0.221, 0.135, 0.146, 0.08, 0, person)
    oval(
      upright ? gold : navy,
      0,
      1.038,
      upright ? 0.044 : 0.091,
      0.227,
      0.371,
      0.151,
      upright ? 0.12 : 0.32,
      0,
      person
    )
    oval(upright ? red : oat, 0, 1.337, upright ? 0.079 : 0.183, 0.157, 0.07, 0.142, 0.11, 0, person)
  }
  // A shoulder bag, and the other visitor resting both arms on the sloping stone.
  oval(leather, 0.013, 1.071, -0.091, 0.035, 0.354, 0.03, 0.12, -0.56, photo)
  oval(red, -0.14, 0.877, -0.103, 0.147, 0.145, 0.104, 0, 0.22, photo)
  for (const s of sides) {
    oval(navy, s * 0.207, 1.181, 0.253, 0.08, 0.164, 0.087, -0.79, s * 0.1, friend)
    oval(navy, s * 0.207, 1.144 + s * 0.021, 0.407, 0.068, 0.067, 0.125, 0, 0, friend)
    oval(tan, s * 0.202, 1.133 + s * 0.021, 0.533, 0.052, 0.052, 0.084, 0, 0, friend)
  }
  const fixed = mesh.count
  const middle = new T.Vector3().lerpVectors(photo.position, friend.position, 0.5)
  middle.y += 0.9
  mesh.boundingSphere = new T.Sphere(middle, 1.29)

  function face(person: T.Object3D, yaw: number, pitch: number) {
    const upright = person === photo
    const skin = upright ? fair : tan
    head.position.set(0, upright ? 1.518 : 1.49, upright ? 0.095 : 0.258)
    head.rotation.set(pitch, yaw, 0, 'YXZ')
    head.updateMatrix()
    head.matrix.premultiply(person.matrix)
    oval(skin, 0, 0, 0.037, 0.138, 0.166, 0.138, 0, 0, head)
    oval(dark, 0, 0.043, -0.038, 0.166, 0.157, 0.144, 0, 0, head)
    for (const s of sides) {
      oval(dark, 0.053 * s, 0.013, 0.16, 0.013, 0.019, 0.014, 0, 0, head)
      oval(skin, 0.13 * s, -0.018, 0.048, 0.028, 0.039, 0.028, 0, 0, head)
      if (upright) oval(dark, s * 0.136, 0.009, -0.006, 0.052, 0.118, 0.102, 0.14, 0, head)
    }
    oval(skin, 0, -0.025, 0.172, 0.021, 0.024, 0.021, 0, 0, head)
    oval(leather, 0, -0.064, 0.159, 0.029, 0.006, 0.008, 0, 0, head)
    if (upright) oval(dark, -0.036, 0.184, -0.087, 0.091, 0.082, 0.09, 0, 0, head)
    else {
      oval(oat, 0, 0.128, -0.012, 0.172, 0.099, 0.166, 0, 0, head)
      oval(oat, 0, 0.096, 0.143, 0.149, 0.018, 0.114, 0.064, 0, head)
    }
  }

  function update(t: number, boats?: readonly Hull[]) {
    // As an occupied hire punt comes up the channel, lift the camera,
    // then lower it as the bow disappears beneath the parapet.
    let watch = 0,
      lift = 0,
      bearing = 0,
      weight = 0
    if (boats)
      for (const boat of boats) {
        if (!(boat.driver || boat.localDriver)) continue
        const x = boat.x - photo.position.x,
          z = boat.z - photo.position.z
        const ahead = x * 0.61 + z * 0.79
        if (ahead <= 0 || x * x + z * z >= 24 ** 2) continue
        const d = Math.hypot(x, z)
        const focus = (1 - T.MathUtils.smoothstep(d, 18, 24)) * T.MathUtils.smoothstep(ahead, 0, 2.5)
        watch = Math.max(watch, focus)
        lift = Math.max(lift, focus * T.MathUtils.smoothstep(d, 3, 6))
        bearing += focus * T.MathUtils.clamp(Math.atan2(x, z) - 0.7, -0.6, 0.6)
        weight += focus
      }
    if (weight) bearing /= weight
    mesh.count = fixed
    face(
      friend,
      (1 - watch) * (0.25 + 0.26 * Math.sin(0.62 * t)) + watch * (bearing - 0.11),
      0.19 + 0.25 * watch
    )
    face(photo, 0.19 * Math.sin(0.71 * t) * (1 - lift) + 0.45 * lift * bearing, 0.23 - 0.064 * lift)
    const y = 1.226 + 0.29 * lift,
      z = 0.318 + 0.091 * lift
    for (const s of sides) {
      oval(gold, s * 0.208, 1.171 + 0.064 * lift, 0.146, 0.084, 0.17, 0.082, -0.59 - 0.42 * lift, 0, photo)
      oval(
        gold,
        s * 0.168,
        1.149 + 0.218 * lift,
        0.259 + 0.047 * lift,
        0.063,
        0.15 + 0.045 * lift,
        0.065,
        0.94 - 0.44 * lift,
        s * 0.36,
        photo
      )
      oval(fair, s * 0.103, y, z, 0.048, 0.063, 0.052, 0, 0, photo)
    }
    oval(0x29262b, 0, y, z, 0.137, 0.084, 0.061, 0, 0, photo)
    oval(0x838081, 0, y - 0.01, z + 0.055, 0.068, 0.068, 0.06, 0, 0, photo)
    oval(0x152738, 0, y - 0.017, z + 0.09, 0.052, 0.052, 0.04, 0, 0, photo)
    moved(fixed)
  }
  return { mesh, update, dispose }
}
