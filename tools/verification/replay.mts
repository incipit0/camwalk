import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import type { Capture } from '../../client/src/verify'
import type { heldOutSites } from './sample.mjs'

type Frame = { id: string; sha256: string; camera: Omit<Capture, 'image'> }
type Archive = {
  seed: number
  timestamp: string
  sites: ReturnType<typeof heldOutSites>
  frames: Frame[]
  round: string
}
const read = (file: string) => readFile(new URL(file, import.meta.url), 'utf8')
const digest = (data: Buffer | string) => createHash('sha256').update(data).digest('hex')

// A new set of storefront previews changes the sampler's exclusion zones.
// Reuse the original coordinates, not the current output for the same seed.
export async function archivedStreet(street: string) {
  const { round, ...plan }: Archive = JSON.parse(await read('baseline/manifest.json'))
  assert.equal(digest(JSON.stringify(plan)), round, 'Archive manifest has changed')
  const sites = plan.sites.filter((s) => s.name.toLowerCase() === street.trim().toLowerCase())
  assert(sites.length, 'No archived cameras on ' + street)
  return { ...plan, round, sites }
}

export async function writeComparison(
  archive: Archive,
  folder: string,
  timestamp: string,
  frames: Frame[],
  images: string[]
) {
  const regions: Record<string, string> = { e: 'east', n: 'north', w: 'west', s: 'south', m: 'market' }
  const originals = path.join(
    'test-results',
    'verification',
    String(archive.seed),
    archive.timestamp.replaceAll(':', '-')
  )
  const views = await Promise.all(
    archive.sites.map(async ({ id, lat, lon, heading }, index) => {
      const shot = archive.frames.find((f) => f.id === id)!
      assert.equal(frames[index].id, id)
      for (const key of ['fov', 'aspect', 'eyeHeight'] as const)
        assert(Math.abs(shot.camera[key] - frames[index].camera[key]) < 0.001, id + ' mismatched ' + key)
      const rows: { id: string; source: string; notes: string }[] = JSON.parse(
        await read('baseline/' + regions[id[2]] + '.json')
      )
      const { source, notes } = rows.find((row) => row.id === id)!
      assert.equal(new URL(source).protocol, 'https:')
      let before = null
      const input = path.join(originals, id + '.webp')
      if (existsSync(input)) {
        const bytes = await readFile(input)
        assert.equal(digest(bytes), shot.sha256, 'Unverified archived capture ' + id)
        before = 'data:image/webp;base64,' + bytes.toString('base64')
      }
      return { id, lat, lon, heading, before, after: images[index], source, notes }
    })
  )
  const name = archive.sites[0].name
  const data = JSON.stringify({ name, timestamp, archived: archive.timestamp, views }).replaceAll(
    '<',
    '\\u003c'
  )
  const template = await read('comparison.html')
  const marker = /\/\*REPLAY\*\/\s*null/
  assert(marker.test(template), 'Missing replay marker')
  const html = template.replace(marker, () => data)
  await writeFile(path.join(folder, 'index.html'), html, { flag: 'wx' })
  const copy = path.join('test-results', 'compare-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.html')
  await writeFile(copy, html)
  console.log(
    copy,
    '·',
    views.length,
    'replayed views ·',
    views.filter((v) => v.before).length,
    'verified originals'
  )
}
