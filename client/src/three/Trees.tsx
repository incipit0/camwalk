import { useEffect, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { terrainHeight } from '@camwalk/shared'
import { WoodLoader } from './usePhoto'
import * as T from 'three'
import type { Marker } from '../geo'
import { region } from '../geo/region'
import { outerWood } from './Region'
import { homertonLimes } from './regional/homerton'
import {
  canopySizes,
  centreTrees,
  grantaTrees,
  regionalBranchRadius,
  regionalTreePoint,
  trinityTrees,
  westernTrees,
} from '../geo/trees'
import { Model } from './Model'
import { pavementLift } from './pavementHeight'
import { walkHeight } from './walkHeight'
import type { Kit } from './kit'
import { rng } from '../art/pixel'
import { barkSurface, boughMap, leafSurface } from './vegetation/foliage'
import { Banks } from './vegetation/Banks'
import { TreeInstances } from './vegetation/treeInstances'
import { trunkFoot, willowClearance } from './vegetation/planting'

const up = new T.Vector3(0, 1, 0)
const tau = Math.PI * 2
const cellWidth = 72

function treeWells(k: Kit) {
  for (const {
    point: [x, z],
  } of trinityTrees) {
    // Levels across a grate vary by up to 10 cm. Drape the ironwork and
    // return the outside rim into the ground at the edge of the paving.
    type Point = [number, number, number]
    const y = pavementLift(x, z)
    const point = (a: number, r: number, h: number): Point => [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r]
    for (let i = 0; i < 48; i++) {
      const a = (i * tau) / 48
      const b = ((i + 1) * tau) / 48
      k.tri([x, y + 0.016, z], point(a, 0.73, 0.016), point(b, 0.73, 0.016), '#332c27')
      const strip = (r: number, s: number, h: number, end: number, colour: string) => {
        k.tri(point(a, r, h), point(a, s, h), point(end, s, h), colour)
        k.tri(point(a, r, h), point(end, s, h), point(end, r, h), colour)
      }
      strip(0.73, 0.81, 0.02, b, '#776e60')
      strip(0.5, 0.725, 0.025, a + 0.06, '#50524b')
      k.tri(point(a, 0.81, -0.12), point(b, 0.81, -0.12), point(b, 0.81, 0.02), '#776e60')
      k.tri(point(a, 0.81, -0.12), point(b, 0.81, 0.02), point(a, 0.81, 0.02), '#776e60')
    }
  }
  // The roots at the upper landing break through the paving. Estimate
  // a small patch of worn aggregate, flush even on the sloping apron.
  for (const {
    id,
    point: [x, z],
  } of grantaTrees) {
    const rand = rng(Number(id.slice(1)))
    const vertex = (a: number, r: number, lift: number): [number, number, number] => {
      const u = x + Math.sin(a) * r,
        v = z + Math.cos(a) * r
      return [u, walkHeight(u, v) - terrainHeight(u, v) + lift, v]
    }
    const centre = vertex(0, 0, 0.01)
    const edge = Array.from({ length: 13 }, (_, i) => {
      const a = (i * tau) / 13
      const r = 0.335 + rand(0.113)
      return [vertex(a, r, 0.009), vertex(a, r + 0.047, 0.005)]
    })
    for (const [i, [a, b]] of edge.entries()) {
      const [c, d] = edge[(i + 1) % edge.length]
      k.tri(centre, a, c, 'asphalt:#79604b')
      k.tri(a, b, d, 'asphalt:#95816d')
      k.tri(a, d, c, 'asphalt:#95816d')
    }
  }
}

class Grove {
  trunks = new TreeInstances()
  wood = new TreeInstances()
  leaves = new TreeInstances()
  trails = new TreeInstances()
  detail = new TreeInstances()
  clear() {
    this.trunks.clear()
    this.wood.clear()
    this.leaves.clear()
    this.trails.clear()
    this.detail.clear()
  }
}
const polar = (angle: number, length: number, height: number) =>
  new T.Vector3(Math.sin(angle) * length, height, Math.cos(angle) * length)

function woodShape(trunk: boolean) {
  const g = new T.CylinderGeometry(1, 1, 1, trunk ? 16 : 6, trunk ? 9 : 3, true)
  const p = g.getAttribute('position')
  const colors = []
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      t = y + 0.5,
      a = Math.atan2(p.getX(i), p.getZ(i))
    const folds = 0.066 * Math.sin(a * 5 + t * 3) + 0.081 * Math.cos(a * 3 - t * 5)
    const flare = (1 - t) ** 15
    const width = trunk
      ? (1 - 0.7 * t + 0.59 * flare) * (1 + folds + flare * 0.2 * Math.cos(a * 6))
      : 1 - 0.63 * t
    const bend = Math.sin(t * Math.PI)
    p.setXYZ(
      i,
      p.getX(i) * width + bend * (trunk ? 0.12 : 0.44),
      y,
      p.getZ(i) * width + bend * (trunk ? 0.06 : -0.22)
    )
    const v = trunk ? 0.95 + folds - 0.43 * flare : 1 - t * 0.28
    colors.push(v, v, v)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

function leafPoint(x: number, t: number, trailing: boolean, p: T.Vector3) {
  const droop = trailing ? 0.078 * Math.sin(t * 3.35) : 0.32 * t * t
  return p.set(x + (trailing ? 0.1 * Math.sin(t * 5.6) : 0), t, -0.49 * x * x - droop + 0.19 * t * x)
}

const willowTips = [-0.5, 0, 0.5].map((x) => leafPoint(x, 1, true, new T.Vector3()))

function leafyShape(trailing: boolean) {
  const g = new T.PlaneGeometry(1, 1, 2, trailing ? 5 : 3)
  const p = g.getAttribute('position')
  const colors = []
  const point = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      t = p.getY(i) + 0.5
    // Bend both across the spray and along the growth direction. Colour and
    // orientation vary from the sheltered centre to the outermost tips.
    leafPoint(x, t, trailing, point)
    p.setXYZ(i, point.x, point.y, point.z)
    const c = 0.51 + t * 0.65 + Math.abs(x) * 0.22
    colors.push(c, c, c)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

function grow(g: Grove, { id, point: [x, z], tags }: Marker, simple = false) {
  const r = rng(Number(id.slice(1)))
  const chestnut = id === 'n1106279121',
    yew = tags.genus === 'Taxus',
    orchard = !!tags.name?.includes('Newton') || tags.genus === 'Magnolia'
  const willow = tags.genus === 'Salix' || (x === -154.86 && z === 260.84)
  const profile = canopySizes[id]
  const gate = trinityTrees.some((tree) => tree.id === id)
  const height = Number(tags.height) || (orchard ? 6.2 : (profile?.[0] ?? 8.3 + r(6.6)))
  const radius =
    Number(tags.diameter_crown) / 2 ||
    (orchard ? 2.41 : (profile?.[1] ?? height * (yew ? 0.23 : 0.294 + r(0.118))))
  const girth = chestnut ? 0.67 : Math.min(0.52, height * (0.014 + r(0.01)))
  const angle = r(tau)
  const tint = willow
    ? new T.Color('#f1e4b5')
    : chestnut
      ? new T.Color('#bfccae')
      : yew
        ? new T.Color('#739689')
        : new T.Color().setHSL(0.18 + r(0.13), 0.14 + r(0.21), 0.64 + r(0.19))
  const grey = 1.02 + r(0.51)
  const barkTint = new T.Color(grey, grey * (0.93 + r(0.13)), grey * (0.86 + r(0.22)))
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    spin = new T.Quaternion(),
    angles = new T.Euler()
  const d = new T.Vector3(),
    midpoint = new T.Vector3(),
    scale = new T.Vector3(),
    color = new T.Color()
  function limb(a: T.Vector3, b: T.Vector3, width: number, trunk = false) {
    d.subVectors(b, a)
    const length = d.length()
    q.setFromUnitVectors(up, d.normalize())
    m.compose(midpoint.copy(a).lerp(b, 0.5), q, scale.set(width, length + (trunk ? 0 : width * 0.7), width))
    ;(trunk ? g.trunks : g.wood).add(m, barkTint)
  }
  function spray(start: T.Vector3, yaw: number, tilt: number, size: number, brightness: number, extra = false) {
    q.setFromEuler(angles.set(tilt, yaw, r(0.66) - 0.33, 'YXZ'))
    q.multiply(spin.setFromAxisAngle(up, r(Math.PI)))
    scale.set(size * (0.85 + r(0.32)), size, size)
    color.copy(tint).multiplyScalar(brightness * (0.89 + r(0.53)))
    ;(extra ? g.detail : g.leaves).add(m.compose(start, q, scale), color)
  }

  const ground = terrainHeight(x, z)
  const base = new T.Vector3(x, ground - 0.125, z)
  // Low cover may spread several metres uphill or downhill from the trunk.
  function bed(offset: T.Vector3) {
    offset.x += x
    offset.z += z
    offset.y += terrainHeight(offset.x, offset.z) - 0.125
    return offset
  }
  // A layered understorey hides the western cut edge behind the shared-use
  // path. It borrows the leaf atlas and instance batches of the tree above.
  if (tags.understorey === 'clare') {
    for (let i = 0; i < 37; i++) {
      const start = bed(new T.Vector3(r(5.2) - 2.6, r(3.4), -1.7 - r(0.69)))
      spray(start, angle + i * 2.4, 0.23 + r(0.91), 1.32 + r(1.56), 0.61 + r(0.32))
    }
  } else if (tags.understorey === 'yes') {
    for (let j = 0; j < 21; j++) {
      const offset = (j - 10) * 0.532
      const tip = bed(new T.Vector3(0.22 * offset + r(2) - 1, 0.21 + r(0.9), offset))
      spray(tip, angle + j * 2.4, 0.12 + r(1.15), 1.24 + r(1.58), 0.53 + r(0.35))
      spray(tip, angle + j * 1.2, 0.22 + r(1.3), 0.82 + r(1.16), 0.51 + r(0.4))
    }
  }
  const offset = radius * (0.08 + r(0.19))
  const top = base.clone().add(polar(angle, offset, height * 0.754))
  const foot = trunkFoot(x, z, girth, offset / (top.y - base.y))
  limb(new T.Vector3(x, foot, z), top, girth, true)
  // Reuse the centre's scanned bark and foliage but keep a much smaller
  // branch structure for the thousands of individual mapped outer trees.
  if (simple) {
    // Sprays extend beyond their branch tips. For surveyed crowns, limit
    // the combined spread to about the measured radius and lift the lowest
    // forks of shorter trees clear of the path.
    const measured = Boolean(tags.diameter_crown)
    const reach = measured ? radius * 0.57 : radius
    const lift = measured ? Math.max(0, 5 / height - 0.29) : 0
    const tuft = measured ? Math.min(height * 0.25, radius * 0.66) : height * 0.263
    for (let i = 0; i < 8; i++) {
      const t = i / 8
      const a = angle + i * 2.4
      const spread = regionalBranchRadius(x, z, a, reach)
      const fork = base.clone().lerp(top, 0.29 + 0.64 * t + lift * (1 - t))
      const tip = fork.clone().add(polar(a, (0.63 - t * t * 0.34) * spread, height * (0.08 + r(0.09))))
      limb(fork, tip, girth * (0.47 - 0.26 * t))
      for (const side of [-1, 1]) {
        spray(tip, a + side * 0.74, 0.4 + r(0.69), spread * (0.71 + r(0.28)), 0.67 + 0.52 * t)
        spray(tip, a + side * 1.33, r(1.15), spread * 0.66, 0.79 + 0.28 * t, true)
      }
      spray(fork, a, 0.69, spread * 0.95, 0.57 + t * 0.4)
    }
    for (let i = 0; i < 6; i++) spray(top, angle + i * 2.4, r(0.83), tuft, 1.2)
    return
  }
  for (let i = 0; i < (chestnut ? 10 : 5); i++) {
    const a = angle + i * 2.4 + r(0.38)
    const start = base.clone().add(polar(a, girth * 0.77, girth * (0.67 + r(0.81))))
    const end = bed(polar(a, girth * (1.78 + r(1.21)), -0.03))
    limb(start, end, girth * (0.24 + r(0.23)))
  }

  const count = chestnut ? 20 : gate ? 17 : willow ? 13 : height > 15 ? 10 : 8
  for (let i = 0; i < count; i++) {
    const t = (i + r(0.76)) / count
    const a = angle + i * 2.39996 + r(0.36)
    const fork = (chestnut || gate ? 0.152 : willow ? 0.235 : 0.257) + t * (chestnut || gate ? 0.795 : 0.67)
    const start = base.clone().lerp(top, fork)
    const range = radius * (0.9 + r(0.22)) * (1 - 0.51 * t ** 2)
    const shoulder = start.clone().add(polar(a, range * 0.32, height * (0.028 + r(0.107))))
    const knee = shoulder.clone().add(polar(a + r(1.21) - 0.605, range * 0.225, height * (0.026 + r(0.084))))
    const thick = girth * (0.46 - 0.265 * t)
    limb(start, shoulder, thick)
    limb(shoulder, knee, thick * 0.63)
    const length = Math.min(radius * 0.68, height * 0.214) * (1 + r(0.18))
    const shade = 0.61 + t * 0.61
    spray(shoulder, a + r(0.77) - 0.38, 0.19 + r(0.57), length * 1.17, shade * 0.84)
    for (const s of [-1, 1]) {
      const yaw = a + s * (0.34 + r(0.87))
      const end = knee.clone().add(polar(yaw, range * (0.193 + r(0.13)), height * (0.01 + r(0.064))))
      limb(knee, end, thick * 0.41)
      const tilt = r(0.82) + 0.31
      if (gate && t < 0.5) spray(end, yaw, 1.88 + r(0.53), length * 0.91, shade * 0.9)
      spray(knee, yaw, tilt, length * 1.08, shade)
      spray(end, yaw + s * 0.66, 0.42 + r(0.97), length, shade * 1.19)
      spray(end, yaw - s * 1.21, 0.51 + r(1.05), length * 0.78, shade)
      spray(end, yaw + s * 0.24, 1.41 + r(0.86), length * 0.78, shade * 0.74, true)
      if (chestnut || height > 16) {
        const twig = end.clone().add(polar(yaw, radius * 0.155, height * (r(0.055) - 0.034)))
        limb(end, twig, thick * 0.205)
        spray(twig, yaw, 1.13 + r(1.27), length * 0.67, shade)
        spray(twig, yaw - s * 1.13, 0.77 + r(0.5), length * 0.78, shade * 1.08, true)
      }
      if (willow && t < 0.79) {
        for (let j = 0; j < 4; j++) {
          const anchor = end.clone().add(polar(yaw + j * 1.57, r(0.95), r(0.52)))
          q.setFromEuler(angles.set(Math.PI - 0.07, yaw + r(Math.PI), r(0.21) - 0.105, 'YXZ'))
          const clearance = willowClearance(id, anchor.x, anchor.z)
          const hang = Math.max(0.2, Math.min(7.4, anchor.y - clearance)) * (0.51 + r(0.49))
          m.compose(anchor, q, scale.set(0.82 + r(0.74), hang, 0.98))
          // A tilted spray can start over the water and end on the bank.
          let trim = 0
          for (const tip of willowTips) {
            d.copy(tip).applyMatrix4(m)
            trim = Math.max(trim, willowClearance(id, d.x, d.z) - d.y)
          }
          if (trim > 0) {
            scale.y = Math.max(0.1, hang - trim * 1.01)
            m.compose(anchor, q, scale)
          }
          g.trails.add(m, color.copy(tint).multiplyScalar(0.64 + r(0.61)))
        }
      }
    }
  }
  for (let i = 0; i < 11; i++) spray(top, angle + i * 2.4, r(0.88), height * (0.153 + r(0.116)), 1.32)
  // Keep low shoots on unmanaged banks clear of lawns and the tree pits
  // in the asphalt hire yard at Granta Place.
  const bank = id[0] === 't' && x < -100 && !grantaTrees.some((tree) => tree.id === id)
  if (bank || id[0] === 'l')
    for (let i = 0; i < 12; i++) {
      const a = angle + i * 2.4
      const tip = bed(polar(a, girth + r(0.8), 0.108))
      spray(tip, a, 0.41 + r(0.97), 0.49 + r(0.69), 0.88, true)
    }
}

function garden([twig, bark, normal]: T.Texture[]) {
  const wood = barkSurface(bark, normal)
  const broad = boughMap(twig.image, false),
    drape = boughMap(twig.image, true)
  const foliage = leafSurface(broad),
    willow = leafSurface(drape)
  const trunk = woodShape(true),
    limbs = woodShape(false),
    leaves = leafyShape(false),
    trail = leafyShape(true)
  const group = new T.Group()
  function draw(
    geometry: T.BufferGeometry,
    material: T.Material,
    instances: TreeInstances,
    depth?: T.MeshDepthMaterial,
    detail?: TreeInstances
  ) {
    const mesh = instances.mesh(geometry, material, detail)
    mesh.matrixAutoUpdate = false
    mesh.castShadow = mesh.receiveShadow = true
    if (depth) mesh.customDepthMaterial = depth
    if (geometry === trunk) {
      // Scaling a sphere by a trunk's longest axis greatly exaggerates
      // its width. Fit the sphere around the transformed trunk boxes.
      mesh.computeBoundingBox()
      mesh.boundingSphere = mesh.boundingBox!.getBoundingSphere(new T.Sphere())
    } else mesh.computeBoundingSphere()
    group.add(mesh)
    return mesh
  }
  function plant(key: string, markers: Marker[], g: Grove, simple = false) {
    g.clear()
    for (const tree of markers) grow(g, tree, simple)
    const [x, z] = key.split(',').map((n) => (Number(n) + 0.5) * cellWidth)
    const base = draw(trunk, wood, g.trunks),
      branches = draw(limbs, wood, g.wood)
    const leavesMesh = draw(leaves, foliage.mat, g.leaves, foliage.depth, g.detail)
    const trails = g.trails.count ? draw(trail, willow.mat, g.trails, willow.depth) : null
    return {
      x,
      z,
      base,
      branches,
      leavesMesh,
      trails,
      near: g.leaves.count + g.detail.count,
      far: g.leaves.count,
    }
  }
  function centreTiles() {
    // Keep central trees ready for a teleport to the dense riverbanks, but
    // only keep one cell's temporary instance data while growing the city.
    const cells = new Map<string, Marker[]>()
    for (const tree of centreTrees) {
      const key = tree.point.map((n) => Math.floor(n / cellWidth)).join(',')
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key)!.push(tree)
    }
    const grove = new Grove()
    return Array.from(cells, ([key, markers]) => plant(key, markers, grove))
  }
  const tiles = centreTiles()
  const plots = new Map<string, Marker[]>()
  const sampled = new Set<string>()
  function plot(tree: Marker) {
    const [x, z] = tree.point
    const key = Math.floor(x / cellWidth) + ',' + Math.floor(z / cellWidth)
    if (!plots.has(key)) plots.set(key, [])
    plots.get(key)!.push(tree)
  }
  region.trees.forEach((point, i) => plot({ id: 'r' + (i + 1), point: regionalTreePoint(point), tags: {} }))
  westernTrees.forEach(plot)
  homertonLimes.forEach((point, i) => plot({ id: 'h' + (148113995 + i), point, tags: { height: '14' } }))
  const active = new Map<string, ReturnType<typeof plant>>()
  let prevX = Infinity,
    prevZ = Infinity
  function load(x: number, z: number) {
    // A margin on either side of the visibility threshold prevents constant
    // churn when standing near a tile edge. Keep texture data shared.
    if (Math.abs(prevX - x) < 20 && Math.abs(prevZ - z) < 20) return
    prevX = x
    prevZ = z
    let grove: Grove | undefined
    for (const [key, tile] of active) {
      if ((tile.x - x) ** 2 + (tile.z - z) ** 2 < 390 ** 2) continue
      for (const mesh of [tile.base, tile.branches, tile.leavesMesh]) {
        group.remove(mesh)
        mesh.dispose()
      }
      active.delete(key)
    }
    for (let i = Math.floor((x - 340) / cellWidth); i <= Math.floor((x + 340) / cellWidth); i++)
      for (let j = Math.floor((z - 340) / cellWidth); j <= Math.floor((z + 340) / cellWidth); j++) {
        const key = i + ',' + j
        if (active.has(key) || ((i + 0.5) * cellWidth - x) ** 2 + ((j + 0.5) * cellWidth - z) ** 2 > 340 ** 2)
          continue
        if (!sampled.has(key)) {
          const trees = plots.get(key) ?? []
          outerWood(i, j, cellWidth, trees)
          if (trees.length) plots.set(key, trees)
          sampled.add(key)
        }
        const trees = plots.get(key)
        if (!trees) continue
        grove ??= new Grove()
        active.set(key, plant(key, trees, grove, true))
      }
  }
  function update(collection: Iterable<ReturnType<typeof plant>>, x: number, z: number) {
    for (const tile of collection) {
      const d = (x - tile.x) ** 2 + (z - tile.z) ** 2
      tile.base.visible = tile.leavesMesh.visible = d < 300 ** 2
      tile.branches.visible = d < 178 ** 2
      tile.leavesMesh.count = d < 104 ** 2 ? tile.near : tile.far
      if (tile.trails) tile.trails.visible = d < 232 ** 2
    }
  }
  function cull(x: number, z: number) {
    load(x, z)
    update(tiles, x, z)
    update(active.values(), x, z)
  }
  function dispose() {
    for (const mesh of group.children) if (mesh instanceof T.InstancedMesh) mesh.dispose()
    for (const resource of [
      trunk,
      limbs,
      leaves,
      trail,
      wood,
      foliage.mat,
      foliage.depth,
      willow.mat,
      willow.depth,
      broad,
      drape,
    ])
      resource.dispose()
  }
  return { group, dispose, cull }
}

const treeMaps = [
  '/vegetation/vegetation_tree_branch_30.png',
  '/vegetation/bark_willow_diff_1k.jpg',
  '/vegetation/bark_willow_nor_gl_1k.jpg',
]

export function preloadTrees() {
  useLoader.preload(WoodLoader, treeMaps)
}
export function useTreeTextures() {
  return useLoader(WoodLoader, treeMaps)
}

export function Trees() {
  const assets = useTreeTextures()
  const { group, dispose, cull } = useMemo(() => garden(assets), [assets])
  useEffect(() => dispose, [dispose])
  useFrame(({ camera }) => cull(camera.position.x, camera.position.z))
  return (
    <>
      <primitive object={group} />
      <Model terrain paint={treeWells} />
      <Banks />
    </>
  )
}
