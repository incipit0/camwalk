// Regenerate with node client/src/geo/convert.mjs [path-to-OSM-map.json].
// Keep editing metadata out of the runtime database. See README.md for attribution.
import { readFile, writeFile } from 'node:fs/promises'

const surroundings = process.argv.includes('--surroundings')
const bbox = surroundings ? [0.1085, 52.1995, 0.1255, 52.2095] : [0.111, 52.201, 0.123, 52.208]
const source = 'https://api.openstreetmap.org/api/0.6/map.json?bbox=' + bbox.join(',')
async function load() {
  const sourceFile = process.argv.slice(2).find((arg) => !arg.startsWith('--'))
  if (sourceFile) return JSON.parse(await readFile(sourceFile, 'utf8'))
  const response = await fetch(source, {
    headers: { 'User-Agent': 'CamWalk/0.1 (local Cambridge architectural study)' },
  })
  if (!response.ok) throw new Error('Map download failed, HTTP ' + response.status)
  return response.json()
}

// WGS84 east and north radii of curvature at the local origin, in metres per degree.
const lat = 52.204,
  lon = 0.1175,
  degree = Math.PI / 180
const eccentricity2 = 6.69437999014e-3,
  q = 1 - eccentricity2 * Math.sin(lat * degree) ** 2
const east = (6378137 * degree * Math.cos(lat * degree)) / Math.sqrt(q)
const north = (6378137 * degree * (1 - eccentricity2)) / q ** 1.5
const round = (n) => Math.round(n * 100) / 100
const point = (x, y) => [round((x - lon) * east), round((lat - y) * north)]
const city = {
  source,
  attribution: '© OpenStreetMap contributors',
  copyright: 'https://www.openstreetmap.org/copyright',
  license: 'https://opendatacommons.org/licenses/odbl/1-0/',
  projection: { lat, lon, east, north },
  bounds: [point(bbox[0], bbox[3]), point(bbox[2], bbox[1])],
  buildings: [],
  parts: [],
  roads: [],
  bridges: [],
  plazas: [],
  water: [],
  rivers: [],
  grass: [],
  walls: [],
  trees: [],
  pois: [],
  entrances: [],
}
const { elements, bounds } = await load()
if ([bounds.minlon, bounds.minlat, bounds.maxlon, bounds.maxlat].some((n, i) => n !== bbox[i])) {
  throw new Error('Expected the central Cambridge bounding box ' + bbox.join(','))
}
const ways = new Map(),
  nodes = new Map()
const fixtures = []
const retained = new Set(
  (
    'name ref addr:housenumber addr:street addr:housename brand operator shop amenity tourism historic leisure ' +
    'natural water waterway landuse building building:levels building:material building:colour building:part ' +
    'min_height height roof:shape roof:height roof:levels roof:material roof:colour roof:orientation roof:angle ' +
    'highway width est_width lanes bridge layer tunnel footway area surface covered material access foot ' +
    'barrier entrance man_made indoor level tree:canopy:diameter diameter_crown genus leaf_type'
  ).split(' ')
)
const select = (tags) => Object.fromEntries(Object.entries(tags).filter(([key]) => retained.has(key)))
for (const { type, id, lon, lat, nodes: refs, tags: t = {} } of elements) {
  if (type === 'way') ways.set(id, refs)
  if (type !== 'node') continue
  const p = point(lon, lat)
  nodes.set(id, p)
  if (lon < bbox[0] || lon > bbox[2] || lat < bbox[1] || lat > bbox[3]) continue
  if (t && t.indoor !== 'yes' && t.access !== 'private' && t.covered !== 'yes' && !t.level) {
    const kind = t.amenity ?? t.barrier ?? t.highway
    if (
      ['waste_basket', 'bench', 'bollard', 'street_lamp'].includes(kind) ||
      (kind === 'post_box' && t['post_box:type'] === 'pillar') ||
      (kind === 'bicycle_parking' && t.bicycle_parking === 'stands')
    ) {
      fixtures.push({
        id: 'n' + id,
        point: p,
        kind,
        backrest: t.backrest,
        direction: t.direction,
        capacity: t.capacity,
        material: t.material,
      })
    }
  }
  const marker = { id: 'n' + id, point: p, tags: select(t) }
  if (t.natural === 'tree') city.trees.push(marker)
  if (t.entrance && !['home', 'parking', 'locked', 'emergency'].includes(t.entrance))
    city.entrances.push(marker)
  if (
    t.shop ||
    t.tourism ||
    t.historic ||
    t.highway === 'street_lamp' ||
    t.man_made === 'telephone_box' ||
    (t.amenity && !['bicycle_parking', 'parking', 'waste_basket', 'recycling'].includes(t.amenity))
  ) {
    city.pois.push(marker)
  }
}

// A relation's constituent ways may be split at shared walls and have opposite directions.
function stitch(members, role) {
  const parts = members
    .filter((m) => m.type === 'way' && m.role === role)
    .map((m) => ways.get(m.ref))
    .filter(Boolean)
  const rings = []
  while (parts.length) {
    const path = [...parts.pop()]
    while (path[0] !== path.at(-1)) {
      const end = path.at(-1)
      const i = parts.findIndex((p) => p[0] === end || p.at(-1) === end)
      if (i < 0) break // incomplete outer at a map edge
      const [next] = parts.splice(i, 1)
      path.push(...(next[0] === end ? next.slice(1) : next.slice(0, -1).reverse()))
    }
    if (path.at(-1) === path[0]) rings.push(path)
  }
  return rings
}

function coordinates(refs, polygon) {
  const pts = refs.map((id) => nodes.get(id))
  if (polygon) pts.pop()
  return pts.filter(([x, z], i) => !i || x !== pts[i - 1][0] || z !== pts[i - 1][1])
}

function save(id, t, refs, holes = []) {
  const closed = refs[0] === refs.at(-1)
  const polygon = closed && (!t.highway || t.area === 'yes' || t.building || id.startsWith('r'))
  const points = coordinates(refs, polygon)
  if (points.length < (polygon ? 3 : 2)) return
  const feature = { id, points, tags: select(t) }
  if (holes.length) feature.holes = holes.map((h) => coordinates(h, true))
  if (polygon) {
    if (t.building && t.building !== 'no' && !t['building:part']) city.buildings.push(feature)
    if (t['building:part'] === 'yes') city.parts.push(feature)
    if (t.natural === 'water' || t.waterway === 'riverbank') city.water.push(feature)
    if (t.highway) city.plazas.push(feature)
    if (
      ['grass', 'meadow', 'flowerbed'].includes(t.landuse) ||
      ['garden', 'park', 'pitch'].includes(t.leisure) ||
      t.natural === 'wood'
    )
      city.grass.push(feature)
  } else {
    if (t.highway && !t.indoor && t.highway !== 'corridor') city.roads.push(feature)
    if (t.waterway) city.rivers.push(feature)
  }
  if (t.bridge === 'yes' || t.man_made === 'bridge') city.bridges.push(feature)
  if (t.barrier && t.barrier !== 'kerb') city.walls.push(feature)
}

for (const e of elements) {
  if (!e.tags) continue
  if (surroundings && !e.tags.building) continue
  if (e.type === 'way') save('w' + e.id, e.tags, e.nodes)
  if (e.type !== 'relation' || e.tags.type !== 'multipolygon') continue
  const rings = stitch(e.members, 'outer')
  const inner = stitch(e.members, 'inner')
  if (rings.length > 1 && inner.length) throw new Error('Ambiguous hole assignment for relation ' + e.id)
  for (const outer of rings) save('r' + e.id, e.tags, outer, inner)
}
if (
  !city.buildings.some((b) => b.id === 'w164848633') ||
  (!surroundings && !city.plazas.some((p) => p.id === 'r8117433'))
) {
  throw new Error('The extract is missing the chapel or Market Square')
}
const { roads, bridges, plazas, water, rivers, grass, walls, ...places } = city
const landscape = { roads, bridges, plazas, water, rivers, grass, walls }
const cityFile = new URL('./city.json', import.meta.url)
if (surroundings) {
  // A visual continuation outside the walkable map. Never replace a
  // playable or hand-modelled building with a lower-detail copy.
  const local = JSON.parse(await readFile(cityFile, 'utf8'))
  const ids = new Set(local.buildings.map((b) => b.id))
  const outer = city.buildings.filter(
    (b) => !ids.has(b.id) && !['roof', 'bridge', 'pedestrian', 'shed', 'garage'].includes(b.tags.building)
  )
  const ringsById = new Map()
  const features = outer.map(({ id, points, tags, holes }) => {
    // A relation can contain several disjoint outer rings (Young's Court).
    const part = (ringsById.get(id) ?? 0) + 1
    ringsById.set(id, part)
    const keys = ['building', 'height', 'building:levels', 'building:material', 'roof:shape', 'roof:material']
    return {
      id: part === 1 ? id : id + '.' + part,
      points,
      holes,
      tags: Object.fromEntries(keys.filter((k) => tags[k]).map((k) => [k, tags[k]])),
    }
  })
  console.log(features.length, 'buildings beyond the playable area')
  await writeFile(
    new URL('./surroundings.json', import.meta.url),
    JSON.stringify({ source, buildings: features }) + '\n'
  )
} else if (process.argv.includes('--fixtures')) {
  await writeFile(new URL('./fixtures.json', import.meta.url), JSON.stringify(fixtures) + '\n')
} else if (process.argv.includes('--check')) {
  // Check placement without replacing local map, survey or attribution data.
  const local = JSON.parse(await readFile(cityFile, 'utf8'))
  const shape = ({ points, holes = [] }) => JSON.stringify([points, holes])
  const live = new Map(city.buildings.map((building) => [building.id, building]))
  if (
    live.size !== city.buildings.length ||
    new Set(local.buildings.map((b) => b.id)).size !== local.buildings.length
  )
    throw new Error('Ambiguous footprint IDs. Check the relation members before assigning sites.')
  const changed = local.buildings.filter((b) => !live.has(b.id) || shape(b) !== shape(live.get(b.id)))
  const added = city.buildings.filter((b) => !local.buildings.some((f) => f.id === b.id))
  for (const { id, tags } of [...changed, ...added]) console.error('Check footprint', id, tags.name ?? '')
  if (changed.length || added.length) process.exitCode = 1
  console.log(
    local.buildings.length - changed.length,
    'matching outlines,',
    changed.length,
    'changed or missing,',
    added.length,
    'new'
  )
} else {
  await writeFile(new URL('./fixtures.json', import.meta.url), JSON.stringify(fixtures) + '\n')
  await writeFile(new URL('./landscape.json', import.meta.url), JSON.stringify(landscape) + '\n')
  await writeFile(cityFile, JSON.stringify(places) + '\n')
}
console.log(
  Object.entries(city)
    .filter(([, a]) => Array.isArray(a))
    .map(([k, a]) => k + ' ' + a.length)
    .join(', ')
)
