import type { Feature } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { garageDoor, type P3 } from './placeParts'
import {
  bay,
  black,
  buff,
  buffPale,
  casement,
  cream,
  door,
  dormer,
  downpipe,
  facing,
  gardenDoors,
  glass,
  leaf,
  roof,
  slopeLength,
  tile,
  tiled,
  white,
} from './wellbrookParts'

// Homes round the Wellbrook Way crossroads, Girton. places/wellbrookBays.ts
// lists the sources and what is estimated.

type Home = (k: Kit, site: Feature) => void
type Paint = () => void
/** Left or right, as seen from the street. */
type Hand = -1 | 1

// The ground varies by up to 0.21 m round these outlines.
const footing = -0.5

/** Raise or lower one home, so that every floor and roof in a terrace lines up. */
const levelled = (k: Kit, site: Feature, floor: number, paint: Paint) =>
  k.at(0, k.scope === 'building' ? 0 : floor - foundationLevel(site), 0, 0, paint)

/** Ground outside the current wall at local x, relative to the floor. */
const step = (k: Kit, x: number, floor: number) => (k.scope === 'building' ? 0 : k.ground(x, 0.3) - floor)

/** Walls round the origin: front, right, back, then left. Null leaves out a shared wall. */
function shell(k: Kit, w: number, d: number, h: number, faces: (Paint | null)[], brick = buff) {
  faces.forEach((paint, i) => {
    if (!paint) return
    const turn = (i * Math.PI) / 2,
      [run, out] = i % 2 ? [d, w] : [w, d]
    k.at(Math.sin(turn) * out, 0, Math.cos(turn) * out, turn, () => {
      leaf(k, 2 * run, footing, h, brick)
      paint()
    })
  })
}
const blank = () => {}

/** Television aerial on a pole beside a gable. */
function aerial(k: Kit, x: number, z: number, from: number) {
  const top = from + 1.7
  k.rod(x, from - 1, z, x, top, z, 0.02, 'metal:#a9adaf', 4)
  k.rod(x - 0.5, top - 0.08, z, x + 0.5, top - 0.08, z, 0.012, 'metal:#a9adaf', 3)
  for (let i = 0; i < 5; i++)
    k.rod(
      x + i * 0.22 - 0.44,
      top - 0.08,
      z - 0.2,
      x + i * 0.22 - 0.44,
      top - 0.08,
      z + 0.2,
      0.008,
      'metal:#a9adaf',
      3
    )
}

// One floor level for the whole row, which falls by less than 0.1 m.
const rowFloor = 14.37
const bayWidth = 2.42

/**
 * Three-storey house of a pair. The rendered bay stands at the outer end and
 * the door beside it, so that the two doors meet in the middle of the pair.
 */
export const bayHome =
  (outer: Hand, tint: string, paint = '#efeeea'): Home =>
  (k, site) =>
    levelled(k, site, rowFloor, () =>
      facing(k, site, 3, (w, d) => {
        const eaves = 7.4,
          entry = -outer * (bayWidth + 0.75 - w)
        const front = () => {
          const x = outer * (w - bayWidth / 2 - 0.03)
          bay(k, x, footing, tint, { w: bayWidth, sills: [0.85, 3.3], light: 0.85 })
          // Two dark vent slots high in the exposed flank.
          for (const y of [4.45, 5.1]) k.box(x - outer * (bayWidth / 2), y, 0.5, 0.03, 0.06, 0.34, black)
          door(k, entry, step(k, entry, rowFloor), { paint, w: 1.4 })
          casement(k, -outer * (w - 0.55), 1.05, 0.55, 1.05, 1)
          casement(k, -outer * (w - 1.15), 3.3, 1, 1.25)
          for (const s of [-1, 1]) casement(k, s * w * 0.5, 5.75, 0.95, 1.1, 2, '')
          if (outer < 0) downpipe(k, w, footing, eaves - 0.1)
        }
        const back = () => {
          gardenDoors(k, w * 0.4, step(k, w * 0.4, rowFloor) + 0.1, 1.7)
          casement(k, -w * 0.5, 1, 1.1, 1.1)
          for (const s of [-1, 1]) {
            casement(k, s * w * 0.5, 3.4, 1.1, 1.15)
            casement(k, s * w * 0.5, 5.75, 0.95, 1.1, 2, '')
          }
          if (outer < 0) downpipe(k, -w, footing, eaves - 0.1)
        }
        shell(k, w, d, eaves, [front, outer > 0 ? blank : null, back, outer < 0 ? blank : null])
        roof(k, { w, d, eaves, ridge: 10.6, verges: outer < 0 ? [0.07, 0] : [0, 0.07] })
        if (outer > 0) aerial(k, w - 0.3, -0.3, 10.4)
      })
    )

/** Lower house at either end of the row: two storeys and a box dormer. */
export const endHome =
  (outer: Hand, paint?: string): Home =>
  (k, site) =>
    levelled(k, site, rowFloor, () =>
      facing(k, site, 3, (w, d) => {
        const slope = { d, eaves: 5.5, ridge: 9.2 },
          entry = outer * (w - 1.05)
        const front = () => {
          door(k, entry, step(k, entry, rowFloor), { paint, w: 1.6 })
          casement(k, -outer * 0.75, 0.95, 1.05, 1.25)
          for (const x of [-1.3, 1.1]) casement(k, x * outer, 3.45, 0.95, 1.3)
          downpipe(k, outer * (w - 0.1), footing, slope.eaves - 0.15)
        }
        const back = () => {
          gardenDoors(k, outer * 0.9, step(k, outer * 0.9, rowFloor) + 0.1)
          casement(k, -outer * 1.4, 1, 1.1, 1.1)
          for (const s of [-1, 1]) casement(k, s * 1.3, 3.5, 1.1, 1.2)
          downpipe(k, -outer * (w - 0.1), footing, slope.eaves - 0.15)
        }
        shell(k, w, d, slope.eaves, [front, outer > 0 ? blank : null, back, outer < 0 ? blank : null])
        roof(k, { w, ...slope, verges: outer < 0 ? [0.07, 0] : [0, 0.07] })
        dormer(k, 0.1 * outer, slope, { w: 1.95, h: 1.15, set: 1.25 })
      })
    )

type Corner = {
  /** Edge of the main front. */
  edge: number
  /** End of the main range that carries the rear wing. */
  wing: Hand
  /** Depth of the main range, width of the wing, and depth of both together. */
  depth: number
  span: number
  reach: number
  eaves: number
  ridge: number
  /** Eaves and ridge of the wing. */
  low: number
  crest: number
}
type CornerFaces = Partial<
  Record<'front' | 'gable' | 'far' | 'back' | 'outer' | 'inner' | 'end' | 'slope', Paint>
>

/**
 * L-shaped corner house. The wing runs back from one end of the main range and
 * its outer wall continues the gable. Every painter has the middle of its own
 * wall as origin. `slope` has the frame of roof() over the wing, street side
 * in front.
 */
function corner(k: Kit, site: Feature, plan: Corner, faces: CornerFaces) {
  const { edge, wing: s, depth, span, reach, eaves, ridge, low, crest } = plan
  const a = site.points[edge],
    b = site.points[(edge + 1) % site.points.length],
    w = length(a, b) / 2
  const half = span / 2,
    u = s * (w - half),
    run = (reach - depth) / 2,
    mid = -(reach + depth) / 2
  const side = (x: number, z: number, turn: number, size: number, h: number, paint: Paint = blank) =>
    k.at(x, 0, z, turn, () => {
      leaf(k, size, footing, h)
      paint()
    })
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    const right = Math.PI / 2
    side(0, 0, 0, 2 * w, eaves, faces.front)
    side(s * w, -depth / 2, s * right, depth, eaves, faces.gable)
    side(-s * w, -depth / 2, -s * right, depth, eaves, faces.far)
    side(0, -depth, Math.PI, 2 * w, eaves, faces.back)
    side(s * w, mid, s * right, 2 * run, low, faces.outer)
    side(s * (w - span), mid, -s * right, 2 * run, low, faces.inner)
    side(u, -reach, Math.PI, span, low, faces.end)
    k.at(0, 0, -depth / 2, 0, () => {
      roof(k, { w, d: depth / 2, eaves, ridge })
      aerial(k, 0.3 - s * w * 0.8, -0.3, ridge - 0.2)
    })
    k.at(u, 0, mid, s * right, () => {
      roof(k, { w: run, d: half, eaves: low, ridge: crest, verges: s > 0 ? [0, 0.07] : [0.07, 0] })
      faces.slope?.()
    })
    // Carry the wing roof on to the rear slope of the main range.
    const q = ((crest - eaves) * half) / (crest - low),
      z = ((crest - eaves) * depth) / 2 / (ridge - eaves) - depth,
      full = slopeLength(half, crest - low)
    const [back, front]: P3[] = [
      [u, crest, -depth],
      [u, crest, z],
    ]
    tiled(k, [front, back, [u - q, eaves, -depth]], tile, full)
    tiled(k, [back, front, [u + q, eaves, -depth]], tile, full)
    k.rod(u, crest + 0.01, -depth, u, crest + 0.01, z, 0.085, tile, 6)
  })
}

/** Planted basket under a window. */
function basket(k: Kit, x: number, bloom: string) {
  k.ball(x, 0.76, 0.2, 0.36, 0.17, 0.19, 'grass:#4d6b3c')
  k.ball(x - 0.06, 0.86, 0.23, 0.25, 0.11, 0.15, 'matte:' + bloom)
}

/** The seen corner house: main front to the short street, gable to the main street. */
export const seenCorner: Home = (k, site) => {
  const floor = foundationLevel(site)
  corner(
    k,
    site,
    { edge: 4, wing: -1, depth: 4.62, span: 4.53, reach: 10.87, eaves: 5.1, ridge: 8, low: 5.1, crest: 8 },
    {
      front() {
        for (const x of [-3.5, 3.4]) {
          casement(k, x, 0.95, 1.3, 1.22)
          casement(k, x, 3.32, 1.25, 1.22, 2, '')
        }
        for (const x of [-1, 0.95]) casement(k, x, 3.4, 0.46, 1.14, 1, '')
        door(k, -0.15, step(k, -0.15, floor), { paint: '#2c3034', w: 1.95, style: 'leanTo' })
        for (const x of [-5.1, 5.1]) downpipe(k, x, footing, 4.9)
        k.box(4.55, 0.85, 0.09, 0.42, 0.62, 0.18, white)
        basket(k, -3.5, '#c98b9d')
      },
      gable() {
        casement(k, 0.25, 0.95, 0.95, 1.22)
        casement(k, 0.25, 3.35, 0.95, 1.22)
        basket(k, 0.25, '#b9546b')
      },
      outer() {
        for (const x of [-1.75, 1.35]) {
          casement(k, x, 0.95, 0.9, 1.22)
          casement(k, x, 3.35, 0.9, 1.2, 2, '')
          basket(k, x, x < 0 ? '#c8455a' : '#d3a0b0')
        }
        downpipe(k, -2.95, footing, 4.9)
      },
      back() {
        door(k, -2.7, step(k, -2.7, floor), { style: 'none' })
        casement(k, -4.1, 1, 0.9, 1.1)
        casement(k, -3.2, 3.35, 1.15, 1.2, 2, '')
      },
      inner() {
        gardenDoors(k, 0.9, step(k, 0.9, floor) + 0.1)
        casement(k, -1.6, 1, 1.1, 1.1)
        casement(k, 0.2, 3.35, 1.15, 1.2, 2, '')
      },
      end() {
        casement(k, 0, 3.35, 0.95, 1.2)
      },
    }
  )
}

/** Its partner across the main street keeps the low wing with two gabled dormers. */
export const facingCorner: Home = (k, site) => {
  const floor = foundationLevel(site)
  const low = 3.65,
    crest = 6.2
  corner(
    k,
    site,
    { edge: 4, wing: 1, depth: 6.12, span: 3.94, reach: 12.57, eaves: 5.1, ridge: 7.8, low, crest },
    {
      front() {
        for (const x of [-3.7, 3.7]) {
          casement(k, x, 0.95, 1.3, 1.22)
          casement(k, x, 3.42, 1.25, 1.22, 2, '')
        }
        for (const x of [-1.1, 0.85]) casement(k, x, 3.5, 0.46, 1.14, 1, '')
        door(k, 0.1, step(k, 0.1, floor), { w: 1.95, style: 'leanTo' })
        for (const x of [-5.4, 5.4]) downpipe(k, x, footing, 4.95)
      },
      gable() {
        casement(k, 0.4, 0.95, 0.95, 1.22)
        casement(k, 0.4, 3.45, 0.95, 1.22)
      },
      outer() {
        for (const x of [-1.6, 1.55]) casement(k, x, 0.95, 0.9, 1.22)
        downpipe(k, 3.05, footing, 3.5)
      },
      slope() {
        for (const x of [-1.6, 1.55])
          dormer(k, x, { d: 1.97, eaves: low, ridge: crest }, { style: 'gable', w: 0.95, h: 1.15, set: 0.3 })
      },
      back() {
        gardenDoors(k, 2, step(k, 2, floor) + 0.1)
        for (const [x, y] of [
          [4.3, 1],
          [4.2, 3.42],
          [0.7, 3.42],
        ])
          casement(k, x, y, 1.1, 1.15, 2, y > 2 ? '' : undefined)
      },
      inner() {
        gardenDoors(k, 1, step(k, 1, floor) + 0.1)
        casement(k, -1.6, 1, 1.1, 1.1)
      },
    }
  )
}

/** Third corner house, behind its clipped hedge. */
export const hedgeCorner: Home = (k, site) => {
  const floor = foundationLevel(site)
  const low = 3.6,
    crest = 6.2
  corner(
    k,
    site,
    { edge: 1, wing: -1, depth: 4.86, span: 5.5, reach: 12.21, eaves: 5, ridge: 7.7, low, crest },
    {
      front() {
        for (const x of [-3.3, 3.2]) {
          casement(k, x, 0.95, 1.3, 1.22)
          casement(k, x, 3.27, 1.25, 1.2, 2, '')
        }
        casement(k, -0.1, 3.35, 0.9, 1.12, 2, '')
        door(k, -0.1, step(k, -0.1, floor), { paint: '#33453f', w: 1.7 })
        for (const x of [-4.6, 4.6]) downpipe(k, x, footing, 4.8)
      },
      gable() {
        casement(k, 0.35, 0.95, 0.95, 1.22)
        casement(k, 0.35, 3.35, 0.95, 1.2)
      },
      far: () => casement(k, -0.3, 3.35, 0.6, 1.1, 1),
      outer() {
        for (const x of [-2, 1.7]) casement(k, x, 0.95, 1.1, 1.22)
        downpipe(k, -3.5, footing, 3.45)
      },
      slope() {
        for (const x of [-2, 1.7])
          dormer(k, x, { d: 2.75, eaves: low, ridge: crest }, { style: 'gable', w: 1, h: 1.15, set: 0.4 })
      },
      back() {
        door(k, -2.2, step(k, -2.2, floor), { style: 'none' })
        casement(k, -3.7, 1, 1, 1.1)
        casement(k, -2.6, 3.3, 1.15, 1.15, 2, '')
      },
      inner() {
        gardenDoors(k, 0.6, step(k, 0.6, floor) + 0.1)
        casement(k, -2, 1, 1.1, 1.1)
      },
      end: () => casement(k, 0, 0.95, 1.3, 1.2),
    }
  )
}

/** Small-paned window in the manner of a sash, with a stone sill. */
function smallPaned(k: Kit, x: number, y: number, w: number, h: number) {
  const mid = y + h / 2
  k.box(x, mid, 0.01, w, h, 0.03, glass)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.03), mid, 0.03, 0.06, h, 0.06, white)
  for (const v of [0.03, h / 2, h - 0.03]) k.box(x, y + v, 0.031, w, 0.06, 0.062, white)
  for (const s of [-1, 1]) k.box(x + (s * w) / 6, mid, 0.031, 0.025, h, 0.014, white)
  for (const t of [0.25, 0.75]) k.box(x, y + h * t, 0.032, w, 0.025, 0.014, white)
  k.box(x, y - 0.06, 0.05, w + 0.14, 0.12, 0.14, 'stone:#ddd5c4')
}

/** Half of the three-storey pair: buff brick over a rendered ground floor. */
export const tallHome =
  (party: Hand, paint: string): Home =>
  (k, site) => {
    const floor = 14.06,
      eaves = 7.7,
      band = 2.62
    levelled(k, site, floor, () =>
      facing(k, site, 1, (w, d) => {
        /** Render stands just proud of the brick, and carries its own openings. */
        const lower = (size: number, paint: Paint) => {
          k.box(0, (band + footing) / 2, 0.01, size + 0.04, band - footing, 0.03, cream)
          k.at(0, 0, 0.025, 0, paint)
        }
        const front = () => {
          for (const x of [-2.6, 0, 2.6]) {
            smallPaned(k, x, 3.3, 0.95, 1.5)
            smallPaned(k, x, 5.85, 0.95, 1.3)
          }
          lower(2 * w, () => {
            const x = party * 1.3
            door(k, x, step(k, x, floor), { paint, w: 1.5 })
            smallPaned(k, party * 3, 1, 0.95, 1.2)
            smallPaned(k, -party * 1.9, 0.95, 1.5, 1.25)
          })
          if (party > 0) downpipe(k, w, footing, eaves - 0.1)
          downpipe(k, -party * (w - 0.12), footing, eaves - 0.1)
        }
        const back = () => {
          for (const x of [-2.2, 1.9]) {
            smallPaned(k, x, 3.3, 1.05, 1.4)
            smallPaned(k, x, 5.85, 1.05, 1.3)
          }
          lower(2 * w, () => {
            gardenDoors(k, 1.7, step(k, 1.7, floor) + 0.1)
            smallPaned(k, -1.9, 1, 1.1, 1.15)
          })
          if (party > 0) downpipe(k, -w, footing, eaves - 0.1)
        }
        const end = () => lower(2 * d, blank)
        shell(k, w, d, eaves, [front, party < 0 ? end : null, back, party > 0 ? end : null], buffPale)
        roof(k, {
          w,
          d,
          eaves,
          ridge: 10.3,
          brick: buffPale,
          verges: party > 0 ? [0.07, 0] : [0, 0.07],
        })
      })
    )
  }

type Detached = {
  edge: number
  eaves: number
  ridge: number
  door: number
  paint: string
  style?: 'flat' | 'leanTo'
  /** Middle and width of the front windows on each floor. */
  ground: [number, number][]
  upper: [number, number][]
  dormers?: number[]
}
/** Detached house with its ridge along the street. */
export const detached =
  (plan: Detached): Home =>
  (k, site) =>
    facing(k, site, plan.edge, (w, d) => {
      const { eaves, ridge, door: entry } = plan
      const floor = foundationLevel(site),
        // Upper windows sit tight under the boxed eaves.
        sill = eaves - ((ridge - eaves) / d) * 0.24 - 1.45
      const front = () => {
        for (const [x, size] of plan.ground) casement(k, x, 0.95, size, 1.22)
        for (const [x, size] of plan.upper) casement(k, x, sill, size, 1.2, size > 0.6 ? 2 : 1, '')
        door(k, entry, step(k, entry, floor), { paint: plan.paint, style: plan.style, w: 1.8 })
        for (const s of [-1, 1]) downpipe(k, s * (w - 0.22), footing, eaves - 0.15)
      }
      const back = () => {
        gardenDoors(k, -w * 0.45, step(k, -w * 0.45, floor) + 0.1)
        casement(k, w * 0.45, 1, 1.2, 1.1)
        for (const x of [-0.55, 0.05, 0.55])
          casement(k, x * w, sill, x === 0.05 ? 0.6 : 1.15, 1.15, x === 0.05 ? 1 : 2, '')
      }
      shell(k, w, d, eaves, [front, () => casement(k, 0.4, sill, 0.6, 1.1, 1), back, blank])
      roof(k, { w, d, eaves, ridge })
      for (const x of plan.dormers ?? [])
        dormer(k, x, { d, eaves, ridge }, { style: 'gable', w: 1.05, h: 1.15, set: 0.75 })
    })

/** Unmapped brick garage under a pitched roof, centred on the local origin at ground level. */
export function garage(k: Kit, w: number, d: number, doors: number[], ridge = 4.6) {
  const eaves = 2.45
  const front = () => {
    for (const x of doors) garageDoor(k, x, 0, 2.3, '#e9e7e0')
  }
  shell(k, w / 2, d / 2, eaves, [front, blank, blank, blank])
  roof(k, { w: w / 2, d: d / 2, eaves, ridge })
}
