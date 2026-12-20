import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { hireBerths } from '@camwalk/shared'
import { rng } from '../../art/pixel'
import { StreetFrustum } from '../streetFrustum'
import type { Hull } from './hireFleet'
import { poleWater } from './poleWater'
import { till, tread } from './puntDeck'
import { puntWake } from './puntWake'

export type HireHull = Omit<Hull, 'speed'> & { speed?: number }

const sides = [-1, 1]
const walnut = 0x583524,
  mahogany = 0x885237,
  brass = 0xe7b155,
  piping = 0xe7c28e

// Bake the grain only on the near hull. A narrow, repeating tile runs
// lengthwise along the boards. Mipmaps keep thin fibres quiet in motion.
function varnish(shape: T.BufferGeometry) {
  const n = 128
  const random = rng(49)
  const data = new Uint8Array(n * n * 4)
  const fibres = Array.from({ length: n }, () => random(46))
  for (let y = 0; y < n; y++) {
    const t = (Math.PI * 2 * y) / n
    for (let x = 0; x < n; x++) {
      const offset = x + n + 1.3 * Math.sin(t + Math.sin(x * 0.1)) + 0.4 * Math.sin(3 * t + x * 0.07)
      const i = Math.floor(offset)
      const streak = T.MathUtils.lerp(fibres[i % n], fibres[(i + 1) % n], offset - i)
      const shade = Math.min(250, 236 - streak + random(18) + 12 * Math.sin((offset * Math.PI) / 8))
      const at = (x + n * y) * 4
      data[at] = shade + 5
      data[at + 1] = shade
      data[at + 2] = shade - 6
      data[at + 3] = 255
    }
  }
  const map = new T.DataTexture(data, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  const { position, normal } = shape.attributes
  const uv = new T.Float32BufferAttribute(position.count * 2, 2)
  for (let i = 0; i < position.count; i++) {
    const side = Math.abs(normal.getX(i)) > 0.99
    uv.setXY(i, (side ? position.getY(i) : position.getX(i)) * 1.8, position.getZ(i) * 0.41)
  }
  shape.setAttribute('uv', uv)
  return map
}

// Roll off each cushion at its seam, leaving the broad centre flat.
function cushion() {
  const pad = new T.BoxGeometry(1, 1, 1, 3, 3, 1)
  pad.deleteAttribute('uv')
  const a = pad.attributes.position
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i)
    const edgeX = Math.abs(x) > 0.4,
      edgeY = Math.abs(y) > 0.4
    const rim = edgeX && edgeY ? 0.478 : 0.5
    a.setXYZ(
      i,
      Math.sign(x) * (edgeX ? rim : 0.43),
      Math.sign(y) * (edgeY ? rim : 0.43),
      a.getZ(i) * (edgeX || edgeY ? 0.68 : 1)
    )
  }
  pad.computeVertexNormals()
  return pad
}

// Bake the timber once for each viewing distance. The cushions, sheer
// stripes and till mat take one shared instance colour per berth.
function hireHull() {
  const common: T.BufferGeometry[] = [],
    fine: T.BufferGeometry[] = [],
    coarse: T.BufferGeometry[] = [],
    paint: T.BufferGeometry[] = []
  const cube = new T.BoxGeometry()
  const pad = cushion()
  cube.deleteAttribute('uv')
  const colour = new T.Color(),
    piece = new T.Object3D()
  function boxes(parts: T.BufferGeometry[], shape = cube) {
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
      const part = new T.BufferGeometry().copy(shape).applyMatrix4(piece.matrix)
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
    trim = boxes(paint),
    seat = boxes(paint, pad)

  // A dark joint shows between boards. Walking surfaces at 0.115 and 0.40.
  box(0, 0.023, 0, 1.28, 0.124, 7.4, walnut)
  box(0, 0.225, 2.85, 1.244, 0.28, 1.7, mahogany)
  box(0, 0.225, -3.25, 1.244, 0.28, 0.9, mahogany)
  plain(0, 0.1, -0.4, 1.244, 0.03, 4.8, 0xbf8b58)
  plain(0, 0.3825, 2.85, 1.224, 0.035, 1.7, 0xbf8b58)
  plain(0, 0.3825, -3.25, 1.224, 0.035, 0.9, 0xbf8b58)
  for (let i = -3; i <= 3; i++) {
    const oak = [0xa36b43, 0xc08e5f, 0xba8253, 0xc59968, 0xc18d5d, 0xb27e54, 0x9b643f][i + 3]
    detail(i * 0.179, 0.1, -0.4, 0.174, 0.03, 4.8, oak)
    detail(i * 0.175, 0.3825, 2.85, 0.172, 0.035, 1.7, oak)
    detail(i * 0.175, 0.3825, -3.25, 0.172, 0.035, 0.9, oak)
  }
  const rise = till.height - tread.floor
  const angle = Math.atan2(rise, tread.run)
  for (const s of sides) {
    // Both ends of the aisle rise to the same boards the feet follow.
    const top = s < 0 ? tread.bow : tread.stern
    const centre = top - (s * tread.run) / 2
    box(
      0,
      tread.floor + rise / 2 - 0.018 * Math.cos(angle),
      centre + s * 0.018 * Math.sin(angle),
      0.51,
      0.036,
      Math.hypot(rise, tread.run),
      0xac7347,
      -s * angle
    )
    for (const f of [0.25, 0.5, 0.75]) {
      detail(0, till.height - rise * f, top - s * tread.run * f, 0.484, 0.009, 0.024, walnut, -s * angle)
    }
    // Leave room inside the gunwale for the hem of a seated coat. The
    // outside half-beam stays at .67 m, including the capping strip.
    box(s * 0.638, 0.154, 0, 0.034, 0.38, 7.395, mahogany)
    box(s * 0.641, 0.37, 0, 0.058, 0.06, 7.4, walnut)
    trim(s * 0.659, 0.26, 0, 0.014, 0.142, 7.39)
    detail(s * 0.661, 0.191, 0, 0.014, 0.022, 7.39, brass)
    for (const z of [-2.67, -0.4, 1.87]) {
      detail(s * 0.602, 0.223, z, 0.042, 0.236, 0.079, walnut)
      detail(s * 0.641, 0.401, z, 0.024, 0.007, 0.024, brass)
    }
    for (const end of sides) detail(s * 0.641, 0.391, end * 3.62, 0.059, 0.025, 0.085, brass)
    // Two pairs of opposed seats, with a clear central aisle.
    for (const end of sides) {
      const x = s * 0.437
      const z = -0.4 + end * 1.625
      seat(x, 0.164, z, 0.338, 0.66, 0.098, 0xffffff, Math.PI / 2)
      detail(x, 0.204, z - end * 0.325, 0.334, 0.016, 0.024, piping)
      box(x, 0.35, z + end * 0.36, 0.354, 0.46, 0.066, walnut, end * 0.18)
      seat(x, 0.38, z + end * 0.307, 0.326, 0.343, 0.07, 0xffffff, end * 0.18)
      detail(x, 0.5, z + end * 0.327, 0.324, 0.017, 0.08, piping, end * 0.18)
    }
    // Keep the bow cleats either side of the boarding path.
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
  pad.dispose()
  const near = mergeGeometries([...common, ...fine])
  const far = mergeGeometries([...common, ...coarse])
  const accents = mergeGeometries(paint)
  for (const part of [...common, ...fine, ...coarse, ...paint]) part.dispose()
  return { near, far, accents }
}

const rangeSq = 140 ** 2

export function hireModels(scene?: T.Scene) {
  const group = new T.Group()
  const geometry = hireHull()
  const wood = new T.MeshLambertMaterial({ vertexColors: true })
  const grain = varnish(geometry.near)
  const timber = new T.MeshLambertMaterial({ vertexColors: true, map: grain })
  const colors = hireBerths.map(({ color }) => new T.Color(color))
  function batch(shape: T.BufferGeometry, material = wood) {
    const mesh = new T.InstancedMesh(shape, material, colors.length)
    mesh.count = 0
    mesh.frustumCulled = false
    mesh.receiveShadow = true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    group.add(mesh)
    return mesh
  }
  const near = batch(geometry.near, timber)
  const far = batch(geometry.far)
  const accents = batch(geometry.accents)
  const meshes = [near, far, accents]
  const wake = puntWake(colors.length)
  const plants = poleWater(colors.length, scene)
  group.add(wake.mesh, plants.mesh)
  const frame = new T.Matrix4()
  const view = new StreetFrustum(),
    sphere = new T.Sphere(new T.Vector3(), 3.9)
  function update(camera: T.Camera, time: number, hulls: readonly HireHull[], xr = false) {
    for (const mesh of meshes) mesh.count = 0
    let hasView = false
    for (let id = 0; id < hulls.length; id++) {
      const { x, z, yaw } = hulls[id]
      sphere.center.set(x, 0, z)
      const distance = camera.position.distanceToSquared(sphere.center)
      if (distance >= rangeSq) continue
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
    }
    // A wave left behind can still be visible after the hull leaves frame.
    wake.update(camera, time, hulls, xr)
    plants.update(camera, time, hulls, xr)
    group.visible = !!accents.count || wake.mesh.visible || plants.mesh.visible
    for (const mesh of meshes) {
      mesh.visible = mesh.count > 0
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
    }
    if (accents.count) accents.instanceColor!.needsUpdate = true
  }
  function dispose() {
    for (const mesh of meshes) {
      mesh.dispose()
      mesh.geometry.dispose()
    }
    wood.dispose()
    timber.dispose()
    grain.dispose()
    wake.dispose()
    plants.dispose()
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
  useFrame(({ camera, clock, gl, scene }) => {
    if (!fleet.current) {
      const eye = camera.position
      if (!root.current || !hulls.some((h) => (h.x - eye.x) ** 2 + (h.z - eye.z) ** 2 < rangeSq)) return
      fleet.current = hireModels(scene)
      root.current.add(fleet.current.group)
    }
    fleet.current.update(camera, clock.elapsedTime, hulls, gl.xr.isPresenting)
  })
  return <group ref={root} dispose={null} />
}
