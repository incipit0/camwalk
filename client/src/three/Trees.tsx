import { useEffect, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { terrainHeight } from '@camwalk/shared'
import { WoodLoader } from './usePhoto'
import * as T from 'three'
import type { Marker } from '../geo'
import { region } from '../geo/region'
import { outerWood } from './Region'
import { homertonLimes } from './regional/homerton'
import { centreTrees, grantaTrees, regionalTreePoint, trinityTrees, westernTrees } from '../geo/trees'
import { Model } from './Model'
import { pavementLift } from './pavementHeight'
import { walkHeight } from './walkHeight'
import type { Kit } from './kit'
import { rng } from '../art/pixel'
import { barkSurface, boughMap, leafSurface } from './vegetation/foliage'
import { Banks } from './vegetation/Banks'
import { bladeShape, Grove, grow, leafyShape, woodShape } from './vegetation/growth'
import { clearHeight } from './vegetation/headroom'
import type { TreeInstances } from './vegetation/treeInstances'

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

export function garden([twig, bark, normal]: T.Texture[]) {
  const wood = barkSurface(bark, normal)
  const broad = boughMap(twig.image, false),
    drape = boughMap(twig.image, true)
  const foliage = leafSurface(broad),
    willow = leafSurface(drape)
  const trunk = woodShape(true),
    limbs = woodShape(false),
    leaves = leafyShape(false),
    trail = leafyShape(true),
    farTrunk = woodShape(true, true),
    farLimbs = woodShape(false, true),
    outerLeaves = leafyShape(false, 2),
    farLeaves = leafyShape(false, 2, 1),
    blade = bladeShape()
  const swords = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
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
    leavesMesh.userData.trees = markers.length
    const extras: T.InstancedMesh[] = []
    if (g.trails.count) extras.push(draw(trail, willow.mat, g.trails, willow.depth))
    if (g.blades.count) extras.push(draw(blade, swords, g.blades))
    return {
      x,
      z,
      base,
      branches,
      leavesMesh,
      extras,
      // Leaves hide most branches of the outer trees, so four sides are enough.
      limbs: simple ? farLimbs : limbs,
      leaves: simple ? outerLeaves : leaves,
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
  // Map the ways during loading. At the first surveyed tree it would cost a frame.
  clearHeight(0, 0)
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
      for (const mesh of [tile.base, tile.branches, tile.leavesMesh, ...tile.extras]) {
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
      tile.leavesMesh.visible = d < 300 ** 2
      // Young trees have no trunk of their own, and some evergreens no branches.
      tile.base.visible = tile.base.count > 0 && d < 300 ** 2
      tile.branches.visible = tile.branches.count > 0 && d < 178 ** 2
      // Half a tile nearer, a trunk is a few pixels wide and a branch one or two.
      tile.base.geometry = d < 150 ** 2 ? trunk : farTrunk
      tile.branches.geometry = d < 104 ** 2 ? tile.limbs : farLimbs
      tile.leavesMesh.geometry = d < 104 ** 2 ? tile.leaves : farLeaves
      tile.leavesMesh.count = d < 104 ** 2 ? tile.near : tile.far
      for (const mesh of tile.extras) mesh.visible = d < 232 ** 2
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
      farTrunk,
      farLimbs,
      outerLeaves,
      farLeaves,
      blade,
      swords,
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

export const treeMaps = [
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
