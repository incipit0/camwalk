import { writeFileSync } from 'node:fs'
import { sampleSites } from './sampleSites.mjs'

const rows = sampleSites(20261215)
writeFileSync(
  process.argv.includes('--replace') ? 'tools/streets/sample.json' : 'tools/streets/candidate.json',
  '[\n' + rows.map((s) => '  ' + JSON.stringify(s)).join(',\n') + '\n]\n'
)
