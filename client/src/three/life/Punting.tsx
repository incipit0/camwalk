import { useContext, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { StreetFrustum } from '../streetFrustum'
import { puntRoutes, type PuntPose } from './puntMotion'
import { HireTraffic, type Hull } from './hireFleet'
import { poleStroke } from './poleStroke'
import { poleWater } from './poleWater'
import { puntSpace } from './puntSpace'
import { puntWake } from './puntWake'
import { riverViewDistance } from './riverFigures'
import { silverVisitors } from './silverVisitors'
import { reportStreetSound } from './sources'

const sides = [-1, 1]
const coats = [0xae5142, 0x425373, 0xdca546, 0x467b79, 0x9f7c9b, 0x8d9ca6, 0xf2dbb3]
const skin = [0xd99970, 0x956249, 0xf0c6a4, 0xbd8762, 0x7a4934]
const hair = [0x372722, 0x271d17, 0xb48456, 0x563122]
const seats = [0x8e3839, 0x274c6d, 0x275951]
const { sin, cos, PI } = Math
const { smoothstep } = T.MathUtils
const navy = 0x293649,
  shoe = 0x352b27,
  timber = 0x875237
const nearCam = ({ x, z }: T.Vector3) => x < -5 && x > -360 && z > -390 && z < 570

// One draw per primitive across the fleet. Only animate visible crews, with
// both the reflected and the direct views sharing the same transforms.
export function puntFleet(scene?: T.Scene) {
  const root = new T.Group()
  const group = new T.Group()
  const routes = puntRoutes()
  const space = puntSpace(routes)
  const wake = puntWake(routes.length, { beam: 0.68, reach: 3.48 })
  const plants = poleWater(routes.length, scene)
  root.add(group, wake.mesh, plants.mesh)
  const trails = routes.map(() => ({
    x: 0,
    z: 0,
    yaw: 0,
    speed: 0,
    guide: { heel: new T.Vector3(), tip: new T.Vector3() },
  }))
  const active: ((typeof trails)[number] | undefined)[] = []
  const material = new T.MeshLambertMaterial()
  function batch(geometry: T.BufferGeometry, perBoat: number) {
    const capacity = routes.length * perBoat
    const mesh = new T.InstancedMesh(geometry, material, capacity)
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(3 * capacity), 3).setUsage(
      T.DynamicDrawUsage
    )
    mesh.count = 0
    group.add(mesh)
    return mesh
  }
  const timberwork = batch(new T.BoxGeometry(), 40)
  const round = batch(new T.SphereGeometry(1, 8, 6), 116)
  const rods = batch(new T.CylinderGeometry(0.86, 1, 1, 7), 64)
  const batches = [timberwork, round, rods]
  const boat = new T.Object3D(),
    body = new T.Object3D(),
    head = new T.Object3D(),
    part = new T.Object3D()
  const upright = new T.Vector3(0, 1, 0),
    axis = new T.Vector3()
  const colours = new Map<number, T.Color>()
  let frame = boat
  let distant = false

  function add(mesh: T.InstancedMesh, tint: number) {
    part.updateMatrix()
    part.matrixWorld.multiplyMatrices(frame.matrixWorld, part.matrix)
    mesh.setMatrixAt(mesh.count, part.matrixWorld)
    let rgb = colours.get(tint)
    if (!rgb) {
      rgb = new T.Color(tint)
      colours.set(tint, rgb)
    }
    mesh.setColorAt(mesh.count++, rgb)
  }
  function shape(
    mesh: T.InstancedMesh,
    tint: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tilt = 0
  ) {
    part.position.set(x, y, z)
    part.scale.set(w, h, d)
    part.rotation.set(0, 0, tilt)
    add(mesh, tint)
  }
  function rod(tint: number, r: number, x: number, y: number, z: number, X: number, Y: number, Z: number) {
    axis.set(X - x, Y - y, Z - z)
    part.position.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2)
    part.scale.set(r, axis.length(), r)
    part.quaternion.setFromUnitVectors(upright, axis.normalize())
    add(rods, tint)
  }

  // The broad deck aft carries the guide. Opposed seats and narrow cap rails
  // follow the moored boats in punt.ts. Dimensions and colours are estimates.
  function hull(id: number) {
    const cushion = seats[id % seats.length]
    shape(timberwork, timber, 0, 0, 0, 7, 0.14, 1.34)
    if (distant) shape(timberwork, 0xb88453, 0, 0.087, 0, 5.1, 0.046, 1.2)
    else for (let i = -3; i <= 3; i++) shape(timberwork, 0xb88453, 0, 0.087, i * 0.174, 5.1, 0.046, 0.164)
    for (const side of sides) {
      shape(timberwork, 0x563325, 0, 0.12, side * 0.668, 7, 0.378, 0.088)
      shape(timberwork, 0xc49a6b, 0, 0.313, side * 0.668, 7.08, 0.047, 0.11)
      shape(timberwork, timber, side * 3.47, 0.13, 0, 0.088, 0.374, 1.33)
      for (let i = -2; i <= 2; i++)
        shape(timberwork, 0xac7950, side * 2.99, 0.287, i * 0.25, 0.96, 0.077, 0.239)
      for (const facing of sides) {
        const x = side * 1.19 - facing * 0.83
        shape(timberwork, cushion, x, 0.177, 0, 0.63, 0.116, 1.21)
        shape(timberwork, timber, x - facing * 0.325, 0.408, 0, 0.079, 0.52, 1.226, facing * 0.14)
        shape(timberwork, cushion, x - facing * 0.26, 0.408, 0, 0.075, 0.46, 1.192, facing * 0.14)
      }
    }
  }

  function face(id: number, x: number, y: number, z: number, yaw: number, guide = false) {
    const complexion = skin[id % skin.length],
      colour = hair[id % hair.length]
    const parent = frame
    head.position.set(x, y, z)
    head.rotation.y = yaw
    head.updateMatrix()
    head.matrixWorld.multiplyMatrices(frame.matrixWorld, head.matrix)
    frame = head
    shape(round, complexion, 0, -0.126, 0, 0.069, 0.101, 0.065)
    shape(round, complexion, 0, 0, 0, 0.11, 0.138, 0.095)
    shape(round, colour, -0.018, 0.075, 0, 0.114, 0.083, 0.103)
    shape(round, colour, -0.072, 0.026, 0, 0.058, guide || id % 3 ? 0.093 : 0.187, 0.096)
    if (!distant) {
      shape(round, complexion, 0.102, -0.012, 0, 0.02, 0.022, 0.014)
      for (const side of sides) shape(round, shoe, 0.103, 0.012, side * 0.036, 0.006, 0.006, 0.011)
    }
    if (guide) {
      shape(round, 0xd9b578, 0, 0.095, 0, 0.179, 0.016, 0.163)
      shape(round, 0xe6c58b, -0.009, 0.129, 0, 0.119, 0.077, 0.116)
      shape(round, navy, -0.009, 0.121, 0, 0.124, 0.028, 0.119)
    }
    frame = parent
  }

  function passenger(id: number, x: number, z: number, direction: number, t: number, ashore = 0) {
    const stand = smoothstep(ashore, 0, 0.27)
    const turn = smoothstep(ashore, 0.23, 0.42)
    const step = smoothstep(ashore, 0.4, 1)
    const rise = sin(PI * step)
    const y = 0.33 + 0.643 * stand + 0.204 * rise - 0.08 * step
    body.position.set(x + direction * 0.287 * stand, y, z + step * 1.32)
    body.rotation.y = direction > 0 ? 0 : PI + (turn * PI) / 2
    body.updateMatrix()
    body.matrixWorld.multiplyMatrices(boat.matrixWorld, body.matrix)
    frame = body
    const cloth = coats[id % coats.length],
      complexion = skin[id % skin.length]
    const lean = 0.018 * sin(t * 1.69 + id) + 0.13 * sin(PI * stand)
    shape(round, navy, 0, 0, 0, 0.165, 0.113, 0.18)
    shape(round, cloth, lean / 2, 0.263, 0, 0.155, 0.326, 0.202, -lean * 2)
    if (!(id % 3)) shape(round, coats[(id + 3) % coats.length], lean, 0.485, 0, 0.139, 0.062, 0.144)
    face(id, lean, 0.654, 0, 0.43 * sin(t * 0.64 + id * 2))
    for (const s of sides) {
      const lift = 0.135 * Math.max(0, sin(4 * PI * step) * s)
      const knee = 0.383 - 0.302 * stand + lift
      const h = 0.106 - 0.492 * stand + lift
      const foot = 0.591 * (1 - stand) + rise * s * 0.15 * cos(4 * PI * step)
      const floor = -0.173 - 0.636 * stand + lift
      rod(navy, 0.088, 0, 0, s * 0.091, knee, h, s * 0.119)
      if (!distant || ashore) {
        rod(navy, 0.066, knee, h, s * 0.119, foot, floor, s * 0.119)
        shape(round, shoe, foot + 0.053, floor, s * 0.119, 0.119, 0.052, 0.055)
      }
      const hand = 0.293 - 0.208 * stand
      rod(cloth, 0.068, lean, 0.463, s * 0.154, 0.05, 0.21, s * 0.206)
      rod(cloth, 0.056, 0.05, 0.21, s * 0.206, hand, 0.19 - 0.31 * stand, s * 0.157)
      if (!distant) shape(round, complexion, hand, 0.19 - 0.31 * stand, s * 0.157, 0.069, 0.049, 0.045)
    }
    frame = boat
  }

  // Wide stance on the till. Plant the shoe, let it trail as a rudder,
  // then lift it clear and bring it back alongside the rear foot.
  // https://www.scudamores.com/how-to-punt
  // Waistcoat, shirt sleeves and low stance at Magdalene Bridge, 10 Aug 2025
  // https://www.youtube.com/watch?v=2SQKrPpGNkY&t=88s
  const guide = poleStroke()
  // Guides work on the port side. Map the shared stance into the hull's
  // +X forward, -Z outboard frame without reflecting instanced geometry.
  function link(tint: number, r: number, a: T.Vector3, b: T.Vector3) {
    rod(tint, r, -a.z, a.y, -a.x, -b.z, b.y, -b.x)
  }
  function punter(pose: PuntPose, id: number, visible: boolean) {
    guide.sample(pose.phase, pose.stroke)
    const { waist, head, heel, tip, limbs } = guide
    body.position.set(-3.01, 0.326, -0.27)
    body.rotation.y = 0
    body.updateMatrix()
    body.matrixWorld.multiplyMatrices(boat.matrixWorld, body.matrix)
    const pole = trails[id].guide
    pole.heel.set(-heel.z, heel.y, -heel.x).applyMatrix4(body.matrixWorld)
    pole.tip.set(-tip.z, tip.y, -tip.x).applyMatrix4(body.matrixWorld)
    if (!visible) return
    frame = body
    const waistcoat = id % 2 ? 0x426886 : navy,
      cloth = 0xf4efe3,
      complexion = skin[id % skin.length]
    const tilt = Math.atan2(head.z - waist.z, head.y - waist.y)
    shape(round, navy, -waist.z, waist.y, -waist.x, 0.153, 0.121, 0.169)
    shape(round, waistcoat, -waist.z - 0.24 * tilt, waist.y + 0.234, -0.06, 0.184, 0.323, 0.217, tilt)
    const a = limbs[0].shoulder,
      b = limbs[1].shoulder
    part.position.set(-(a.z + b.z) / 2, (a.y + b.y) / 2, -(a.x + b.x) / 2)
    part.quaternion.setFromUnitVectors(upright, axis.set(a.z - b.z, b.y - a.y, a.x - b.x).normalize())
    part.scale.set(0.139, 0.277, 0.139)
    add(round, waistcoat)
    shape(round, cloth, -head.z, head.y - 0.239, -head.x, 0.074, 0.102, 0.096)
    face(id, -head.z, head.y, -head.x, 0.58 - tilt, true)
    link(0xbbb8a8, 0.027, heel, tip)
    for (const { hip, knee, ankle, shoulder, elbow, hand } of limbs) {
      link(navy, 0.095, hip, knee)
      link(navy, 0.071, knee, ankle)
      shape(round, shoe, -ankle.z + 0.041, 0.082, -ankle.x, 0.138, 0.084, 0.071)
      shape(round, cloth, -shoulder.z, shoulder.y, -shoulder.x, 0.085, 0.096, 0.086)
      if (!distant) {
        shape(round, navy, -knee.z, knee.y, -knee.x, 0.093, 0.093, 0.093)
        shape(round, cloth, -elbow.z, elbow.y, -elbow.x, 0.077, 0.077, 0.077)
      }
      link(cloth, 0.077, shoulder, elbow)
      link(complexion, 0.052, elbow, hand)
      shape(round, complexion, -hand.z, hand.y, -hand.x, 0.054, 0.068, 0.057)
    }
    frame = boat
  }

  const frustum = new StreetFrustum()
  const bounds = new T.Sphere(new T.Vector3(), 6)
  let visitors: ReturnType<typeof silverVisitors> | undefined
  function update(
    camera: T.Camera,
    t: number,
    rain: boolean,
    night: boolean,
    xr = false,
    hires?: readonly Hull[]
  ) {
    space.clear()
    const eye = camera.position
    group.visible = wake.mesh.visible = plants.mesh.visible = false
    if (visitors) visitors.mesh.visible = false
    if (night || !nearCam(eye)) {
      // Clear the old track once, including any pole midway through a dip.
      if (active.length) {
        active.length = 0
        wake.update(camera, t, active, xr)
        plants.update(camera, t, active, xr)
      }
      return
    }
    frustum.update(camera)
    if (!rain && (eye.x + 141.3) ** 2 + (eye.z - 236.8) ** 2 < riverViewDistance ** 2) {
      if (!visitors) {
        visitors = silverVisitors()
        root.add(visitors.mesh)
      }
      // The pair stand above the water. Let each camera cull their mesh
      // independently so a downward view can still see their reflection.
      visitors.mesh.visible = true
      visitors.update(t, hires)
    }
    for (const mesh of batches) mesh.count = 0
    for (let id = 0; id < routes.length; id++) {
      active[id] = undefined
      if (rain && (id % 2 || id >= 6)) continue
      const pose = space.sample(id, t, hires)
      const { x, z, yaw, speed, ashore } = pose
      const distance = (x - eye.x) ** 2 + (z - eye.z) ** 2
      if (distance < 25 ** 2) reportStreetSound('punt', x, z, speed)
      if (distance > riverViewDistance ** 2) continue
      // A guide that has just passed behind us can still leave a visible
      // trail. Guides face +X, whereas the hire boats face -Z.
      const trail = trails[id]
      trail.x = x
      trail.z = z
      trail.yaw = yaw - PI / 2
      trail.speed = speed
      active[id] = trail
      bounds.center.set(x, 0, z)
      const visible = xr || frustum.intersectsSphere(bounds)
      distant = distance >= 36 ** 2
      if (!visible && distant) continue
      boat.position.set(x, -0.025 + 0.011 * sin(1.8 * t + id), z)
      boat.rotation.set(
        0.012 * sin(1.2 * t + id) + 0.037 * sin(ashore * PI),
        yaw,
        0.004 * sin(1.5 * t - id),
        'YXZ'
      )
      boat.updateMatrixWorld()
      // Keep nearby pole contacts audible even outside the frame.
      punter(pose, id, visible)
      if (!visible) continue
      group.visible = true
      hull(id)
      for (const side of sides) {
        const first = 3 * id + (side > 0 ? 3 : 0)
        passenger(first, 2.02 * side, 0.29, -side, t, side > 0 ? ashore : 0)
        passenger(first + 1, 2.02 * side, -0.29, -side, t)
        if (id % 2 === 0) passenger(first + 2, 0.36 * side, 0.084 * side, side, t)
      }
    }
    wake.update(camera, t, active, xr)
    plants.update(camera, t, active, xr)
    if (!group.visible) return
    for (const mesh of batches) {
      const colors = mesh.instanceColor!
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
      colors.clearUpdateRanges()
      colors.addUpdateRange(0, mesh.count * 3)
      colors.needsUpdate = mesh.instanceMatrix.needsUpdate = true
    }
  }
  function dispose() {
    space.clear()
    root.removeFromParent()
    wake.dispose()
    plants.dispose()
    visitors?.dispose()
    for (const mesh of batches) {
      mesh.dispose()
      mesh.geometry.dispose()
    }
    material.dispose()
  }
  return { root, group, wake, plants, update, dispose }
}

export function Punting({ rain, night }: { rain: boolean; night: boolean }) {
  const hires = useContext(HireTraffic)
  const root = useRef<T.Group>(null)
  const fleet = useRef<ReturnType<typeof puntFleet>>()
  useEffect(
    () => () => {
      fleet.current?.dispose()
      fleet.current = undefined
    },
    []
  )
  useFrame(({ camera, clock, gl, scene }) => {
    if (!fleet.current) {
      if (night || !nearCam(camera.position) || !root.current) return
      fleet.current = puntFleet(scene)
      root.current.add(fleet.current.root)
    }
    fleet.current.update(camera, clock.elapsedTime, rain, night, gl.xr.isPresenting, hires)
  })
  return <group ref={root} dispose={null} />
}
