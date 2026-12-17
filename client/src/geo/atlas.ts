import { cityBoundary, withinCity, type Pose } from '@camwalk/shared'
import { city, type Vec2, type Feature } from './index'
import { decode, region } from './region'
import { roadWidth, bridges, streetAxes } from '../three/streetPlan'
import { collegePoint, collegeWalls, pembrokeIds, pembrokeRoute } from '../three/pembrokePlan'
import { allTrees } from './trees'
import { visibleWall } from '../three/CitySurface'
import { gateRadius, passageEdge } from '../three/blocks/gibbsPassage'

export type View = { x: number; z: number; scale: number; width: number; height: number }
export const mapPoint = (v: View, [x, z]: Vec2): Vec2 => [
  (x - v.x) * v.scale + v.width / 2,
  (z - v.z) * v.scale + v.height / 2,
]
export const worldPoint = (v: View, [x, z]: Vec2): Vec2 => [
  (x - v.width / 2) / v.scale + v.x,
  (z - v.height / 2) / v.scale + v.z,
]
export const coords = ({ x, z }: Pick<Pose, 'x' | 'z'>): Vec2 => [x, z]
type Pen = CanvasRenderingContext2D

function trace(path: Path2D | Pen, points: Vec2[], close = false) {
  path.moveTo(...points[0])
  for (let i = 1; i < points.length; i++) path.lineTo(...points[i])
  if (close) path.closePath()
}

// Batch paths in local groups and cull by their actual bounds. A long
// street anchored in another group can still cross this viewport.
type Batch = { path: Path2D; west: number; north: number; east: number; south: number }
class Layer {
  private groups = new Map<number, Batch>()

  private batch(x: number, z: number) {
    const key = Math.floor(x / 320) * 1000 + Math.floor(z / 320)
    let batch = this.groups.get(key)
    if (!batch) {
      batch = { path: new Path2D(), west: x, east: x, north: z, south: z }
      this.groups.set(key, batch)
    }
    return batch
  }

  add(points: Vec2[], close = false, holes?: Vec2[][]) {
    if (points.length < 2) return
    const b = this.batch(...points[0])
    for (const [x, z] of points) {
      b.west = Math.min(b.west, x)
      b.east = Math.max(b.east, x)
      b.north = Math.min(b.north, z)
      b.south = Math.max(b.south, z)
    }
    trace(b.path, points, close)
    for (const hole of holes ?? []) if (hole.length > 2) trace(b.path, hole, true)
  }

  tree(x: number, z: number) {
    const b = this.batch(x, z)
    b.west = Math.min(b.west, x - 2.15)
    b.east = Math.max(b.east, x + 2.15)
    b.north = Math.min(b.north, z - 2.15)
    b.south = Math.max(b.south, z + 2.15)
    b.path.moveTo(x + 2.15, z)
    b.path.arc(x, z, 2.15, 0, 2 * Math.PI)
  }

  visible(v: View) {
    const dx = (v.width / 2 + 5) / v.scale + 9,
      dz = (v.height / 2 + 5) / v.scale + 9
    const paths: Path2D[] = []
    for (const b of this.groups.values()) {
      if (b.east >= v.x - dx && b.west <= v.x + dx && b.south >= v.z - dz && b.north <= v.z + dz)
        paths.push(b.path)
    }
    return paths
  }
}

function surfaces(...sources: Feature[][]) {
  const layer = new Layer()
  for (const features of sources) for (const f of features) layer.add(f.points, true, f.holes)
  return layer
}

export const majorRoad = (t: string) => /^(motorway|trunk|primary|secondary|tertiary)(_link)?$/.test(t)

function makeVectors() {
  const major = new Layer(),
    streets = new Layer(),
    lanes = new Layer(),
    walks = new Layer(),
    riverSpans = new Layer(),
    railways = new Layer()
  for (const roads of [streetAxes, region.roads]) {
    for (const f of roads) {
      const w = roadWidth(f)
      const layer = majorRoad(f.tags.highway) ? major : w > 4 ? streets : w > 2.1 ? lanes : walks
      layer.add(f.points)
    }
  }
  for (const b of bridges) riverSpans.add(b.points)
  for (const line of region.railways) railways.add(line.points)
  const buildings = new Layer(),
    shops = new Layer()
  for (const source of [city.buildings, region.buildings]) {
    for (const { id, tags: t, points, holes } of source) {
      if (pembrokeIds.has(id) || ['bridge', 'pedestrian'].includes(t.building)) continue
      const shop =
        t.shop ||
        ['retail', 'commercial', 'supermarket'].includes(t.building) ||
        ['restaurant', 'pub', 'cafe', 'fast_food'].includes(t.amenity)
      const layer = shop ? shops : buildings
      layer.add(points, true, holes)
    }
  }
  const walls = new Layer()
  for (const f of city.walls.filter(visibleWall)) walls.add(f.points)
  for (const [a, b, c, d] of collegeWalls)
    buildings.add([collegePoint(a, b), collegePoint(c, b), collegePoint(c, d), collegePoint(a, d)], true)
  const [west, east] = passageEdge(0)
  const inner = (s: number) => passageEdge(s * gateRadius, 0)
  buildings.add([...inner(1), ...inner(-1).reverse()], true)
  lanes.add([west, east])
  lanes.add(pembrokeRoute.slice(-5, -1))
  const trees = new Layer()
  for (const { point } of allTrees) trees.tree(...point)
  for (const point of region.trees) trees.tree(...point)
  return {
    shops,
    trees,
    walks,
    lanes,
    major,
    streets,
    riverSpans,
    buildings,
    walls,
    railways,
    fields: surfaces(city.grass, region.grass),
    water: surfaces(city.water, region.water),
    plazas: surfaces(city.plazas),
  }
}

let vectors: ReturnType<typeof makeVectors> | undefined
const contours: Path2D[] = []
let contextLoad: Promise<void> | undefined
export const mapContextReady = () => contours.length > 0

// Extend only the canvas paths. These anonymous features never enter the
// place directory, route planner, 3D renderer or physics world.
export function loadMapContext() {
  return (contextLoad ??= import('./mapContext.json').then(
    ({ default: data }) => {
      const layers = (vectors ??= makeVectors())
      for (const key of ['fields', 'water', 'buildings'] as const) {
        for (const row of data[key]) {
          const [outer, ...holes] = row.split('.').map(decode)
          layers[key].add(outer, true, holes)
        }
      }
      for (const key of ['major', 'streets', 'lanes', 'walks', 'railways'] as const)
        for (const row of data[key]) layers[key].add(decode(row))
      // Cache the fade bands as paths too. Only the last one needs the
      // current viewport rectangle to fill the rest of the canvas.
      const rings = data.contours.map(decode)
      for (const [i, points] of rings.entries()) {
        const band = new Path2D()
        trace(band, points, true)
        if (rings[i + 1]) trace(band, rings[i + 1], true)
        contours.push(band)
      }
      patch = undefined
    },
    (error) => {
      contextLoad = undefined
      throw error
    }
  ))
}

function streetscape(p: Pen, view: View, dark: boolean) {
  const { scale } = view
  const data = (vectors ??= makeVectors())
  const fill = (shape: Layer, color: string) => {
    p.fillStyle = color
    for (const path of shape.visible(view)) p.fill(path, 'evenodd')
  }
  const line = (shape: Layer, color: string, width: number) => {
    p.strokeStyle = color
    p.lineWidth = width
    for (const path of shape.visible(view)) p.stroke(path)
  }
  p.lineJoin = 'round'
  p.lineCap = 'round'
  fill(data.fields, dark ? '#4d674b' : '#c7e8c7')
  fill(data.plazas, dark ? '#8a7f67' : '#f9edcf')
  fill(data.water, dark ? '#347699' : '#88cff8')
  line(data.water, dark ? '#518ba3' : '#68b4e2', Math.max(0.6, 0.9 / scale))
  const pixel = 1 / scale
  const streetColour = dark ? '#a9a59d' : '#fff'
  const edge = dark ? '#454947' : scale < 0.44 ? '#afbdc5' : '#ccd3d6'
  line(data.railways, dark ? '#c2bcb0' : '#a9a4b0', Math.max(2.3, 1.1 * pixel))
  if (scale > 0.27) {
    p.setLineDash([4, 4])
    line(data.railways, dark ? '#515357' : '#fff', Math.max(1.1, 0.6 * pixel))
    p.setLineDash([])
    line(data.walks, streetColour, Math.max(1.7, 1.15 * pixel))
    if (scale > 0.64) {
      p.setLineDash([1.8, 1.95])
      line(data.walks, dark ? '#736d62' : '#b8c1b6', Math.max(0.32, 0.7 * pixel))
      p.setLineDash([])
    }
  }

  const majorWidth = Math.max(8, Math.min(5.6 * pixel, 15 + 2.15 * pixel))
  const streetWidth = Math.max(6.25, Math.min(5 * pixel, 5 + 1.1 * pixel))
  const laneWidth = Math.max(3.6, Math.min(2.7 * pixel, 3 + 0.8 * pixel))
  const roads = [
    [data.lanes, laneWidth],
    [data.streets, streetWidth],
    [data.riverSpans, 4.5],
    [data.major, majorWidth],
  ] as const
  for (const [layer, w] of roads) {
    if (scale < 0.15 && layer === data.lanes) continue
    if (scale < 0.24 && layer !== data.major) continue
    line(layer, edge, w + (scale < 0.36 ? 1.25 : 1.6) * pixel)
  }
  for (const [layer, w] of roads) {
    if (scale < 0.15 && layer === data.lanes) continue
    line(layer, layer === data.major && !dark ? '#fff7df' : streetColour, w)
  }
  if (scale > 1.65) line(data.walls, dark ? '#434642' : '#b6bcb8', 0.46)
  if (scale > 0.56) {
    p.save()
    p.translate(0.3, 0.85)
    fill(data.buildings, dark ? '#313731' : '#cbd2d4')
    fill(data.shops, dark ? '#313731' : '#cbd2d4')
    p.restore()
  }
  fill(data.buildings, dark ? '#727272' : scale < 0.38 ? '#d0dbe0' : '#e2e6ea')
  fill(data.shops, dark ? '#92785f' : '#fae6c6')
  if (scale > 0.36) {
    line(data.buildings, dark ? '#797873' : '#cdd3d8', Math.max(0.17, 0.58 * pixel))
    line(data.shops, dark ? '#7c684d' : '#e8d4b7', Math.max(0.15, 0.5 * pixel))
    fill(data.trees, dark ? '#39533fb0' : '#9dd5a2a6')
  }
  if (scale > 3) line(data.trees, dark ? '#324923' : '#81bf88', 0.14)
}

// Roads cross the outline in one pass. Only the part outside the playable
// polygon loses colour, fading to the paper at the edge of our OSM extract.
function muteSurroundings(p: Pen, v: View, dark: boolean) {
  const radius = Math.hypot(v.width, v.height) / (2 * v.scale)
  if (withinCity(v.x, v.z, radius)) return
  const [left, top] = worldPoint(v, [0, 0])
  const frame = (pen: Pen | Path2D) => pen.rect(left, top, v.width / v.scale, v.height / v.scale)
  p.save()
  p.beginPath()
  frame(p)
  trace(p, cityBoundary, true)
  p.clip('evenodd')
  // The centre map's translucent paper wash lets parks and waterways
  // retain their hues as the streets fade.
  p.fillStyle = dark ? '#33474299' : '#e6efeda6'
  p.fill('evenodd')
  p.fillStyle = dark ? '#334742' : '#e6efed'
  for (let i = 0; i < contours.length; i++) {
    let band = contours[i]
    if (i === contours.length - 1) {
      band = new Path2D(band)
      frame(band)
    }
    p.globalAlpha = (i + 1) / contours.length
    p.fill(band, 'evenodd')
  }
  p.restore()

  // Keep dashes in screen pixels. The same viewport check above skips
  // tracing the full dashed perimeter on close-ups inside the city.
  p.beginPath()
  trace(p, cityBoundary, true)
  p.setLineDash([5 / v.scale, 4 / v.scale])
  p.lineWidth = 1.4 / v.scale
  p.strokeStyle = dark ? '#e0e9e1ad' : '#8ca4a2'
  p.stroke()
}

// Central imagery is a fixed 4 × 4 survey in the original metre grid.
// Beyond those tiles, a darker street layer preserves geographic context.
export function paper(p: Pen, v: View, aerial?: (HTMLImageElement | undefined)[]) {
  const dark = !!aerial
  p.fillStyle = dark ? '#4b524f' : '#f4f5f1'
  p.fillRect(0, 0, v.width, v.height)
  p.save()
  p.translate(...mapPoint(v, [0, 0]))
  p.scale(v.scale, v.scale)
  streetscape(p, v, dark)
  if (aerial) {
    p.imageSmoothingQuality = 'high'
    aerial.forEach((img, i) => {
      if (!img) return
      const x = -450 + 210 * (i % 4),
        z = -450 + 210 * Math.floor(i / 4)
      const [u, w] = mapPoint(v, [x, z])
      if (u > v.width || w > v.height || u + 210 * v.scale < 0 || w + 210 * v.scale < 0) return
      // Edge bleed of half a screen pixel covers raster rounding at fractional zooms.
      const bleed = 0.48 / v.scale
      p.drawImage(img, x - bleed, z - bleed, 210 + 2 * bleed, 210 + 2 * bleed)
    })
  }
  muteSurroundings(p, v, dark)
  p.restore()
}

// Reuse one moving patch around the player. A full 3 px/m background
// across the extended city would exceed mobile canvas and memory limits.
let patch: { image: HTMLCanvasElement; x: number; z: number } | undefined
export function radar(p: Pen, v: View, yaw: number) {
  const scale = 3,
    span = 336
  const radius = Math.hypot(v.width, v.height) / (2 * v.scale)
  if (!patch || Math.max(Math.abs(v.x - patch.x), Math.abs(v.z - patch.z)) + radius > span / 2) {
    const image = patch?.image ?? document.createElement('canvas')
    if (!patch) image.width = image.height = span * scale
    patch = { image, x: v.x, z: v.z }
    paper(image.getContext('2d')!, { x: v.x, z: v.z, width: image.width, height: image.height, scale })
  }
  p.translate(v.width / 2, v.height / 2)
  p.rotate(yaw)
  p.translate(-v.width / 2, -v.height / 2)
  p.drawImage(
    patch.image,
    ...mapPoint(v, [patch.x - span / 2, patch.z - span / 2]),
    span * v.scale,
    span * v.scale
  )
}

export function ink(p: Pen, v: View, path: Vec2[], mini = false) {
  if (path.length < 2) return
  p.lineCap = 'round'
  p.lineJoin = 'round'
  p.beginPath()
  // Remove sub-metre grid deviations from the diagram only. Bound the
  // rounding at long corners so the stroke still follows the pavement.
  const line: Vec2[] = [path[0]]
  function simplify(start: number, end: number) {
    const [x, z] = path[start],
      dx = path[end][0] - x,
      dz = path[end][1] - z
    let max = 0.68,
      split = -1
    for (let i = start + 1; i < end; i++) {
      const [a, b] = path[i]
      const t = Math.max(0, Math.min(1, ((a - x) * dx + (b - z) * dz) / (dx * dx + dz * dz || 1)))
      const d = Math.hypot(a - x - t * dx, b - z - t * dz)
      if (d > max) {
        max = d
        split = i
      }
    }
    if (split < 0) line.push(path[end])
    else {
      simplify(start, split)
      simplify(split, end)
    }
  }
  simplify(0, path.length - 1)
  const points = line.map((pt) => mapPoint(v, pt))
  p.moveTo(...points[0])
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]
    const toward = ([a, b]: Vec2): Vec2 => {
      const f = Math.min(0.5, (1.5 * v.scale) / (Math.hypot(a - x, b - y) || 1))
      return [x + f * (a - x), y + f * (b - y)]
    }
    p.lineTo(...toward(points[i - 1]))
    p.quadraticCurveTo(x, y, ...toward(points[i + 1]))
  }
  p.lineTo(...points[points.length - 1])
  p.lineWidth = mini ? 5 : 8
  p.strokeStyle = '#174aaf'
  p.stroke()
  p.lineWidth = mini ? 3 : 4.5
  p.strokeStyle = '#4b95ff'
  p.stroke()
}

export function locator(p: Pen, x: number, y: number, yaw: number, mini = false) {
  p.save()
  p.translate(x, y)
  p.rotate(-yaw)
  const size = mini ? 0.83 : 1.08
  p.scale(size, size)
  const cone = p.createRadialGradient(0, 0, 0, 0, 0, 44)
  cone.addColorStop(0, '#2875eeac')
  cone.addColorStop(1, '#4285f400')
  p.fillStyle = cone
  p.beginPath()
  p.moveTo(0, 0)
  p.arc(0, 0, 44, -2.45, -0.69)
  p.fill()
  const arrow = new Path2D('M0 -13L-9 10L0 6L9 10Z')
  p.fillStyle = '#1a73ea'
  p.strokeStyle = '#1749a3'
  p.lineWidth = 5
  p.stroke(arrow)
  p.fill(arrow)
  p.lineWidth = 1.6
  p.strokeStyle = 'white'
  p.stroke(arrow)
  p.restore()
}
