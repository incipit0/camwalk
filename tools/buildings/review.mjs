// Assemble a local HTML file. No dev server, tile service, or game bundle needed.
import { readFile, readdir, writeFile } from 'node:fs/promises'
import ts from 'typescript'

const read = (file) => readFile(new URL(file, import.meta.url), 'utf8')
const [template, catalogue, search, previews] = await Promise.all([
  read('review.html'),
  read('../../test-results/buildings.json'),
  read('search.ts'),
  readdir(new URL('../../client/public/atlas/views/', import.meta.url)),
])
const { outputText } = ts.transpileModule(search, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
})
const data = JSON.parse(catalogue)
const files = new Set(previews)
const localBlocks = new Set(
  await readdir(new URL('../../test-results/blocks/', import.meta.url)).catch((error) => {
    if (error.code === 'ENOENT') return []
    throw error
  })
)
for (const b of data.buildings) {
  // Match client/src/geo/previews.ts. A missing preview must not substitute another entrance.
  const filename = b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.webp'
  if (b.model && b.regional && localBlocks.has(b.id + '.webp')) b.preview = 'blocks/' + b.id + '.webp'
  if (b.model && !b.regional && files.has(filename)) b.preview = '../client/public/atlas/views/' + filename
  for (const approach of b.approaches) {
    const path = approach.image.split('/').pop()
    if (files.has(path)) approach.preview = '../client/public/atlas/views/' + path
  }
  if (b.survey?.roof) delete b.survey.roof.offsetsDmBase64
}
const html = template
  .replace('/* SEARCH */', () => outputText)
  .replace('/* CATALOGUE */', () => JSON.stringify(data).replaceAll('<', '\\u003c'))
await writeFile(new URL('../../test-results/buildings.html', import.meta.url), html)
console.log('Open test-results/buildings.html to review the footprints and street previews.')
