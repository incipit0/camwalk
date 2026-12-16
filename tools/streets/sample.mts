// Freeze a geographically stratified sample before doing any visual grading.
// Each district has 20 independent viewpoints spaced at least 14 m apart.
// Choose one per named way first, then draw the remainder by metres of road.
import { writeFileSync } from 'node:fs'
import { city, type Vec2 } from '../../client/src/geo/index'
import { streetAxes, streetClear, length } from '../../client/src/three/streetPlan'
import { inCity } from '../../client/src/geo/walkingRoute'

let seed = 20261215
function rand() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
function district(name: string) {
  if (
    /^(Trinity (Street|Lane)|St John's Street|King's Parade|Senate House|Bridge Street|All Saints)/.test(name)
  )
    return 'n'
  if (
    /^(The Avenue|Queen's Road|Trinity Bridge|Clare Bridge|King's College Bridge|Garret Hostel|Burrell|West Road|Mathematical Bridge|Ridley|Queens Lane|Fellows|Xu Zhimo|Windy Passage)/.test(
      name
    )
  )
    return 'w'
  if (
    /^(Hobson Street|King Street|Christ's Lane|Malcolm|Green Street|Sussex|Sidney|Jesus Lane|Saint Andrew|Market Passage)/.test(
      name
    )
  )
    return 'e'
  if (
    /^(Market|Rose|St Edward|St Mary|Guildhall|Peas Hill|Petty Cury|Corn Exchange|St Tibb|Hobsons Passage|Parsons Court|Church Walk)/.test(
      name
    )
  )
    return 'm'
  return 's'
}
const fix = (v: number) => Number(v.toFixed(2))
type Site = { name: string; way: string; pos: Vec2; view: Vec2; pitch: number }
const pool: Site[] = []
for (const { id, points, tags } of streetAxes) {
  const name = tags.name
  if (
    !name ||
    tags.indoor ||
    tags.highway === 'steps' ||
    tags.access === 'private' ||
    ['Grand Arcade', 'Lion Yard', 'Laundry'].includes(name)
  )
    continue
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      d = length(a, b)
    for (let t = 0.5; t < d; t++) {
      const dx = (b[0] - a[0]) / d,
        dz = (b[1] - a[1]) / d
      const pos: Vec2 = [fix(a[0] + t * dx), fix(a[1] + t * dz)]
      if (!inCity(pos) || !streetClear(...pos, 0.46)) continue
      const towards = rand() > 0.5 ? 1 : -1
      const look = (sign: number): Vec2 => [fix(pos[0] + 11 * sign * dx), fix(pos[1] + 11 * sign * dz)]
      const view = streetClear(...look(towards), 0.1) ? look(towards) : look(-towards)
      if (!streetClear(...view, 0.1)) continue
      pool.push({ name, way: id, pos, view, pitch: -0.19 })
    }
  }
}
const rows: (Site & { id: string; lat: number; lon: number; heading: number })[] = []
const p = city.projection
for (const zone of ['n', 'e', 's', 'm', 'w']) {
  const sites = pool.filter((s) => district(s.name) === zone)
  const chosen: Site[] = []
  while (chosen.length < 20) {
    const valid = sites.filter((s) => [...chosen, ...rows].every((v) => length(s.pos, v.pos) >= 14))
    const fresh = valid.filter((s) => !chosen.some((v) => s.name === v.name))
    const subset = fresh.length ? fresh : valid
    if (!subset.length) throw Error('insufficient clear sites in ' + zone)
    chosen.push(subset[Math.floor(rand() * subset.length)])
  }
  chosen.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.pos[1] - b.pos[1]))
  for (const [i, s] of chosen.entries()) {
    const [x, z] = s.pos
    rows.push({
      id: zone + String(i + 1).padStart(2, '0'),
      ...s,
      lat: +(p.lat - z / p.north).toFixed(7),
      lon: +(p.lon + x / p.east).toFixed(7),
      heading: fix((360 + (Math.atan2(s.view[0] - x, z - s.view[1]) * 180) / Math.PI) % 360),
    })
  }
}
writeFileSync(
  process.argv.includes('--replace') ? 'tools/streets/sample.json' : 'tools/streets/candidate.json',
  '[\n' + rows.map((s) => '  ' + JSON.stringify(s)).join(',\n') + '\n]\n'
)
