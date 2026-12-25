// Match Neighbourhood's distance filter before any renderer frustum culling.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const regionalSites = [
  ['King’s Parade', 5, -10],
  ['Castle Street', -165, -745],
  ['Station Square', 1334, 1076],
  ['Mill Road', 1452, 501],
  ['Cambridge Leisure Park', 1295, 1522],
  ['Eddington', -2050, -1596],
]
const coreSites = [
  ['King’s Parade', 5, -10],
  ['Market Square', 95, -146],
  ['Trinity Street', 29.64, -355.09],
  ['Sidney Street', 163.36, -344.02],
  ['Trumpington Street', 10.9, 124.95],
  ['Downing Street', 264.15, 109.36],
]
const { values } = parseArgs({
  options: { core: { type: 'boolean' }, compare: { type: 'string' }, at: { type: 'string', multiple: true } },
})
const sites = values.core ? coreSites : regionalSites
// Retain the fixed controls when measuring a contributor's own street.
for (const pos of new Set(values.at)) {
  const pair = pos.split(',')
  assert(
    pair.length === 2 && pair.every((s) => s.trim() && Number.isFinite(Number(s))),
    'Use --at=X,Z in local metres'
  )
  const [x, z] = pair.map(Number)
  sites.push([pos, x, z])
}
const treeFields = ['trees', 'treeMeshes', 'treeTriangles']
const layer = values.core ? 'core' : 'region'
const baseline = values.compare === undefined ? undefined : JSON.parse(await readFile(values.compare, 'utf8'))
if (baseline !== undefined) {
  assert.equal(baseline?.version, 1, 'Incompatible geometry report')
  assert.equal(baseline.layer ?? 'region', layer, 'Different geometry layers')
  assert.deepEqual(
    baseline.rows.map(({ name, x, z }) => [name, x, z]),
    sites,
    'Different benchmark sites'
  )
  for (const row of baseline.rows) {
    // Reports from before the trees were counted lack their columns.
    for (const field of [
      'chunks',
      'meshes',
      'instances',
      'triangles',
      ...(row.trees === undefined ? [] : treeFields),
    ]) {
      assert(Number.isSafeInteger(row[field]) && row[field] >= 0, `Invalid ${field} at ${row.name}`)
    }
    assert(row.triangles > 0, `Empty baseline at ${row.name}`)
  }
}

async function measure({ layer, sites }) {
  const { buildingDetails } = await import('/src/three/blocks/index.ts')
  await buildingDetails.loadAll()
  const districts =
    layer === 'core'
      ? (await import('/src/three/Architecture.ts')).districts
      : (await import('/src/three/Region.ts')).regionalDistricts
  const { build, disposeGroup } = await import('/src/three/kit.ts')
  // Trees stream by themselves in both layers, so they have separate columns.
  const { garden, treeMaps } = await import('/src/three/Trees.tsx')
  const { WoodLoader } = await import('/src/three/usePhoto.ts')
  const grove = garden(await Promise.all(treeMaps.map((url) => new WoodLoader().loadAsync(url))))
  function planted(x, z) {
    grove.cull(x, z)
    const total = { trees: 0, treeMeshes: 0, treeTriangles: 0 }
    for (const mesh of grove.group.children) {
      if (!mesh.visible) continue
      total.trees += mesh.userData.trees ?? 0
      if (!mesh.count) continue
      const { index, attributes } = mesh.geometry
      const buffers = [...Object.values(attributes), mesh.instanceMatrix, mesh.instanceColor]
      if (!buffers.every((buffer) => buffer.array.every(Number.isFinite)))
        throw Error('Non-finite tree at ' + x + ', ' + z)
      total.treeMeshes++
      total.treeTriangles += ((index ?? attributes.position).count / 3) * mesh.count
    }
    return total
  }
  return sites.map(([name, x, z]) => {
    const chunks = districts.filter((chunk) =>
      layer === 'core' ? Math.hypot(chunk.x - x, chunk.z - z) < 285 : chunk.near(x, z)
    )
    let meshes = 0,
      instances = 0,
      triangles = 0
    for (const chunk of chunks) {
      const group = build(chunk.paint)
      try {
        group.traverse((mesh) => {
          if (!mesh.isMesh) return
          const { index, attributes } = mesh.geometry
          const copies = mesh.isInstancedMesh ? mesh.count : 1
          const count = (index ?? attributes.position).count
          const location = name + ' / ' + chunk.key
          if (!Number.isSafeInteger(copies) || copies < 1 || !count || count % 3)
            throw Error('Invalid triangle count at ' + location)
          for (const buffer of [...Object.values(attributes), mesh.instanceMatrix, mesh.instanceColor]) {
            if (buffer && !buffer.array.every(Number.isFinite))
              throw Error('Non-finite attribute at ' + location)
          }
          mesh.updateMatrix()
          if (!mesh.matrix.elements.every(Number.isFinite)) throw Error('Non-finite transform at ' + location)
          meshes++
          if (mesh.isInstancedMesh) instances += copies
          triangles += (count / 3) * copies
        })
      } finally {
        disposeGroup(group)
      }
    }
    if (!triangles) throw Error('Empty ' + layer + ' scene at ' + name)
    return { name, x, z, chunks: chunks.length, meshes, instances, triangles, ...planted(x, z) }
  })
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const commit = git('rev-parse', 'HEAD')
const dirty = !!git('status', '--porcelain', '--', 'client', 'shared')
const app = await createServer({
  root: path.resolve('client'),
  cacheDir: path.resolve('client/node_modules/.vite-geometry'),
  server: { host: '127.0.0.1', port: 5199, strictPort: false, hmr: false, watch: null, open: false },
})
try {
  await app.listen()
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  try {
    const page = await browser.newPage()
    // Give dynamic imports a local origin without starting the app or joining a room.
    await page.route('**/geometry.html', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Geometry</title>' })
    )
    await page.goto(app.resolvedUrls.local[0] + 'geometry.html')
    const rows = await page.evaluate(measure, { layer, sites })
    const dir = 'test-results/geometry'
    const file = path.join(dir, new Date().toISOString().replaceAll(':', '-') + '.json')
    await mkdir(dir, { recursive: true })
    await writeFile(file, JSON.stringify({ version: 1, layer, commit, dirty, rows }, null, 2) + '\n', {
      flag: 'wx',
    })
    console.table(rows)
    if (baseline) {
      console.log('Changes since', baseline.commit, baseline.dirty ? '(local changes)' : '')
      console.table(
        rows.map(({ name, chunks, meshes, instances, triangles, ...grove }, i) => {
          const prev = baseline.rows[i]
          return {
            name,
            chunks: chunks - prev.chunks,
            meshes: meshes - prev.meshes,
            'meshes %': prev.meshes ? ((meshes / prev.meshes - 1) * 100).toFixed(2) : '–',
            instances: instances - prev.instances,
            triangles: triangles - prev.triangles,
            'triangles %': ((triangles / prev.triangles - 1) * 100).toFixed(2),
            ...(prev.trees !== undefined &&
              Object.fromEntries(treeFields.map((field) => [field, grove[field] - prev[field]]))),
          }
        })
      )
    }
    console.log(commit, dirty ? '(local changes)' : '', file)
  } finally {
    await browser.close()
  }
} finally {
  await app.close()
}
