import { useMemo, useEffect } from 'react'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLoader } from '@react-three/fiber'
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
const metal = 'metal:#4c4942',
  coping = 'stone:#d8c499'

// Read the side elevation as seven panels with slightly splayed radial
// posts. The two chords meet the same eight posts as the diagonal timbers.
const nodes = Array.from({ length: 8 }, (_, i) => {
  const top = (i / 7 - 0.5) * span
  const foot = i === 0 || i === 7 ? top : top * 0.916
  return { top, foot, rail: y(top) + 1.235, deck: y(foot) - 0.102 }
})

function fittings(k: Kit) {
  for (const s of [-1, 1]) {
    const z = s * (width / 2 + 0.073)
    for (const { top, foot, deck, rail } of nodes) {
      for (const [x, v] of [
        [top, rail],
        [foot, deck + 0.035],
        [(top + foot) * 0.5, (rail + deck) * 0.5],
      ]) {
        k.cyl(x, v, z + s * 0.16, 0.054, 0.054, 0.048, metal, 12, Math.PI / 2)
        k.cyl(x, v, z + s * 0.193, 0.029, 0.029, 0.041, 'metal:#8a8276', 6, Math.PI / 2)
      }
    }
    for (const d of [-1, 1]) {
      k.ball(half * d, 1.423, z, 0.081, 0.122, 0.081, metal)
      k.cyl(half * d, 1.304, z, 0.079, 0.091, 0.086, 'stone:#b9b195', 8)
      k.box((half - 0.226) * d, -0.181, z, 0.85, 0.64, 0.562, coping)
      k.box((half - 0.265) * d, 0.088, z, 0.936, 0.093, 0.608, 'stone:#c8b998')
      k.box((half - 0.424) * d, 0.006, z, 0.802, 0.191, 0.65, coping, 0, 0, d * 0.552)
    }
  }
}

function timbers() {
  const parts: T.BoxGeometry[] = []
  function beam(a: T.Vector3Tuple, b: T.Vector3Tuple, depth: number, thick: number, tilt = 0) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b)
    const axis = end.clone().sub(start),
      size = axis.length()
    const box = new T.BoxGeometry(size + 0.007, thick, depth)
    const uv = box.getAttribute('uv')
    // One strip of the nine boards per beam, with the grain following
    // its long axis. Sample different cuts along the source plank.
    const shift = (parts.length * 3.1687) % 1
    const board = (1 + ((parts.length * 5) % 8)) / 9
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i)
      uv.setXY(i, board + (v - 0.5) * 0.102, shift + (u * size) / 2.04)
    }
    const direction = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), axis.normalize())
    box.applyQuaternion(direction)
    if (tilt) box.rotateZ(tilt)
    box.translate(...start.lerp(end, 0.5).toArray())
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
    beam([x, centre, -width / 2], [x, centre, width / 2], Math.hypot(run, dy) - 0.009, 0.105, tilt)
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
        end ? 0.198 : 0.144
      )
      if (j === 7) continue
      const q = nodes[j + 1]
      beam(rail(top, h), rail(q.top, q.rail), 0.183, 0.123)
      beam(rail(foot, deck), rail(q.foot, q.deck), 0.235, 0.16)
      beam(rail(foot, deck, -0.108), rail(foot, deck, -width), 0.131, 0.126)
      beam(rail(top, h - 0.61), rail(q.top, q.rail - 0.61), 0.123, 0.091)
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
      const offset = i % 2 ? -0.052 : 0.033
      beam(rail(left, line(left), offset), rail(right, line(right), offset), 0.085, 0.102)
    }
    for (const d of [-1, 1]) {
      beam(rail((half - 0.713) * d, -0.088), rail(half * d, 0.729), 0.225, 0.183)
      beam(rail(half * d, 0.039), rail((half - 1.76) * d, 0.544), 0.242, 0.174)
    }
  }
  const result = mergeGeometries(parts)
  parts.forEach((g) => g.dispose())
  return result
}
export function QueensBridge() {
  const [map, normal] = useLoader(WoodLoader, ['/queens/wood-diff.jpg', '/queens/wood-nor_gl.jpg'])
  const geometry = useMemo(timbers, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  map.colorSpace = T.SRGBColorSpace
  for (const t of [map, normal]) {
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.anisotropy = 8
  }
  return (
    <group position={centre} rotation-y={yawOf(a, b)}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          map={map}
          normalMap={normal}
          color={new T.Color(1.87, 2.076, 2.178)}
          roughness={0.823}
        />
      </mesh>
      <Model paint={fittings} />
    </group>
  )
}
