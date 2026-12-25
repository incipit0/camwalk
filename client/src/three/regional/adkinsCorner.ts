import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial } from 'three'
import type { Vec2 } from '../../geo'
import { paintedSheet, type Kit } from '../kit'
import { length } from '../streetPlan'
import { coat, flat, panel, sheet, type Point } from './homeFinish'
import { along, strip } from './wallFrame'

// The 1960s shopping parade at Adkins Corner as refitted in 2018 and 2019.
// White bands and dark window strips run round the corner in three straight
// facets, above a balcony and shop windows that follow a smooth curve. Walls
// are described from left to right as seen from outside.
// https://www.geograph.org.uk/photo/6332691 (the corner, November 2019)
// https://www.geograph.org.uk/photo/7214862 (north flank and west front, July 2022)
export const render = coat('render:#e9e9e4')
const riser = coat('gault:#6b645e')
const frame = '#46484a'
const panelGrey = '#5e605f'
const beam = '#4b4d4e'
const steel = 'metal:#b9bdbf'
const metal = '#c3c5c3'
const mesh = '#a59b86'

/** Heights shared by every part of the parade. */
export const floors = {
  riser: 0.42,
  glass: 2.62,
  sign: 3.25,
  deck: 3.47,
  guard: 4.35,
  rail: 4.55,
  first: [4.2, 5.7],
  second: [7.1, 8.4],
  fascia: [8.72, 9.02],
  top: 9.12,
} as const

// The panes mostly show the sky, with pale blinds at different heights.
const sky = ['glass:#72808a', 'glass:#8b979d', 'glass:#5c6a74', 'glass:#7d8a91', 'glass:#66747e']
/** Dark framed window of equal lights standing in front of `z`. */
export function flatWindow(
  k: Kit,
  l: number,
  r: number,
  low: number,
  high: number,
  z: number,
  lights: number,
  seed: number
) {
  const f = 0.055,
    each = (r - l) / lights
  for (const y of [low + f / 2, high - f / 2]) k.box((l + r) / 2, y, z + 0.035, r - l, f, 0.07, frame)
  for (let i = 0; i <= lights; i++) {
    const x = i === 0 ? l + f / 2 : i === lights ? r - f / 2 : l + i * each
    k.box(x, (low + high) / 2, z + 0.035, i % lights ? 0.075 : f, high - low, 0.07, frame)
  }
  for (let i = 0; i < lights; i++) {
    const [x0, x1] = [l + i * each + 0.03, l + (i + 1) * each - 0.03]
    const n = Math.abs(Math.floor(seed * 7 + i * 3 + l * 5))
    // Blinds hang to a third, to two thirds or to the sill.
    const drop = [0, 0.34, 0, 1, 0.62, 0, 1][n % 7]
    const foot = high - (high - low) * drop
    if (drop < 1) sheet(k, x0, x1, low + 0.03, foot, z + 0.012, sky[n % sky.length])
    if (drop)
      sheet(
        k,
        x0,
        x1,
        Math.max(low + 0.03, foot),
        high - 0.03,
        z + 0.012,
        n % 2 ? 'glass:#b9bebd' : 'glass:#a9b0b1'
      )
  }
}

/** Left edge, right edge and number of lights. A door reaches down to the balcony. */
export type Light = [from: number, to: number, lights: number, door?: 'door']

/** The white wall of the flats with its two recessed strips of windows. */
export function flatsFront(
  k: Kit,
  a: Vec2,
  b: Vec2,
  first: Light[],
  second: Light[],
  { base = floors.deck - 0.1, start = 0, seed = 0 }: { base?: number; start?: number; seed?: number } = {}
) {
  along(k, a, b, (w) => {
    const white = (x0: number, x1: number, y0: number, y1: number, light = 1) => {
      if (x1 - x0 > 0.005) panel(k, x0, x1, y0, y1, 0, render, a[1], light, light)
    }
    if (start) white(0, start, base, floors.fascia[0])
    // Below the first strip the wall runs between the balcony doors.
    let from = start
    for (const [l, r, , door] of first)
      if (door) {
        white(from, l, base, floors.first[0], 0.92)
        from = r
      }
    white(from, w, base, floors.first[0], 0.92)
    white(start, w, floors.first[1], floors.second[0])
    white(start, w, floors.second[1], floors.fascia[0])
    ;[first, second].forEach((lights, level) => {
      const [low, high] = level ? floors.second : floors.first
      const long = w - start,
        mid = (start + w) / 2
      sheet(k, start, w, low, high, -0.1, panelGrey)
      if (start) k.box(start - 0.01, (low + high) / 2, -0.05, 0.03, high - low, 0.1, frame)
      k.box(mid, low + 0.015, -0.03, long, 0.05, 0.16, frame)
      k.box(mid, high - 0.012, -0.045, long, 0.05, 0.12, frame)
      lights.forEach(([l, r, n, door], i) => {
        const foot = door ? floors.deck + 0.05 : low + 0.04
        const wide = r - l
        flatWindow(k, l, r, foot, high - 0.03, -0.088, n, seed + i * 3 + level)
        if (!door) return
        for (let j = 0; j < n; j++)
          k.box(l + ((j + 0.5) * wide) / n, foot + 0.12, -0.03, wide / n - 0.09, 0.24, 0.05, frame)
      })
    })
    // Projecting fascia with a dark capping.
    const [low, high] = floors.fascia
    k.box(w / 2, (low + high) / 2, -0.07, w + 0.03, high - low, 0.26, '#e6e6e1')
    k.box(w / 2, (high + floors.top) / 2, -0.06, w + 0.05, floors.top - high, 0.32, '#2f3234')
  })
}

/** Small square ventilator set in the render. */
export function vent(k: Kit, x: number, y: number, tint = '#d5d5cf') {
  k.box(x, y, 0.012, 0.17, 0.17, 0.03, tint)
  for (let i = -1; i < 2; i++) k.box(x, y + i * 0.045, 0.03, 0.13, 0.014, 0.014, '#a9aaa6')
}

/** Width of one trapezium and one triangle in the balcony pattern. */
const period = 0.36
// Alternating figures cut by two crossbars, drawn as pale mesh openings in
// the light grey sheet.
function pattern(k: Kit, w: number) {
  const low = floors.deck + 0.1,
    high = floors.guard - 0.1
  const n = Math.round(w / period),
    p = w / n
  // Openings of one tier each. Fractions of a period at its foot and head.
  const taper = (y: number) => (y - low) / (high - low)
  const tiers = 3,
    bar = 0.035
  const tall = (high - low - (tiers - 1) * bar) / tiers
  const z = 0.009
  for (let i = 0; i < n; i++)
    for (let j = 0; j < tiers; j++) {
      const y0 = low + j * (tall + bar),
        y1 = y0 + tall
      const [s, t] = [taper(y0), taper(y1)]
      const quad = (x: number, half: (f: number) => number) => {
        const [u, v] = [half(s) * p, half(t) * p]
        if (u > 0.004) k.tri([x - u, y0, z], [x + u, y0, z], [x + v, y1, z], mesh)
        if (v > 0.004) k.tri([x - u, y0, z], [x + v, y1, z], [x - v, y1, z], mesh)
      }
      // Wide at the head, then wide at the foot.
      quad((i + 0.27) * p, (f) => 0.075 + 0.125 * f)
      quad((i + 0.77) * p, (f) => Math.max(0, 0.2 * (1 - f)))
    }
}

/** The balcony front, its beam and its rail along a line of straight pieces. */
export function balcony(k: Kit, path: Vec2[]) {
  const top = floors.guard
  path.slice(1).forEach((b, i) => {
    const a = path[i]
    along(k, a, b, (w) => {
      k.box(w / 2, (floors.deck + top) / 2, -0.03, w + 0.004, top - floors.deck, 0.06, metal)
      pattern(k, w)
      k.box(w / 2, top, -0.03, w + 0.01, 0.045, 0.1, '#aeb1b0')
      k.box(
        w / 2,
        (floors.sign + 0.03 + floors.deck) / 2,
        -0.12,
        w + 0.02,
        floors.deck - floors.sign - 0.03,
        0.34,
        beam
      )
      k.box(w / 2, floors.deck - 0.01, 0.03, w + 0.02, 0.04, 0.1, '#33363a')
      // Joints between the sheets and posts for the rail.
      const joints = Math.max(1, Math.round(w / 1.46))
      for (let j = i ? 1 : 0; j <= joints; j++) {
        const x = (j * w) / joints
        if (joints > 1 || i % 2)
          k.box(x, (floors.deck + top) / 2, 0.006, 0.014, top - floors.deck, 0.012, '#8d9090')
        if (joints > 1 || i % 2)
          k.cyl(x, (top + floors.rail) / 2, -0.03, 0.012, 0.012, floors.rail - top, steel, 6)
      }
    })
    for (const [y, r] of [
      [floors.rail, 0.024],
      [floors.rail - 0.1, 0.01],
    ])
      k.rod(a[0], y, a[1], b[0], y, b[1], r, steel, 6)
  })
}

const bar = (k: Kit, x0: number, x1: number, y0: number, y1: number, z: number, deep = 0.09) =>
  k.box((x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, deep, frame)

/** A shop window over its brick riser. Z is the plane of the glass. */
export function shopWindow(k: Kit, l: number, r: number, z: number, base: number, lights = 1) {
  panel(k, l, r, base, floors.riser, z + 0.05, riser, l, 0.85, 1)
  bar(k, l, r, floors.riser - 0.01, floors.riser + 0.07, z + 0.03, 0.13)
  bar(k, l, r, floors.glass - 0.07, floors.glass, z)
  for (const x of [l + 0.03, r - 0.03]) bar(k, x - 0.03, x + 0.03, floors.riser + 0.07, floors.glass - 0.07, z)
  for (let i = 1; i < lights; i++) {
    const x = l + ((r - l) * i) / lights
    bar(k, x - 0.025, x + 0.025, floors.riser + 0.07, floors.glass - 0.07, z)
  }
  k.box(
    (l + r) / 2,
    (floors.riser + floors.glass) / 2,
    z,
    r - l - 0.1,
    floors.glass - floors.riser - 0.12,
    0.01,
    'plateGlass:#8d989b'
  )
}

/** Glazed door with a tall steel handle. `hand` is the side of the handle. */
export function shopDoor(k: Kit, l: number, r: number, z: number, foot: number, hand: 1 | -1, side = 0) {
  const leaf = side ? l + side : r
  const head = 2.3
  for (const x of side ? [l, leaf, r] : [l, r]) bar(k, x - 0.035, x + 0.035, foot - 0.12, floors.glass, z)
  bar(k, l, r, floors.glass - 0.06, floors.glass, z)
  bar(k, l, r, head, head + 0.07, z)
  bar(k, l, r, foot - 0.12, foot + 0.02, z, 0.16)
  if (side) bar(k, leaf, r, foot, foot + 0.1, z)
  const door: [number, number] = [l + 0.045, leaf - 0.045]
  bar(k, ...door, foot + 0.02, foot + 0.24, z + 0.01, 0.06)
  bar(k, ...door, head - 0.09, head - 0.01, z + 0.01, 0.06)
  for (const s of [door[0] + 0.04, door[1] - 0.04])
    bar(k, s - 0.04, s + 0.04, foot + 0.24, head - 0.09, z + 0.01, 0.06)
  k.box(
    (l + r) / 2,
    (foot + floors.glass) / 2,
    z - 0.005,
    r - l - 0.06,
    floors.glass - foot - 0.06,
    0.01,
    'plateGlass:#8d989b'
  )
  const x = hand > 0 ? door[1] - 0.05 : door[0] + 0.05
  k.rod(x, foot + 0.85, z + 0.1, x, foot + 1.35, z + 0.1, 0.014, steel, 6)
  for (const y of [0.87, 1.33]) k.rod(x, foot + y, z + 0.1, x, foot + y, z + 0.03, 0.011, steel, 5)
}

/** Grey or coloured board over the windows, in its frame. */
export function signBoard(k: Kit, l: number, r: number, z: number, tint: string) {
  bar(k, l, r, floors.glass, floors.sign + 0.05, z - 0.01, 0.06)
  k.box(
    (l + r) / 2,
    (floors.glass + floors.sign) / 2 + 0.01,
    z + 0.035,
    r - l - 0.08,
    floors.sign - floors.glass - 0.07,
    0.05,
    tint
  )
}

// Original artwork for the posters: heaps of fruit and vegetables, and the
// letters of the shop's own emblem in the last cell.
const [cell, high] = [320, 512]
// Bananas hang in hands of four from a common stalk.
function bunches(ctx: CanvasRenderingContext2D, next: () => number) {
  for (let row = 0; row < 6; row++)
    for (let i = 0; i < 3; i++) {
      ctx.save()
      ctx.translate((i + (row % 2) * 0.5) * 128 - 20 + 24 * next(), row * 92 - 34 + 20 * next())
      ctx.rotate(0.5 * next() - 0.35)
      for (let j = 3; j >= 0; j--) {
        ctx.save()
        ctx.rotate(0.62 - j * 0.3)
        const g = ctx.createLinearGradient(0, 34, 0, 4)
        g.addColorStop(0, '#6f5c0e')
        g.addColorStop(0.2, '#c7a62b')
        g.addColorStop(0.6, '#f0d850')
        g.addColorStop(1, '#a98f26')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(0, -5)
        ctx.bezierCurveTo(24, 16, 88, 22, 128, -14)
        ctx.lineTo(135, -6)
        ctx.bezierCurveTo(104, 52, 26, 46, -5, 4)
        ctx.fill()
        ctx.fillStyle = '#4b3c12'
        ctx.fillRect(127, -14, 8, 8)
        ctx.restore()
      }
      ctx.restore()
    }
}
function heap(ctx: CanvasRenderingContext2D, kind: number) {
  let n = 71 + kind * 13
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647
  ctx.fillStyle = ['#27300f', '#170f1d', '#5b3c08', '#5a1f08', '#10131f', '#24180e'][kind]
  ctx.fillRect(0, 0, cell, high)
  const shade = (r: number, stops: string[]) => {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.08, 0, 0, r * 1.25)
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s))
    return g
  }
  if (kind === 2) return bunches(ctx, next)
  for (let row = 0; row < 9; row++)
    for (let i = 0; i < 6; i++) {
      ctx.save()
      ctx.translate((i + (row % 2) * 0.5 - 0.2 + 0.35 * next()) * 62, row * 60 + 26 * next())
      if (kind === 3) ctx.scale(1.55, 1.55)
      const turn = next() - 0.5
      ctx.beginPath()
      if (kind === 0) {
        ctx.rotate(turn * 1.5)
        ctx.moveTo(-9, -52)
        ctx.bezierCurveTo(-22, -26, -42, -8, -38, 20)
        ctx.bezierCurveTo(-34, 50, 34, 50, 38, 20)
        ctx.bezierCurveTo(42, -8, 22, -26, 9, -52)
        ctx.closePath()
        ctx.fillStyle = shade(
          48,
          next() > 0.4 ? ['#e6dc87', '#b3ad3c', '#4f5714'] : ['#e9cf84', '#b68b38', '#573a12']
        )
        ctx.fill()
        ctx.fillStyle = '#4a3116'
        ctx.fillRect(-2, -66, 5, 17)
      } else if (kind === 1 || kind > 3) {
        const other = next() > 0.45
        const tones = {
          1: other ? ['#a88fb4', '#4e2a55', '#190d20'] : ['#b9606b', '#64182e', '#1f0912'],
          4: other ? ['#8f9ec6', '#46568a', '#141a33'] : ['#a3aece', '#56639a', '#1b2142'],
          5: other ? ['#f0a08c', '#b92a22', '#4d0d0c'] : ['#f0c983', '#c8512c', '#5a1510'],
        }[kind]!
        ctx.ellipse(0, 0, kind === 5 ? 40 : 36, kind === 1 ? 41 : 36, turn, 0, Math.PI * 2)
        ctx.fillStyle = shade(42, tones)
        ctx.fill()
        if (kind > 3) {
          // Crown of a berry, stalk of an apple
          ctx.rotate(turn * 4)
          ctx.fillStyle = kind === 4 ? '#333f68' : '#4a1a12'
          ctx.beginPath()
          for (let j = 0; j < 10; j++) {
            const [r, at] = [(j % 2 ? 4 : 10) * (kind === 4 ? 1 : 0.7), (j * Math.PI) / 5]
            ctx.lineTo(5 + r * Math.cos(at), 7 + r * 0.8 * Math.sin(at))
          }
          ctx.fill()
        }
      } else {
        ctx.rotate(0.5 + turn * 1.3)
        ctx.moveTo(-15, -54)
        ctx.quadraticCurveTo(0, -66, 15, -54)
        ctx.quadraticCurveTo(16, 0, 4, 62)
        ctx.lineTo(-4, 62)
        ctx.quadraticCurveTo(-16, 0, -15, -54)
        const g = ctx.createLinearGradient(-15, 0, 15, 0)
        for (const [at, c] of [
          [0, '#a83c12'],
          [0.35, '#f58a45'],
          [0.65, '#ea6a28'],
          [1, '#93300f'],
        ] as const)
          g.addColorStop(at, c)
        ctx.fillStyle = g
        ctx.fill()
      }
      ctx.restore()
    }
}
function emblem(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = ctx.fillStyle = '#12a5d6'
  ctx.lineWidth = 42
  const ring = (x: number, y: number, open = 0) => {
    ctx.beginPath()
    ctx.arc(x, y, 49, open, Math.PI * 2 - open)
    ctx.stroke()
  }
  ring(90, 130, 0.6)
  ring(230, 130)
  ring(90, 270)
  ring(230, 270)
  ctx.fillRect(160, 266, 42, 112)
}
const prints = new WeakMap<Kit, MeshStandardMaterial>()

/** Number of the cell with the emblem. */
export const badge = 6
/** Print number `n` between two feet, seen from outside. */
export type Poster = { a: Vec2; b: Vec2; low: number; high: number; n: number }
export function posters(k: Kit, list: Poster[]) {
  let material = prints.get(k)
  if (!material) {
    const width = cell * (badge + 1)
    const { map, onBeforeRender } = paintedSheet(
      width,
      high,
      (ctx) => {
        for (let i = 0; i <= badge; i++) {
          ctx.save()
          ctx.beginPath()
          ctx.rect(i * cell, 0, cell, high)
          ctx.clip()
          ctx.translate(i * cell, 0)
          if (i < badge) heap(ctx, i)
          else emblem(ctx)
          ctx.restore()
        }
      },
      { metresPerTexel: 0.0042 }
    )
    material = new MeshStandardMaterial({
      map,
      roughness: 0.5,
      emissiveMap: map,
      emissive: 0x4c4a44,
      alphaTest: 0.5,
    })
    material.onBeforeRender = onBeforeRender
    prints.set(k, material)
  }
  const position: number[] = [],
    uv: number[] = [],
    index: number[] = []
  list.forEach(({ a, b, low, high: top, n }, i) => {
    position.push(a[0], low, a[1], b[0], low, b[1], b[0], top, b[1], a[0], top, a[1])
    const [l, r] = [(n + 0.012) / (badge + 1), (n + 0.988) / (badge + 1)]
    // The emblem fills the upper part of its cell.
    const foot = n === badge ? 0.23 : 0.01
    uv.push(l, foot, r, foot, r, 0.99, l, 0.99)
    index.push(...[0, 1, 2, 0, 2, 3].map((j) => i * 4 + j))
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  k.mountSign(new Mesh(geometry, material))
}

/** Points at equal distances along a cubic curve. */
export function curve([p0, p1, p2, p3]: [Vec2, Vec2, Vec2, Vec2], pieces: number): Vec2[] {
  const at = (t: number): Vec2 => {
    const s = 1 - t
    const part = (i: 0 | 1) => s ** 3 * p0[i] + 3 * s * s * t * p1[i] + 3 * s * t * t * p2[i] + t ** 3 * p3[i]
    return [part(0), part(1)]
  }
  const fine = Array.from({ length: 241 }, (_, i) => at(i / 240))
  const run = [0]
  for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + length(fine[i - 1], fine[i]))
  const total = run[240]
  return Array.from({ length: pieces + 1 }, (_, n) => {
    if (!n) return p0
    if (n === pieces) return p3
    const target = (total * n) / pieces
    const i = run.findIndex((d) => d >= target)
    const f = (target - run[i - 1]) / (run[i] - run[i - 1])
    const [a, b] = [fine[i - 1], fine[i]]
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  })
}

/** Move every point of a line towards the inside, or outwards for a negative distance. */
export function inset(path: Vec2[], by: number): Vec2[] {
  return path.map((p, i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)]
    const d = length(a, b)
    return [p[0] - ((a[1] - b[1]) / d) * by, p[1] - ((b[0] - a[0]) / d) * by]
  })
}

/** Level surface between two lines that run side by side, the outer one first. */
export function ledge(k: Kit, outer: Vec2[], inner: Vec2[], y: number, tint: string) {
  const up = (a: Vec2, b: Vec2, c: Vec2) => {
    const p = ([x, z]: Vec2): Point => [x, y, z]
    const turn = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1])
    if (turn > 0) k.tri(p(a), p(b), p(c), tint)
    else k.tri(p(a), p(c), p(b), tint)
  }
  let i = 0,
    j = 0
  while (i < outer.length - 1 || j < inner.length - 1) {
    const step =
      j === inner.length - 1 ||
      (i < outer.length - 1 && length(outer[i + 1], inner[j]) <= length(outer[i], inner[j + 1]))
    if (step) up(outer[i], outer[++i], inner[j])
    else up(outer[i], inner[j], inner[++j])
  }
}

export { frame, steel }
export const roofFelt = flat('#6d7072')
export const coping = (k: Kit, a: Point, b: Point) => strip(k, a, b, 0.1, 0.32, '#2f3234', -0.06)
