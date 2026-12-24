// Offline only. One write owner per feature, including ways which leave a
// cell and come back. Neighbour lists are for checking the joins.
import type { Feature, Vec2 } from '../../client/src/geo'
import { withinCity } from '../../shared/region'

export const cellSize = 135
const axis = (n: number, positive: string, negative: string) => (n < 0 ? negative + -n : positive + n)
const name = (i: number, j: number) => axis(i, 'e', 'w') + axis(j, 's', 'n')
export function cellAt([x, z]: Vec2) {
  return name(Math.floor(x / cellSize), Math.floor(z / cellSize))
}
export function cellOrigin(id: string): Vec2 {
  const m = /^([ew])(\d+)([sn])(\d+)$/.exec(id)
  if (!m) throw Error('Invalid batch ' + id)
  return [
    Number(m[2]) * (m[1] === 'e' ? cellSize : -cellSize),
    Number(m[4]) * (m[3] === 's' ? cellSize : -cellSize),
  ]
}
type Layer = { buildings: Feature[]; roads: Feature[] }
export type Entry = {
  kind: keyof Layer
  feature: Feature
  owner: string
  anchor: Vec2
  cells: string[]
  boxes: Box[]
}

function bounds(points: Vec2[]): Box {
  let minX = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxZ = -Infinity
  for (const [x, z] of points) {
    minX = Math.min(minX, x)
    minZ = Math.min(minZ, z)
    maxX = Math.max(maxX, x)
    maxZ = Math.max(maxZ, z)
  }
  return [minX, minZ, maxX, maxZ]
}

// A way can bend around a block. Its bounding box centre might belong to
// the next street. Place the anchor halfway along the original line.
function halfway(points: Vec2[]): Vec2 {
  const lengths = points.slice(1).map(([x, z], i) => Math.hypot(x - points[i][0], z - points[i][1]))
  let rest = lengths.reduce((s, d) => s + d, 0) / 2
  for (const [i, d] of lengths.entries()) {
    if (d && rest <= d) {
      const [x, z] = points[i],
        [u, v] = points[i + 1]
      return [x + ((u - x) * rest) / d, z + ((v - z) * rest) / d]
    }
    rest -= d
  }
  return points[0]
}

// Keep the whole footprint for joins. Use short bounding boxes along
// a way so a long bend does not select every street inside it.
type Box = [number, number, number, number]
const margin = 12
function spans(kind: keyof Layer, points: Vec2[]): Box[] {
  if (kind === 'buildings' || points.length === 1) return [bounds(points)]
  const boxes: Box[] = []
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i]
    const count = Math.max(1, Math.ceil(Math.hypot(u - x, v - z) / margin))
    let last = points[i - 1]
    for (let k = 1; k <= count; k++) {
      const next: Vec2 = k === count ? points[i] : [x + ((u - x) * k) / count, z + ((v - z) * k) / count]
      boxes.push(bounds([last, next]))
      last = next
    }
  }
  return boxes
}
function context(boxes: Box[]) {
  const cells = new Set<string>()
  for (const [x, z, u, v] of boxes) {
    for (let i = Math.floor((x - margin) / cellSize); i <= Math.floor((u + margin) / cellSize); i++)
      for (let j = Math.floor((z - margin) / cellSize); j <= Math.floor((v + margin) / cellSize); j++)
        cells.add(name(i, j))
  }
  return [...cells].sort()
}

// A conservative search for nearby buildings and other approaches. Include
// adjacent core objects, but never put those into a regional write set.
export function neighbours(owned: Entry[], candidates: Entry[]) {
  const cells = new Set(owned.flatMap((e) => e.cells))
  const boxes = owned.flatMap((e) => e.boxes)
  return candidates.filter(
    (e) =>
      e.owner !== owned[0]?.owner &&
      e.cells.some((c) => cells.has(c)) &&
      e.boxes.some(([x, z, u, v]) =>
        boxes.some(([a, b, c, d]) => x <= c + margin && u >= a - margin && z <= d + margin && v >= b - margin)
      )
  )
}

export function assignments(source: Layer) {
  const entries: Entry[] = []
  for (const kind of ['buildings', 'roads'] as const) {
    const seen = new Set<string>()
    const roots = new Map<string, string>()
    const wings = new Map<string, Entry[]>()
    // Give the first full ID in a split object priority, independent of
    // the order in the source file. Preserve suffixes in all outputs.
    for (const feature of [...source[kind]].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
      const { id, points } = feature
      if (seen.has(id) || !points.length) throw Error('Duplicate or empty ' + kind + '/' + id)
      seen.add(id)
      const boxes = spans(kind, points)
      const [x, z, u, v] = boxes[0]
      const anchor: Vec2 = kind === 'buildings' ? [(x + u) / 2, (z + v) / 2] : halfway(points)
      const root = id.split('.')[0]
      // Separate mapped outlines can describe the wings of one college.
      // Co-assign local namesakes without fusing their shapes or IDs.
      const title = kind === 'buildings' && feature.tags.name
      const neighbours = title ? (wings.get(title) ?? []) : []
      const wing = neighbours.find(({ anchor: [x, z] }) => Math.hypot(x - anchor[0], z - anchor[1]) <= 110)
      const owner = roots.get(root) ?? wing?.owner ?? cellAt(anchor)
      roots.set(root, owner)
      const entry = { kind, feature, owner, anchor, boxes, cells: context(boxes) }
      if (title) wings.set(title, [...neighbours, entry])
      entries.push(entry)
    }
  }
  return entries
}

export function batches(entries: Entry[]) {
  const groups = new Map<string, Entry[]>()
  for (const e of entries) {
    const group = groups.get(e.owner) ?? []
    group.push(e)
    groups.set(e.owner, group)
  }
  return Array.from(groups, ([id, members]) => {
    const roads = members.filter((m) => m.kind === 'roads')
    const names = new Map<string, number>()
    for (const {
      feature: { tags },
      kind,
    } of members) {
      const street = kind === 'roads' ? tags.name : tags['addr:street']
      if (street) names.set(street, (names.get(street) ?? 0) + 1)
    }
    const labels = [...names]
      .sort(([a, u], [b, v]) => v - u || (a < b ? -1 : a > b ? 1 : 0))
      .slice(0, 4)
      .map(([s]) => s)
    return {
      id,
      buildings: members.length - roads.length,
      roads: roads.length,
      inside: members.filter((e) => withinCity(...e.anchor)).length,
      labels,
    }
  }).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
}
