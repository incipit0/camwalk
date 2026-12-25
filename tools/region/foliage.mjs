// Compose the seamless `foliage` surface behind hedges and shrubs from the CC0
// branch photograph in client/public/vegetation. Run from the repository root:
//   node tools/region/foliage.mjs
import sharp from 'sharp'

const size = 1024 // Pixels across 1.2 m, about 1.2 mm each.
const layers = 8,
  perLayer = 120
const out = 'client/public/materials/foliage-'

// Fixed numbers keep the files the same on every run.
let seed = 7
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const encode = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055)

// Leaves come out 4 to 6 cm long.
const branch = await sharp('client/public/vegetation/vegetation_tree_branch_30.png')
  .resize({ width: 96 })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })
const { width: w, height: h } = branch.info
const light = new Float32Array(size * size * 3).fill(0.012),
  tilt = new Float32Array(size * size * 2),
  grain = new Float32Array(size * size)

/** Visit each opaque pixel of one turned branch, wrapped round the edges. */
function stamp(x, y, turn, scale, visit) {
  const c = Math.cos(turn) / scale,
    s = Math.sin(turn) / scale,
    reach = Math.ceil((Math.hypot(w, h) * scale) / 2)
  for (let j = -reach; j <= reach; j++)
    for (let i = -reach; i <= reach; i++) {
      const u = Math.round(i * c + j * s + w / 2),
        v = Math.round(j * c - i * s + h / 2)
      if (u < 0 || v < 0 || u >= w || v >= h) continue
      const p = (v * w + u) * 4
      if (branch.data[p + 3] < 128) continue
      visit(((((y + j) % size) + size) % size) * size + ((((x + i) % size) + size) % size), p)
    }
}
for (let layer = 0; layer < layers; layer++)
  for (let n = 0; n < perLayer; n++) {
    const x = Math.floor(random() * size),
      y = Math.floor(random() * size),
      turn = random() * Math.PI * 2,
      scale = 0.82 + random() * 0.36,
      // Leaves near the surface catch more light.
      glow = (0.12 + 0.88 * (layer / (layers - 1)) ** 1.5) * (0.75 + random() * 0.5),
      warm = random(),
      lean = [random() - 0.5, random() - 0.5]
    // Each branch shades the leaves just below it.
    const shaded = new Set()
    stamp(x + 2, y + 4, turn, scale * 1.03, (at) => shaded.add(at))
    for (const at of shaded) for (let c = 0; c < 3; c++) light[at * 3 + c] *= 0.45
    stamp(x, y, turn, scale, (at, p) => {
      const rgb = [0, 1, 2].map((c) => linear(branch.data[p + c] / 255)),
        grey = 0.24 * rgb[0] + 0.69 * rgb[1] + 0.07 * rgb[2]
      // Take out most of the green, so that a tint sets the colour.
      const tone = [0.96 + 0.12 * warm, 1, 0.9 - 0.14 * warm]
      for (let c = 0; c < 3; c++) light[at * 3 + c] = glow * tone[c] * (0.82 * grey + 0.18 * rgb[c])
      tilt[at * 2] = lean[0]
      tilt[at * 2 + 1] = lean[1]
      grain[at] = grey
    })
  }

const diff = Buffer.alloc(size * size * 3),
  normal = Buffer.alloc(size * size * 3)
let mean = 0
for (const v of light) mean += v / light.length
const gain = 0.17 / mean
for (let i = 0; i < light.length; i++) diff[i] = Math.round(encode(light[i] * gain))
for (let y = 0; y < size; y++)
  for (let x = 0; x < size; x++) {
    const at = y * size + x,
      // The veins stand out of each leaf.
      du = grain[y * size + ((x + 1) % size)] - grain[y * size + ((x + size - 1) % size)],
      dv = grain[((y + 1) % size) * size + x] - grain[((y + size - 1) % size) * size + x]
    const clamp = (v) => Math.max(-0.35, Math.min(0.35, v * 1.5))
    const n = [tilt[at * 2] - clamp(du), tilt[at * 2 + 1] + clamp(dv), 1],
      d = Math.hypot(...n)
    n.forEach((v, c) => (normal[at * 3 + c] = Math.round(127.5 + (127.5 * v) / d)))
  }
const raw = { raw: { width: size, height: size, channels: 3 } }
await sharp(diff, raw)
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(out + 'diff.jpg')
await sharp(normal, raw)
  .resize(size / 2)
  .jpeg({ quality: 84, chromaSubsampling: '4:4:4', mozjpeg: true })
  .toFile(out + 'normal.jpg')
await sharp({ create: { width: 8, height: 8, channels: 3, background: '#dcdcdc' } })
  .greyscale()
  .jpeg()
  .toFile(out + 'rough.jpg')
