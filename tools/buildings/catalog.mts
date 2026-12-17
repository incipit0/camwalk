import { mkdir, writeFile } from 'node:fs/promises'
import { loadCatalogue, searchBuildings } from './records'

const args = process.argv.slice(2)
const usage =
  'npm run buildings -- [--all] [name, address or OSM ID] [--json] [--missing-height] [--issues] | --write'
const flags = new Set(args.filter((arg) => arg.startsWith('--')))
for (const flag of flags)
  if (!['--help', '--write', '--json', '--missing-height', '--issues', '--all'].includes(flag))
    throw new Error('Unknown option ' + flag + '. ' + usage)
if (flags.has('--help')) {
  console.log(usage)
  process.exit(0)
}
if (flags.has('--write') && args.length > 1)
  throw new Error('--write exports the default review catalogue. Use --json for other selections.')

const catalogue = await loadCatalogue({ includeRegion: flags.has('--all') })
const query = args.filter((arg) => !arg.startsWith('--')).join(' ')
let rows = searchBuildings(catalogue.buildings, query)
if (flags.has('--missing-height')) rows = rows.filter((r) => r.confidence.height === 'unknown')
if (flags.has('--issues')) rows = rows.filter((r) => r.issues.length)
if (flags.has('--json')) {
  console.log(JSON.stringify({ ...catalogue, buildings: rows }))
} else if (query || flags.has('--missing-height') || flags.has('--issues')) {
  for (const b of rows) {
    const height = b.survey
      ? `LiDAR estimate ${b.survey.eaves}–${b.survey.ridge} m`
      : b.tags.height
        ? `OSM height ${b.tags.height}`
        : 'No mapped or surveyed height'
    const headline = [b.name, b.address].filter(Boolean)
    console.log([b.id, ...new Set(headline), height, b.confidence.facade].join(' · '))
    if (b.model) console.log('  ' + b.model.path, b.model.eaves ? '(model eaves ' + b.model.eaves + ' m)' : '')
    for (const f of b.frontages) {
      const parts = [f.name, f.address].filter((part) => part && !headline.includes(part))
      if (f.windows) parts.push(f.windows)
      if (parts.length) console.log('  ' + parts.join(' · '))
    }
    for (const issue of b.issues) console.log('  ' + issue)
    console.log('  ' + [b.osmUrl, ...b.references].join('\n  '))
  }
  console.log(rows.length, 'matching buildings')
} else {
  console.log(rows.length, 'buildings validated')
  console.log(
    rows.filter((r) => r.survey).length,
    'LiDAR estimates, including',
    rows.filter((r) => r.survey?.roof).length,
    'roof profiles'
  )
  console.log(rows.filter((r) => r.model).length, 'independent building modules')
  console.log(rows.filter((r) => r.references.length).length, 'buildings with site references')
  console.log(rows.filter((r) => r.confidence.height === 'unknown').length, 'unknown heights')
  console.log(rows.filter((r) => r.issues.length).length, 'buildings with open issues')
  if (flags.has('--write')) {
    const output = new URL('../../test-results/buildings.json', import.meta.url)
    await mkdir(new URL('.', output), { recursive: true })
    await writeFile(output, JSON.stringify(catalogue) + '\n')
    console.log('Wrote test-results/buildings.json')
  }
}
