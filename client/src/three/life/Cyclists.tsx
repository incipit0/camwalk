import { useContext, useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { streetViewDistance } from '@camwalk/shared'
import { StreetFrustum } from '../streetFrustum'
import { StreetConditions, type Conditions } from './conditions'
import { cycleTraffic } from './cycleRoutes'
import type { StreetObserver } from './streetObserver'
import { reportStreetSound } from './sources'

// Local +X points along the bicycle, +Z to its right. The spoke reflector
// turns with the tyre, even when the crank is stationary on a descent.
const radius = 0.347
const steel = 0x9da2a3,
  rubber = 0x242329
function wheel() {
  const parts: T.BufferGeometry[] = []
  function add(part: T.BufferGeometry, hex: number) {
    const color = new T.Color(hex)
    const vertex = new T.BufferAttribute(new Float32Array(part.attributes.position.count * 3), 3)
    for (let i = 0; i < vertex.count; i++) vertex.setXYZ(i, color.r, color.g, color.b)
    parts.push(part.setAttribute('color', vertex))
  }
  add(new T.TorusGeometry(radius - 0.023, 0.023, 6, 28), rubber)
  add(new T.TorusGeometry(radius - 0.047, 0.011, 4, 28), steel)
  for (let i = 0; i < 9; i++) add(new T.BoxGeometry(0.005, 0.61, 0.005).rotateZ((i * Math.PI) / 9), steel)
  add(new T.BoxGeometry(0.021, 0.087, 0.018).translate(0, 0.212, 0), 0xfaae3e)
  return mergeGeometries(parts)
}

// One batch per shape across all active bikes. Reuse the same temporary
// transforms for limbs and frame tubes instead of a joint tree per rider.
export function bicycles() {
  const traffic = cycleTraffic()
  for (const path of traffic) path.bounds.expandByScalar(streetViewDistance)
  const capacity = traffic.reduce((n, p) => n + p.riders.length, 0)
  const group = new T.Group()
  const view = new StreetFrustum()
  const bounds = new T.Sphere(new T.Vector3(), 2.3)
  const batches: T.InstancedMesh[] = []
  const paint = new T.MeshStandardMaterial({ roughness: 0.78 })
  const frame = new T.Object3D(),
    part = new T.Object3D()
  const matrix = new T.Matrix4(),
    axis = new T.Vector3(0, 1, 0),
    vector = new T.Vector3()
  const palette = new Map<number, T.Color>()
  const sides = [-1, 1],
    hubs = [-0.53, 0.53]
  function batch(geometry: T.BufferGeometry, perRider: number, material = paint) {
    const mesh = new T.InstancedMesh(geometry, material, capacity * perRider)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    batches.push(mesh)
    return mesh
  }
  const tyres = batch(wheel(), 2, new T.MeshStandardMaterial({ vertexColors: true }))
  const tubes = batch(new T.CylinderGeometry(1, 1, 1, 7), 40)
  const fabric = batch(new T.SphereGeometry(1, 9, 6), 40)
  function place(mesh: T.InstancedMesh, color?: number) {
    part.updateMatrix()
    mesh.setMatrixAt(mesh.count, matrix.multiplyMatrices(frame.matrix, part.matrix))
    if (color !== undefined) {
      let tint = palette.get(color)
      if (!tint) palette.set(color, (tint = new T.Color(color)))
      mesh.setColorAt(mesh.count, tint)
    }
    mesh.count++
  }
  function rod(x: number, y: number, z: number, a: number, b: number, c: number, r: number, color: number) {
    vector.set(a - x, b - y, c - z)
    part.scale.set(r, vector.length(), r)
    part.position.set((x + a) / 2, (y + b) / 2, (z + c) / 2)
    part.quaternion.setFromUnitVectors(axis, vector.normalize())
    place(tubes, color)
  }
  function oval(x: number, y: number, z: number, w: number, h: number, d: number, color: number, angle = 0) {
    part.position.set(x, y, z)
    part.scale.set(w, h, d)
    part.rotation.set(0, 0, angle)
    place(fabric, color)
  }

  // Upright roadsters and commuters with rucksacks or rear panniers.
  // https://www.camcycle.org.uk/magazine/magazine151/article18/
  const colours = [0x763a32, 0x175f65, 0xc39239, 0x294064, 0xa4462c, 0x445139, 0x474056]
  const faces = [0xe0b192, 0x86543d, 0xc9845d, 0xf1c8ac, 0xae7250]
  const trousers = [0x313644, 0x565152, 0x395065]
  function draw(r: (typeof traffic)[number]['riders'][number], night: boolean, rain: boolean) {
    const { id, rear, front, pos, speed, crank } = r
    const dx = front.x - rear.x,
      dz = front.z - rear.z
    const curvature = ((pos.x - rear.x) * (front.z - pos.z) - (pos.z - rear.z) * (front.x - pos.x)) / 0.53 ** 3
    const lean = T.MathUtils.clamp((curvature * speed ** 2) / 9.81, -0.24, 0.24)
    frame.position.copy(rear).lerp(front, 0.5)
    frame.rotation.set(lean, Math.atan2(-dz, dx), Math.atan2(front.y - rear.y, Math.hypot(dx, dz)), 'YZX')
    frame.updateMatrix()
    part.scale.setScalar(1)
    for (const x of hubs) {
      part.position.set(x, radius, 0)
      part.rotation.set(0, x < 0 ? 0 : -Math.atan(curvature * 1.06), -r.rolled / radius)
      place(tyres)
    }
    const enamel = colours[id % colours.length]
    const jacket = colours[(id * 3 + 2) % colours.length]
    const skin = faces[id % faces.length],
      jeans = trousers[id % 3]
    const rack = id % 2 === 0
    rod(-0.04, 0.29, 0, -0.17, 0.94, 0, 0.021, enamel)
    rod(-0.04, 0.29, 0, 0.404, 0.745, 0, 0.024, enamel)
    rod(-0.14, rack ? 0.78 : 0.453, 0, 0.381, 0.817, 0, 0.017, enamel)
    rod(0.404, 0.745, 0, 0.345, 1.051, 0, 0.021, steel)
    rod(0.345, 1.051, 0, 0.411, 1.071, 0, 0.015, steel)
    rod(0.411, 1.071, -0.27, 0.411, 1.071, 0.27, 0.015, steel)
    oval(-0.16, 0.931, 0, 0.116, 0.036, 0.081, rubber)
    oval(-0.04, 0.29, 0.069, 0.091, 0.091, 0.018, rubber)
    rod(-0.53, radius, 0.06, -0.04, 0.207, 0.069, 0.009, rubber)
    if (rack) {
      rod(-0.685, 0.737, 0, -0.241, 0.737, 0, 0.014, steel)
      oval(-0.52, 0.562, -0.127, 0.157, 0.185, 0.082, 0x695244)
      oval(-0.52, 0.647, -0.132, 0.17, 0.091, 0.091, 0x46372d)
    }
    oval(-0.202, 0.849, 0, 0.025, 0.039, 0.032, night ? 0xff5439 : 0x9c201b)
    oval(0.436, 0.914, 0, 0.049, 0.041, 0.042, night ? 0xfff7b0 : steel)
    // Shift off the saddle and put a foot down to wait for a crossing.
    const stop = Math.max(0, 1 - speed / 0.88)
    const hipX = -0.154 + 0.171 * stop
    const hipY = 1.012 - 0.132 * stop
    const shoulder = 0.017 + 0.048 * (id % 3) + stop * 0.08
    const bob = 0.009 * Math.sin(2 * crank)
    const top = hipY + 0.462 + bob
    const face = shoulder + 0.072
    oval(hipX, hipY, 0, 0.119, 0.103, 0.17, jeans)
    oval(
      (hipX + shoulder) / 2,
      (top + hipY) / 2,
      0,
      0.145,
      0.332,
      0.191,
      jacket,
      -Math.atan2(shoulder - hipX, top - hipY)
    )
    if (!rack) {
      oval(shoulder - 0.263, top - 0.101, 0, 0.112, 0.218, 0.151, 0x243033, -0.44)
      oval(shoulder - 0.346, top - 0.12, 0, 0.045, 0.018, 0.094, 0xaaa995, -0.34)
    }
    rod(shoulder, top, 0, face, top + 0.145, 0, 0.066, skin)
    oval(face, top + 0.166, 0, 0.105, 0.131, 0.09, skin)
    oval(face + 0.101, top + 0.142, 0, 0.019, 0.025, 0.014, skin)
    oval(face - 0.043, top + 0.21, 0, 0.097, 0.128, 0.097, id % 2 ? 0x38281e : 0x654328)
    if (rain || id % 3) {
      oval(face, top + 0.242, 0, 0.151, 0.097, 0.116, id % 2 ? 0xebeade : enamel)
      oval(face, top + 0.214, 0, 0.153, 0.021, 0.119, rubber)
    }
    for (const s of sides) {
      const z = 0.057 * s
      rod(-0.53, radius, z, -0.04, 0.29, z, 0.014, enamel)
      rod(-0.53, radius, z, -0.14, 0.784, z, 0.013, enamel)
      rod(0.53, radius, z, 0.404, 0.745, z, 0.016, enamel)
      if (rack) rod(-0.53, radius, z, -0.602, 0.737, z, 0.009, steel)
      oval(face + 0.094, top + 0.174, 0.036 * s, 0.007, 0.005, 0.009, rubber)
      rod(shoulder, top, 0.151 * s, 0.201, 1.217, 0.22 * s, 0.072, jacket)
      oval(shoulder, top, 0.15 * s, 0.078, 0.084, 0.075, jacket)
      rod(0.201, 1.217, 0.22 * s, 0.41, 1.078, 0.243 * s, 0.055, jacket)
      oval(0.201, 1.217, 0.22 * s, 0.069, 0.068, 0.069, jacket)
      oval(0.41, 1.078, 0.243 * s, 0.058, 0.043, 0.043, skin)
      // Opposed cranks. Solve the knee forwards from the hip and ankle
      // using fixed 42 cm thighs and 41 cm shins throughout each stroke.
      const px = -0.04 + 0.165 * s * Math.cos(crank),
        py = 0.29 - 0.165 * s * Math.sin(crank)
      rod(-0.04, 0.29, s * 0.08, px, py, s * 0.08, 0.014, steel)
      rod(px, py, s * 0.08, px, py, s * 0.166, 0.017, rubber)
      const planted = s > 0 ? stop : 0
      const footX = (px - 0.056) * (1 - planted)
      const footY = py * (1 - planted) + 0.081
      const footZ = (0.126 + 0.115 * planted) * s
      const x = footX - hipX,
        y = footY - hipY,
        d = Math.hypot(x, y)
      const along = (d * d + 0.42 ** 2 - 0.41 ** 2) / (2 * d)
      const h = Math.sqrt(Math.max(0, 0.42 ** 2 - along ** 2))
      const kneeX = hipX + (x * along - y * h) / d,
        kneeY = hipY + (y * along + x * h) / d
      rod(hipX, hipY, 0.091 * s, kneeX, kneeY, 0.122 * s, 0.086, jeans)
      oval(kneeX, kneeY, 0.122 * s, 0.084, 0.084, 0.084, jeans)
      rod(kneeX, kneeY, 0.122 * s, footX, footY, footZ, 0.062, jeans)
      oval(footX + 0.052, footY - 0.013, footZ, 0.132, 0.06, 0.055, rubber)
      oval(footX + 0.052, footY - 0.064, footZ, 0.134, 0.018, 0.056, 0xaaa9a3)
    }
  }
  function update(
    seconds: number,
    camera: T.Camera,
    { night, rain }: Conditions,
    walker: StreetObserver = camera.position
  ) {
    const eye = camera.position
    view.update(camera)
    for (const mesh of batches) mesh.count = 0
    for (const path of traffic) {
      if (!path.bounds.containsPoint(eye)) continue
      path.advance(Math.min(0.12, seconds), walker, rain, night)
      for (const rider of path.riders) {
        if (!rider.visible) continue
        const distance = rider.pos.distanceToSquared(eye)
        if (distance > streetViewDistance ** 2) continue
        if ((rider.pos.x - walker.x) ** 2 + (rider.pos.z - walker.z) ** 2 < 20 ** 2 && rider.speed > 0.2)
          reportStreetSound('cycle', rider.pos.x, rider.pos.z, rider.speed)
        bounds.center.copy(rider.pos)
        if (distance > 65 ** 2 && !view.intersectsSphere(bounds)) continue
        draw(rider, night, rain)
      }
    }
    group.visible = tyres.count > 0
    if (!group.visible) return
    for (const mesh of batches) {
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) {
        mesh.instanceColor.clearUpdateRanges()
        mesh.instanceColor.addUpdateRange(0, mesh.count * 3)
        mesh.instanceColor.needsUpdate = true
      }
    }
  }
  function dispose() {
    for (const mesh of batches) {
      mesh.geometry.dispose()
      mesh.dispose()
    }
    paint.dispose()
    tyres.material.dispose()
  }
  return { group, update, dispose }
}

export function Cyclists(conditions: Conditions) {
  const bikes = useMemo(bicycles, [])
  const { listener } = useContext(StreetConditions)
  useEffect(() => bikes.dispose, [bikes])
  useFrame(({ camera }, dt) => bikes.update(dt, camera, conditions, listener?.current ?? camera.position))
  return <primitive object={bikes.group} />
}
