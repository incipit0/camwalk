import { useEffect, useMemo } from 'react'
import * as T from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city } from '../../geo'
import { rng } from '../../art/pixel'
import { bridges, nearest, roadWidth } from '../streetPlan'
import { inCam } from '../terrainMesh'

// A clump of bent blades. A darker root and straw-coloured upper edge keep
// the bank legible under reflected light without a second shadow pass.
function clump() {
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const next = rng(182224)
  for (let j = 0; j < 14; j++) {
    const a = j * 2.4 + next(0.48),
      x = Math.cos(a),
      z = Math.sin(a)
    const start = next(0.34),
      arch = 0.12 + next(0.36),
      height = 0.69 + next(0.49),
      width = 0.013 + next(0.023)
    const first = positions.length / 3
    for (const [t, d, h] of [
      [0, start, 0],
      [0.6, start + arch * 0.27, height * 0.63],
    ]) {
      for (const s of [-1, 1]) {
        const w = s * width * (1 - t * 0.52)
        positions.push(x * d + z * w, h, z * d - x * w)
        colors.push(0.19 + t * 0.93, 0.23 + t * 0.97, 0.13 + t * 0.56)
      }
    }
    positions.push(x * (start + arch), height, z * (start + arch))
    colors.push(1.14, 1, 0.64)
    indices.push(first, first + 1, first + 2, first + 2, first + 1, first + 3, first + 3, first + 4, first + 2)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function grow() {
  const r = rng(237131),
    shape = clump()
  const blades = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
  const cells = new Map<number, T.Object3D[]>()
  function plant(x: number, z: number, h: number) {
    const section = Math.floor(z / 36)
    if (!cells.has(section)) cells.set(section, [])
    const tuft = new T.Object3D()
    tuft.position.set(x, inCam(x, z) ? -0.07 : terrainHeight(x, z) - 0.1, z)
    tuft.rotation.y = r(6.28)
    tuft.scale.set(h * (0.9 + r(0.7)), h, h)
    cells.get(section)!.push(tuft)
  }
  for (const { points, tags } of city.water) {
    if (tags.name !== 'River Cam' && tags.name !== 'Mill Pond') continue
    points.forEach(([x, z], i) => {
      if (x > -181 || z > 315 || z < -305 || (z > 165 && z < 245)) return
      const [u, v] = points[(i + 1) % points.length]
      const length = Math.hypot(x - u, z - v)
      if (!length) return
      // Seed the main tuft on the dry side. Smaller offshoots below the
      // bank grow out of the water rather than hovering over the Cam.
      const dx = ((v - z) * 0.11) / length,
        dz = ((x - u) * 0.11) / length
      const side = inCam((x + u) / 2 + dx, (z + v) / 2 + dz) ? -1 : 1
      const n = Math.ceil(length * 2.7)
      for (let j = 0; j < n; j++) {
        const t = (j + r()) / n,
          px = x + (u - x) * t,
          pz = z + (v - z) * t
        if (
          bridges.some(
            (way) => nearest(px, pz, way.points[0], way.points.at(-1)!) < (roadWidth(way) * 0.5 + 1.1) ** 2
          )
        )
          continue
        const cluster = 0.52 + 0.3 * Math.sin(pz * 0.81) + 0.22 * Math.cos(px * 1.3 - pz * 0.53)
        if (cluster < 0.25) continue
        const size = (0.12 + r(0.37)) * cluster + 0.067
        plant(px + side * dx, pz + side * dz, size)
        if (r() < 0.61) plant(px + 0.32 - r(0.64), pz + 0.28 - r(0.56), size * 0.74)
      }
    })
  }
  const group = new T.Group()
  for (const clumps of cells.values()) {
    const mesh = new T.InstancedMesh(shape, blades, clumps.length)
    clumps.forEach((item, i) => {
      item.updateMatrix()
      mesh.setMatrixAt(i, item.matrix)
      mesh.setColorAt(i, new T.Color().setHSL(0.177 + r(0.08), 0.42 + r(0.15), 0.128 + r(0.12)))
    })
    mesh.receiveShadow = true
    mesh.computeBoundingSphere()
    group.add(mesh)
  }
  return {
    group,
    dispose() {
      for (const obj of group.children) if (obj instanceof T.InstancedMesh) obj.dispose()
      shape.dispose()
      blades.dispose()
    },
  }
}

export function Banks() {
  const { group, dispose } = useMemo(grow, [])
  useEffect(() => dispose, [dispose])
  return <primitive object={group} />
}
