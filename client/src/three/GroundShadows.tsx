import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Mesh, ShaderMaterial, DoubleSide } from 'three'
import { city, type Vec2 } from '../geo'
import { buildings, marketRoofs } from './streetPlan'
import { lamps } from './Streets'
import { sidneyFurniture } from './SidneyPaving'
import { streetObstacles } from './fixtures'
import { groundShadowMesh } from './groundShadowMesh'

const fade = 88

function bake() {
  const { band, oval, fixture, finish } = groundShadowMesh()
  function outside(points: Vec2[]) {
    return Math.sign(
      points.reduce((sum, [x, z], i) => {
        const [u, v] = points[(i + 1) % points.length]
        return sum + x * v - z * u
      }, 0)
    )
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
  for (const item of streetObstacles) fixture(item)
  for (const {
    point: [x, z],
    tags,
  } of city.pois) {
    if (tags.amenity === 'telephone' && z < -167 && z > -168) oval(x, z, 0.95, 0.96, 0.51)
  }
  oval(-10.28, -43.77, 1, 0.89, 0.54) // pillar box
  // Use the collider footprints, including each section of longer benches.
  for (const {
    pos: [x, z],
    r,
    h,
  } of sidneyFurniture) {
    const radius = r + (h < 0.55 ? 0.54 : 0.4)
    oval(x, z, radius, radius, h < 0.55 ? 0.43 : 0.57)
  }
  return finish()
}

const vertexShader = `
  attribute float shade;
  varying float strength;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    strength = shade * (1.0 - smoothstep(16.0, ${fade}.0, length(view.xyz)));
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
  const { tiles, material } = useMemo(() => {
    const material = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      forceSinglePass: true,
      vertexShader,
      fragmentShader,
    })
    const tiles = bake().map((geometry) => new Mesh(geometry, material))
    return { tiles, material }
  }, [])
  useFrame(({ camera }) => {
    for (const tile of tiles)
      tile.visible = tile.geometry.boundingBox!.distanceToPoint(camera.position) < fade + 1
  })
  useEffect(
    () => () => {
      for (const tile of tiles) tile.geometry.dispose()
      material.dispose()
    },
    [tiles, material]
  )
  return (
    <>
      {tiles.map((tile) => (
        <primitive key={tile.id} object={tile} raycast={() => {}} />
      ))}
    </>
  )
}
