// npm run blocks -- [--write] [--core | --region] [OSM ID or name]
// Check identities across both layers even when writing just one directory.
import { readdir, writeFile } from 'node:fs/promises'
import { city, type Vec2 } from '../../client/src/geo'
import { blockFile, buildingFootprints, buildingUrl } from '../../client/src/geo/buildingFootprints'
import { region } from '../../client/src/geo/region'
import { surveyHeight } from '../../client/src/geo/heights'
import { regionalHeight } from '../../client/src/geo/regionalHeights'
import { destinations, walkingRoute, distance } from '../../client/src/geo/walkingRoute'
import { occupies, streetAxes, streetClear } from '../../client/src/three/streetPlan'
import type { BuildingDetail } from '../../client/src/three/blocks/types'

const blocks = '../../client/src/three/blocks/'
const models = (await readdir(new URL(blocks, import.meta.url))).filter(blockFile).sort()
const central = new Set(city.buildings.map((b) => b.id))
const args = process.argv.slice(2)
if (args.includes('--core') && args.includes('--region')) throw Error('Choose --core or --region, or omit both')
for (const flag of args.filter((a) => a.startsWith('--'))) {
  if (!['--core', '--region', '--write', '--inventory'].includes(flag)) throw Error('Unknown option ' + flag)
}
const includeLayer = (core: boolean) => !args.includes(core ? '--region' : '--core')
const filter = args.find((a) => !a.startsWith('--'))?.toLowerCase()
const sites = []
const listed = new Set<string>()
const centralStreets = new Set(streetAxes.map((way) => way.tags.name))
const regionalStreets = new Set(region.roads.map((way) => way.tags.name))
const { lat, lon, east, north } = city.projection
for (const file of models) {
  const { default: m }: { default: BuildingDetail } = await import(blocks + file)
  const b = buildingFootprints.get(m.id)
  if (!b || file !== m.id + '.ts' || listed.has(m.name)) throw Error('Invalid block identity ' + file)
  listed.add(m.name)
  if (!includeLayer(central.has(m.id))) continue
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
  const streetNames = central.has(b.id) ? centralStreets : regionalStreets
  if (b.tags.name && !m.tenantUnverified && b.tags.name !== m.name && !streetNames.has(b.tags.name))
    aliases.add(b.tags.name)
  if (m.name.includes(' · ')) {
    for (const part of m.name.split(' · ')) {
      if (!['Petty Cury', 'Market Street', 'King’s Parade', 'Rose Crescent'].includes(part)) aliases.add(part)
    }
  }
  const number = b.tags['addr:housenumber'],
    street = b.tags['addr:street']
  if (number && street === "King's Parade") aliases.add(number + ' King’s Parade')
  sites.push({
    id: m.id,
    name: m.name,
    pos,
    view,
    pitch,
    aliases: [...aliases],
    connected,
    partOf: m.partOf,
  })
}
// A wing can have its own evidence, geometry pack and review camera
// without adding a separate search result or public landing.
const destinationsById = new Set(
  sites.filter((site) => site.partOf === undefined && !central.has(site.id)).map((site) => site.id)
)
for (const site of sites) {
  if (site.partOf !== undefined && (central.has(site.id) || !destinationsById.has(site.partOf)))
    throw Error('Missing primary regional model for ' + site.id + ': ' + site.partOf)
}
if (args.includes('--write') && !process.exitCode) {
  for (const core of [true, false]) {
    if (!includeLayer(core)) continue
    const rows = sites.filter((site) => central.has(site.id) === core)
    const json = '[\n  ' + rows.map((site) => JSON.stringify(site)).join(',\n  ') + '\n]\n'
    const file = core ? 'blockViews.json' : 'regionalBlockViews.json'
    await writeFile(new URL('../../client/src/geo/' + file, import.meta.url), json)
  }
}
if (filter || args.includes('--inventory')) {
  const rows = []
  const byId = new Map(sites.map((site) => [site.id, site]))
  for (const b of buildingFootprints.values()) {
    if (!includeLayer(central.has(b.id))) continue
    const name = b.tags.name || [b.tags['addr:housenumber'], b.tags['addr:street']].filter(Boolean).join(' ')
    const model = byId.get(b.id)
    if (
      filter &&
      ![b.id, name, model?.name, ...(model?.aliases ?? [])].join(' ').toLowerCase().includes(filter)
    )
      continue
    const [x, z] = b.points[0]
    const block = Math.floor(x / 100) + ',' + Math.floor(z / 100)
    const survey = central.has(b.id) ? surveyHeight(b.id) : regionalHeight(b.id)
    rows.push(
      [
        block,
        b.id,
        model?.name ?? name,
        b.tags.building,
        (lat - z / north).toFixed(7),
        (lon + x / east).toFixed(7),
        survey?.eaves,
        survey?.ridge,
        model ? 'site model' : '',
        buildingUrl(b.id),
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
