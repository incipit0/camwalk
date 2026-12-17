import { cityBoundary, type Pose } from '@camwalk/shared'
import { city, type Vec2, type Feature } from './index'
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
const worldWidth = 840,
  worldHeight = 800

function trace(path: Path2D | Pen, points: Vec2[], close = false) {
  path.moveTo(...points[0])
  for (let i = 1; i < points.length; i++) path.lineTo(...points[i])
  if (close) path.closePath()
}
function surfaces(features: Feature[]) {
  const path = new Path2D()
  for (const f of features) {
    trace(path, f.points, true)
    for (const loop of f.holes ?? []) trace(path, loop, true)
  }
  return path
}
function makeVectors() {
  const streets = new Path2D(),
    lanes = new Path2D(),
    walks = new Path2D(),
    riverSpans = new Path2D()
  for (const f of streetAxes) {
    const w = roadWidth(f)
    trace(w > 4 ? streets : w > 2.1 ? lanes : walks, f.points)
  }
  for (const b of bridges) trace(riverSpans, b.points)
  const buildings = surfaces(
    city.buildings.filter((b) => !pembrokeIds.has(b.id) && !['bridge', 'pedestrian'].includes(b.tags.building))
  )
  const walls = new Path2D()
  for (const f of city.walls.filter(visibleWall)) trace(walls, f.points)
  for (const [a, b, c, d] of collegeWalls)
    trace(buildings, [collegePoint(a, b), collegePoint(c, b), collegePoint(c, d), collegePoint(a, d)], true)
  const [west, east] = passageEdge(0)
  const inner = (s: number) => passageEdge(s * gateRadius, 0)
  trace(buildings, [...inner(1), ...inner(-1).reverse()], true)
  trace(lanes, [west, east])
  trace(lanes, pembrokeRoute.slice(-5, -1))
  const trees = new Path2D()
  for (const {
    point: [x, z],
  } of allTrees) {
    trees.moveTo(x + 2.15, z)
    trees.arc(x, z, 2.15, 0, 2 * Math.PI)
  }
  const shops = surfaces(
    city.buildings.filter(
      ({ tags: t }) =>
        t.shop ||
        ['retail', 'commercial', 'supermarket'].includes(t.building) ||
        ['restaurant', 'pub', 'cafe', 'fast_food'].includes(t.amenity)
    )
  )
  return {
    shops,
    trees,
    walks,
    lanes,
    streets,
    riverSpans,
    buildings,
    walls,
    fields: surfaces(city.grass),
    water: surfaces(city.water),
    plazas: surfaces(city.plazas),
  }
}

let vectors: ReturnType<typeof makeVectors> | undefined
// Cartography is drawn in the same metre grid as the collision model. The
// optional aerial layer is a local orthographic render of that same grid.
function streetscape(p: Pen, scale: number) {
  const { fields, plazas, water, walks, streets, lanes, riverSpans, buildings, shops, walls, trees } =
    (vectors ??= makeVectors())
  const fill = (shape: Path2D, color: string) => {
    p.fillStyle = color
    p.fill(shape, 'evenodd')
  }
  const line = (shape: Path2D, color: string, width: number) => {
    p.strokeStyle = color
    p.lineWidth = width
    p.stroke(shape)
  }
  p.lineJoin = 'round'
  p.lineCap = 'round'
  p.fillStyle = '#f4f5f1'
  p.fillRect(-450, -450, worldWidth, worldHeight)
  fill(fields, '#c7e8c7')
  fill(plazas, '#f9edcf')
  fill(water, '#94d4fa')
  line(water, '#83c5f0', 0.6)
  const pixel = 1 / scale
  line(walks, '#fff', Math.max(1.7, 1.5 * pixel))
  p.setLineDash([1.8, 1.95])
  line(walks, '#b8c1b6', Math.max(0.32, 0.7 * pixel))
  p.setLineDash([])
  const streetWidth = Math.max(6.25, 5 * pixel)
  const laneWidth = Math.max(3.6, 2.7 * pixel)
  for (const [shape, w] of [
    [lanes, laneWidth],
    [streets, streetWidth],
    [riverSpans, 4.5],
  ] as const)
    line(shape, '#ccd3d6', w + 1.6 * pixel)
  line(streets, 'white', streetWidth)
  line(lanes, 'white', laneWidth)
  line(riverSpans, '#fff', 4.5)
  if (scale > 1.65) line(walls, '#b6bcb8', 0.46)
  p.save()
  p.translate(0.3, 0.85)
  fill(buildings, '#cbd2d4')
  p.restore()
  fill(buildings, '#e2e6ea')
  line(buildings, '#cdd3d8', Math.max(0.17, 0.58 * pixel))
  fill(shops, '#fae6c6')
  line(shops, '#e8d4b7', Math.max(0.15, 0.5 * pixel))
  p.fillStyle = '#9dd5a2a6'
  p.fill(trees)
  if (scale > 3) line(trees, '#81bf88', 0.14)
}

export function paper(p: Pen, v: View, path: Vec2[], aerial?: (HTMLImageElement | undefined)[]) {
  p.fillStyle = aerial ? '#334742' : '#e6efed'
  p.fillRect(0, 0, v.width, v.height)
  p.save()
  p.translate(...mapPoint(v, [0, 0]))
  p.scale(v.scale, v.scale)
  p.beginPath()
  p.rect(-450, -450, worldWidth, worldHeight)
  p.clip()
  if (!aerial || aerial.length !== 16 || aerial.includes(undefined)) streetscape(p, v.scale)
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
  p.fillStyle = aerial ? '#1726228c' : '#e6efeda6'
  p.beginPath()
  p.rect(-450, -450, worldWidth, worldHeight)
  trace(p, cityBoundary, true)
  p.fill('evenodd')
  p.setLineDash([5 / v.scale, 4 / v.scale])
  p.lineWidth = 1.4 / v.scale
  p.strokeStyle = aerial ? '#e0e9e1ad' : '#8ca4a2'
  p.beginPath()
  trace(p, cityBoundary, true)
  p.stroke()
  p.restore()
  ink(p, v, path)
}

// Cache the minimap once, then rotate a small crop. Redrawing every building
// and footway while the mouse is moving is an unnecessary cost.
let bitmap: HTMLCanvasElement | undefined
export function radar(p: Pen, v: View, yaw: number) {
  if (!bitmap) {
    bitmap = document.createElement('canvas')
    bitmap.width = worldWidth * 3
    bitmap.height = worldHeight * 3
    const brush = bitmap.getContext('2d')!
    brush.scale(3, 3)
    brush.translate(450, 450)
    streetscape(brush, 3)
  }
  p.fillStyle = '#e6efed'
  p.fillRect(0, 0, v.width, v.height)
  p.translate(v.width / 2, v.height / 2)
  p.rotate(yaw)
  p.translate(-v.width / 2, -v.height / 2)
  p.drawImage(bitmap, ...mapPoint(v, [-450, -450]), worldWidth * v.scale, worldHeight * v.scale)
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
