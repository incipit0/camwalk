// Derive the lists locally so an area handoff never depends on a second
// checked-in copy of the map. Complete ways may extend across city.bounds.
import { mkdir, writeFile } from 'node:fs/promises'
import { city } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { buildingId } from '../../client/src/geo/buildingFootprints'
import { views } from './views'

const models = new Map(views.map((v) => [v.id, v]))
const query = process.argv.slice(2).join(' ').trim().toLowerCase()
const output = new URL('../../test-results/areas/', import.meta.url)
const columns = ['Layer', 'Feature', 'ID', 'Type', 'Name', 'Address', 'Model', 'First X', 'First Z']
const line = (fields: (string | number | undefined)[]) =>
  fields.map((field) => String(field ?? '').replace(/[\t\r\n]/g, ' ')).join('\t')
const seen = new Set<string>()
if (query) console.log(line(columns))
else await mkdir(output, { recursive: true })
let matches = 0
for (const [layer, source] of [
  ['core', city],
  ['region', region],
] as const) {
  const rows = [line(columns)]
  for (const kind of ['buildings', 'roads'] as const) {
    for (const { id, tags, points } of source[kind]) {
      const key = kind + '/' + id
      if (seen.has(key)) throw Error('Duplicate feature ' + key)
      seen.add(key)
      const building = kind === 'buildings'
      const type = building ? tags.building : tags.highway
      const address = [tags['addr:housename'], tags['addr:housenumber'], tags['addr:street']]
        .filter(Boolean)
        .join(' ')
      const model = building ? models.get(id) : undefined
      if (query) {
        const labels = [tags.name, address, model?.name, ...(model?.aliases ?? [])]
        if (buildingId.test(query) ? id !== query : !labels.some((s) => s?.toLowerCase().includes(query)))
          continue
      }
      const row = line([layer, kind, id, type, tags.name, address, model?.name, ...points[0]])
      if (query) console.log(row)
      else rows.push(row)
      matches++
    }
  }
  if (!query) {
    await writeFile(new URL(layer + '.tsv', output), rows.join('\n') + '\n')
    console.log(
      layer,
      source.buildings.length,
      'buildings and',
      source.roads.length,
      'road/path features in test-results/areas/' + layer + '.tsv'
    )
  }
}
if (query && !matches) console.log('No mapped building or road found. Check the full feature ID.')
console.log('© OpenStreetMap contributors · ODbL · https://www.openstreetmap.org/copyright')
