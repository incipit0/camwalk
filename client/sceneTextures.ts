import { createHash, randomUUID } from 'node:crypto'
import { statSync } from 'node:fs'
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises'
import { join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { normalizePath, type Plugin } from 'vite'
import { pembrokeCrop, pembrokeSourceHeight, pembrokeSourceWidth } from './src/three/pembrokeCrop'
import { photoSizes, roomExposures } from './src/three/textureURL'
import { toneWindow } from './windowTone'

const root = fileURLToPath(new URL('.', import.meta.url))
const cache = join(root, '.vite/scene')
const panorama = '/panoramas/cambridge.jpg'
const webp = { quality: 92, smartSubsample: true }

async function encode(source: string, input: Buffer) {
  if (source === panorama) {
    const image = sharp(input)
    const { width, height } = await image.metadata()
    if (width !== pembrokeSourceWidth || height !== pembrokeSourceHeight)
      throw new Error('Update the Pembroke panorama measurements before changing its resolution')
    return image.extract(pembrokeCrop).webp({ lossless: true }).toBuffer()
  }
  if (roomExposures[source]) {
    const { data, width, height } = toneWindow(input, roomExposures[source])
    return sharp(data, { raw: { width, height, channels: 3 } })
      .webp(webp)
      .toBuffer()
  }
  const image = sharp(input)
  const size = photoSizes[source]
  if (size) image.resize(...size, { fit: 'fill' })
  return image.webp(webp).toBuffer()
}

async function prepare(source: string) {
  const input = await readFile(join(root, 'public', source))
  // Bump the recipe version for changes to the exposure curve or resampling.
  const recipe = [
    1,
    sharp.versions,
    webp,
    photoSizes[source],
    roomExposures[source],
    source === panorama && [pembrokeCrop, pembrokeSourceWidth, pembrokeSourceHeight],
  ]
  const key = createHash('sha256').update(input).update(JSON.stringify(recipe)).digest('hex').slice(0, 16)
  const file = 'scene-' + parse(source).name + '-' + key + '.webp'
  const path = join(cache, file)
  let bytes = statSync(path, { throwIfNoEntry: false })?.size
  if (!bytes) {
    const output = await encode(source, input)
    const temp = path + '.' + randomUUID()
    await writeFile(temp, output)
    await rename(temp, path)
    bytes = output.length
  }
  // Some of the smaller diffuse maps are already well compressed.
  if (source.endsWith('-diff.jpg') && bytes >= input.length) return
  return file
}

export function sceneTextures(): Plugin {
  const assets = new Map<string, string>()
  const inputs: string[] = []
  return {
    name: 'camwalk-scene-textures',
    async config(_, { command }) {
      await mkdir(cache, { recursive: true })
      const materials = await readdir(join(root, 'public/materials'))
      const sources = [
        panorama,
        ...Object.keys(photoSizes),
        ...Object.keys(roomExposures),
        ...materials.filter((f) => f.endsWith('-diff.jpg')).map((f) => '/materials/' + f),
      ].sort()
      for (const source of sources) inputs.push(normalizePath(join(root, 'public', source)))
      // Bound the number of 8K images decoded concurrently, including on CI.
      const urls: Record<string, string> = {}
      for (let i = 0; i < sources.length; i += 2) {
        const files = await Promise.all(sources.slice(i, i + 2).map(prepare))
        files.forEach((file, j) => {
          if (!file) return
          const url = (command === 'serve' ? '/.vite/scene/' : '/assets/') + file
          urls[sources[i + j]] = url
          assets.set(url, join(cache, file))
        })
      }
      return { define: { __CAMWALK_TEXTURES__: JSON.stringify(urls) } }
    },
    configResolved(config) {
      // A normal page reload would reuse the old URL after a photo is
      // replaced. These inputs determine the configured texture URLs.
      if (config.command === 'serve') config.configFileDependencies.push(...inputs)
    },
    async generateBundle() {
      for (const [url, path] of assets)
        this.emitFile({ type: 'asset', fileName: url.slice(1), source: await readFile(path) })
    },
  }
}
