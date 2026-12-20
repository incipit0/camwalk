import { useMemo, useEffect } from 'react'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLoader } from '@react-three/fiber'
import { usePrepareShader } from './Optics'
import { WoodLoader } from './usePhoto'
import { bridgeSection, woodenRise } from './bridgeProfile'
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

// Read the side elevation as seven panels with slightly splayed radial
// posts. The two chords meet the same eight posts as the diagonal timbers.
const nodes = Array.from({ length: 8 }, (_, i) => {
  const top = (i / 7 - 0.5) * span
  const foot = i === 0 || i === 7 ? top : top * 0.916
  return { top, foot, rail: y(top) + 1.235, deck: y(foot) - 0.102 }
})

// Keep the original tangent axes. Vary the timber depth at the lap joints
// so the three overlapping bars on each face have no coplanar grain.
const tangentOffset = (i: number) => (i % 2 ? -0.052 : 0.033)
const tangentDepth = (i: number) => 0.085 + ((i + 5) % 3) * 0.008
const bearerDrop = 0.11 // underside below the lower chord, clear of the navigable soffit

// Teak, exposed coach bolts and iron straps on the 1905 bridge.
// https://history.queens.cam.ac.uk/college/mathematical-bridge
function fittings(k: Kit) {
  for (const s of [-1, 1]) {
    const z = s * (width / 2 + 0.073)
    for (const { top, foot, deck, rail } of nodes) {
      const bolts = [[top, rail]]
      if (foot !== top) {
        // Strap at the foot of each radial, turning under the cross-beam.
        const tilt = Math.atan2(foot - top, rail - deck)
        k.box(foot - 0.093 * Math.sin(tilt), deck + 0.093, z + s * 0.16, 0.082, 0.413, 0.018, metal, 0, 0, tilt)
        k.box(foot, deck - bearerDrop + 0.003, z + s * 0.022, 0.085, 0.018, 0.293, metal)
        bolts.push([foot, deck + 0.035], [(top + foot) * 0.5, (rail + deck) * 0.5])
      }
      for (const [x, v] of bolts) {
        k.cyl(x, v, z + s * 0.16, 0.054, 0.054, 0.048, metal, 8, Math.PI / 2)
        k.cyl(x, v, z + s * 0.193, 0.029, 0.029, 0.041, 'metal:#8a8276', 6, Math.PI / 2)
      }
    }
    // Two adjacent tangents meet midway between their contact points.
    for (let i = -5; i < 5; i++) {
      const x = ((i + 0.5) * half) / 5
      const outer = i % 2 ? i + 1 : i
      const face = tangentOffset(outer) + tangentDepth(outer) / 2 + 0.005
      k.cyl(x, y(x) + 0.164 + woodenRise / 100, z + s * face, 0.032, 0.032, 0.024, metal, 6, Math.PI / 2)
    }
    // Keep the coursed stone outside the walking surface, up against
    // the rail posts. Darken the lowest course at the waterline.
    // Estimated from /queens/lodge.jpg (Dec 2023) and /queens/bridge.jpg.
    const post = z + s * 0.108
    const pier = s * (width / 2 + 0.2)
    for (const d of [-1, 1]) {
      k.ball(half * d, 1.423, post, 0.081, 0.122, 0.081, 'metal:#748070')
      k.box(half * d, 1.304, post, 0.185, 0.086, 0.146, 'stone:#b9b195')
      k.box((half - 0.43) * d, -0.025, pier, 1.134, 0.308, 0.394, 'stone:#747450')
      k.box((half - 0.197) * d, 0.212, pier, 0.618, 0.18, 0.375, 'stone:#bda477')
      k.box((half - 0.741) * d, 0.212, pier, 0.478, 0.176, 0.367, 'stone:#cdb88e')
      k.box((half - 0.316) * d, 0.398, pier, 0.871, 0.202, 0.355, 'stone:#d8c499')
      k.box((half - 0.117) * d, 0.613, pier, 0.448, 0.244, 0.339, 'stone:#b9ad89')
      k.box((half - 0.39) * d, 0.57, pier, 0.978, 0.234, 0.386, 'stone:#c8b998', 0, 0, d * 0.552)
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
  const n = 60
  const run = span / n
  for (let i = 0; i < n; i++) {
    const x = span * ((i + 0.5) / n - 0.5)
    const dy = y(x + run / 2) - y(x - run / 2)
    const tilt = Math.atan2(dy, run)
    const centre = y(x) - 0.054 / Math.cos(tilt)
    beam([x, centre, -width / 2], [x, centre, width / 2], Math.hypot(run, dy) - 0.009, 0.105, 0.61, tilt)
  }
  // The historic design uses straight timbers tangent to one arch. Pair
  // each intermediate post with its next-but-one neighbours, leaving the
  // centre of the truss open. Dimensions follow the mapped abutments.
  for (const s of [-1, 1]) {
    const z = s * (width / 2 + 0.073)
    const rail = (x: number, v: number, offset = 0): T.Vector3Tuple => [x, v, z + s * offset]
    for (let j = 0; j < nodes.length; j++) {
      const { top, foot, deck, rail: h } = nodes[j]
      const end = j === 0 || j === 7
      beam(
        rail(foot, deck - 0.033, 0.108),
        rail(top, h + (end ? 0.039 : 0.053), 0.108),
        0.103,
        end ? 0.198 : 0.144,
        1
      )
      if (j === 7) continue
      const q = nodes[j + 1]
      beam(rail(top, h), rail(q.top, q.rail), 0.183, 0.123, 1)
      beam(rail(foot, deck), rail(q.foot, q.deck), 0.235, 0.16, 0.78)
      // A single transverse bearer per pair of radials. Two overlapping
      // copies at the same height flicker when seen from the river.
      if (s > 0 && !end) {
        const bearing = deck - bearerDrop + 0.074
        beam([foot, bearing, -z], [foot, bearing, z], 0.152, 0.148, 0.82)
      }
      beam(rail(top, h - 0.61), rail(q.top, q.rail - 0.61), 0.123, 0.091, 0.73)
    }
    // Two interleaved sets of tangent bars. Stop each bar at the
    // intersection with the handrail or lower stringer.
    for (let i = -5; i <= 5; i++) {
      const t = i / 5,
        x = t * half
      const m = (-2 * woodenRise * x) / (half * half)
      const line = (u: number) => y(x) + 0.164 + (u - x) * m
      const run = Math.sqrt((1.235 - 0.164) / woodenRise) * half
      const left = Math.max(-half, x - run),
        right = Math.min(half, x + run)
      const offset = tangentOffset(i)
      beam(
        rail(left, line(left), offset),
        rail(right, line(right), offset),
        tangentDepth(i),
        0.102,
        i % 2 ? 0.63 : 0.95
      )
    }
    for (const d of [-1, 1]) {
      beam(rail((half - 0.713) * d, -0.088), rail(half * d, 0.729), 0.225, 0.183, 0.72)
      // Return the low brace from the stone foot to the first radial.
      const knee = rail((half - 1.76) * d, 0.544)
      const radial = nodes[d < 0 ? 1 : 6]
      beam(rail(half * d, 0.039), knee, 0.242, 0.174, 0.84)
      beam(knee, rail(radial.foot, radial.deck), 0.218, 0.16, 0.74)
    }
  }
  // Shade the joints from below so slivers of sky can't flash between
  // planks. The strip sits within the timber, 5–7.2 cm below the tread.
  const backing = new T.PlaneGeometry(span, width, 12).rotateX(Math.PI / 2)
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
