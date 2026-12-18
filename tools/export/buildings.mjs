// Standalone Chrome export. No game client, account, API or running dev server required.
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { createServer as createHttpServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { validateBuilding } from './validate.mjs'

const demo = ['w158913878', 'w1222243457', 'w5639400']
const client = fileURLToPath(new URL('../../client/', import.meta.url))
const splitColors = process.argv.slice(2).includes('--material-colors')
const folder = path.join(
  fileURLToPath(new URL('../../test-results/building-export/', import.meta.url)),
  splitColors ? 'material-colors' : ''
)
const help = `Usage: node tools/export/buildings.mjs [--material-colors] [--blocks id,id,... | --check-all]
Export one GLB and JSON manifest per building to test-results/building-export/.
Use --material-colors for engines without vertex colours (separate material-colors/ directory).
Use --check-all to validate every bespoke building without saving the GLBs.
Without arguments, export ${demo.join(', ')}. Keep part suffixes such as r10603420.2.
Find IDs with npm run areas. Requires Chrome and the installed project dependencies.`

function selection(args) {
  if (!args.length) return demo
  if (args.length === 1 && args[0] === '--check-all') return null
  if (args[0] !== '--blocks' || args.length < 2) throw new Error(help)
  const ids = args.slice(1).flatMap((arg) => arg.split(',').map((id) => id.trim()))
  for (const id of ids) {
    if (!/^[wr]\d+(?:\.\d+)?$/.test(id))
      throw new Error('Invalid building ID ' + JSON.stringify(id) + '\n' + help)
  }
  return [...new Set(ids)]
}

// Replace an existing export only once the new file has finished writing.
async function saveFile(name, data) {
  const file = path.join(folder, name)
  const staging = file + '.' + randomUUID()
  try {
    await writeFile(staging, data, { flag: 'wx' })
    await rename(staging, file)
  } finally {
    await rm(staging, { force: true })
  }
}

async function processBuilding(page, id, checkOnly) {
  // Transfer the binary as a browser download, avoiding a base64 copy or
  // any HTTP upload endpoint. Only the validated CLI ID determines paths.
  const [download, { metadata, url }] = await Promise.all([
    page.waitForEvent('download', { timeout: 120000 }),
    page.evaluate(
      async ({ id, splitColors }) => {
        const { exportBuilding } = await import('/src/export/export.ts')
        const { glb, metadata } = await exportBuilding(id, splitColors)
        const link = document.createElement('a')
        link.download = id + '.glb'
        link.href = URL.createObjectURL(new Blob([glb], { type: 'model/gltf-binary' }))
        link.click()
        return { metadata, url: link.href }
      },
      { id, splitColors }
    ),
  ])
  const glb = await readFile(await download.path())
  await page.evaluate((url) => URL.revokeObjectURL(url), url)
  await download.delete()
  if (metadata.id !== id) throw new Error('Unexpected building ' + metadata.id)
  const stats = validateBuilding(glb, metadata)
  if (!checkOnly) {
    const manifest = { ...metadata, stats }
    await mkdir(folder, { recursive: true })
    await saveFile(id + '.glb', glb)
    await saveFile(id + '.json', JSON.stringify(manifest, null, 2) + '\n')
  }
  for (const warning of metadata.warnings) console.warn(id, warning)
  console.log(
    id,
    metadata.name,
    `${stats.triangles} triangles, ${stats.materials} materials, ${glb.length} bytes`
  )
  return glb.length
}

async function run(ids) {
  // Use the original local scans and the standalone building catalogue.
  // The walk's Vite config prepares unrelated assets and proxies API requests.
  const app = await createServer({
    root: client,
    configFile: false,
    envFile: false,
    appType: 'custom',
    cacheDir: '.vite/building-export',
    optimizeDeps: { entries: ['src/export/export.ts'] },
    server: {
      middlewareMode: true,
      cors: false,
      hmr: false,
      ws: false,
      watch: null,
      fs: { allow: [client, path.resolve(client, '../shared'), path.resolve(client, '../node_modules')] },
    },
  })
  // Let the OS pick a free loopback port and accept only our isolated page.
  const token = randomUUID()
  const server = createHttpServer((req, res) => {
    if (req.headers['x-camwalk-export'] !== token) return res.writeHead(403).end()
    if (req.url !== '/') return app.middlewares(req, res)
    res.writeHead(200, {
      'Content-Type': 'text/html',
      'Content-Security-Policy': "default-src 'self' blob: data:",
    })
    res.end('<!doctype html><title>CamWalk building export</title><link rel="icon" href="data:,">')
  })
  try {
    await once(server.listen(0, '127.0.0.1'), 'listening')
    const browser = await chromium.launch({ channel: 'chrome', headless: true })
    try {
      const page = await browser.newPage({ extraHTTPHeaders: { 'x-camwalk-export': token } })
      await page.goto('http://127.0.0.1:' + server.address().port)
      const checkOnly = ids === null
      if (checkOnly) {
        ids = await page.evaluate(async () => {
          const { buildingDetails } = await import('/src/three/blocks/index.ts')
          await buildingDetails.loadAll()
          return [...buildingDetails.values()].map((model) => model.id).sort()
        })
        if (!ids.length) throw new Error('No bespoke buildings found')
      }
      let bytes = 0
      for (const [i, id] of ids.entries()) {
        // Release decoded images and canvases periodically on long runs.
        if (i && i % 30 === 0) await page.reload()
        console.log('Exporting', id)
        bytes += await processBuilding(page, id, checkOnly)
      }
      console.log('Validated', ids.length, 'buildings,', bytes, 'bytes')
      if (!checkOnly) console.log('Saved to', folder)
    } finally {
      await browser.close()
    }
  } finally {
    server.close()
    await app.close()
  }
}

const args = process.argv.slice(2).filter((arg) => arg !== '--material-colors')
try {
  if (args.length === 1 && ['-h', '--help'].includes(args[0])) console.log(help)
  else await run(selection(args))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
