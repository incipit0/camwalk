import assert from 'node:assert/strict'
import { createHash, randomInt } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import type { Capture } from '../../client/src/verify'
import { heldOutSites } from './sample.mjs'
import { frontSites, regionalSites, waySites } from './region.mjs'
import { archivedStreet, writeComparison } from './replay.mjs'

const { values } = parseArgs({
  options: {
    seed: { type: 'string' },
    region: { type: 'boolean' },
    way: { type: 'string', multiple: true },
    front: { type: 'string', multiple: true },
    limit: { type: 'string' },
    plan: { type: 'boolean' },
    night: { type: 'boolean' },
    rain: { type: 'boolean' },
    note: { type: 'string' },
    replay: { type: 'string' },
  },
})
if (values.front) assert(values.way?.length === 1, '--front requires a single --way')
if (values.way)
  assert(
    !values.region && values.replay === undefined && values.seed === undefined,
    '--way is for fixed development views only'
  )
if (values.replay !== undefined)
  assert(
    !values.region && !values.night && !values.rain && values.limit === undefined && values.seed === undefined,
    '--replay uses the archived central positions, weather and seed'
  )
const archive = values.replay === undefined ? undefined : await archivedStreet(values.replay)
const seed = values.way
  ? undefined
  : (archive?.seed ?? (values.seed === undefined ? randomInt(1, 2 ** 32) : Number(values.seed)))
const sites = values.way
  ? values.front
    ? frontSites(values.way, values.front)
    : waySites(values.way)
  : (archive?.sites ?? (values.region ? regionalSites(seed!) : heldOutSites(seed!)))
const limit = Number(values.limit ?? sites.length)
assert(
  Number.isInteger(limit) && limit >= 1 && limit <= sites.length,
  '--limit must be an integer from 1 to ' + sites.length
)
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const timestamp = new Date().toISOString()
const folder = path.join(
  'test-results',
  'verification',
  values.way ? 'development' : String(seed),
  timestamp.replace(/:/g, '-')
)
const hash = (data: Buffer | string) => createHash('sha256').update(data).digest('hex')
const save = (file: string, data: Buffer | string) => writeFile(path.join(folder, file), data, { flag: 'wx' })
const viewport = { width: 1280, height: 720 }
const weather = new URLSearchParams()
if (values.night) weather.set('night', '1')
if (values.rain) weather.set('rain', '1')
const plan = {
  area: values.region || values.way ? 'region' : 'core',
  seed,
  timestamp,
  commit: git('rev-parse', 'HEAD'),
  dirty: Boolean(git('status', '--porcelain', '--', 'client', 'shared', 'tools/verification', 'tools/streets')),
  night: Boolean(values.night),
  rain: Boolean(values.rain),
  note: values.note,
  replay: archive?.round,
  viewport,
  sites,
}
// Freeze all cameras before collecting any evidence. Even a partial run retains
// the whole denominator, without borrowing grades from the development sample.
await mkdir(folder, { recursive: true })
await save('plan.json', JSON.stringify(plan, null, 2))
if (values.way) console.log('Planned', sites.length, 'developer views ·', folder)
else
  console.log(
    archive ? 'Replaying' : 'Sampled',
    plan.area,
    sites.length,
    archive ? 'archived sites. Seed' : 'held-out sites. Seed',
    seed,
    '·',
    folder
  )
if (values.plan) process.exit(0)

const frames: { id: string; sha256: string; camera: Omit<Capture, 'image'> }[] = []
const images: string[] = []
const unavailable: string[] = []
const app = await createServer({
  root: path.resolve('client'),
  cacheDir: path.resolve('client/node_modules/.vite-verification'),
  css: { postcss: { plugins: [] } }, // The verification page uses only inline styles.
  server: { host: '127.0.0.1', port: 5198, strictPort: false, hmr: false, watch: null, open: false },
})
try {
  await app.listen()
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  try {
    const page = await browser.newPage({ viewport })
    page.setDefaultTimeout(90_000)
    const failed = new Promise<never>((_, reject) => {
      page.on('pageerror', reject)
      page.on('console', (msg) => {
        if (msg.type() === 'error') reject(new Error(msg.text()))
      })
      page.on('crash', () => reject(Error('Browser crashed while capturing the street')))
    })
    async function capture() {
      await page.goto(app.resolvedUrls!.local[0] + 'verify.html?' + weather, { waitUntil: 'domcontentloaded' })
      for (const site of sites.slice(0, limit)) {
        await page.waitForFunction(() => !!window.verifyAt)
        const ready = await page.evaluate((site) => window.verifyAt!(site), site)
        if (!ready) {
          unavailable.push(site.id)
          console.warn(site.id, 'no walkable ground under camera, retaining as unverified')
          continue
        }
        await page.waitForFunction(() => !!window.verifiedFrame)
        const { image, ...camera } = await page.evaluate(() => window.verifiedFrame!)
        assert(image.startsWith('data:image/webp;base64,'), site.id + ' missing WebP capture')
        const bytes = Buffer.from(image.split(',')[1], 'base64')
        assert(
          bytes.length > 4096 && bytes.toString('ascii', 8, 12) === 'WEBP',
          site.id + ' blank or corrupt frame'
        )
        const zoom = values.front && 'zoom' in site && typeof site.zoom === 'number' ? site.zoom : 1
        const expected = (360 / Math.PI) * Math.atan(Math.tan((75 * Math.PI) / 360) / zoom)
        assert(
          Math.abs(camera.fov - expected) < 0.001 &&
            Math.abs(camera.aspect - viewport.width / viewport.height) < 0.001,
          site.id + ' unexpected camera'
        )
        const sha256 = hash(bytes)
        assert(!frames.some((f) => f.sha256 === sha256), site.id + ' duplicate frame')
        await save(site.id + '.webp', bytes)
        frames.push({ id: site.id, sha256, camera })
        images.push(image)
        console.log(frames.length + '/' + limit, site.id, site.name, camera.optics)
      }
    }
    await Promise.race([capture(), failed])
  } finally {
    await browser.close()
  }
} finally {
  await app.close()
}
assert(frames.length, 'No camera had walkable ground. Check the physics setup.')
const manifest = { ...plan, frames, unavailable }
const round = hash(JSON.stringify(manifest))
await save('manifest.json', JSON.stringify({ round, ...manifest }, null, 2))
if (values.way) {
  // Developer captures have no grades or independent-review denominator.
  const cards = sites.slice(0, limit).map((site) => {
    const { name, id, heading } = site
    const title = name.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    const caption = title + ' · ' + id + ' · ' + heading + '°' + ('zoom' in site ? ' · ' + site.zoom + '×' : '')
    return unavailable.includes(id)
      ? '<p>Unavailable · ' + caption + '</p>'
      : '<figure><a href="' +
          id +
          '.webp"><img loading="lazy" alt="' +
          id +
          '" src="' +
          id +
          '.webp"></a><figcaption>' +
          caption +
          '</figcaption></figure>'
  })
  await save(
    'index.html',
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>CamWalk · Street studies</title><style>
    body{color:#133431;background:#f4f5ef;margin:2.5vw;font:15px/1.5 system-ui}
    main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(470px,100%),1fr));gap:20px}
    h1{font:2rem Georgia;margin:0}figure{margin:0}img{width:100%;aspect-ratio:16/9}
    </style><h1>Street studies</h1><p>Development views · ${plan.commit.slice(0, 8)}${plan.dirty ? ' + local changes' : ''} · ${timestamp.slice(0, 10)}</p>
    <main>${cards.join('')}</main>`
  )
  console.log(path.join(folder, 'index.html'), '·', frames.length, 'developer views')
  if (unavailable.length) process.exitCode = 1
} else if (archive) {
  assert.equal(unavailable.length, 0, 'Archived viewpoint could not be reached')
  await writeComparison(archive, folder, timestamp, frames, images)
} else {
  const template = await readFile('tools/verification/review.html', 'utf8')
  const data = JSON.stringify({ round, ...manifest, images }).replaceAll('<', '\\u003c')
  const marker = /\/\*ROUND\*\/\s*null/
  assert(marker.test(template), 'Missing verification data marker')
  await save(
    'index.html',
    template.replace(marker, () => data)
  )
  console.log(path.join(folder, 'index.html'), '·', frames.length, 'captured · 100 unverified')
  if (unavailable.length) process.exitCode = 1
}
