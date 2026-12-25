import type { Feature } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { on, pane, pierced, shelf, type Hole } from './groveParts'
import { pitched, sheet, type P3 } from './placeParts'

// Council maisonettes off Histon Road, in bays of 5.95 m between brick cross walls.
// The upper homes have a roof terrace on one side and an access deck on the other.
// X runs along the terrace side from its left end as seen from outdoors, V is the depth
// behind the outline there, and Z is -V.

/** Storey height. */
export const storey = 2.7
// The pale brick scan tinted to `gault:#a27c5c` of the street files, for Gibbons House next door.
export const brick = 'stock:#fddabe',
  white = 'matte:#e6e4dc',
  slab = 'matte:#d3cfc4',
  glass = 'glass:#46525a'
const roofing = 'matte:#5a5651',
  black = 'metal:#3b3b3a',
  felt = 'matte:#6b6e70'
const doors = ['#2f4a5c', '#6d2f2c', '#3d5a45', '#e2dfd6', '#4a4d52', '#7b8f9c']

export type Block = {
  /** Number of bays. */
  bays: number
  /** Depths where the terrace begins, where the top storeys stand and where they end. */
  front: number
  main: [from: number, to: number]
  /** Storeys below the terrace, and all of them. */
  low: number
  floors: number
  eaves: number
  ridge: number
  /** Depth of the outer edge of the access deck, and its storey. */
  deck: [to: number, storey: number]
}

/** A row of lights over white panels between the cross walls, in flat pieces for the long fronts. */
function screen(k: Kit, w: number, bays: number, y: number, sill: number, head: number, top: number) {
  const step = w / bays
  pane(k, 0, w, y, sill, 0, white)
  pane(k, 0, w, sill, head, -0.03, glass)
  pane(k, 0, w, head, top, 0, white)
  k.box(w / 2, sill, 0.03, w, 0.07, 0.08, white)
  for (let i = 0; i < bays; i++)
    for (const t of [0.02, 0.25, 0.5, 0.75, 0.98]) {
      const x = (i + t) * step
      pane(k, x - 0.05, x + 0.05, sill, head, 0, white)
    }
}
/** Brick cross walls standing in front of the panels, with a rain pipe at every second one. */
function piers(k: Kit, w: number, bays: number, y: number, Y: number) {
  for (let i = 0; i <= bays; i++) {
    const x = Math.min(w - 0.15, Math.max(0.15, (i * w) / bays))
    k.box(x, (y + Y) / 2, 0.02, 0.3, Y - y, 0.26, brick)
    if (i % 2) k.box(x, (y + Y) / 2, 0.19, 0.08, Y - y, 0.08, black)
  }
}
/** Windows and doors in a brick wall. Doors have a colour, windows their number of lights. */
export type Opening = Hole & { door?: string; lights?: number }
export function brickWall(k: Kit, w: number, y: number, Y: number, holes: Opening[]) {
  pierced(
    k,
    [0, w],
    [y, Y],
    brick,
    holes.map((h) => ({ ...h, deep: 0.1 }))
  )
  for (const { x, w: wide, y: foot, h, door, lights = 2 } of holes) {
    const [l, r, top] = [x - wide / 2, x + wide / 2, foot + h]
    if (door) {
      pane(k, l, r, foot, top, -0.08, white)
      pane(k, l + 0.07, r - 0.07, foot, top - 0.07, -0.06, 'matte:' + door)
      if (wide < 1.3) pane(k, l + 0.24, r - 0.24, foot + 1.25, top - 0.25, -0.045, glass)
      else
        for (let i = 1; i < 6; i++)
          pane(k, l + 0.1, r - 0.1, foot + i * 0.36, foot + i * 0.36 + 0.03, -0.05, slab)
      continue
    }
    pane(k, l, r, foot, top, -0.09, glass)
    for (let i = 0; i <= lights; i++) {
      const at = l + 0.03 + (i / lights) * (wide - 0.06)
      pane(k, at - 0.035, at + 0.035, foot, top, -0.06, white)
    }
    for (const v of [foot + 0.03, top - 0.03]) pane(k, l, r, v - 0.035, v + 0.035, -0.055, white)
    k.box(x, foot - 0.03, 0.03, wide + 0.1, 0.06, 0.12, slab)
  }
}
/** A low brick wall round a terrace or a deck, white inside, with a dark coping. */
function parapet(k: Kit, w: number, y: number, high: number) {
  pane(k, 0, w, y, y + high, 0, brick)
  k.at(w, 0, -0.2, Math.PI, () => pane(k, 0, w, y, y + high, 0, white))
  k.box(w / 2, y + high + 0.03, -0.1, w + 0.04, 0.07, 0.28, black)
}

export function maisonettes(k: Kit, site: Feature, edge: number, b: Block) {
  const p = site.points,
    n = p.length
  const level = foundationLevel(site)
  const foot =
    k.scope === 'building'
      ? -0.12
      : Math.min(...p.map((q, i) => wallProfile(q, p[(i + 1) % n], level, -0.12).base))
  const [from, to] = b.main,
    [out, high] = b.deck
  const terrace = b.low * storey,
    deck = high * storey
  on(k, p[edge], p[(edge + 1) % n], (w) => {
    const step = w / b.bays
    const each = (paint: (x: number, i: number) => void) => {
      for (let i = 0; i < b.bays; i++) paint((i + 0.5) * step, i)
    }
    /** Openings that swap sides from one home to the next, so that two doors stand together. */
    const pairs = (make: (x: (u: number) => number, i: number) => Opening[]) => {
      const holes: Opening[] = []
      each((x, i) => holes.push(...make((u) => x + (i % 2 ? -u : u), i)))
      return holes
    }

    // Terrace side.
    k.at(0, 0, -b.front, 0, () => {
      brickWall(
        k,
        w,
        foot,
        storey - 0.3,
        pairs((x, i) => [
          { x: x(-1.35), w: 1.9, y: 0.95, h: 1.3, lights: 3 },
          { x: x(0.55), w: 0.95, y: 0.02, h: 2.15, door: doors[(i * 5 + 1) % 6] },
          { x: x(1.9), w: 1.2, y: 0.95, h: 1.3 },
        ])
      )
      // The edge of each floor is a white band.
      k.box(w / 2, storey - 0.15, 0, w + 0.03, 0.3, 0.08, white)
      for (let i = 1; i < b.low; i++) {
        screen(k, w, b.bays, i * storey, i * storey + 0.95, (i + 1) * storey - 0.35, (i + 1) * storey)
        k.box(w / 2, i * storey + 0.02, 0.02, w, 0.3, 0.1, white)
      }
      if (b.low > 1) piers(k, w, b.bays, storey, terrace)
      parapet(k, w, terrace, 0.8)
    })
    shelf(k, 0, w, terrace + 0.03, -from, -b.front, felt)
    // Raked walls part the terraces.
    const back = terrace + 2,
      lip = terrace + 0.8
    for (let i = 0; i <= b.bays; i++) {
      const x = Math.min(w - 0.11, Math.max(0.11, i * step))
      for (const s of [-1, 1]) {
        const side = x + s * 0.11
        const ring: P3[] = [
          [side, terrace, -b.front],
          [side, terrace, -from],
          [side, back, -from],
          [side, lip, -b.front],
        ]
        sheet(k, s > 0 ? ring : ring.reverse(), brick)
      }
      const rake = Math.hypot(back - lip, from - b.front)
      k.box(
        x,
        (back + lip) / 2 + 0.03,
        -(from + b.front) / 2,
        0.28,
        0.07,
        rake,
        black,
        Math.atan2(back - lip, from - b.front)
      )
    }
    upper(k, w, b, terrace, from)

    // Deck side, from its own left end.
    k.at(w, 0, -to, Math.PI, () => {
      brickWall(
        k,
        w,
        foot,
        storey,
        pairs((x, i) => [
          { x: x(-1.9), w: 0.95, y: 0.02, h: 2.1, door: doors[(i * 5) % 6] },
          { x: x(-0.5), w: 1.1, y: 1.05, h: 1.1 },
          { x: x(1.5), w: 1.6, y: 1.05, h: 1.1 },
        ])
      )
      for (let i = 1; i < b.floors; i++) {
        const y = i * storey,
          Y = i === b.floors - 1 ? b.eaves : y + storey
        // Front doors open on the deck, and on the storey two above it none do.
        if (i === high || (high === 2 && i === 1))
          brickWall(
            k,
            w,
            y,
            Y,
            pairs((x, j) => [
              { x: x(-1.9), w: 0.95, y: y + 0.05, h: 2.05, door: doors[(j * 5 + 2 + i) % 6] },
              { x: x(0.3), w: 1.7, y: y + 1.05, h: 1.1, lights: 3 },
            ])
          )
        else {
          screen(k, w, b.bays, y, y + 1, y + 2.2, Y)
          piers(k, w, b.bays, y, Y)
        }
      }
    })
    // The deck with its parapet.
    const deep = out - to
    k.box(w / 2, deck - 0.12, -(to + out) / 2, w, 0.24, deep, slab)
    k.at(w, 0, -out, Math.PI, () => {
      k.box(w / 2, deck - 0.12, 0.02, w + 0.03, 0.3, 0.08, white)
      parapet(k, w, deck, 0.85)
      if (high === 1)
        for (let i = 0; i <= b.bays; i++) {
          const x = Math.min(w - 0.15, Math.max(0.15, i * step))
          k.box(x, (foot + deck) / 2, -0.15, 0.3, deck - foot, 0.3, brick)
        }
    })

    // End walls in brick with white bands at the floors.
    for (const s of [-1, 1])
      k.at(s > 0 ? w : 0, 0, 0, (s * Math.PI) / 2, () => {
        const at = (v: number) => s * v
        const wall = (v: number, V: number, y: number, Y: number) =>
          pane(k, Math.min(at(v), at(V)), Math.max(at(v), at(V)), y, Y, 0, brick)
        wall(b.front, from, foot, terrace)
        wall(from, to, foot, b.eaves)
        wall(to, out, deck, deck + 0.85)
        for (let i = 1; i < b.floors; i++) {
          const v = i <= b.low ? b.front : from
          k.box((at(v) + at(to)) / 2, i * storey - 0.15, 0.01, to - v, 0.3, 0.05, white)
        }
      })

    const middle = (from + to) / 2
    k.at(w / 2, 0, -middle, 0, () =>
      pitched(k, {
        w: w / 2,
        d: (to - from) / 2,
        eaves: b.eaves,
        ridge: b.ridge,
        finish: roofing,
        wall: brick,
        over: 0.35,
        verge: 0.12,
        trim: white,
      })
    )
  })
}

/** The storeys which stand back behind the terrace. */
function upper(k: Kit, w: number, b: Block, terrace: number, from: number) {
  k.at(0, 0, -from, 0, () => {
    for (let i = b.low; i < b.floors; i++) {
      const y = i * storey,
        Y = i === b.floors - 1 ? b.eaves : y + storey
      screen(k, w, b.bays, y, y + 0.95, y + 2.3, Y)
    }
    piers(k, w, b.bays, terrace, b.eaves - 0.1)
  })
}
