import * as T from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city, type Vec2 } from '../geo'
import { xuGardenSite, xuZhimo as stone } from '../geo/xuZhimo'
import type { Kit } from './kit'
import { coursing } from './Stonework'
import { bridgeSection } from './bridgeProfile'
import { rng } from '../art/pixel'

// The centre and widths are estimates fitted to OSM way 1053163073 and
// the planting plan. The poetry walk divides the two halves of the island.
// https://howardguest.co.uk/xu-zhimo-garden/
// https://www.thepaper.cn/newsDetail_forward_15973360
const [cx, cz] = xuGardenSite.view
const island = 2.01
const level = -0.016
const gravel = 'xuGravel:#dfb988'
type Point = [number, number, number]

function local(u: number, v: number): Vec2 {
  const c = Math.cos(stone.yaw),
    s = Math.sin(stone.yaw)
  return [stone.view[0] + u * c + v * s, stone.view[1] - u * s + v * c]
}

function patch(k: Kit, points: Vec2[], material = gravel) {
  const shape = points.map(([x, z]) => new T.Vector2(x, z))
  const vertices = points.map(([x, z]): Point => [x, level, z])
  for (const [a, b, c] of T.ShapeUtils.triangulateShape(shape, []))
    k.tri(vertices[a], vertices[c], vertices[b], material)
}

function arc(i: number, radius = 3.31): Vec2 {
  const a = (Math.PI * (i % 96)) / 48
  return [cx + radius * Math.cos(a), cz + radius * Math.sin(a)]
}

function bend(a: Vec2, b: Vec2, c: Vec2, d: Vec2, steps = 18) {
  const v = (p: Vec2) => new T.Vector2(...p)
  return new T.CubicBezierCurve(v(a), v(b), v(c), v(d)).getPoints(steps).map((p) => p.toArray())
}

// The final half-metre of each edge turns tangent to the ring. Fill to the
// actual ring vertices so there are no overlapping surfaces at either elbow.
function branch(k: Kit, i: number, a: Vec2[], b: Vec2[], c: Vec2[]) {
  function edge(j: number) {
    const side = j === 0 ? -1 : 1
    const entry = i + side * 3,
      exit = i + side * 5
    const p = arc(entry, 3.81),
      end = arc(exit)
    const angle = (Math.PI * exit) / 48
    const tangent: Vec2 = [end[0] + side * 0.269 * Math.sin(angle), end[1] - side * 0.269 * Math.cos(angle)]
    return [...bend(a[j], b[j], c[j], p).slice(0, -1), ...bend(p, arc(entry, 3.53), tangent, end, 9)]
  }
  const left = edge(0),
    right = edge(1).reverse()
  patch(k, [...left, ...Array.from({ length: 9 }, (_, j) => arc(i + j - 4)), ...right, ...a.slice(2)])
  return [left, right]
}

// The inscription faces north-northeast. Align the uneven courses with
// the stone, leaving a grass pocket for the plaque on the right.
function apron(k: Kit) {
  const rand = rng(1981)
  const tints = ['#a3a19b', '#c3beb1', '#b3b1aa', '#958e7d', '#bbb7ab']
  for (const [start, end, right, count] of [
    [-0.65, -0.18, 1.06, 8],
    [-0.18, 1.48, 3.16, 29],
  ]) {
    patch(
      k,
      [local(-1.14, start), local(-1.14, end), local(right, end), local(right, start)],
      'aggregate:#686049'
    )
    for (let row = 0; row < count; row++) {
      const z = start + ((end - start) * row) / count
      for (let x = -1.14; x < right; ) {
        let w = (x === -1.14 && row % 2 === 0 ? 0.11 : 0.228) + rand(0.154)
        if (right - x - w < 0.11) w = right - x
        // Individual riven corners dip into the silt between thin setts.
        const tone = 'aggregate:' + tints[Math.floor(rand(tints.length))]
        const high = -0.007 + rand(0.004)
        const corner = (side: number, edge: number): Point => {
          const u = x + (side ? w : 0) + (side ? -1 : 1) * (0.003 + rand(0.006))
          const v = z + (edge * (end - start)) / count + (edge ? -1 : 1) * (0.002 + rand(0.005))
          const [px, pz] = local(u, v)
          return [px, high - rand(0.005), pz]
        }
        const p = corner(0, 0),
          q = corner(0, 1),
          s = corner(1, 1),
          t = corner(1, 0)
        k.tri(p, q, s, tone)
        k.tri(p, s, t, tone)
        x += w
      }
    }
  }
}

export function xuPaths(k: Kit, avenue: Vec2[]) {
  // Keep the mapped west approach. Share both offsets at each vertex
  // and let it widen as it meets the parapets of King's College Bridge.
  const south: Vec2[] = []
  const deck = bridgeSection(city.bridges.find((b) => b.id === 'w12727892')!)
  const width = (x: number) => (x < -280 ? 0.84 : 1.36)
  coursing(k, avenue, (a, b, strip, i) => {
    const w = width(a.centre[0]),
      v = width(b.centre[0])
    const pavement = 'pavement:#ded6c9'
    if (i === avenue.length - 2) {
      const end = (side: number): Point => {
        const [x, z] = deck.point(1, side * deck.w)
        // This path is draped on the terrain. Its last two vertices
        // meet the absolute bridge surface at the west parapets.
        return [x, deck.height(1) - terrainHeight(x, z), z]
      }
      // Continue the same flagstone courses as the preceding strip.
      const left: Vec2 = [-w, a.along],
        right: Vec2 = [w, a.along]
      const far: Vec2 = [deck.w, b.along]
      k.tri(a.point(-w, level), a.point(w, level), end(-1), pavement, [left, right, far])
      k.tri(a.point(-w, level), end(-1), end(1), pavement, [left, far, [-deck.w, b.along]])
    } else strip(-w, w, level, pavement, level, -v, v)
    const [x, , z] = a.point(w, level)
    south[i] = [x, z]
  })
  function mouth(x: number, half: number) {
    // Nearest interior station also handles small map resurvey shifts.
    let i = 1
    for (let j = 2; j < south.length - 1; j++)
      if (Math.abs(avenue[j][0] - x) < Math.abs(avenue[i][0] - x)) i = j
    const [u, v] = south[i]
    const sides = [-1, 1].map((side): Vec2 => {
      const dx = south[i + side][0] - u,
        dz = south[i + side][1] - v
      const t = half / Math.hypot(dx, dz)
      return [u + t * dx, v + t * dz]
    })
    return [...sides, south[i]]
  }
  for (let i = 0; i < 96; i++) {
    patch(k, [arc(i, island - 0.035), arc(i + 1, island - 0.035), arc(i + 1), arc(i)])
  }
  const west = -29,
    east = -4
  const edges = branch(
    k,
    west,
    mouth(-265.07, 0.88),
    [
      [-265.36, 33.22],
      [-263.92, 32.97],
    ],
    [
      [-265.18, 34.95],
      [-263.9, 34.5],
    ]
  )

  const [left, right, centre] = mouth(-250.42, 1.16)
  const a = bend(left, local(0.59, 5.51), local(1.16, 2.82), local(2.63, 1.48))
  const b = bend(local(-0.72, 1.48), local(-0.22, 3.29), local(-0.83, 5.46), right)
  patch(k, [...a, ...b, centre])
  edges.push(a, b)
  apron(k)
  edges.push(
    ...branch(
      k,
      east,
      [local(3.16, -0.18), local(1.96, -0.18)],
      [local(3.16, -1.68), local(1.96, -1.73)],
      [
        [-257.89, 37.17],
        [-257.43, 38.74],
      ]
    )
  )
  poetryWalk(k)
  // Send only planted margins to the existing shelter map. Openings stay
  // light and continuous, and the verge uses the same grit as the path.
  for (const [from, to] of [
    [west, east],
    [east, west + 96],
  ]) {
    const verge: Vec2[] = []
    for (let i = from + 5; i <= to - 5; i++) verge.push(arc(i))
    edges.push(verge)
  }
  // A few chips stray onto the turf. Keep them in the ground batch.
  const grit = rng(2018)
  for (const edge of edges) {
    for (let i = 1; i < edge.length; i++) {
      const [x, z] = edge[i - 1]
      const dx = edge[i][0] - x,
        dz = edge[i][1] - z
      const d = Math.hypot(dx, dz)
      for (let s = grit(0.065); s < d; s += 0.035 + grit(0.061)) {
        const u = x + (s * dx) / d + grit(0.105) - 0.0525,
          v = z + (s * dz) / d + grit(0.105) - 0.0525
        const r = 0.005 + grit(0.019),
          y = -0.012 + grit(0.003)
        const dir = grit() < 0.5 ? -r : r
        k.tri(
          [u - r, y, v - dir],
          [u, y, v + r],
          [u + r, y, v - r],
          grit() < 0.5 ? 'aggregate:#9c7b4f' : 'xuGravel:#ceaa7c'
        )
      }
    }
  }
  edges.push([local(-1.14, -0.65), local(-1.14, 1.48)], [local(3.16, -0.18), local(3.16, 1.48)])
  return edges
}

function poetryWalk(k: Kit) {
  // World-aligned UVs keep the slabs rectangular where the path curves.
  const point = (i: number, side: number): Point => {
    const x = island * (i / 40 - 1)
    const z = 0.47 * Math.sin((Math.PI * x) / island) + side * 0.47
    return [cx + x, -0.004, cz + z]
  }
  const uv = ([x, , z]: Point): Vec2 => [0.5 - (z - cz) / 2, 0.5 - (x - cx) / (2 * island)]
  for (let i = 0; i < 80; i++) {
    const a = point(i, -1),
      b = point(i, 1),
      c = point(i + 1, 1),
      d = point(i + 1, -1)
    k.tri(a, b, c, 'xuMosaic:#ebdfd0', [uv(a), uv(b), uv(c)])
    k.tri(a, c, d, 'xuMosaic:#ebdfd0', [uv(a), uv(c), uv(d)])
    for (const [start, end, side] of [
      [a, d, -1],
      [c, b, 1],
    ] as const) {
      const outer = (p: Point): Point => [p[0], 0.003, p[2] + side * 0.016]
      const trim = 'aggregate:#886c48'
      k.tri(start, end, outer(end), trim)
      k.tri(start, outer(end), outer(start), trim)
    }
  }
}

// Xinhua's two close views show English lines cut into buff sandstone
// alternating with Chinese lettering set among grey and cream river stones.
// The final pair use a literal translation. The lettering and spacing are
// approximations, with pinyin for browsers without a Chinese font.
// https://www.xinhuanet.com/english/europe/2019-08/10/c_138298349_2.htm
// https://www.cambridgerivers.com/xusecond-farewell-to-cambridge
const tablets = [
  ['那河畔的金柳', 'Nà hépàn de jīnliǔ', 'THE GOLDEN WILLOW', 'ON THE BANK OF THE CAM'],
  ['是夕阳中的新娘', 'Shì xīyáng zhōng de xīnniáng', 'STANDS LIKE A BRIDE', 'IN THE SUNSET'],
  ['波光里的艳影', 'Bōguāng lǐ de yànyǐng', 'HER REFLECTION', 'SHIMMERS IN THE WATER'],
  ['在我的心头荡漾', 'Zài wǒ de xīntóu dàngyàng', 'AND RIPPLES', 'IN MY HEART'],
  ['软泥上的青荇', 'Ruǎnní shàng de qīngxìng', 'THE RUSHES IN THE', 'SOFT RIVER BED'],
  ['油油的在水底招摇', 'Yóuyóu de zài shuǐdǐ zhāoyáo', 'SWAY AND GLISTEN', 'UNDERWATER'],
  ['在康河的柔波里', 'Zài Kānghé de róubō lǐ', 'IN THE GENTLE WAVES', 'OF THE CAM'],
  ['我甘心做一条水草', 'Wǒ gānxīn zuò yī tiáo shuǐcǎo', 'I WOULD GLADLY BE', 'A WATER PLANT'],
]

export function xuMosaic() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 2048
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const material = new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.006, roughness: 0.84 })

  // The ground spans the whole centre, but the poetry walk is behind the
  // starting camera. Paint in short idle slices. A turn or direct arrival
  // finishes any remaining rows before Three uploads the first visible map.
  const rows = paintMosaic(canvas)
  let pending: number | undefined
  // On a busy renderer idle callbacks can starve until the very first
  // turn towards the river. Allow a small slice even on a busy frame.
  const schedule = () => requestIdleCallback(paint, { timeout: 16 })
  function cancel() {
    if (pending !== undefined) cancelIdleCallback(pending)
    pending = undefined
  }
  function paint(deadline?: IdleDeadline) {
    const until = performance.now() + 3
    while (!rows.next().done) {
      if (deadline && ((!deadline.didTimeout && deadline.timeRemaining() < 1) || performance.now() >= until)) {
        pending = schedule()
        return
      }
    }
    map.needsUpdate = true
    material.onBeforeRender = T.Material.prototype.onBeforeRender
    material.removeEventListener('dispose', cancel)
  }
  material.onBeforeRender = () => {
    cancel()
    paint()
  }
  if (typeof requestIdleCallback === 'function') {
    pending = schedule()
    material.addEventListener('dispose', cancel)
  }
  return material
}

function* paintMosaic(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  const cjk = '31px KaiTi, STKaiti, "Noto Serif CJK SC", SimSun, serif'
  // A browser without CJK fonts may draw the same .notdef box for both.
  const glyph = (text: string) => {
    ctx.clearRect(0, 0, 48, 48)
    ctx.font = cjk
    ctx.fillText(text, 4, 36)
    return ctx.getImageData(0, 0, 48, 48).data
  }
  const a = glyph('河'),
    b = glyph('水')
  const chinese = a.some((value, i) => value !== b[i])
  const rand = rng(1928)
  const centre = (y: number) => 512 - 240 * Math.sin(Math.PI * (y / 1024 - 1))
  ctx.fillStyle = '#827261'
  ctx.fillRect(0, 0, 1024, 2048)
  const pebbles = ['#92877a', '#575c61', '#595147', '#c3b395', '#706553', '#ded0b0', '#899197', '#675e56']
  for (let y = 0; y < 2064; y += 13) {
    for (let dx = -258; dx <= 258; dx += 17) {
      const x = centre(y) + dx + rand() * 8
      ctx.save()
      ctx.translate(x, y + rand() * 9)
      ctx.rotate((rand() - 0.5) * 2)
      const w = 7 + rand() * 6,
        h = 3.1 + rand() * 3.2
      ctx.beginPath()
      ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2)
      ctx.fillStyle = pebbles[Math.floor(rand() * pebbles.length)]
      ctx.strokeStyle = '#493f35'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,.32)'
      ctx.beginPath()
      ctx.ellipse(-1, -h * 0.55, w * 0.68, h * 0.27, 0, 0, 2 * Math.PI)
      ctx.fill()
      ctx.restore()
    }
    yield
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [i, [characters, pinyin, first, second]] of tablets.entries()) {
    const y = 2048 - (i + 0.65) * 256,
      x = centre(y),
      cy = y + 124
    ctx.fillStyle = '#4b392d'
    ctx.fillRect(x - 185, y - 69, 370, 138)
    ctx.fillStyle = '#c3b5a1'
    ctx.fillRect(x - 183, y - 67, 366, 134)
    ctx.fillStyle = '#98836b'
    ctx.fillRect(centre(cy) - 126, cy - 21, 252, 42)
    ctx.font = '27px Georgia, "Times New Roman", serif'
    for (const offset of [1, 0]) {
      ctx.fillStyle = offset ? '#e7d6bd' : '#604c3e'
      ctx.fillText(first, x, y - 13 + offset, 335)
      ctx.fillText(second, x, y + 13 + offset, 335)
    }
    ctx.font = chinese ? cjk : '22px Georgia, serif'
    ctx.fillStyle = '#392f26'
    ctx.fillText(chinese ? characters : pinyin, centre(cy), cy, 237)
    yield
  }
  // Keep the seeded noise in scanline order with just a 128 KiB readback.
  for (let y = 0; y < canvas.height; y += 32) {
    const pixels = ctx.getImageData(0, y, canvas.width, 32)
    addGrain(pixels.data, rand)
    ctx.putImageData(pixels, 0, y)
    yield
  }
}

function addGrain(data: Uint8ClampedArray, rand: ReturnType<typeof rng>) {
  for (let j = 0; j < data.length; j += 4) {
    const grain = rand() * 21 - 10.5
    data[j] += grain
    data[j + 1] += grain
    data[j + 2] += grain
  }
}
