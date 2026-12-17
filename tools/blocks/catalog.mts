// Run with npx tsx tools/blocks/catalog.mts [--write] [OSM ID or name].
// Rebuild only the compact viewpoint list. All architecture stays in one
// independently discovered file per building.
import { readdir, writeFile } from 'node:fs/promises'
import { city, type Vec2 } from '../../client/src/geo'
import { surveyHeight } from '../../client/src/geo/heights'
import { destinations, walkingRoute, distance } from '../../client/src/geo/walkingRoute'
import { occupies, streetAxes, streetClear } from '../../client/src/three/streetPlan'
import type { BuildingDetail } from '../../client/src/three/blocks/types'

const blocks = '../../client/src/three/blocks/'
const models = (await readdir(new URL(blocks, import.meta.url))).filter((f) => /^[wr]\d+\.ts$/.test(f)).sort()
const args = process.argv.slice(2)
const filter = args.find((a) => !a.startsWith('--'))?.toLowerCase()
const sites = []
const listed = new Set<string>()
const streetNames = new Set(streetAxes.map((way) => way.tags.name))
const { lat, lon, east, north } = city.projection
for (const file of models) {
  const { default: m }: { default: BuildingDetail } = await import(blocks + file)
  const b = city.buildings.find((f) => f.id === m.id)
  if (!b || file !== m.id + '.ts' || listed.has(m.name)) throw Error('Invalid block identity ' + file)
  listed.add(m.name)
  const [x, z, u, v, y] = m.view
  const pos: Vec2 = [x, z]
  const view: Vec2 = [u, v]
  const route = walkingRoute(destinations.parade, pos)
  const connected = route.length > 0 && distance(route.at(-1)!, pos) < 1.5
  const clear = streetClear(x, z, 0.45)
  const target = occupies(u, v, b, 1.6)
  const pitch = +Math.atan2(y - 1.68, distance(pos, view)).toFixed(4)
  console.log(
    m.id,
    m.name,
    clear ? 'clear' : 'OBSTRUCTION',
    target ? 'aligned' : 'OFF TARGET',
    connected ? 'route' : 'ISOLATED',
    pos.join(',')
  )
  if (!clear || !target) process.exitCode = 1
  // Search for a trader or their full address without first selecting a
  // second, stale directory pin in the middle of the building.
  const aliases = new Set(m.aliases)
  // Some retail buildings carry the name of the whole development.
  // Preserve the street search, e.g. Christ’s Lane beside Zara and HSBC.
  if (b.tags.name && b.tags.name !== m.name && !streetNames.has(b.tags.name)) aliases.add(b.tags.name)
  if (m.name.includes(' · ')) {
    for (const part of m.name.split(' · ')) {
      if (!['Petty Cury', 'Market Street', 'King’s Parade', 'Rose Crescent'].includes(part)) aliases.add(part)
    }
  }
  const number = b.tags['addr:housenumber'],
    street = b.tags['addr:street']
  if (number && street === "King's Parade") aliases.add(number + ' King’s Parade')
  sites.push({ id: m.id, name: m.name, pos, view, pitch, aliases: [...aliases], connected })
}
if (args.includes('--write') && !process.exitCode) {
  const json = '[\n  ' + sites.map((site) => JSON.stringify(site)).join(',\n  ') + '\n]\n'
  await writeFile(new URL('../../client/src/geo/blockViews.json', import.meta.url), json)
}
if (filter || args.includes('--inventory')) {
  const rows = []
  for (const b of city.buildings) {
    const name = b.tags.name || [b.tags['addr:housenumber'], b.tags['addr:street']].filter(Boolean).join(' ')
    if (filter && !(b.id + ' ' + name).toLowerCase().includes(filter)) continue
    const [x, z] = b.points[0]
    const block = Math.floor(x / 100) + ',' + Math.floor(z / 100)
    const survey = surveyHeight(b.id)
    rows.push(
      [
        block,
        b.id,
        name,
        b.tags.building,
        (lat - z / north).toFixed(7),
        (lon + x / east).toFixed(7),
        survey?.eaves,
        survey?.ridge,
        models.includes(b.id + '.ts') ? 'site model' : '',
        'https://www.openstreetmap.org/' + (b.id[0] === 'w' ? 'way' : 'relation') + '/' + b.id.slice(1),
      ].join('\t')
    )
  }
  console.log(
    [
      'District\tOSM\tName\tUse\tFirst point lat\tFirst point lon\tEaves\tRidge\tModule\tSource',
      ...rows.sort(),
    ].join('\n')
  )
}
