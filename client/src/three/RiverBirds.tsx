import { useContext, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { hireBerths, puntHalfBeam, puntHalfLength } from '@camwalk/shared'
import { HireTraffic, type Hull } from './life/hireFleet'
import { StreetFrustum } from './streetFrustum'

const pi = Math.PI

// Transverse sections from tail to breast (+Z), or up the neck (+Y).
// Each end closes to one point. A short colour transition keeps the collar
// and the blue speculum visible in the same vertex-coloured mesh.
type Section = [y: number, z: number, rx: number, dy: number, dz: number, tint: number, offset?: number]

export function duck() {
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const tint = new THREE.Color()
  function profile(n: number, sections: Section[], side = 1) {
    let previous = 0
    for (let i = 0; i < sections.length; i++) {
      const [y, z, rx, dy, dz, rgb, offset = 0] = sections[i]
      const first = positions.length / 3
      const end = i === sections.length - 1
      tint.setHex(rgb)
      const count = i === 0 || end ? 1 : n
      for (let k = 0; k < count; k++) {
        const a = (k * 2 * pi) / n
        const x = offset * side + rx * Math.cos(a)
        const h = Math.sin(a)
        positions.push(x, y + dy * h, z - dz * h)
        colors.push(tint.r, tint.g, tint.b)
      }
      for (let k = 0; i > 0 && k < n; k++) {
        const next = (k + 1) % n
        const top = end ? first : first + k
        const bottom = i === 1 ? previous : previous + next
        if (i > 1) indices.push(previous + k, bottom, top)
        if (!end) indices.push(top, bottom, first + next)
      }
      previous = first
    }
  }

  // The body bends upwards through the breast into a broad neck. Sweep
  // one unbroken skin through that turn so no seam opens below the head.
  profile(12, [
    [0.228, -0.49, 0, 0, 0, 0x282527],
    [0.224, -0.463, 0.083, 0.023, 0, 0x302e2b],
    [0.172, -0.362, 0.159, 0.109, 0, 0x524b40],
    [0.123, -0.268, 0.205, 0.176, 0, 0xb6ac98],
    [0.12, -0.042, 0.25, 0.2, 0.06, 0xbfb6a6],
    [0.132, 0.074, 0.234, 0.183, 0.116, 0xb6ac97],
    [0.154, 0.144, 0.217, 0.155, 0.159, 0xa1644a],
    [0.184, 0.196, 0.205, 0.12, 0.188, 0x914027],
    [0.232, 0.224, 0.193, 0.069, 0.19, 0x8a4029],
    [0.284, 0.23, 0.167, 0.033, 0.159, 0x90442b],
    [0.332, 0.213, 0.135, 0, 0.13, 0x793821],
    [0.336, 0.215, 0.133, 0, 0.128, 0xfff3da],
    [0.363, 0.222, 0.127, 0, 0.126, 0xfff3da],
    [0.368, 0.224, 0.128, 0, 0.127, 0x113d37],
    [0.425, 0.254, 0.153, 0, 0.161, 0x10443c],
    [0.496, 0.265, 0.17, 0, 0.18, 0x145747],
    [0.569, 0.262, 0.155, 0, 0.161, 0x176452],
    [0.62, 0.249, 0.103, 0, 0.108, 0x1d705b],
    [0.644, 0.247, 0, 0, 0, 0x226752],
  ])
  profile(8, [
    [0.456, 0.344, 0, 0, 0, 0xe09927],
    [0.45, 0.406, 0.089, 0.05, 0, 0xe59b26],
    [0.43, 0.493, 0.101, 0.032, 0, 0xffc334],
    [0.417, 0.573, 0.094, 0.027, 0, 0xf9b631],
    [0.418, 0.611, 0.056, 0.02, 0, 0xe19b25],
    [0.416, 0.624, 0, 0, 0, 0x64492b],
  ])
  for (const s of [-1, 1]) {
    profile(
      8,
      [
        [0.204, -0.348, 0, 0, 0, 0x494132, 0.11],
        [0.203, -0.265, 0.059, 0.053, 0, 0xe8dec5, 0.148],
        [0.202, -0.248, 0.061, 0.061, 0, 0x273a7a, 0.158],
        [0.198, -0.194, 0.073, 0.077, 0, 0x394b8b, 0.177],
        [0.196, -0.178, 0.076, 0.081, 0, 0xebe4d3, 0.181],
        [0.176, -0.053, 0.083, 0.115, 0, 0x776b57, 0.198],
        [0.18, 0.15, 0, 0, 0, 0x70614f, 0.166],
      ],
      s
    )
    profile(
      6,
      [
        [0.477, 0.366, 0, 0, 0, 0x201615, 0.13],
        [0.489, 0.366, 0.024, 0, 0.024, 0x221916, 0.13],
        [0.517, 0.366, 0.025, 0, 0.025, 0x161517, 0.13],
        [0.533, 0.366, 0, 0, 0, 0x171714, 0.13],
      ],
      s
    )
    profile(
      4,
      [
        [0.506, 0.379, 0, 0, 0, 0xfff2d8, 0.148],
        [0.514, 0.379, 0.008, 0, 0.008, 0xfff2d8, 0.148],
        [0.522, 0.379, 0, 0, 0, 0xfff2d8, 0.148],
      ],
      s
    )
  }
  const bird = new THREE.BufferGeometry()
  bird.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  bird.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  bird.setIndex(indices)
  bird.computeVertexNormals()
  const pieces = [bird]
  for (const r of [0.39, 0.61]) {
    const wake = new THREE.TorusGeometry(r, 0.013, 3, 18, pi * 1.15)
    wake
      .rotateZ(-0.075 * pi)
      .rotateX(-pi / 2)
      .scale(1, 1, 1.51)
      .translate(0, 0.046, -0.09)
    wake.deleteAttribute('uv')
    tint.setHex(0xaebfb3)
    const foam = new THREE.Float32BufferAttribute(wake.attributes.position.count * 3, 3)
    for (let i = 0; i < foam.count; i++) foam.setXYZ(i, tint.r, tint.g, tint.b)
    wake.setAttribute('color', foam)
    pieces.push(wake)
  }
  return mergeGeometries(pieces)
}

// The usual orbit, the direction across the reach, two smaller loops
// beside the banks and a half-size refuge further out in the shallows.
// Local estimates within r1943297 and w148187173.
const flocks = [
  [-135, 249, 4, 2.4, 0.39, -4.25, 2.04, 1.75, 1.78, -8.2],
  [-150.3, 220, 2.8, 1.4, 0.6, -4.7, 2.04, 1.65, 1.64, -7.8],
  [-230, 13, 2.4, 3.6, 0.05, -4.3, 4.3, 1.9, 3.6, -9.1],
]

const approach = 23,
  clearance = puntHalfBeam + 0.6

// A second punt or a late course change may enter a bank-side loop.
// Peel away from either end, then hold the clearance along the gunwale.
function giveWay(bird: { dx: number; dz: number }, x: number, z: number, boats: readonly Hull[]) {
  for (const h of boats) {
    const hx = x + bird.dx - h.x,
      hz = z + bird.dz - h.z
    if (hx * hx + hz * hz > 9 ** 2) continue
    const c = Math.cos(h.yaw),
      s = Math.sin(h.yaw)
    const across = hx * c - hz * s
    const gap = Math.abs(hx * s + hz * c) - puntHalfLength
    const margin = clearance * (1 - THREE.MathUtils.smoothstep(gap, 0.6, 4.6))
    const push = Math.max(0, margin - Math.abs(across)) * Math.sign(across || 1)
    bird.dx += c * push
    bird.dz -= s * push
  }
}

function family([x, z, u, v, yaw, left, right, bankU, bankV, refuge]: number[], index: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    middle = (left + right) / 2,
    radius = Math.hypot(bankU * c, bankV * s)
  const bounds = new THREE.Sphere(new THREE.Vector3(x, 0, z))
  const birds = Array.from({ length: 4 }, () => ({ x: 0, z: 0, dx: 0, dz: 0, yaw: 0 }))
  let last = -Infinity,
    drift = 0,
    side = 0,
    loopScale = 1

  return (t: number, boats: readonly Hull[], view: StreetFrustum, xr: boolean, repeat: boolean) => {
    if (repeat && drift) return xr || view.intersectsSphere(bounds) ? birds : undefined
    let distanceSq = Infinity
    for (const h of boats) distanceSq = Math.min(distanceSq, (h.x - x) ** 2 + (h.z - z) ** 2)
    const dt = t - last
    // A fixed-clock survey may replace the hull without advancing time.
    const continuous = dt > 0 && dt < 0.5
    // Choose the side with more room even if two punts arrive together.
    // Hold it until clear so a turn can't send the family across the bow.
    if (distanceSq < approach ** 2 && (!continuous || !drift)) {
      let leftGap = Infinity,
        rightGap = Infinity,
        middleGap = Infinity,
        refugeGap = Infinity
      for (const h of boats) {
        if ((h.x - x) ** 2 + (h.z - z) ** 2 > (approach + 3) ** 2) continue
        const cos = Math.cos(h.yaw),
          sin = Math.sin(h.yaw)
        const across = (h.x - x) * cos - (h.z - z) * sin
        const dot = c * cos + s * sin
        leftGap = Math.min(leftGap, Math.abs(across - left * dot))
        rightGap = Math.min(rightGap, Math.abs(across - right * dot))
        middleGap = Math.min(middleGap, Math.abs(across - middle * dot))
        refugeGap = Math.min(refugeGap, Math.abs(across - refuge * dot))
      }
      // When both banks are occupied, leave the channel open for boats
      // arriving later. The half-size loop keeps clear of the river edge.
      const bankGap = Math.max(leftGap, rightGap)
      if (bankGap < clearance && refugeGap > clearance + radius / 2) {
        side = refuge
        loopScale = 0.5
      } else {
        const useMiddle = bankGap < clearance && middleGap > clearance
        side = useMiddle ? middle : leftGap > rightGap ? left : right
        const room = (useMiddle ? middleGap : bankGap) - clearance
        loopScale = THREE.MathUtils.clamp(room / radius, 0.5, 1)
      }
      // A new arrival can appear while this idle loop is off screen.
      // Reconstruct its last tangent once, without stepping hidden birds.
      if (continuous) {
        for (let j = 0; j < birds.length; j++) {
          const a = 0.18 * last + index * 1.87 - j * 0.35
          const b = birds[j]
          b.x = x + u * Math.cos(a)
          b.z = z + v * Math.sin(a)
          b.yaw = Math.atan2(-u * Math.sin(a), v * Math.cos(a))
          b.dx = b.dz = 0
        }
      }
    }
    if (distanceSq < approach ** 2 || drift) {
      const target = 1 - THREE.MathUtils.smoothstep(Math.sqrt(distanceSq), 8.4, approach)
      // Ease into the loop and swim back a little more slowly after a pass.
      drift = continuous
        ? drift + THREE.MathUtils.clamp((target - drift) * (1 - Math.exp(-3 * dt)), -0.145 * dt, 0.177 * dt)
        : target
      if (!target && drift < 1e-5) drift = 0
    }
    // Open the angular spacing in a tight loop to keep the family apart.
    const width = THREE.MathUtils.lerp(u, bankU * loopScale, drift),
      depth = THREE.MathUtils.lerp(v, bankV * loopScale, drift)
    const separation = 0.35 + (1 - loopScale) * drift
    // Keep steering even when the family briefly leaves the camera frustum.
    bounds.radius = Math.abs(side) * drift + Math.max(width, depth) + (drift ? 2.8 : 1.25)
    const visible = xr || view.intersectsSphere(bounds)
    last = t
    if (!visible && !drift) return
    const decay = continuous && drift ? Math.exp(-1.4 * dt) : 0
    const turn = continuous && drift ? 1 - Math.exp(-9 * dt) : 1
    for (let j = 0; j < birds.length; j++) {
      const b = birds[j]
      const a = 0.18 * t + index * 1.87 - j * separation
      const X = x + side * c * drift + width * Math.cos(a)
      const Z = z - side * s * drift + depth * Math.sin(a)
      b.dx *= decay
      b.dz *= decay
      if (distanceSq < 18 ** 2) giveWay(b, X, Z, boats)
      if (drift && continuous) {
        const delta = Math.atan2(X + b.dx - b.x, Z + b.dz - b.z) - b.yaw
        b.yaw += THREE.MathUtils.clamp(Math.atan2(Math.sin(delta), Math.cos(delta)) * turn, -4 * dt, 4 * dt)
      } else b.yaw = Math.atan2(-width * Math.sin(a), depth * Math.cos(a))
      b.x = X + b.dx
      b.z = Z + b.dz
    }
    if (visible) return birds
  }
}

export function flockMotion() {
  const pose = new THREE.Object3D()
  const view = new StreetFrustum()
  const families = flocks.map(family)
  const boats: Hull[] = []
  // Hull objects are mutated in place. Save the three steering inputs to
  // distinguish a paused frame from a new survey pose at the same time.
  const prior = new Float64Array(hireBerths.length * 3)
  let last = -Infinity,
    priorCount = 0,
    survey: typeof families | undefined
  return (mesh: THREE.InstancedMesh, t: number, camera: THREE.Camera, xr = false, hires?: readonly Hull[]) => {
    mesh.visible = camera.position.x < -38
    if (!mesh.visible) return
    view.update(camera)
    const frozen = t === last
    let active = 0,
      repeat = frozen
    if (hires) {
      for (let id = 0; id < hires.length; id++) {
        const h = hires[id],
          home = hireBerths[id]
        if (h.x === home.x && h.z === home.z) continue
        const k = 3 * active
        if (frozen) repeat &&= prior[k] === h.x && prior[k + 1] === h.z && prior[k + 2] === h.yaw
        else {
          prior[k] = h.x
          prior[k + 1] = h.z
          prior[k + 2] = h.yaw
        }
        boats[active++] = h
      }
    }
    repeat &&= priorCount === active
    boats.length = active
    if (!frozen) {
      last = t
      priorCount = active
      survey = undefined
    }
    // A different survey hull at this time must not overwrite a live
    // turn. Only allocate the scratch loops for that survey operation.
    const loops = frozen && !repeat ? (survey ??= flocks.map(family)) : families
    let count = 0
    for (let i = 0; i < families.length; i++) {
      const birds = loops[i](t, boats, view, xr, repeat)
      if (!birds) continue
      for (let j = 0; j < birds.length; j++) {
        const b = birds[j]
        pose.position.set(b.x, -0.003 + 0.007 * Math.sin(3 * t + j), b.z + 0.12 * Math.cos(2 * t + j))
        pose.rotation.set(0.04 * Math.sin(t * 3 + j), b.yaw, 0)
        pose.scale.setScalar(j === 0 ? 0.63 : 0.44)
        pose.updateMatrix()
        mesh.setMatrixAt(count++, pose.matrix)
      }
    }
    mesh.visible = count > 0
    mesh.count = count
    if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
  }
}

export function RiverBirds() {
  const hires = useContext(HireTraffic)
  const ducks = useRef<THREE.InstancedMesh>(null)
  const bird = useMemo(duck, [])
  const update = useMemo(flockMotion, [])
  useEffect(() => () => bird.dispose(), [bird])
  useFrame(({ clock, camera, gl }) =>
    update(ducks.current!, clock.elapsedTime, camera, gl.xr.isPresenting, hires)
  )
  return (
    <instancedMesh ref={ducks} args={[bird, undefined, flocks.length * 4]} frustumCulled={false}>
      <meshLambertMaterial vertexColors />
    </instancedMesh>
  )
}
