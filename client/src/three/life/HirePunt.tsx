import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { hireBerths } from '@camwalk/shared'
import { StreetFrustum } from '../streetFrustum'

export type HireHull = { x: number; z: number; yaw: number; speed?: number }

const sides = [-1, 1]
const walnut = 0x583524,
  mahogany = 0x885237,
  brass = 0xe7b155,
  piping = 0xe7c28e

// Bake the timber once for each viewing distance. The cushions, sheer
// stripes and till mat take one shared instance colour per berth.
function hireHull() {
  const common: T.BufferGeometry[] = [],
    fine: T.BufferGeometry[] = [],
    coarse: T.BufferGeometry[] = [],
    paint: T.BufferGeometry[] = []
  const cube = new T.BoxGeometry()
  cube.deleteAttribute('uv')
  const colour = new T.Color(),
    piece = new T.Object3D()
  function boxes(parts: T.BufferGeometry[]) {
    return (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      rgb = 0xffffff,
      rx = 0,
      ry = 0
    ) => {
      piece.position.set(x, y, z)
      piece.scale.set(w, h, d)
      piece.rotation.set(rx, ry, 0)
      piece.updateMatrix()
      const part = new T.BufferGeometry().copy(cube).applyMatrix4(piece.matrix)
      colour.setHex(rgb)
      const colors = new Float32Array(part.attributes.position.count * 3)
      for (let i = 0; i < colors.length; i += 3) colour.toArray(colors, i)
      part.setAttribute('color', new T.BufferAttribute(colors, 3))
      parts.push(part)
    }
  }
  const box = boxes(common),
    detail = boxes(fine),
    plain = boxes(coarse),
    trim = boxes(paint)

  // A dark joint shows between boards. Walking surfaces at 0.115 and 0.40.
  box(0, 0.023, 0, 1.28, 0.124, 7.4, walnut)
  box(0, 0.225, 2.85, 1.13, 0.28, 1.7, mahogany)
  box(0, 0.225, -3.25, 1.13, 0.28, 0.9, mahogany)
  plain(0, 0.1, -0.4, 1.14, 0.03, 4.8, 0xbf8b58)
  plain(0, 0.3825, 2.85, 1.09, 0.035, 1.7, 0xbf8b58)
  plain(0, 0.3825, -3.25, 1.09, 0.035, 0.9, 0xbf8b58)
  for (let i = -3; i <= 3; i++) {
    const oak = [0xc79562, 0xbf8b58, 0xcca273, 0xbd8c5f][Math.abs(i)]
    detail(i * 0.164, 0.1, -0.4, 0.157, 0.03, 4.8, oak)
    detail(i * 0.157, 0.3825, 2.85, 0.15, 0.035, 1.7, oak)
    detail(i * 0.157, 0.3825, -3.25, 0.15, 0.035, 0.9, oak)
  }
  for (const s of sides) {
    box(s * 0.61, 0.154, 0, 0.09, 0.38, 7.395, mahogany)
    box(s * 0.61, 0.37, 0, 0.12, 0.06, 7.4, walnut)
    trim(s * 0.654, 0.26, 0, 0.018, 0.142, 7.39)
    detail(s * 0.659, 0.191, 0, 0.013, 0.022, 7.39, brass)
    for (const z of [-2.67, -0.4, 1.87]) {
      detail(s * 0.545, 0.223, z, 0.059, 0.232, 0.079, walnut)
      detail(s * 0.61, 0.401, z, 0.027, 0.007, 0.027, brass)
    }
    for (const end of sides) detail(s * 0.61, 0.391, end * 3.62, 0.116, 0.025, 0.085, brass)
    // Two pairs of opposed seats, with a clear central aisle.
    for (const end of sides) {
      const x = s * 0.417
      const z = -0.4 + end * 1.625
      trim(x, 0.164, z, 0.298, 0.098, 0.66)
      detail(x, 0.204, z - end * 0.325, 0.294, 0.016, 0.024, piping)
      box(x, 0.35, z + end * 0.36, 0.315, 0.46, 0.066, walnut, end * 0.18)
      trim(x, 0.38, z + end * 0.307, 0.286, 0.343, 0.07, 0xffffff, end * 0.18)
      detail(x, 0.5, z + end * 0.327, 0.284, 0.017, 0.08, piping, end * 0.18)
    }
    // Cleats at the bow, leaving the stern edge flush for boarding.
    detail(s * 0.43, 0.437, -3.44, 0.058, 0.076, 0.071, walnut)
    detail(s * 0.43, 0.476, -3.44, 0.057, 0.034, 0.208, brass)
  }

  // Inlaid tread with two forward-facing chevrons, in the landing colours.
  detail(0, 0.4, 2.85, 0.9, 0.004, 1.37, brass)
  trim(0, 0.402, 2.85, 0.84, 0.003, 1.31)
  for (const s of sides) {
    for (const z of [2.73, 2.99]) detail(s * 0.103, 0.403, z, 0.056, 0.004, 0.301, 0xffdf99, 0, s * 0.89)
  }
  cube.dispose()
  const near = mergeGeometries([...common, ...fine])
  const far = mergeGeometries([...common, ...coarse])
  const accents = mergeGeometries(paint)
  for (const part of [...common, ...fine, ...coarse, ...paint]) part.dispose()
  return { near, far, accents }
}

// Tapered streaks at the trailing corners. Stretch with speed and
// swap ends when backing up, with no particles or geometry updates per stroke.
function makeWake() {
  const points: number[] = []
  const indices: number[] = []
  for (const s of sides) {
    for (const offset of [0, 0.17]) {
      for (let i = 0; i <= 6; i++) {
        const base = points.length / 3
        const f = i / 6
        const x = 0.59 + f * (0.8 - 0.22 * f) - offset
        const width = 0.046 * Math.sin(Math.PI * f)
        points.push(s * x, 0, f + offset, s * (x + width), 0, f + offset)
        if (i > 0) indices.push(base - 2, base - 1, base, base, base - 1, base + 1)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setIndex(indices)
  return geometry
}

const rangeSq = 140 ** 2

export function hireModels() {
  const group = new T.Group()
  const geometry = hireHull()
  const wood = new T.MeshLambertMaterial({ vertexColors: true })
  const foam = new T.MeshBasicMaterial({
    color: 0xd5eee1,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  foam.forceSinglePass = true
  const colors = hireBerths.map(({ color }) => new T.Color(color))
  function batch(shape: T.BufferGeometry, material: T.Material) {
    const mesh = new T.InstancedMesh(shape, material, colors.length)
    mesh.count = 0
    mesh.frustumCulled = false
    mesh.receiveShadow = material === wood
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    group.add(mesh)
    return mesh
  }
  const near = batch(geometry.near, wood)
  const far = batch(geometry.far, wood)
  const accents = batch(geometry.accents, wood)
  const wake = batch(makeWake(), foam)
  const meshes = [near, far, accents, wake]
  const frame = new T.Matrix4(),
    trail = new T.Matrix4(),
    scale = new T.Vector3(1, 1, 1)
  const view = new StreetFrustum(),
    sphere = new T.Sphere()
  function update(camera: T.Camera, time: number, hulls: readonly HireHull[], xr = false) {
    for (const mesh of meshes) mesh.count = 0
    group.visible = false
    let hasView = false
    for (let id = 0; id < hulls.length; id++) {
      const { x, z, yaw, speed = 0 } = hulls[id]
      sphere.center.set(x, 0, z)
      const distance = camera.position.distanceToSquared(sphere.center)
      if (distance >= rangeSq) continue
      const strength = Math.min(1, Math.abs(speed) / 1.7)
      sphere.radius = strength > 0.04 ? 6.4 : 3.9
      if (!xr) {
        if (!hasView) {
          view.update(camera)
          hasView = true
        }
        if (!view.intersectsSphere(sphere)) continue
      }
      frame.makeRotationY(yaw).setPosition(x, 0, z)
      const body = distance < 42 ** 2 ? near : far
      body.setMatrixAt(body.count++, frame)
      accents.setColorAt(accents.count, colors[id])
      accents.setMatrixAt(accents.count++, frame)
      if (strength <= 0.04) continue
      scale.z = 0.1 + strength * 1.9
      trail.makeRotationY(speed < 0 ? Math.PI : 0).scale(scale)
      trail.setPosition(0, 0.01, Math.sign(speed) * 3.52).premultiply(frame)
      wake.setMatrixAt(wake.count++, trail)
    }
    if (!accents.count) return
    group.visible = true
    foam.opacity = 0.32 + 0.05 * Math.sin(time * 4)
    for (const mesh of meshes) {
      mesh.visible = mesh.count > 0
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
    }
    accents.instanceColor!.needsUpdate = true
  }
  function dispose() {
    for (const mesh of meshes) {
      mesh.dispose()
      mesh.geometry.dispose()
    }
    wood.dispose()
    foam.dispose()
  }
  return { group, update, dispose }
}

// A survey has no connected players. Use exactly the same boats at rest.
export function HireFleet({ hulls = hireBerths }: { hulls?: readonly HireHull[] }) {
  const root = useRef<T.Group>(null)
  const fleet = useRef<ReturnType<typeof hireModels>>()
  useEffect(
    () => () => {
      fleet.current?.group.removeFromParent()
      fleet.current?.dispose()
      fleet.current = undefined
    },
    []
  )
  useFrame(({ camera, clock, gl }) => {
    if (!fleet.current) {
      const eye = camera.position
      if (!root.current || !hulls.some((h) => (h.x - eye.x) ** 2 + (h.z - eye.z) ** 2 < rangeSq)) return
      fleet.current = hireModels()
      root.current.add(fleet.current.group)
    }
    fleet.current.update(camera, clock.elapsedTime, hulls, gl.xr.isPresenting)
  })
  return <group ref={root} dispose={null} />
}
