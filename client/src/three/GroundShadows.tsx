import { useEffect, useMemo } from 'react'
import { BufferGeometry, DoubleSide, Float32BufferAttribute } from 'three'
import { city, type Vec2 } from '../geo'
import { buildings, marketRoofs } from './streetPlan'
import { lamps } from './Streets'
import { sidneyFurniture } from './SidneyPaving'
import { streetObstacles } from './fixtures'

// One static draw for the entire neighbourhood. Shade is the square root of
// opacity, so interpolation gives a soft quadratic falloff with only two rings.
function bake() {
  const positions: number[] = [],
    shades: number[] = [],
    indices: number[] = []
  function vertex(x: number, z: number, shade: number, y = -0.004) {
    // Above paving and asphalt (highest at -.008), below kerbs, feet and decks.
    positions.push(x, y, z)
    shades.push(shade)
  }
  function join(i: number, j: number) {
    indices.push(i, j, i + 1, j, j + 1, i + 1)
  }
  function band(points: Vec2[], width: number, shade: number, closed = true, gate = false) {
    const n = points.length
    const first = shades.length
    const normals = points.map(([x, z], i) => {
      const [u, v] = points[(i + 1) % n]
      const d = Math.hypot(u - x, v - z) || 1
      return [(v - z) / d, (x - u) / d]
    })
    for (let i = 0; i < n; i++) {
      const [x, z] = points[i]
      const [a, b] = normals[i === 0 && !closed ? 0 : (i + n - 1) % n]
      const [c, d] = normals[i === n - 1 && !closed ? i - 1 : i]
      // A limited mitre prevents spikes on acute roof corners and tiny recesses.
      const m = width / Math.max(1 + a * c + b * d, 0.91)
      vertex(x, z, shade)
      vertex(x + (a + c) * m, z + (b + d) * m, 0)
      if (!closed && i === n - 1) break
      const j = (i + 1) % n
      if (gate) {
        const [u, v] = points[j]
        if (Math.abs((z + v) / 2 + 38.375 + 0.108 * ((x + u) / 2 + 17.705)) < 1.68) continue
      }
      join(first + 2 * i, first + 2 * j)
    }
  }
  function outside(points: Vec2[]) {
    return Math.sign(
      points.reduce((sum, [x, z], i) => {
        const [u, v] = points[(i + 1) % points.length]
        return sum + x * v - z * u
      }, 0)
    )
  }
  function oval(x: number, z: number, rx: number, rz: number, shade: number, y = -0.004) {
    const first = shades.length
    vertex(x, z, shade, y)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      vertex(x + Math.cos(a) * rx, z + Math.sin(a) * rz, 0, y)
      indices.push(first, first + i + 1, first + ((i + 1) % 12) + 1)
    }
  }

  for (const f of buildings) {
    if (f.tags.building === 'roof') continue
    band(f.points, 0.85 * outside(f.points), 0.49, true, f.id === 'w164708972')
    for (const hole of f.holes ?? []) band(hole, -0.8 * outside(hole), 0.46)
  }
  for (const f of city.walls) {
    if (f.tags.barrier === 'gate') continue
    const low = f.id === 'w95406723' || f.id === 'w95406726'
    if (!low && f.points.some(([x, z]) => x > -25 && x < 6 && z > -51 && z < -25)) continue
    const fence = f.tags.barrier === 'fence'
    for (const s of [-1, 1]) band(f.points, s * (fence ? 0.4 : 0.68), fence ? 0.34 : 0.46, false)
  }
  for (const { points } of marketRoofs) {
    const side = outside(points)
    band(points, 0.63 * side, 0.36)
    band(points, -1.52 * side, 0.36)
  }
  for (const {
    point: [x, z],
  } of city.trees) {
    oval(x, z, 2.41, 2.03, 0.32)
    oval(x, z, 0.93, 0.9, 0.51)
  }
  for (const [x, z] of lamps) oval(x, z, 0.67, 0.59, 0.54)
  for (const {
    pos: [x, z],
    r,
    h,
  } of streetObstacles)
    if (h < 3) oval(x, z, r + 0.37, r + 0.37, 0.39)
  for (const {
    point: [x, z],
    tags,
  } of city.pois) {
    if (tags.amenity === 'telephone' && z < -167 && z > -168) oval(x, z, 0.95, 0.96, 0.51)
  }
  oval(-10.28, -43.77, 1, 0.89, 0.54) // pillar box
  // Sidney's footways sit 33 mm above the street datum. Use the same
  // footprints as the colliders, including each section of longer benches.
  for (const {
    pos: [x, z],
    r,
    h,
  } of sidneyFurniture) {
    const radius = r + (h < 0.55 ? 0.54 : 0.4)
    oval(x, z, radius, radius, h < 0.55 ? 0.43 : 0.57, 0.035)
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('shade', new Float32BufferAttribute(shades, 1))
  geometry.setIndex(indices)
  geometry.computeBoundingSphere()
  return geometry
}

const vertexShader = `
  attribute float shade;
  varying float strength;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    strength = shade * (1.0 - smoothstep(16.0, 88.0, length(view.xyz)));
    gl_Position = projectionMatrix * view;
  }
`
const fragmentShader = `
  varying float strength;
  void main() {
    gl_FragColor = vec4(0.004, 0.004, 0.006, strength * strength);
    #include <colorspace_fragment>
  }
`

export function GroundShadows() {
  const geometry = useMemo(bake, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} raycast={() => {}}>
      <shaderMaterial
        transparent
        depthWrite={false}
        side={DoubleSide}
        forceSinglePass
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}
