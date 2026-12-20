import { useMemo, useEffect, useLayoutEffect } from 'react'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLoader } from '@react-three/fiber'
import { usePrepareShader } from './Optics'
import { WoodLoader } from './usePhoto'
import { setPhotoActive } from './textureDetail'
import { timberOrigin, timberRadius } from '@camwalk/shared'
import { bridgeSection, deckSteps } from './bridgeProfile'
import { bridges, roadWidth, length, yawOf } from './streetPlan'
import type { Kit } from './kit'
import { Model } from './Model'

const bridge = bridges.find((f) => f.tags.name === 'Mathematical Bridge')!
const [a, b] = bridge.points
const span = length(a, b),
  half = span / 2,
  width = roadWidth(bridge)
const centre: T.Vector3Tuple = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2]
const { height } = bridgeSection(bridge)
const y = (x: number) => height(0.5 + x / span)
const metal = 'metal:#48443c'

// Construct the straight timbers about a common centre. Each radial
// passes through the intersection of two adjacent tangent members.
// https://history.queens.cam.ac.uk/college/mathematical-bridge
const pitch = Math.PI / 16
const jointRadius = timberRadius / Math.cos(pitch / 2)
const handrail = (x: number) => y(x) + 1.235
const nodes = Array.from({ length: 8 }, (_, i) => {
  if (i === 0 || i === 7) {
    const x = i ? half : -half
    return { top: x, foot: x, rail: handrail(x), base: y(x) - 0.075 }
  }
  const angle = (i - 3.5) * pitch
  const foot = jointRadius * Math.sin(angle),
    base = timberOrigin + jointRadius * Math.cos(angle)
  let top = foot
  // Intersect the splayed post with the inclined handrail.
  for (let j = 0; j < 6; j++) top = (handrail(top) - timberOrigin) * Math.tan(angle)
  return { top, foot, rail: handrail(top), base }
})

// The raking timber over the stone abutment is the other limit for
// each tangent. End every bar at a joint, clear of the path and water.
const knee = half - 1.25
const seat = 1.02
function intersection(above: (u: number) => boolean) {
  let lo = -half,
    hi = half
  for (let j = 0; j < 16; j++) {
    const u = (lo + hi) / 2
    if (above(u)) lo = u
    else hi = u
  }
  return (lo + hi) / 2
}
const tangents = Array.from({ length: 13 }, (_, index) => {
  const i = index - 6,
    d = i < 0 ? -1 : 1
  const angle = Math.abs(i) * pitch
  const line = (u: number) => timberOrigin + timberRadius / Math.cos(angle) - u * Math.tan(angle)
  const shoe = (u: number) => seat + ((u - knee) * (y(d * half) - 0.075 - seat)) / (half - knee)
  const left = intersection((u) => line(u) > handrail(d * u))
  const right = intersection((u) => line(u) > shoe(u))
  return { x: left * d, a: line(left), X: right * d, b: line(right), i }
})

// Stone courses and the splayed shoulders are estimates from the two
// local elevations /queens/lodge.jpg and /queens/bridge.jpg.
function foundations(k: Kit, d: number) {
  const head = y(half * d) - 0.067
  const course = (base: number, top: number, reach: number, w: number, tint: string) =>
    k.box(d * (half + (0.12 - reach) / 2), (base + top) / 2, 0, reach + 0.12, top - base, w, tint)
  // Flush courses over a continuous dark backing. A succession of
  // tiny exposed top faces glints like holes from a low punt camera.
  const face = width + 0.36
  k.box(d * (half - 0.565), seat / 2, 0, 1.356, seat - 0.014, face - 0.014, '#665844')
  course(-0.17, 0.125, 1.25, face, 'stone:#757456')
  course(0.125, 0.347, 1.25, face, 'stone:#ae996e')
  course(0.347, 0.612, 1.25, face, 'stone:#c9b38b')
  course(0.612, seat, 1.25, face, 'stone:#b9ad89')
  for (let i = 0; i < 5; i++) {
    const start = seat + ((head - seat) * i) / 5
    const end = seat + ((head - seat) * (i + 1)) / 5
    course(
      start - 0.002,
      end,
      1.17 - i * 0.222,
      width + 0.343 - i * 0.009,
      i % 2 ? 'stone:#c5ac7e' : 'stone:#d6c398'
    )
  }
  // Pale dressed stones cover the steps below the timber shoes.
  for (const s of [-1, 1]) {
    const slope = Math.atan2(head - seat, half - knee)
    k.box(
      (d * (half + knee)) / 2,
      (head + seat) / 2 - 0.1,
      s * (width / 2 + 0.075),
      Math.hypot(head - seat, half - knee),
      0.205,
      0.222,
      'stone:#c6b38e',
      0,
      0,
      d * slope
    )
  }
}

function fittings(k: Kit) {
  for (const d of [-1, 1]) foundations(k, d)
  for (const s of [-1, 1]) {
    const z = s * (width / 2 + 0.073)
    function bolt(x: number, h: number) {
      k.cyl(x, h, z + s * 0.16, 0.054, 0.054, 0.048, metal, 8, Math.PI / 2)
      k.cyl(x, h, z + s * 0.193, 0.029, 0.029, 0.041, 'metal:#8a8276', 6, Math.PI / 2)
    }
    for (const { top, foot, base, rail } of nodes) {
      bolt(top, rail)
      if (foot === top) continue
      // The strap turns under the cross-beam at the foot of the radial.
      const tilt = Math.atan2(foot - top, rail - base)
      k.box(foot - 0.093 * Math.sin(tilt), base + 0.093, z + s * 0.16, 0.082, 0.413, 0.018, metal, 0, 0, tilt)
      k.box(foot, base - 0.111, z + s * 0.022, 0.085, 0.018, 0.293, metal)
      bolt(foot, base + 0.035)
      const chord = timberOrigin + timberRadius
      if (chord - base > 0.15) bolt(foot + ((top - foot) * (chord - base)) / (rail - base), chord)
    }
    for (const d of [-1, 1]) {
      const post = z + s * 0.108
      const h = handrail(half * d)
      k.ball(half * d, h + 0.188, post, 0.081, 0.122, 0.081, 'metal:#748070')
      k.box(half * d, h + 0.069, post, 0.185, 0.086, 0.146, 'stone:#b9b195')
      bolt(d * half, y(d * half) - 0.075)
      bolt(d * knee, seat)
    }
  }
}

export function queensTimberGeometry() {
  const parts: T.BufferGeometry[] = []
  const cube = new T.BoxGeometry()
  function beam(
    a: T.Vector3Tuple,
    b: T.Vector3Tuple,
    depth: number,
    thick: number,
    exposure: number,
    tilt = 0
  ) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b)
    const axis = end.clone().sub(start),
      size = axis.length()
    const box = new T.BufferGeometry().copy(cube).scale(size + 0.007, thick, depth)
    const { uv, position, normal } = box.attributes
    const tint = new T.BufferAttribute(new Uint8Array(uv.count * 3), 3, true)
    box.setAttribute('color', tint)
    // One strip of the nine boards per beam, with the grain following
    // its long axis. Stay inside the plank to keep black lines off rails.
    const shift = (parts.length * 3.1687) % 1
    const board = (1 + ((parts.length * 5) % 8)) / 9
    const direction = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), axis.normalize())
    box.applyQuaternion(direction)
    if (tilt) box.rotateZ(tilt)
    box.translate(...start.lerp(end, 0.5).toArray())
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i)
      const end = cube.attributes.normal.getX(i) !== 0
      uv.setXY(i, board + (v - 0.5) * 0.086, shift + (u * (end ? depth : size)) / 2.04)
      // Silvery top edges, darker end grain and a green-grey wet foot.
      const up = normal.getY(i)
      const face = end ? 0.57 : up > 0.65 ? 1 : up < -0.65 ? 0.76 : 0.72 + v * 0.26
      const light = exposure * face * (0.92 + shift * 0.08)
      const damp = 1 - T.MathUtils.smoothstep(position.getY(i), 0.1, 1.33)
      tint.setXYZ(i, light * (1 - 0.38 * damp), light * (1 - 0.23 * damp), light * (1 - 0.44 * damp))
    }
    parts.push(box)
  }
  // Lay the transverse planks tangent to the deck, keeping the same
  // narrow joints all the way down the steeper ends of the arch.
  const n = deckSteps * 3
  const run = span / n
  for (let i = 0; i < n; i++) {
    const x = span * ((i + 0.5) / n - 0.5)
    const dy = y(x + run / 2) - y(x - run / 2)
    const tilt = Math.atan2(dy, run)
    const centre = y(x) - 0.054 / Math.cos(tilt)
    beam([x, centre, -width / 2], [x, centre, width / 2], Math.hypot(run, dy) - 0.009, 0.105, 0.61, tilt)
  }
  // Stringers run just under the planks. The lower ends of the six
  // radials form a separate arch, tied across the river by bearers.
  for (const s of [-1, 1]) {
    const z = s * (width / 2 + 0.073)
    const rail = (x: number, h: number, offset = 0): T.Vector3Tuple => [x, h, z + s * offset]
    for (let j = 0; j < nodes.length; j++) {
      const { top, foot, base, rail: h } = nodes[j]
      const end = j === 0 || j === 7
      beam(rail(foot, base - 0.092, 0.108), rail(top, h + 0.053, 0.108), 0.103, end ? 0.198 : 0.144, 1)
      if (!end) {
        if (s > 0) beam([foot, base - 0.035, -z], [foot, base - 0.035, z], 0.152, 0.148, 0.82)
        if (base < y(foot) - 0.25)
          beam(rail(foot, base, -0.13), rail(foot, y(foot) - 0.13, -0.13), 0.147, 0.158, 0.76)
      }
      if (j === 7) continue
      const q = nodes[j + 1]
      beam(rail(top, h), rail(q.top, q.rail), 0.183, 0.123, 1)
      for (const offset of [-0.113, -0.902])
        beam(rail(top, y(top) - 0.155, offset), rail(q.top, y(q.top) - 0.155, offset), 0.134, 0.127, 0.72)
    }
    // Stagger alternate faces at the laps. Each beam has a single
    // straight grain from its handrail joint down to the springing.
    for (const { x, a, X, b, i } of tangents) {
      const offset = i % 2 ? -0.052 : 0.033
      beam(
        rail(x, a, offset),
        rail(X, b, offset),
        0.085 + ((i + 6) % 3) * 0.008,
        i ? 0.102 : 0.124,
        i % 2 ? 0.7 : 0.95
      )
    }
    for (const d of [-1, 1])
      beam(rail(d * knee, seat, 0.08), rail(d * half, y(d * half) - 0.075, 0.08), 0.169, 0.181, 0.77)
  }
  // Shade the joints from below so slivers of sky can't flash between
  // planks. The strip sits within the timber, 5 cm below the tread.
  const backing = new T.PlaneGeometry(span, width, deckSteps).rotateX(Math.PI / 2)
  const vertices = backing.attributes.position
  for (let i = 0; i < vertices.count; i++) vertices.setY(i, y(vertices.getX(i)) - 0.05)
  backing.computeVertexNormals()
  backing.setAttribute('color', new T.BufferAttribute(new Uint8Array(vertices.count * 3).fill(36), 3, true))
  parts.push(backing)
  const result = mergeGeometries(parts)
  cube.dispose()
  parts.forEach((g) => g.dispose())
  return result
}
export function QueensBridge() {
  const [map, normal] = useLoader(WoodLoader, ['/queens/wood-diff.jpg', '/queens/wood-nor_gl.jpg'])
  // The first turn out of Mill Lane reveals the timber in the mirror.
  // Link the normal-mapped variant before it enters that view.
  const ref = usePrepareShader<T.Group>()
  const geometry = useMemo(queensTimberGeometry, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  // Only this bridge uses the two timber maps. Keep their uploads warm
  // for the same short return as nearby street photographs.
  useLayoutEffect(() => {
    setPhotoActive(map, true)
    setPhotoActive(normal, true)
    return () => {
      setPhotoActive(map, false)
      setPhotoActive(normal, false)
    }
  }, [map, normal])
  map.colorSpace = T.SRGBColorSpace
  for (const t of [map, normal]) {
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.anisotropy = 8
  }
  return (
    <group ref={ref} position={centre} rotation-y={yawOf(a, b)}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          map={map}
          normalMap={normal}
          vertexColors
          color={new T.Color(4.18, 5.32, 6.24)}
          roughness={0.823}
        />
      </mesh>
      <Model paint={fittings} />
    </group>
  )
}
