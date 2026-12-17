// Rebuild the evidence report for this one archived round only. New renders
// need their own independent review, even when the seed has not changed.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const directory = 'tools/verification/baseline'
const read = async (name) => JSON.parse(await readFile(path.join(directory, name + '.json'), 'utf8'))
const hash = (data) => createHash('sha256').update(data).digest('hex')
const { round, ...manifest } = await read('manifest')
const { seed, commit, timestamp, sites, frames } = manifest
assert.equal(round, 'a921b5b6607a89dc028f88187fd4a22c93faa25f0d2689102e3787378128b9e8')
assert.equal(hash(JSON.stringify(manifest)), round, 'The reviewed manifest has changed')
const folder = path.join('test-results/verification', String(seed), timestamp.replaceAll(':', '-'))
const grades = ['match', 'partial', 'miss', 'unverified']
const reviews = {}
function tally(rows, field) {
  return grades.map((grade) => rows.filter((r) => r[field] === grade).length).join(' / ')
}
const counts = {}
for (const district of ['north', 'east', 'south', 'market', 'west']) {
  const rows = await read(district)
  assert.equal(rows.length, 20)
  for (const { id, ...item } of rows) {
    assert(id.startsWith('h-' + district[0]) && sites.some((s) => s.id === id) && !(id in reviews), id)
    assert(grades.includes(item.paving) && grades.includes(item.street), id)
    assert(item.street !== 'match' || item.paving === 'match', id)
    assert(item.evidence.trim() && item.notes.trim() && new URL(item.source).protocol === 'https:', id)
    reviews[id] = item
  }
  counts[district] = { street: tally(rows, 'street'), paving: tally(rows, 'paving') }
}
const all = Object.values(reviews)
assert.equal(new Set(frames.map((f) => f.id)).size, 100)
assert(frames.every((f) => reviews[f.id]))
counts.total = { street: tally(all, 'street'), paving: tally(all, 'paving') }
console.log('Archived review for', timestamp, '·', grades.join(' / '))
console.table(counts)
await mkdir('test-results', { recursive: true })
const report = { round, seed, commit, timestamp, reviews }
await writeFile('test-results/baseline.json', JSON.stringify(report, null, 2))
console.log('Grades saved in test-results/baseline.json')
if (existsSync(folder)) {
  const images = []
  for (const { id, sha256 } of frames) {
    const bytes = await readFile(path.join(folder, id + '.webp'))
    assert.equal(hash(bytes), sha256, 'Image differs from the reviewed capture at ' + id)
    images.push('data:image/webp;base64,' + bytes.toString('base64'))
  }
  const template = await readFile('tools/verification/review.html', 'utf8')
  const marker = /\/\*ROUND\*\/\s*null/
  assert(marker.test(template))
  const payload = JSON.stringify({ round, ...manifest, images, baseline: reviews }).replaceAll('<', '\\u003c')
  await writeFile(
    'test-results/baseline.html',
    template.replace(marker, () => payload)
  )
  console.log('Verified all 100 frame hashes and wrote test-results/baseline.html')
} else {
  console.log('Original captures unavailable. To include images, restore the archived frames under', folder)
}
