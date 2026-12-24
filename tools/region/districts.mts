// Print a small, disjoint write set. Keep generated inventories out of Git.
import { execFileSync } from 'node:child_process'
import { cityBoundary } from '../../shared/region'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { views } from '../blocks/views'
import { featureFilter } from '../buildings/search'
import { region } from '../../client/src/geo/region'
import { city } from '../../client/src/geo'
import { assignments, batches, cellOrigin, cellSize, neighbours, type Entry } from './batches.mjs'

const {
  values: { batch, find, street },
} = parseArgs({ options: { batch: { type: 'string' }, find: { type: 'string' }, street: { type: 'string' } } })
if ([batch, find, street].filter((v) => v !== undefined).length > 1)
  throw Error('Choose --find, --batch or --street')
const models = new Map(views.map((v) => [v.id, v]))
function labels({ kind, feature: { id, tags } }: Entry) {
  const model = kind === 'buildings' ? models.get(id) : undefined
  const address = [tags['addr:housename'], tags['addr:housenumber'], tags['addr:street']]
    .filter(Boolean)
    .join(' ')
  return [...new Set([tags.name, model?.name, address, ...(model?.aliases ?? [])].filter(Boolean))]
}
const assignmentsById = assignments(region)
const groups = batches(assignmentsById)
const directory = new URL('../../test-results/districts/', import.meta.url)
const line = (...fields: (string | number | undefined)[]) =>
  fields.map((f) => String(f ?? '').replace(/[\r\n\t]/g, ' ')).join('\t')
const header = line(
  'Owner',
  'Layer',
  'Kind',
  'ID',
  'Class',
  'Name',
  'Model',
  'Anchor X',
  'Anchor Z',
  'Review cells'
)
function row({ owner, kind, feature: { id, tags }, anchor: [x, z], cells }: Entry) {
  const model = kind === 'buildings' ? models.get(id)?.name : undefined
  return line(
    owner,
    owner === 'core' ? 'core' : 'region',
    kind,
    id,
    kind === 'buildings' ? tags.building : tags.highway,
    tags.name,
    model,
    x.toFixed(1),
    z.toFixed(1),
    cells.join(' ')
  )
}
const save = async (name: string, lines: string[]) => {
  await mkdir(directory, { recursive: true })
  await writeFile(new URL(name + '.tsv', directory), lines.join('\n') + '\n')
}
if (street !== undefined) {
  const { streetSheet, streetRows } = await import('./street.mjs')
  const sheet = streetSheet(assignmentsById, street)
  const template = await readFile(new URL('./street.html', import.meta.url), 'utf8')
  const data = JSON.stringify({
    ...sheet,
    commit: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(),
  }).replaceAll('<', '\\u003c')
  const html = template.replace(/\/\*\s*STREET\s*\*\/\s*null/, () => data)
  if (html === template) throw Error('Missing street sheet placeholder')
  const name = sheet.id
  await save(
    name,
    streetRows(sheet).map((fields) => line(...fields))
  )
  await writeFile(new URL(name + '.html', directory), html)
  console.log(
    sheet.name,
    sheet.owner,
    sheet.segments.length,
    'segments ·',
    sheet.fronts.length,
    'frontages to inspect'
  )
  console.log('test-results/districts/' + name + '.html and ' + name + '.tsv')
} else if (find !== undefined) {
  if (!find.trim()) throw Error('Expected a full ID or place name')
  const match = featureFilter(find)
  const matches = assignmentsById.filter((entry) => match(entry.feature.id, labels(entry)))
  if (!matches.length) throw Error('No regional match. Use npm run areas to include core.')
  console.log([header, ...matches.map(row)].join('\n'))
} else if (batch !== undefined) {
  if (!groups.some((b) => b.id === batch))
    throw Error('Unknown batch. Use npm run districts to list valid batches.')
  const owned = assignmentsById.filter((e) => e.owner === batch)
  const central = assignments(city).map((e) => ({ ...e, owner: 'core' }))
  const review = neighbours(owned, [...assignmentsById, ...central])
  await save(batch, [header, ...owned.map(row)])
  await save(batch + '-review', [header, ...review.map(row)])
  console.log([header, ...owned.map(row)].join('\n'))
  console.log(owned.length, 'owned features ·', review.length, 'neighbours for review only')
  console.log('test-results/districts/' + batch + '.tsv and ' + batch + '-review.tsv')
} else {
  await save('batches', [
    line('Batch', 'Buildings', 'Roads and paths', 'Anchors inside', 'Street hints'),
    ...groups.map((g) => line(g.id, g.buildings, g.roads, g.inside, g.labels.join(' · '))),
  ])
  await save('owners', [header, ...assignmentsById.map(row)])
  console.log(
    groups.length,
    'batches ·',
    region.buildings.length,
    'buildings ·',
    region.roads.length,
    'road and path features'
  )
  const template = await readFile(new URL('./batches.html', import.meta.url), 'utf8')
  const data = JSON.stringify({
    size: cellSize,
    commit: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(),
    groups: groups.map((g) => {
      const [x, z] = cellOrigin(g.id)
      return { ...g, x, z }
    }),
    features: assignmentsById.map((entry) => {
      const {
        owner,
        kind,
        feature: { id, points, holes },
      } = entry
      return [owner, id, kind === 'buildings' ? 1 : 0, points, holes ?? [], labels(entry)]
    }),
    water: [...city.water, ...region.water].map((v) => v.points),
    roads: city.roads.map((v) => v.points),
    boundary: cityBoundary,
  }).replaceAll('<', '\\u003c')
  const { browserSearch } = await import('../buildings/browserSearch.mjs')
  const search = await browserSearch()
  const page = template.replace('/* SEARCH */', () => search).replace(/\/\*\s*MAP\s*\*\/\s*null/, () => data)
  if (!page.includes(search) || !page.includes(data)) throw Error('Missing map placeholder')
  await writeFile(new URL('index.html', directory), page)
  console.log('test-results/districts/index.html · batches.tsv · owners.tsv')
  console.log('Search with --find "Mill Road", list one owner with --batch <id> or inspect --street <way ID>')
}
