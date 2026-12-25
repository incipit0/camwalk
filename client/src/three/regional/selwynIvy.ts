import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, RepeatWrapping } from 'three'
import type { Vec2 } from '../../geo'
import type { Point } from '../blocks/botolphMasonry'
import { paintedSheet, type Kit } from '../kit'
import { chance, type Hole } from './selwynRange'

// Boston ivy in full leaf on the walls of Selwyn College Old Court. The
// extent on the North Range follows June 2022. A drawn mat of overlapping
// leaves closes the wall, and modelled leaves stand out from it.
// https://commons.wikimedia.org/wiki/File:Selwyn_College_North_Range_(Geograph_7254892).jpg
// https://commons.wikimedia.org/wiki/File:Cambridge_-_Selwyn_College_-_geograph.org.uk_-_5030895.jpg
// https://www.geograph.org.uk/photo/5011043

/** Sheet width in pixels. The upper three quarters repeat over the wall and
 * the lower quarter holds four single leaves for the modelled ones. */
const size = 1024,
  repeat = 2.4,
  scale = size / repeat,
  lines = 9,
  line = 0.2,
  mat = lines * line * scale
const greens = ['#6f8c3a', '#86a046', '#5b7a34', '#7b9640', '#4d6c31', '#97ab50']

// Half of a three-lobed leaf that hangs down from its stem, one unit across.
const half: Vec2[] = [
  [0, -0.2],
  [0.12, -0.4],
  [0.3, -0.38],
  [0.48, -0.26],
  [0.54, 0.04],
  [0.36, 0.05],
  [0.25, 0.14],
  [0.19, 0.36],
  [0, 0.6],
]

function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, turn: number, tint: string) {
  const outline = (s: number) => {
    for (let i = 1; i < half.length; i += 2)
      ctx.quadraticCurveTo(s * half[i][0], half[i][1], s * half[i + 1][0], half[i + 1][1])
  }
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(turn)
  ctx.scale(w, w)
  const shape = () => {
    ctx.beginPath()
    ctx.moveTo(0, -0.2)
    outline(1)
    ctx.moveTo(0, -0.2)
    outline(-1)
  }
  ctx.translate(0.05, 0.1)
  ctx.fillStyle = 'rgba(10,18,6,.66)'
  shape()
  ctx.fill()
  ctx.translate(-0.05, -0.1)
  ctx.fillStyle = tint
  shape()
  ctx.fill()
  // One half of each blade turns away from the sky.
  ctx.fillStyle = 'rgba(20,38,10,.2)'
  ctx.beginPath()
  ctx.moveTo(0, -0.2)
  outline(turn > 0 ? 1 : -1)
  ctx.fill()
  ctx.strokeStyle = 'rgba(206,216,140,.4)'
  ctx.lineWidth = 0.018
  ctx.beginPath()
  for (const [u, v] of [
    [0, 0.52],
    [0.46, 0.02],
    [-0.46, 0.02],
  ]) {
    ctx.moveTo(0, -0.18)
    ctx.lineTo(u, v)
    for (const t of [0.4, 0.68])
      for (const s of [-1, 1]) {
        ctx.moveTo(u * t, -0.18 + (v + 0.18) * t)
        ctx.lineTo(u * (t + 0.2) + s * 0.1 * (v + 0.18), -0.18 + (v + 0.18) * (t + 0.2) - s * 0.1 * u)
      }
  }
  ctx.stroke()
  ctx.restore()
}

function draw(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#1a2712'
  ctx.fillRect(0, 0, size, size)
  // Two growths of leaves. Each row hangs over the row below, and leaves
  // that leave one side of the sheet come back on the other.
  for (const [layer, gap, dark] of [
    [0, 0.15, 0.66],
    [1, 0.138, 0],
  ]) {
    const rows = Math.round((lines * line) / gap),
      across = Math.round(repeat / 0.17)
    for (let j = rows + 1; j >= -1; j--)
      for (let i = 0; i < across; i++) {
        const row = (j + rows) % rows,
          n = layer * 1000 + row * 40 + i
        const r = chance(n, 3.1),
          q = chance(n, 7.7),
          t = chance(n, 11.9)
        const x = ((i + (row % 2) / 2 + (r - 0.5) * 0.7) * size) / across,
          y = (j + 0.3 + (q - 0.5) * 0.7) * gap * scale,
          w = (0.17 + 0.07 * t) * scale
        for (const wrap of [-size, 0, size])
          if (x + wrap > -w && x + wrap < size + w)
            leaf(ctx, x + wrap, y, w, (chance(n, 5.3) - 0.5) * 1.3, greens[Math.floor(t * 5.99)])
      }
    if (dark) {
      ctx.fillStyle = 'rgba(12,20,7,' + dark + ')'
      ctx.fillRect(0, 0, size, size)
    }
  }
  const cell = size / 4,
    top = mat + 24
  ctx.fillStyle = '#6f8c3a'
  ctx.fillRect(0, top, size, size - top)
  for (let i = 0; i < 4; i++) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(i * cell, top, cell, size - top)
    ctx.clip()
    ctx.fillStyle = greens[i]
    ctx.fillRect(i * cell, top, cell, size - top)
    leaf(ctx, (i + 0.5) * cell, centre, blade, i % 2 ? 0.001 : -0.001, greens[i])
    ctx.restore()
  }
}
const centre = mat + 24 + (size - mat - 24) * 0.42,
  blade = 212

const materials = new WeakMap<Kit, MeshStandardMaterial>()
function foliage(k: Kit) {
  let material = materials.get(k)
  if (!material) {
    const { map, onBeforeRender } = paintedSheet(size, size, draw, { metresPerTexel: 1 / scale })
    map.wrapS = RepeatWrapping
    material = new MeshStandardMaterial({ map, roughness: 0.82, vertexColors: true })
    material.onBeforeRender = onBeforeRender
    materials.set(k, material)
  }
  return material
}

/** Creeper on the wall in the local XY plane, up to a clipped edge. It leaves
 * the openings clear. Leaves near the ground have a full outline. */
export function creeper(
  k: Kit,
  w: number,
  top: (x: number) => number,
  openings: Hole[],
  seed: number,
  foot = 0.4
) {
  const positions: number[] = [],
    colors: number[] = [],
    uv: number[] = []
  const vertex = ([x, y, z]: Point, u: number, v: number, shade = 1) => {
    // Fresh growth near the top is yellower, older growth cooler and darker.
    const patch = Math.sin(x * 1.3 + seed) * Math.sin(y * 1.7 + seed * 2.3),
      age = Math.max(-1, Math.min(1, 0.6 * patch + 0.9 - 0.75 * (top(x) - y)))
    positions.push(x, y, z)
    colors.push(shade * (0.6 + 0.12 * age), shade * (0.58 + 0.08 * age), shade * (0.66 - 0.09 * age))
    uv.push(u, v)
  }
  const inside = (x: number, y: number, by: number) =>
    openings.some((o) => Math.abs(x - o.x) < o.w / 2 + by && y > o.sill - by && y < o.head + by)
  const columns = Math.max(1, Math.round(w / line)),
    wide = w / columns
  const peak = Math.max(...Array.from({ length: columns + 1 }, (_, i) => top(i * wide - w / 2)))
  for (let j = 0; foot + j * line < peak; j++) {
    const y = foot + j * line
    const low = 1 - (mat / size) * (1 - (j % lines) / lines),
      high = low + mat / size / lines
    let from = -1
    for (let i = 0; i <= columns; i++) {
      const x = (i + 0.5) * wide - w / 2
      const leafy = i < columns && y + line < top(x) + 0.05 && !inside(x, y + line / 2, line * 0.42)
      if (leafy && from < 0) from = i
      if (from < 0 || (leafy && i - from < 6)) continue
      const p = from * wide - w / 2,
        q = i * wide - w / 2,
        s = seed * 0.37
      vertex([p, y, 0.07], p / repeat + s, low, 0.9)
      vertex([q, y, 0.07], q / repeat + s, low, 0.9)
      vertex([q, y + line, 0.07], q / repeat + s, high, 0.9)
      vertex([p, y, 0.07], p / repeat + s, low, 0.9)
      vertex([q, y + line, 0.07], q / repeat + s, high, 0.9)
      vertex([p, y + line, 0.07], p / repeat + s, high, 0.9)
      from = leafy ? i : -1
    }
  }
  const across = 0.23,
    down = 0.2
  let n = 0
  for (let j = 0; foot + j * down < peak + 0.4; j++)
    for (let i = 0; i <= w / across; i++) {
      n++
      const r = chance(n, seed),
        q = chance(seed, n * 1.7),
        t = chance(n * 3.3, seed)
      const x = -w / 2 + (i + (j % 2) / 2 + (r - 0.5) * 0.6) * across,
        y = foot + (j + (q - 0.5) * 0.6) * down
      const over = y - top(x)
      // A few young shoots climb on above the clipped edge.
      if (Math.abs(x) > w / 2 + 0.06 || over > 0.36 || (over > 0 && r > 0.5 - over)) continue
      if (inside(x, y, 0.02 + 0.05 * t)) continue
      // Growth is thicker in patches, which gives the soft swell of the mat.
      const swell = 0.045 * (Math.sin(x * 2.1 + seed) + Math.sin(y * 2.7 + x + seed * 2)) + 0.05 * t
      const wideLeaf = (over > 0 ? 0.15 : 0.215) * (0.82 + 0.4 * q),
        out = 0.1 + Math.max(0, swell),
        lean = 0.3 + 0.45 * r
      const turn = (t - 0.5) * 1.3,
        c = Math.cos(turn),
        a = Math.sin(turn)
      const one = Math.floor(t * 3.99),
        shade = 0.7 + 0.62 * q * q
      // Leaf units run down the wall, as on the sheet.
      const at = ([u, v, z]: Point) =>
        vertex(
          [x + wideLeaf * (u * c + v * a), y + wideLeaf * (u * a - v * c), out + wideLeaf * (z + lean * v)],
          ((one + 0.5) * (size / 4) + u * blade) / size,
          1 - (centre + v * blade) / size,
          shade
        )
      const stem: Point = [0, -0.18, 0.08]
      const rim: Point[] =
        y < 4
          ? [
              [-0.42, -0.32, 0],
              [-0.53, 0.03, 0],
              [-0.25, 0.13, 0.03],
              [0, 0.58, 0],
              [0.25, 0.13, 0.03],
              [0.53, 0.03, 0],
              [0.42, -0.32, 0],
            ]
          : [
              [-0.5, -0.16, 0],
              [0, 0.56, 0],
              [0.5, -0.16, 0],
            ]
      for (let m = 1; m < rim.length; m++) {
        at(stem)
        at(rim[m - 1])
        at(rim[m])
      }
    }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  k.mountSign(new Mesh(geometry, foliage(k)))
}

const laurel = ['#a9c878', '#bdd488', '#93b468', '#b2cc7c', '#86a660']

/** A dense evergreen at the present origin. Leafy sprigs lie like tiles over
 * a core of the same green, so nothing shows through. A higher square gives
 * the fuller shoulders of a clipped hedge, and loose lets the outline swell. */
export function hedge(
  k: Kit,
  seed: number,
  [w, h, d]: Point,
  { square = 5, loose = 0.02, tints = laurel, sprig = 0.46, density = 17 } = {}
) {
  const rough = (a: number, y: number) =>
    1 + loose * (Math.sin(a * 3 + seed) + Math.sin(a * 5 + y * 4 + seed * 2) + 0.6 * Math.sin(y * 9 + a * 7))
  // Direction to a point on the rounded block, with Y from -1 to 1.
  const shell = (a: number, y: number, by = 1): Point => {
    const r = Math.sqrt(Math.max(0, 1 - y * y)),
      p = [r * Math.cos(a), y, r * Math.sin(a)]
    const f =
      (by * rough(a, y)) /
      Math.pow(
        p.reduce((sum, v) => sum + Math.abs(v) ** square, 0),
        1 / square
      )
    return [(p[0] * f * w) / 2, h * (0.5 + 0.5 * Math.max(-1, p[1] * f)), (p[2] * f * d) / 2]
  }
  const around = 14,
    up = 7
  for (let j = 0; j < up; j++)
    for (let i = 0; i < around; i++) {
      const at = (u: number, v: number) =>
        shell((2 * Math.PI * u) / around, Math.sin(Math.PI * (v / up - 0.5)), 0.86)
      const [a, b, c, e] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      if (j) k.tri(a, c, b, 'grass:#7d9a55')
      if (j < up - 1) k.tri(a, e, c, 'grass:#7d9a55')
    }
  const n = Math.round(density * (2 * (w + d) * h * 0.8 + w * d))
  for (let i = 0; i < n; i++) {
    const y = 1 - (1.74 * (i + 0.5)) / n,
      a = i * 2.39996
    const p = shell(a, y, 0.93)
    // Outward normal of the rounded block at this point.
    const q = [p[0] / (w / 2), (p[1] - h / 2) / (h / 2), p[2] / (d / 2)]
    let out = q.map((v, m) => (Math.sign(v) * Math.abs(v) ** (square - 1)) / [w, h, d][m])
    const size = Math.hypot(...out)
    out = out.map((v) => v / size)
    const [r, t, z] = [0, 1, 2].map((m) => chance(i + m * 0.31, seed) - 0.5)
    // Sprigs climb the sides and stand up out of the top, at loose angles.
    const flat = Math.hypot(out[0], out[2])
    const level = flat > 0.05 ? [-out[2] / flat, 0, out[0] / flat] : [Math.cos(a), 0, Math.sin(a)]
    const rise = [
      out[1] * level[2] - out[2] * level[1],
      out[2] * level[0] - out[0] * level[2],
      out[0] * level[1] - out[1] * level[0],
    ].map((v, _, all) => (all[1] < 0 ? -v : v))
    const turn = r * 2.6 + (out[1] > 0.8 ? a : 0),
      c = Math.cos(turn),
      e = Math.sin(turn),
      long = sprig * (0.8 + 0.5 * (t + 0.5)),
      lean = 0.26 + 0.5 * (z + 0.5)
    const along = rise.map((v, m) => v * c + level[m] * e + out[m] * lean),
      side = level.map((v, m) => v * c - rise[m] * e + out[m] * r * 0.5)
    const at = (u: number, v: number): Point => [
      p[0] + long * (side[0] * u + along[0] * v),
      Math.max(0.01, p[1] + long * (side[1] * u + along[1] * v)),
      p[2] + long * (side[2] * u + along[2] * v),
    ]
    const tint = 'xuLeaves:' + tints[Math.floor(chance(i, seed * 1.3) * tints.length)]
    const card: [Point, Vec2][] = [
      [at(-0.5, -0.5), [0, 0]],
      [at(0.5, -0.5), [1, 0]],
      [at(0.5, 0.5), [1, 1]],
      [at(-0.5, 0.5), [0, 1]],
    ]
    for (const [m, j] of [
      [1, 2],
      [2, 3],
    ])
      k.tri(card[0][0], card[m][0], card[j][0], tint, [card[0][1], card[m][1], card[j][1]])
  }
}
