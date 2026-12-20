import type { Object3D, Scene } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city } from '../geo'
import { inCam, infill } from './terrainMesh'
import type { GroundPoint } from './terrainDrape'
import { signedArea, surfaceBuilder, surfaceHeight, type SurfaceIndex } from './surfaceIndex'

const [[west, north], [east, south]] = city.bounds
type Layer = { base: boolean; index: SurfaceIndex }
type Paint = { layers: Set<Layer>; revision: number }
const scenes = new WeakMap<Object3D, Paint>()
let revision = 0
export const paintBytes = new WeakMap<Object3D, number>()
const decals = new Set(['light', 'litter', 'marking', 'xuLeaves'])
const distance2 = (a: GroundPoint, b: GroundPoint) => (a[0] - b[0]) ** 2 + (a[2] - b[2]) ** 2

// A model can be prepared off-scene, retired into the district reserve,
// remounted or moved with its entire stream. The scene alone owns live data.
function bind(root: Object3D, layer: Layer) {
  paintBytes.set(root, layer.index.faces.byteLength + layer.index.points.byteLength)
  const chain: Object3D[] = []
  let active: Paint | undefined
  function sync() {
    if (active?.layers.delete(layer)) active.revision = ++revision
    active = undefined
    for (const p of chain) {
      p.removeEventListener('added', sync)
      p.removeEventListener('removed', sync)
    }
    chain.length = 0
    for (let p: Object3D | null = root; p; p = p.parent) {
      if ((p as Scene).isScene) {
        active = scenes.get(p)
        if (!active) scenes.set(p, (active = { layers: new Set(), revision: 0 }))
        active.layers.add(layer)
        active.revision = ++revision
        return
      }
      p.addEventListener('added', sync)
      p.addEventListener('removed', sync)
      chain.push(p)
    }
  }
  sync()
}

// Save dry surface offsets in terrain-relative metres before DTM subdivision.
// Ramps may start below the terrain. Flush bridge ribbons and isolated ponds
// mask the ground beneath them even without a separate raised collider.
export class DrySurface {
  private index?: ReturnType<typeof surfaceBuilder>
  tri(a: GroundPoint, b: GroundPoint, c: GroundPoint, finish: string) {
    const low = Math.min(a[1], b[1], c[1])
    if (low < -0.105 || Math.max(a[1], b[1], c[1]) > 0.14) return
    const area = signedArea(a, b, c)
    if (Math.abs(area) < 0.02 || decals.has(finish)) return
    // Some raised paths have no dedicated collider. Ignore kerb bevels
    // narrower than 15 cm when masking the surface below.
    if (low >= 0.012 && area * area < 0.15 ** 2 * Math.max(distance2(a, b), distance2(b, c), distance2(c, a)))
      return
    const index = (this.index ??= surfaceBuilder())
    if (finish === 'water') index.add([a[0], 0, a[2]], [b[0], 0, b[2]], [c[0], 0, c[2]])
    else index.add(a, b, c)
  }
  finish(root: Object3D, base: boolean) {
    if (this.index || base) bind(root, { base, index: (this.index ?? surfaceBuilder()).finish() })
  }
}

function scenePaint(scene: Object3D) {
  // A crowd uses its group. A player already has the containing scene.
  while (scene.parent && !(scene as Scene).isScene) scene = scene.parent
  return scenes.get(scene)
}

// A still crowd can move between scenes with the same number of layers.
export function paintRevision(group: Object3D) {
  return scenePaint(group)?.revision ?? 0
}

// Pass walkHeight at the intended level, never camera height or jump height.
// Only alter a standing actor's visual origin. A custom GLB has no base.
export function paintDrop(scene: Object3D, x: number, z: number, floor: number) {
  const layers = scenePaint(scene)?.layers
  if (!layers || Math.abs(floor - terrainHeight(x, z)) > 0.0001 || inCam(x, z)) return 0
  let y: number = x >= west && x <= east && z >= north && z <= south ? infill.pavement : infill.grass
  let base = false
  for (const layer of layers) {
    base ||= layer.base
    y = surfaceHeight(layer.index, x, z, y)
    if (y >= 0) return 0
  }
  return base ? y : 0
}
