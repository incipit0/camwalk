import { createHash, randomUUID } from 'node:crypto'
import { statSync } from 'node:fs'
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises'
import { join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { normalizePath, type Plugin } from 'vite'
import { roomBands } from './roomBand'
import { carveMarble, xuAtlas, xuPhoto } from './src/three/xuMarble'
import { pembrokeCrop, pembrokeSourceHeight, pembrokeSourceWidth } from './src/three/pembrokeCrop'
import { foreground, outdoor, photoCrops, photoSizes, roomExposures, skyline } from './src/three/textureURL'
import { encodeSky, scaleEnvironment, toneWindow } from './windowTone'

const root = fileURLToPath(new URL('.', import.meta.url))
const cache = join(root, '.vite/scene')
const panorama = '/panoramas/cambridge.jpg'
const layerTile = '/atlas/6.webp'
// The welcome and lobby CSS anchor the same courtyard at 74% / 47%.
// Only 1/1.86 of its width and 1/1.7 of its height can be on screen.
// Trim around that anchor, retaining full resolution and a gutter on every side.
const backdrop = { left: 2368, top: 752, width: 4992, height: 2496 }
const compactWidth = backdrop.width / 2
const webp = { quality: 92, smartSubsample: true }
// At quality 95 the gatehouse crop exceeds the original JPEG and the
// build keeps the full image, including 6 MB of unused borders across mip levels.
const gatehouse = '/chapel/porters.jpg'
const projectedWebp = (source: string) => ({ ...webp, quality: source === gatehouse ? 94 : 95 })
// These scans cover the opening view and the first turn on King's Parade.
// Keep their full data maps. Only the two foreground colours need an
// intermediate image while the full scans are on their way.
const openingScans = new Set(['asphalt', 'brick', 'cobble', 'flags', 'grass', 'pavement', 'stone'])
const dataPreview = { edge: 256, kernel: sharp.kernel.linear, webp: { lossless: true } }
const photoPreview = { edge: 384, kernel: sharp.kernel.lanczos3, webp: { ...webp, quality: 88 } }
const frontagePreview = { ...photoPreview, edge: 768 }
const diffusePreview = { ...photoPreview, edge: 512 }
const isOutdoor = (source: string) => source === outdoor.environment || source === outdoor.sky

// Trim only after tone mapping or resizing. A visible texel then covers
// exactly the same angle as in the original full panorama.
function trimRoom(image: sharp.Sharp, source: string, width: number, height: number) {
  const band = roomBands[source]
  if (!band) return
  if (width !== band.width || height !== band.height + 2 * band.top)
    throw new Error('Update the window panorama crop before changing the resolution of ' + source)
  image.extract(band)
}

async function encode(source: string, input: Buffer, welcomeWidth: number) {
  if (source === panorama) {
    const image = sharp(input)
    const { width, height } = await image.metadata()
    if (width !== pembrokeSourceWidth || height !== pembrokeSourceHeight)
      throw new Error('Update the Pembroke panorama measurements before changing its resolution')
    if (welcomeWidth) return image.extract(backdrop).resize(welcomeWidth).webp(webp).toBuffer()
    return image.extract(pembrokeCrop).webp({ lossless: true }).toBuffer()
  }
  if (roomExposures[source] || isOutdoor(source)) {
    const { data, width, height } =
      source === outdoor.environment
        ? scaleEnvironment(input, outdoor.range)
        : source === outdoor.sky
          ? encodeSky(input, outdoor.skyKnee)
          : toneWindow(input, roomExposures[source])
    const image = sharp(data, { raw: { width, height, channels: 3 } })
    trimRoom(image, source, width, height)
    return image.webp(isOutdoor(source) ? { lossless: true } : webp).toBuffer()
  }
  const image = sharp(input)
  if (source === xuPhoto) {
    // Match the browser's clamped RGBA processing once, off the walking path.
    const pixels = await image.extract(xuAtlas).ensureAlpha().raw().toBuffer()
    carveMarble(new Uint8ClampedArray(pixels.buffer, pixels.byteOffset, pixels.length))
    const { width, height } = xuAtlas
    return sharp(pixels, { raw: { width, height, channels: 4 } })
      .webp(projectedWebp(source))
      .toBuffer()
  }
  const crop = photoCrops[source]
  if (crop) {
    const { width, height } = await image.metadata()
    if (width !== crop.sourceWidth || height !== crop.sourceHeight)
      throw new Error('Update the photo crop before changing the resolution of ' + source)
    return image.extract(crop.rect).webp(projectedWebp(source)).toBuffer()
  }
  const size = photoSizes[source]
  if (size) {
    image.resize(...size, { fit: 'fill' })
    trimRoom(image, source, ...size)
  }
  return image.webp(webp).toBuffer()
}

async function prepare(source: string, welcomeWidth = 0) {
  const input = await readFile(join(root, 'public', source))
  // Bump the recipe version for changes to the exposure curve or resampling.
  const recipe = [
    1,
    sharp.versions,
    isOutdoor(source) ? outdoor : source === xuPhoto || photoCrops[source] ? projectedWebp(source) : webp,
    photoSizes[source],
    roomExposures[source],
    // Version the engraving independently from the other textures.
    source === xuPhoto
      ? [1, xuAtlas]
      : (roomBands[source] ??
        photoCrops[source] ??
        (source === panorama && [
          welcomeWidth ? { ...backdrop, welcomeWidth } : pembrokeCrop,
          pembrokeSourceWidth,
          pembrokeSourceHeight,
        ])),
  ]
  const prefix = welcomeWidth ? 'welcome-' : isOutdoor(source) ? 'scene-outdoor-' : 'scene-'
  const { file, bytes } = await cachedTexture(source, input, prefix, recipe, () =>
    encode(source, input, welcomeWidth)
  )
  // A replacement original may already be smaller. Only apply the UV
  // transform in the client if we actually serve a cropped image.
  if ((source.endsWith('-diff.jpg') || photoCrops[source]) && bytes >= input.length) return
  return file
}

async function preparePreview(source: string, path: string) {
  const interior = source.startsWith('/materials/') && photoSizes[source]
  const scan = source.startsWith('/materials/') && !interior
  const input = await readFile(path)
  if (roomExposures[source]) {
    // A browser image decoder cannot load the original Radiance file.
    // Keep the prepared exposure and crop in a small failure-only JPEG.
    const edge = frontagePreview.edge
    const quality = 85
    const { file } = await cachedTexture(
      source,
      input,
      'standby-',
      [1, sharp.versions, edge, quality],
      () => sharp(input).resize(edge).jpeg({ quality }).toBuffer(),
      'jpg'
    )
    return file
  }
  // Check even small skyline photographs for savings. Their first image
  // is requested before the city is assembled, alongside the foreground.
  if (!scan && input.length <= 100_000 && !Object.values(skyline).includes(source)) return
  // The gate crop needs only 640 px to match the original 768 px preview density.
  const opening =
    source === gatehouse && path.endsWith('.webp') ? { ...frontagePreview, edge: 640 } : frontagePreview
  const options = scan
    ? source.endsWith('-diff.jpg')
      ? diffusePreview
      : dataPreview
    : interior || foreground.has(source)
      ? opening
      : photoPreview
  const { edge, kernel, webp } = options
  // Normal components and roughness are linear data. Ignore embedded colour
  // profiles and avoid the chroma subsampling of lossy WebP on these maps.
  const { file, bytes } = await cachedTexture(source, input, 'preview-', [1, sharp.versions, options], () =>
    sharp(input, { ignoreIcc: options === dataPreview })
      .resize(edge, edge, { fit: 'inside', withoutEnlargement: true, kernel })
      .webp(webp)
      .toBuffer()
  )
  if (bytes < input.length * (scan ? 1 : 0.75)) return file
}

async function cachedTexture(
  source: string,
  input: Buffer,
  prefix: string,
  recipe: unknown[],
  render: () => Promise<Buffer>,
  extension: 'webp' | 'jpg' = 'webp'
) {
  const key = createHash('sha256').update(input).update(JSON.stringify(recipe)).digest('hex').slice(0, 16)
  const file = prefix + parse(source).name + '-' + key + '.' + extension
  const path = join(cache, file)
  let bytes = statSync(path, { throwIfNoEntry: false })?.size
  if (!bytes) {
    const output = await render()
    const temp = path + '.' + randomUUID()
    await writeFile(temp, output)
    await rename(temp, path)
    bytes = output.length
  }
  return { file, bytes }
}

export function sceneTextures(): Plugin {
  const assets = new Map<string, string>()
  const inputs: string[] = []
  let welcomeURL: string
  let compactURL: string
  let layerURL: string
  return {
    name: 'camwalk-scene-textures',
    async config(_, { command }) {
      await mkdir(cache, { recursive: true })
      const materials = await readdir(join(root, 'public/materials'))
      const sources = [
        panorama,
        outdoor.environment,
        outdoor.sky,
        xuPhoto,
        ...Object.keys(photoCrops),
        ...Object.keys(photoSizes),
        ...Object.keys(roomExposures),
        ...materials.filter((f) => f.endsWith('-diff.jpg')).map((f) => '/materials/' + f),
      ].sort()
      const previewSources = [
        ...Object.keys(roomExposures),
        ...foreground,
        ...Object.values(skyline),
        ...Object.keys(photoSizes).filter((f) => f.startsWith('/materials/')),
        ...materials
          .filter((f) => /-(diff|normal|rough)\.jpg$/.test(f) && !openingScans.has(f.split('-')[0]))
          .map((f) => '/materials/' + f),
        '/market-photo/1-3.webp',
        '/memorials/hitcham.jpg',
        '/memorials/marlowe.jpg',
        '/senate/shop.jpg',
        '/senate/trinity.jpg',
        // Across the Cam these elevations can enter a reflection long
        // before the player turns towards them or gets close to the bank.
        ...['lodge', 'essex', 'tower', 'bridge', 'range'].map((name) => '/queens/' + name + '.jpg'),
        // No. 5 already has a narrow crop. Nos. 4, 6 and 7 are in foreground.
        ...[2, 3, 9, 10, 11, 12, 13].map((n) => '/parade-photo/' + n + '.jpg'),
      ]
      for (const folder of [
        'benet',
        'free-school-lane',
        'market-hill',
        'trinity',
        'sidney-north',
        'sidney-south',
        'sidney-college',
      ]) {
        const files = await readdir(join(root, 'public', folder))
        for (const file of files) {
          // Both window shaders sample 99 directly. Keep the first view of
          // the optician's small display crops in 59 at full resolution too.
          if (folder === 'sidney-south' && (file === '99.jpg' || file === '59.jpg')) continue
          if (file.endsWith('.jpg')) previewSources.push('/' + folder + '/' + file)
        }
      }
      for (const source of new Set([...sources, ...previewSources, layerTile]))
        inputs.push(normalizePath(join(root, 'public', source)))
      // Bound the number of 8K images decoded concurrently, including on CI.
      const urls: Record<string, string> = {}
      const add = (file: string) => {
        const url = (command === 'serve' ? '/.vite/scene/' : '/assets/') + file
        assets.set(url, join(cache, file))
        return url
      }
      welcomeURL = add((await prepare(panorama, backdrop.width))!)
      compactURL = add((await prepare(panorama, compactWidth))!)
      // Opening the map shows an 81px layer button. Fetch the survey tile
      // at its original size only when the player chooses the aerial layer.
      const sample = await preparePreview(layerTile, join(root, 'public', layerTile))
      layerURL = sample ? add(sample) : layerTile
      // The first frame can beat the full PBR scans by many seconds. Keep a
      // tiny version of each real surface in the walk bundle for that interval.
      const previews: Record<string, string> = {}
      for (const file of materials.filter((f) => f.endsWith('-diff.jpg'))) {
        const pixels = await sharp(join(root, 'public/materials', file))
          .resize(16, 16, { fit: 'fill' })
          .toColourspace('srgb')
          .ensureAlpha()
          .raw()
          .toBuffer()
        previews['/materials/' + file] = pixels.toString('base64')
      }
      for (let i = 0; i < sources.length; i += 2) {
        const files = await Promise.all(sources.slice(i, i + 2).map((source) => prepare(source)))
        files.forEach((file, j) => {
          if (!file) return
          urls[sources[i + j]] = add(file)
        })
      }
      // Resize exactly the image we will serve, including any UV crop.
      const previewURLs: Record<string, string> = {}
      for (const source of previewSources.sort()) {
        const path = assets.get(urls[source]) ?? join(root, 'public', source)
        const file = await preparePreview(source, path)
        if (file) previewURLs[source] = add(file)
      }
      return {
        define: {
          __CAMWALK_TEXTURES__: JSON.stringify(urls),
          __CAMWALK_PREVIEW_URLS__: JSON.stringify(previewURLs),
          __CAMWALK_SCAN_PREVIEWS__: JSON.stringify(previews),
        },
      }
    },
    transformIndexHtml() {
      // Keep the original field of view as the window changes shape. The
      // separate in-world Pembroke crop never needs to load on the landing page.
      const ratio = backdrop.height / pembrokeSourceHeight
      // In a short embed the backdrop's minimum height can exceed the viewport.
      const size = `max(100%, ${170 * ratio}vh, ${93 * ratio}vw)`
      const view = (url: string) => `#root{--college-view:url("${url}") 74% 47% / auto ${size} no-repeat}`
      // At 1920 × 1080 physical pixels the image is at most 2238 × 1119.
      // Select the smaller file only when it still covers every device pixel.
      const compact = [1, 1.25, 1.5, 2]
        .map(
          (dpr) =>
            `(max-resolution:${dpr}dppx) and (max-width:${1920 / dpr}px) and (max-height:${1080 / dpr}px)`
        )
        .join(',')
      return [
        {
          tag: 'style',
          children: `:root{--aerial-sample:url("${layerURL}")}${view(welcomeURL)}@media ${compact}{${view(compactURL)}}`,
        },
      ]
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
