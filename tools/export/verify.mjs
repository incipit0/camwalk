// node tools/export/verify.mjs [directory | file.glb ...]
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { tsImport } from 'tsx/esm/api'
import { validateBuilding } from './validate.mjs'

const args = process.argv.slice(2)
const folder = fileURLToPath(new URL('../../test-results/building-export/', import.meta.url))
const files = []
for (const input of args.length ? args : [folder]) {
  if (input.endsWith('.glb')) files.push(input)
  else {
    const names = (await readdir(input)).filter((name) => name.endsWith('.glb'))
    assert(names.length, 'No exported buildings in ' + input)
    files.push(...names.map((name) => path.join(input, name)))
  }
}

// Independently recover the placement from the source footprint, including split relation IDs.
const { city, project } = await tsImport('../../client/src/geo/index.ts', import.meta.url)
const { region } = await tsImport('../../client/src/geo/region.ts', import.meta.url)
const { foundationLevel } = await tsImport('../../client/src/three/foundations.ts', import.meta.url)
const layers = { core: city, region }
const rows = []
for (const file of files) {
  const info = JSON.parse(await readFile(file.slice(0, -4) + '.json', 'utf8'))
  assert.equal(info.id, path.basename(file, '.glb'), 'Unexpected building ID for ' + file)
  const stats = validateBuilding(await readFile(file), info)
  assert.deepEqual(stats, info.stats, 'Incorrect GLB counts for ' + file)
  assert.deepEqual(info.projection, city.projection, 'Incorrect projection for ' + file)
  const projected = project(info.location.lat, info.location.lon)
  const site = layers[info.layer].buildings.find(({ id }) => id === info.id)
  assert(site, 'Unknown footprint for ' + file)
  assert(Math.abs(info.origin[1] - foundationLevel(site)) < 0.001, 'Incorrect foundation height for ' + file)
  for (const i of [0, 1]) {
    const coordinates = site.points.map((p) => p[i])
    const centre = (Math.min(...coordinates) + Math.max(...coordinates)) / 2
    assert(Math.abs(centre - info.origin[i * 2]) < 0.001, 'Incorrect map origin for ' + file)
    assert(Math.abs(centre - projected[i]) < 0.001, 'Incorrect geographic location for ' + file)
  }
  rows.push({ id: info.id, layer: info.layer, ...stats })
}
console.table(rows)
