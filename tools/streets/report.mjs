// Rebuild a local, offline inspection page. Only in-game renders are bundled.
// Open reference links explicitly in the browser to see third-party imagery.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const read = (file) => JSON.parse(readFileSync('tools/streets/' + file + '.json', 'utf8'))
const sites = read('sample')
const groups = { n: 'north', m: 'market', e: 'east', s: 'south', w: 'west' }
const reviews = new Map()
const grades = ['match', 'partial', 'miss', 'unverified']
for (const [zone, file] of Object.entries(groups)) {
  const rows = read(file)
  assert.equal(rows.length, 20, file)
  for (const row of rows) {
    assert.ok(row.id.startsWith(zone) && !reviews.has(row.id), row.id)
    assert.ok(grades.includes(row.paving) && grades.includes(row.street), row.id)
    assert.ok(row.render.trim() && row.evidence.trim(), row.id)
    if (!row.source) assert.ok(row.street === 'unverified' && row.paving === 'unverified', row.id)
    else assert.equal(new URL(row.source).protocol, 'https:', row.id)
    for (const [label, href] of Object.entries(row.references || {})) {
      assert.ok(label.trim() && typeof href === 'string', row.id)
      assert.equal(new URL(href).protocol, 'https:', row.id)
    }
    if (row.street === 'match') assert.equal(row.paving, 'match', row.id)
    reviews.set(row.id, row)
  }
}
assert.equal(sites.length, 100)
assert.equal(new Set(sites.map((s) => s.id)).size, 100)
const folder = 'test-results/streets/'
const uri = (file) => {
  const bytes = readFileSync(file + '.webp')
  assert.ok(bytes.length > 4096 && bytes.toString('ascii', 8, 12) === 'WEBP', file)
  return 'data:image/webp;base64,' + bytes.toString('base64')
}
const rows = sites.map((site) => {
  const review = reviews.get(site.id)
  assert.ok(review, site.id)
  const { id, lat, lon, heading } = site
  const map =
    'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' +
    lat +
    '%2C' +
    lon +
    '&heading=' +
    heading +
    '&pitch=-10&fov=84'
  // A generated map URL alone does not imply that anyone inspected it.
  const google = Boolean(
    review.panorama || (review.source && new URL(review.source).hostname === 'www.google.com')
  )
  const panels = []
  for (const [label, name] of Object.entries(review.details || {})) {
    assert.match(name, /^[a-z0-9-]+$/)
    const path = 'test-results/blocks/' + name
    if (existsSync(path + '.webp')) panels.push({ label, src: uri(path) })
  }
  return { ...site, ...review, google, map, photo: uri(folder + id), panels }
})
assert.equal(
  new Set(rows.map((r) => r.photo)).size,
  100,
  'Duplicate camera frames. Re-render the affected IDs.'
)
for (const [i, a] of rows.entries()) {
  assert.ok(
    a.pos.every((v) => v >= -450 && v < 390),
    a.id
  )
  for (const b of rows.slice(0, i))
    assert.ok(Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1]) >= 14, a.id + ' and ' + b.id)
}
const tiles = Array.from({ length: 16 }, (_, i) => uri('client/public/atlas/' + i))
const chapel = ['north', 'box-chapel', 'pillar']
  .map((name) => 'test-results/blocks/trinity-' + name)
  .map((file) => (existsSync(file + '.webp') ? uri(file) : null))
const walk = existsSync(folder + 'walk.json') ? JSON.parse(readFileSync(folder + 'walk.json', 'utf8')) : null
if (walk) {
  assert.deepEqual(walk.stops.map((stop) => stop.id).sort(), sites.map((site) => site.id).sort())
  let last = 0
  for (const stop of walk.stops) {
    assert.equal(stop.from, last)
    const [x, z] = walk.track[stop.to]
    const [a, b] = sites.find((site) => site.id === stop.id).pos
    assert.ok(Math.abs(Math.hypot(a - x, b - z) - stop.miss) < 0.02, 'Stale route for ' + stop.id)
    last = stop.to
  }
  assert.equal(last, walk.track.length - 1)
}
const data = JSON.stringify({ rows, tiles, groups, grades, chapel, walk }).replaceAll('<', '\\u003c')
const template = readFileSync('tools/streets/review.html', 'utf8')
const marker = /\/\*SURVEY\*\/\s*null/
assert.ok(marker.test(template), 'Missing data marker')
const html = template.replace(marker, () => data)
writeFileSync(folder + 'index.html', html)
for (const field of ['paving', 'street'])
  console.log(field, Object.fromEntries(grades.map((g) => [g, rows.filter((r) => r[field] === g).length])))
console.log(folder + 'index.html')
