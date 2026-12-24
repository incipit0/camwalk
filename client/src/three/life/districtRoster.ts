import { streetViewDistance } from '@camwalk/shared'
import type { Feature } from '../../geo'
import { region } from '../../geo/region'
import { roadSection } from '../regional/roadSection'
import { cast, motion, surveyPedestrians, type Pedestrian, type Stop, type Walk } from './pedestrians'

// One independent file per mapped way. Along and offset are metres in
// roadSection coordinates. Positive offset is on the right along the way.
// A turn of +90 degrees faces the shops on that side.
export type StreetLife = {
  walks: [
    segment: number,
    offset: number,
    from: number,
    to: number,
    phase: number,
    pace: number,
    size: 1 | 2,
    visit?: 'browseLeft' | 'browseRight',
  ][]
  stops: [
    segment: number,
    offset: number,
    along: number,
    action: 'wait' | 'shop' | 'chat' | 'photo',
    turn: number,
  ][]
}
export type DistrictActor = { plan: Pedestrian; poseAt: ReturnType<typeof motion> }
type Roster = Map<number, DistrictActor>

// Vite discovers new streets at build time. Node tools can pass the same
// modules directly, including the independent clearance checks in server/test.
const streets = import.meta.env
  ? import.meta.glob<StreetLife>('./streets/w*.ts', { eager: true, import: 'default' })
  : {}

export function streetCast(way: Feature, scene: StreetLife) {
  const walks: Walk[] = scene.walks.map(([i, r, a, b, phase, pace, n, visit]) => {
    const { point, d } = roadSection(way, i)
    const [x, , z] = point(a / d, r, 0),
      [u, , v] = point(b / d, r, 0)
    return [x, z, u, v, phase, pace, n, visit]
  })
  const stops: Stop[] = scene.stops.map(([i, r, s, action, turn]) => {
    const { point, d } = roadSection(way, i)
    const [x, , z] = point(s / d, r, 0)
    const a = way.points[i],
      b = way.points[i + 1]
    const yaw = Math.atan2(a[0] - b[0], a[1] - b[1]) - (turn * Math.PI) / 180
    return [x, z, yaw, action]
  })
  return cast(walks, stops)
}

const size = 90
const cell = (x: number) => Math.floor(x / size)
const key = (i: number, j: number) => i * 1024 + j

// Reuse only an identical rig whose entire usual path lies beyond the
// fog and shadow range for *every* viewer in this cell. This preserves
// the core, market and station cast, bone colours and instance capacity.
function distant(p: Pedestrian, i: number, j: number) {
  const gap = (a: number, b: number, k: number) =>
    Math.max(0, k * size - Math.max(a, b), Math.min(a, b) - (k + 1) * size)
  return gap(p.x, p.x + p.dx, i) ** 2 + gap(p.z, p.z + p.dz, j) ** 2 > 338 ** 2
}

export function districtRoster(sources: Record<string, StreetLife> = streets) {
  const cells = new Map<number, Roster>()
  const missing: string[] = []
  const pool = surveyPedestrians.map((p, index) => ({ p, index })).filter(({ p }) => !p.surveyOnly)
  // Assign one slot for a route across its whole approach. Crossing a
  // cell seam never changes a walker’s clothes or restarts their clock.
  function add(id: string, p: Pedestrian) {
    const nearby: { i: number; j: number; roster: Roster }[] = []
    const lo = (a: number, d: number) => cell(a + Math.min(0, d) - streetViewDistance)
    const hi = (a: number, d: number) => cell(a + Math.max(0, d) + streetViewDistance)
    for (let i = lo(p.x, p.dx); i <= hi(p.x, p.dx); i++)
      for (let j = lo(p.z, p.dz); j <= hi(p.z, p.dz); j++) {
        const k = key(i, j)
        if (!cells.has(k)) cells.set(k, new Map())
        nearby.push({ i, j, roster: cells.get(k)! })
      }
    // Vary clothing between distant streets without random remapping on arrival.
    const options = pool.filter(({ p: old }) => old.action === p.action && old.lane === p.lane)
    const seed = Math.imul(Number.parseInt(id.slice(1)), 2654435761) >>> 0
    let index = -1
    for (let n = 0; n < options.length; n++) {
      const candidate = options[(seed + n) % options.length]
      if (nearby.every(({ i, j, roster }) => !roster.has(candidate.index) && distant(candidate.p, i, j))) {
        index = candidate.index
        break
      }
    }
    if (index < 0) {
      missing.push(id + ' ' + p.action + ' at ' + p.x + ', ' + p.z)
      return
    }
    const actor = { plan: p, poseAt: motion(p) }
    for (const { roster } of nearby) roster.set(index, actor)
  }
  const files = new Map(
    Object.entries(sources).map(([file, data]) => [file.split('/').at(-1)!.slice(0, -3), data])
  )
  for (const way of region.roads) {
    const data = files.get(way.id)
    if (!data) continue
    files.delete(way.id)
    for (const p of streetCast(way, data)) add(way.id, p)
  }
  missing.push(...files.keys())
  return {
    missing,
    at(x: number, z: number) {
      return cells.get(key(cell(x), cell(z)))
    },
  }
}
