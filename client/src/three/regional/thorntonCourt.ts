import { ShapeUtils, Vector2 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../geo'
import { rng } from '../../art/pixel'
import type { Elevation } from '../blocks/types'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { sheet, threshold, walls } from './placeParts'

// Shared parts of the two linked chains of flats at Thornton Court, Girton.
// The stock scan is strongly yellow. These cool tints bring it to the mixed pink
// facing brick and the grey-buff towers of the 2008 photograph.
const brick = 'stock:#e2d0d3',
  buff = 'stock:#c6d1dc',
  blue = 'matte:#4a7296',
  joint = 'matte:#3b5c7c',
  coping = 'matte:#34393c',
  white = '#f2f3f0',
  glass = 'glass:#3e4850',
  timber = 'matte:#66452f'
const floor = 2.42,
  head = 2.49,
  /** Depth of the blue band round every wing. */
  band = 0.95

/** Living room, bedroom, single, kitchen and bathroom lights. Width, height and panes. */
const lights = {
  living: [2.15, 1.36, 3],
  bed: [1.4, 1.36, 2],
  single: [0.8, 1.36, 1],
  kitchen: [1.4, 0.78, 2],
  bath: [0.72, 0.72, 1],
} as const
type Opening =
  | [kind: keyof typeof lights | 'pipe', u: number]
  /** Buff brick between two windows, over one light or down past two small ones. */
  | [kind: 'panel', u: number, w: number, h: number]

/** Everything on one wall. Distances run from its left corner as seen from outdoors. */
export type Front = {
  open?: Opening[]
  /** Glazed stair above a recessed door, with the flat numbers on its canopy. */
  stair?: [from: number, to: number, flats: string]
  /** Blank tower: its front and back lie in front of (+) or behind (-) the wall. */
  tower?: [from: number, to: number, front: number, back: number, height: number]
  /** Dark louvred slot between a tower and the next wing. */
  slot?: [from: number, to: number]
  door?: number
  finish?: string
}
export type Wing = {
  /** Mapped corners in order. A step of more than one crosses the inside of the block. */
  ring: number[]
  /** Top of the fascia above the ground around this wing. */
  top: number
  storeys: 2 | 3
  /** Buff brick up to the coping, without the blue band. */
  plain?: boolean
  vent?: boolean
}

function pane(k: Kit, x: number, y: number, z: number, w: number, h: number, finish: string) {
  sheet(
    k,
    [
      [x - w / 2, y - h / 2, z],
      [x + w / 2, y - h / 2, z],
      [x + w / 2, y + h / 2, z],
      [x - w / 2, y + h / 2, z],
    ],
    finish
  )
}

/** Flush white window with its sill at y. Curtains hang at the sides of some rooms. */
function light(k: Kit, x: number, y: number, w: number, h: number, panes: number, seed: number, low = 0) {
  const mid = y + h / 2
  pane(k, x, mid, 0.02, w, h, glass)
  const draw = rng(seed)
  if (w > 1 && h > 1 && draw() < 0.75) {
    const tint = ['matte:#cfcbc0', 'matte:#c4b7a5', 'matte:#b6bcb8'][Math.floor(draw() * 3)]
    for (const s of [-1, 1]) {
      const c = w * (0.12 + draw() * 0.16)
      pane(k, x + s * (w / 2 - c / 2), mid, 0.032, c, h, tint)
    }
  }
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.035), mid, 0.032, 0.07, h, 0.06, white)
    k.box(x, mid + s * (h / 2 - 0.035), 0.033, w - 0.13, 0.07, 0.058, white)
  }
  for (let i = 1; i < panes; i++) k.box(x + (i / panes - 0.5) * w, mid, 0.034, 0.075, h - 0.13, 0.056, white)
  if (low) k.box(x, y + low, 0.034, w - 0.13, 0.07, 0.056, white)
  k.box(x, y - 0.025, 0.055, w + 0.1, 0.05, 0.13, white)
}

function windows(k: Kit, open: Opening[], face: Elevation, base: number, lift: number, wing: Wing) {
  for (const [kind, u, w, h] of open) {
    const x = u - face.w / 2
    if (kind === 'pipe') {
      const top = lift + wing.top - band
      k.cyl(x, (top + base) / 2, 0.06, 0.04, 0.04, top - base, 'matte:#c4aea2', 6)
      continue
    }
    for (let i = 0; i < wing.storeys; i++) {
      const top = lift + head + i * floor
      if (kind === 'panel') {
        k.box(x, top - h! / 2, 0.004, w!, h!, 0.024, buff)
        continue
      }
      const [wide, high, panes] = lights[kind]
      const seed = Math.round((face.x * 31 + face.z * 17 + u * 7) * 10) + i * 101
      // Ground-floor living rooms open to the lawn through a glazed door.
      if (kind === 'living' && !i) {
        light(k, x, top - 2.16, wide, 2.16, panes, seed, 0.55)
        k.box(x, lift + 0.09, 0.24, 1.1, 0.34, 0.42, 'portland:#cbc6bb')
      } else light(k, x, top - high, wide, high, panes, seed)
    }
  }
}

/** Two tall landing windows above the timber door, all set back from the wall. */
function stairs(k: Kit, site: Feature, face: Elevation, wing: Wing, lift: number, base: number, front: Front) {
  const [from, to, flats] = front.stair!
  const w = to - from,
    x = (from + to) / 2 - face.w / 2,
    top = lift + (wing.storeys === 2 ? 8 : wing.top),
    step = threshold(k, site, face, x) + 0.04,
    slab = lift + 2.56
  k.box(x, (top + lift + 7.12) / 2, -0.1, w + 0.02, top - lift - 7.12, 0.2, buff)
  if (wing.storeys === 2) k.box(x, top + 0.03, -0.3, w + 0.02, 0.06, 0.7, coping)
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 + 0.05), (slab + base) / 2, -0.48, 0.12, slab - base, 0.95, buff)
  for (const [low, high] of [
    [3, 4.86],
    [5.12, 7.12],
  ]) {
    const mid = lift + (low + high) / 2,
      h = high - low
    k.at(x, 0, -0.24, 0, () => {
      pane(k, 0, mid, 0.02, w, h, glass)
      for (const s of [-1, 1]) {
        k.box(s * (w / 2 - 0.045), mid, 0.05, 0.09, h, 0.1, white)
        k.box(0, mid + s * (h / 2 - 0.045), 0.05, w - 0.18, 0.09, 0.1, white)
      }
      if (w > 1.8) k.box(0, mid, 0.05, 0.07, h - 0.18, 0.09, white)
      k.box(0, lift + low + 0.62, 0.05, w - 0.18, 0.07, 0.09, white)
    })
  }
  k.box(x, lift + 4.99, -0.12, w + 0.02, 0.28, 0.2, buff)
  // The slab stops short of a tower or wall on either side.
  k.box(x, slab + 0.2, 0.35, w + 0.1, 0.4, 1.3, '#e6e4dc')
  k.sign(x, slab + 0.2, 1.006, 0.62, 0.2, flats, 'transparent', '#2f3335', 0, {
    border: false,
    weight: 600,
    font: 'Arial,sans-serif',
  })

  const h = slab - step,
    leaf = 0.92,
    z = -0.9
  k.box(x, step - 0.13, -0.33, w, 0.26, 1.3, 'stone:#aaa397')
  k.box(x, step + h / 2, z, w, h, 0.05, timber)
  const door = x + (w - leaf) / 2 - 0.1
  k.box(door, step + 1.04, z + 0.04, leaf, 2.04, 0.05, timber)
  pane(k, door, step + 1.5, z + 0.07, leaf - 0.24, 0.86, glass)
  pane(k, door, step + 0.52, z + 0.07, leaf - 0.24, 0.62, glass)
  k.box(door, step + 0.95, z + 0.075, leaf - 0.06, 0.13, 0.03, '#e2dfd5')
  const side = w - leaf - 0.32
  pane(k, x - w / 2 + 0.1 + side / 2, step + 1.22, z + 0.03, side, h - 0.72, glass)
}

function slot(k: Kit, face: Elevation, wing: Wing, lift: number, base: number, [from, to]: Vec2) {
  const w = to - from,
    x = (from + to) / 2 - face.w / 2,
    top = lift + floor * wing.storeys + 0.1
  k.box(x, (top + base) / 2, -0.36, w + 0.02, top - base, 0.08, 'matte:#454a4c')
  k.box(x, lift + 0.45, -0.3, w, 1.3, 0.06, 'matte:#71828d')
  for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.04), (top + base) / 2, -0.2, 0.1, top - base, 0.38, buff)
  for (let i = 1; i <= wing.storeys; i++) {
    const y = lift + floor * i + 0.06
    k.box(x, y, -0.27, w, 0.08, 0.14, '#dfe0dc')
    for (let j = 1; j < 5; j++) k.box(x, y - 0.04 - j * 0.085, -0.29, w, 0.03, 0.08, 'metal:#25292b', 0.5)
  }
  const roof = lift + wing.top
  k.box(x, (top + roof) / 2, -0.1, w + 0.02, roof - top, 0.2, buff)
}

function tower(k: Kit, face: Elevation, base: number, lift: number, [a, b, front, back, height]: number[]) {
  const x = (a + b) / 2 - face.w / 2,
    z = (front + back) / 2,
    top = lift + height
  k.box(x, (top + base) / 2, z, b - a, top - base, front - back, buff)
  k.box(x, top + 0.03, z, b - a + 0.08, 0.07, front - back + 0.08, coping)
}

/** The second way into flats 26 to 34, a plain door under a small slab. */
function sideDoor(k: Kit, site: Feature, face: Elevation, u: number) {
  const x = u - face.w / 2,
    y = threshold(k, site, face, x) + 0.04
  k.box(x, y + 1.06, 0.015, 1.12, 2.16, 0.06, white)
  k.box(x, y + 1.03, 0.045, 0.94, 2.04, 0.04, timber)
  pane(k, x, y + 1.5, 0.075, 0.6, 0.8, glass)
  k.box(x, y + 2.3, 0.35, 1.5, 0.16, 0.8, '#e6e4dc')
  k.box(x, y - 0.14, 0.3, 1.3, 0.26, 0.7, 'stone:#aaa397')
}

/** Flat roof just below the coping. */
function lid(k: Kit, ring: Vec2[], y: number) {
  for (const face of ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new Vector2(x, z)),
    []
  )) {
    const [a, b, c] = face.map((i) => ring[i])
    const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
    const [p, q, r] = down ? [a, c, b] : [a, b, c]
    k.tri([p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], 'matte:#626462')
  }
}

export function thorntonCourt(k: Kit, site: Feature, wings: Wing[], fronts: Record<number, Front>) {
  const { points } = site,
    level = foundationLevel(site)
  for (const wing of wings) {
    const ring = wing.ring.map((i) => points[i])
    // The fascia steps with the ground from wing to wing, as the roofs do in the survey.
    const lift =
      k.scope === 'building' ? 0 : ring.reduce((s, p) => s + terrainHeight(...p), 0) / ring.length - level
    const top = lift + wing.top
    walls(
      k,
      site,
      top,
      (face, ground, n) => {
        const i = wing.ring[n],
          { w } = face
        const outside = (i + 1) % points.length === wing.ring[(n + 1) % ring.length]
        // Inside the block only the part above a lower neighbour can show. The
        // low links stay open there, behind the stairs.
        if (!outside && wing.plain && wing.storeys === 2) return
        const base = outside ? Math.min(ground, lift - 0.12) : top - (wing.plain ? 2 : band)
        const front = (outside && fronts[i]) || {}
        const finish = front.finish ?? (wing.plain ? buff : brick)
        const gaps = [front.stair, front.slot]
          .flatMap((g) => (g ? [[g[0], g[1]]] : []))
          .sort((p, q) => p[0] - q[0])
        let from = -0.01
        for (const [a, b] of [...gaps, [w + 0.01, 0]]) {
          if (a - from > 0.03)
            k.box((from + a - w) / 2, (top + base) / 2, -0.1, a - from, top - base, 0.2, finish)
          from = b
        }
        if (!wing.plain) {
          k.box(0, top - band / 2, -0.1, w + 0.1, band, 0.3, blue)
          const n = Math.round(w / 1.2)
          for (let j = 1; j < n && outside; j++)
            pane(k, (j / n - 0.5) * w, top - band / 2, 0.062, 0.022, band, joint)
        }
        const high = wing.storeys === 2 && front.stair ? front.stair[1] : 0
        k.box(high / 2, top + 0.03, -0.1, w + 0.16 - high, 0.07, 0.36, coping)
        if (front.open) windows(k, front.open, face, base, lift, wing)
        if (front.stair) stairs(k, site, face, wing, lift, base, front)
        if (front.slot) slot(k, face, wing, lift, base, front.slot)
        if (front.tower) tower(k, face, base, lift, front.tower)
        if (front.door) sideDoor(k, site, face, front.door)
      },
      ring
    )
    lid(k, ring, top - 0.08)
    if (wing.vent) {
      const x = ring.reduce((s, p) => s + p[0], 0) / ring.length,
        z = ring.reduce((s, p) => s + p[1], 0) / ring.length
      k.box(x, top + 0.2, z, 1, 0.6, 1, buff, 0, 0.17)
      k.box(x, top + 0.53, z, 1.1, 0.07, 1.1, coping, 0, 0.17)
    }
  }
}
