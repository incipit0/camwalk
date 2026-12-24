// One in five regional views follows a walking or cycling link. Selection
// is by mapped length within each sector, capped at one per named street.
// Choose before capture. An invalid camera at capture time remains unverified.
import { city, type Vec2 } from '../../client/src/geo'
import { region, isCentre } from '../../client/src/geo/region'
import { streetViews } from '../../client/src/geo/previews'
import { length, streetClear } from '../../client/src/three/streetPlan'
import { views } from '../blocks/views'
import { assignments } from '../region/batches.mjs'
import { streetSheet } from '../region/street.mjs'
import controls from '../streets/sample.json'
import type { heldOutSites } from './sample.mjs'

type Site = ReturnType<typeof heldOutSites>[number]
export const pilotWays = ['w1113762764', 'w134757107', 'w1590428804']
const sectors = ['n', 'e', 's', 'w']
function sector([x, z]: Vec2) {
  return Math.abs(x) > Math.abs(z) ? (x > 0 ? 'e' : 'w') : z > 0 ? 's' : 'n'
}
const fixed = (x: number) => Number(x.toFixed(2))
const look = ([x, z]: Vec2, dx: number, dz: number, t: number): Vec2 => [
  fixed(x + t * dx * 11),
  fixed(z + t * dz * 11),
]
function camera(id: string, name: string, way: string, pos: Vec2, view: Vec2, pitch: number): Site {
  const p = city.projection
  const [x, z] = pos
  const heading = (Math.atan2(view[0] - x, z - view[1]) * 180) / Math.PI
  return {
    id,
    name,
    way,
    pos,
    view,
    pitch,
    lat: +(p.lat - z / p.north).toFixed(7),
    lon: +(p.lon + x / p.east).toFixed(7),
    heading: fixed((360 + heading) % 360) % 360,
  }
}

export function regionalSites(seed: number) {
  if (!Number.isInteger(seed) || seed < 1 || seed > 0xffffffff)
    throw Error('Seed must be an integer from 1 to 4294967295')
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const avoid = [...controls, ...streetViews, ...views, ...waySites(pilotWays)].map((s) => s.pos as Vec2)
  const pool: { name: string; way: string; pos: Vec2; dx: number; dz: number; link: boolean; rank: number }[] =
    []
  for (const { tags, points, id } of region.roads) {
    const link = /^(cycleway|footway|path|bridleway)$/.test(tags.highway)
    if (
      /^(private|no|customers|permit|delivery)$/.test(tags.access) ||
      /^(private|no)$/.test(tags.foot) ||
      (!link &&
        (!tags.name ||
          !/^(residential|living_street|pedestrian|unclassified|tertiary|secondary|primary)$/.test(
            tags.highway
          )))
    )
      continue
    // Carry the sample distance across vertices so finely digitised bends
    // contribute the same number of candidates as straight roads.
    let at = random() * 5
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [u, v] = points[i],
        d = Math.hypot(u - x, v - z)
      if (!d) continue
      const dx = (u - x) / d,
        dz = (v - z) / d
      for (; at < d; at += 5) {
        const pos: Vec2 = [fixed(x + dx * at), fixed(z + dz * at)]
        if (!isCentre(...pos))
          pool.push({ name: tags.name || tags.highway + ' ' + id, way: id, pos, dx, dz, link, rank: random() })
      }
      at -= d
    }
  }
  pool.sort((a, b) => a.rank - b.rank)
  const sites: Site[] = []
  const used = new Set<string>()
  for (let i = 1; i <= 25; i++)
    for (const zone of sectors) {
      const link = i % 5 === 0
      const candidate = pool.find((c) => {
        const { pos, dx, dz } = c
        if (c.link !== link || sector(c.pos) !== zone || used.has(c.name) || !streetClear(...pos, 0.46))
          return false
        if (avoid.some((q) => length(q, c.pos) < 14) || sites.some((s) => length(s.pos, c.pos) < 45))
          return false
        return [1, -1].some((t) => streetClear(...look(pos, dx, dz, t), 0.1))
      })
      if (!candidate) throw Error('Insufficient eligible regional views in ' + zone)
      const { pos, dx, dz, name, way } = candidate
      used.add(name)
      const first = random() < 0.5 ? 1 : -1
      const forward = look(pos, dx, dz, first)
      const view = streetClear(...forward, 0.1) ? forward : look(pos, dx, dz, -first)
      sites.push(camera('r-' + zone + String(i).padStart(2, '0'), name, way, pos, view, -0.11))
    }
  return sites
}

// Resolve the same facing edge as the street sheet, including a frontage
// owned by the next square. The poses depend on the map, not the model
// or its height. Retain parked cars and other obstructions in the image.
export function frontSites(ways: string[], ids: string[]) {
  if (ways.length !== 1 || !ids.length) throw Error('Use one --way with one or more --front building IDs')
  const sheet = streetSheet(assignments(region), ways[0])
  const sites: (Site & { zoom: number })[] = []
  for (const id of new Set(ids)) {
    const front = sheet.fronts.find((f) => f.id === id)
    if (!front || !/^[wr]\d+(?:\.\d+)?$/.test(id))
      throw Error(id + ' has no frontage on the ' + sheet.id + ' street sheet')
    const { points, edge, segment, along } = front
    const a = points[edge],
      b = points[(edge + 1) % points.length]
    const target: Vec2 = [fixed((a[0] + b[0]) / 2), fixed((a[1] + b[1]) / 2)]
    const s = sheet.segments.find((g) => g.index === segment)!
    const station = Math.max(0, Math.min(s.d, along))
    const posAt = (t: number): Vec2 => [
      fixed(s.a[0] + ((s.b[0] - s.a[0]) * t) / s.d),
      fixed(s.a[1] + ((s.b[1] - s.a[1]) * t) / s.d),
    ]
    const centre = posAt(station)
    const side = posAt(station < s.d / 2 ? Math.min(station + 4, s.d) : Math.max(station - 4, 0))
    if (length(centre, target) < 0.5) throw Error('A frontage crosses the camera axis at ' + id)
    function add(part: string, pos: Vec2, height: number, zoom: number) {
      const pitch = Math.atan2(height - 1.62, length(pos, target))
      const key = sheet.id + '-' + id + '-' + part
      sites.push({ ...camera(key, sheet.name, sheet.id, pos, target, pitch), zoom })
    }
    add('street', centre, 3.55, 1)
    add('ground', side, 1.62, 4)
    add('upper', centre, 4.65, 4)
  }
  return sites
}

// Fixed developer views use the same fractions of a complete mapped way on
// both builds. Do not move a camera to hide an obstruction in a new scene.
export function waySites(ids: string[]) {
  const sites: Site[] = []
  for (const id of new Set(ids)) {
    const f = region.roads.find((f) => f.id === id)
    if (!f || !/^[wr]\d+(?:\.\d+)?$/.test(id)) throw Error('Unknown regional way ' + id)
    const { points, tags } = f
    const spans = points.slice(1).map((p, i) => length(p, points[i]))
    const total = spans.reduce((a, b) => a + b, 0)
    if (total < 1) throw Error('Way shorter than one metre ' + id)
    const pairs = [
      [0.08, 0, -0.1],
      [0.92, Math.PI, -0.1],
      [0.33, 0, -0.13],
      [0.67, Math.PI, -0.13],
      [0.24, 1.1, 0.07],
      [0.24, -1.1, 0.07],
      [0.76, 1.1, 0.07],
      [0.76, -1.1, 0.07],
      [0.5, 1.32, 0.45],
      [0.5, -1.32, 0.45],
    ]
    for (const [index, [part, angle, pitch]] of pairs.entries()) {
      let s = total * part,
        i = 0
      while (i < spans.length - 1 && s >= spans[i]) s -= spans[i++]
      const [x, z] = points[i],
        [u, v] = points[i + 1]
      const pos: Vec2 = [fixed(x + ((u - x) * s) / spans[i]), fixed(z + ((v - z) * s) / spans[i])]
      const bearing = Math.atan2(u - x, z - v) + angle
      const view = look(pos, Math.sin(bearing), -Math.cos(bearing), 1)
      sites.push(
        camera(id + '-' + String(index + 1).padStart(2, '0'), tags.name || tags.highway, id, pos, view, pitch)
      )
    }
  }
  return sites
}
