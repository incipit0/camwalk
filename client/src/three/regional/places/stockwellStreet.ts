import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { face as upward } from '../eddingtonGround'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { boardFence, gardenWall, lampColumn, pave, shrub, type P3 } from '../placeParts'
import { thicket } from '../ruralParts'
import {
  black,
  buff,
  chimney,
  cream,
  door,
  dormer,
  flat,
  fronted,
  grade,
  joinery,
  lead,
  masonry,
  pale,
  pane,
  part,
  red,
  rim,
  roof,
  sash,
  shade,
  side,
  slates,
  sooty,
  stone,
  terrace,
  white,
  type Look,
  type Opening,
  type Ring,
  type Row,
} from '../stockwellParts'
import plan, {
  bins,
  bollards,
  camp,
  cars,
  church,
  last,
  oneWay,
  permits,
  planters,
  poles,
  stock,
  walls as boundaries,
  wheeled,
} from './plans/stockwellStreet'

// Stockwell Street, Campbell Street, the closure in the middle of Argyle Street and the
// houses just east of it.
// Outlines: OpenStreetMap. Eaves, ridges and most chimneys: Environment Agency 1 m lidar,
// December 2019. The homes of 2021 were built later, so their levels are estimates.
// Fronts, colours, paving and furniture: Geograph photographs by N Chadwick, 3776227 and
// 3776228 (5 October 2013), 4849965 and 4849967 (17 October 2015), 6927604 and 6927607 (3 October 2020),
// 7836127, 7836133 and 7836135 (16 July 2023), and by John Sutton, 6084403 (10 March 2019),
// 6920689 (3 August 2021), 7015591 (11 November 2021) and 7974368 (12 February 2025).
// https://www.geograph.org.uk/photo/7836133
// Estimated: house counts in the long rows, openings away from the photographs, door
// colours, rear walls, garden fences, the end of Campbell Street, and each car, pole and bin.

const footing = -0.3,
  scarlet = '#a52a2a',
  dark = '#3a3f42'
const span = (ring: Ring) => length(ring[0], ring[1])

/** The cream house with red sashes at the corner of Stockwell Street. */
function creamHouse(k: Kit, site: Feature) {
  const eaves = 5.3,
    ridge = 7.7,
    trim: Look = { frame: scarlet, sill: '#ddd8cb' }
  fronted(k, site, 3, (ring) => {
    const w = span(ring),
      split = 12.5
    const main = part(ring, [0, split]),
      low = part(ring, [split, w])
    masonry(
      k,
      [0, split],
      [footing, eaves],
      cream,
      [
        sash(k, 2, 0.9, 1.7, 1.45, { ...trim, cols: 3 }),
        sash(k, 4.9, 1.2, 0.6, 0.95, trim),
        door(k, 7.2, grade(k, site, 7.2) + 0.05, 2.45, 0.86, scarlet, {
          frame: scarlet,
          surround: '',
          fan: 0.32,
        }),
        sash(k, 10.2, 0.85, 1, 1.6, { ...trim, cols: 2 }),
        ...[2, 6.2, 10.4].map((x) => sash(k, x, 3.2, 0.95, 1.6, { ...trim, cols: 2 })),
      ],
      black
    )
    for (let i = 0; i < 44; i++) k.box((i + 0.5) * (split / 44), eaves - 0.17, 0.04, 0.12, 0.12, 0.08, cream)
    k.box(split / 2, eaves - 0.06, 0.05, split, 0.1, 0.1, cream)
    k.box(split - 0.25, 2.6, 0.06, 0.08, 5.1, 0.08, black)
    // Stockwell Street gable, with a blank red-bordered plaque
    side(k, main, 3, (w) => {
      masonry(
        k,
        [0, w],
        [footing, eaves],
        cream,
        [
          sash(k, 0.8, 1.35, 0.45, 0.75, trim),
          sash(k, w - 1.05, 0.9, 1.25, 1.5, { ...trim, cols: 2 }),
          sash(k, w - 1.3, 3.2, 0.95, 1.6, trim),
        ],
        black
      )
      rim(k, [0.55, 1.2], [3.85, 4.35], 0.05, 0.03, scarlet)
      pane(k, [0.6, 1.15], [3.9, 4.3], 0.012, '#e9d9cf')
    })
    side(k, main, 1, (w) => masonry(k, [0, w], [2.4, eaves], cream))
    side(k, main, 2, (w) => masonry(k, [0, w], [footing, eaves], cream))
    roof(k, main, { eaves, ridge, finish: slates[1], ends: [cream, cream] })
    const half = length(main[0], main[3]) / 2
    for (const x of [2.6, 6.2, 9.9])
      dormer(k, x, [1, 1.15], 0.42, { eaves, ridge }, half, lead, (y) => [
        sash(k, 0.5, y + 0.12, 0.78, 0.9, { frame: scarlet, sill: '', deep: 0.05 }),
      ])
    // Single-storey range to the east
    const height = 2.7
    side(k, low, 0, (w) =>
      masonry(
        k,
        [0, w],
        [footing, height],
        cream,
        [
          sash(k, 2.3, 0.95, 1.4, 1.1, { ...trim, cols: 2 }),
          door(k, w - 1, grade(k, site, w - 1) + 0.05, 2.15, 0.9, scarlet, {
            frame: scarlet,
            glazed: true,
            surround: '',
            fan: 0,
          }),
        ],
        black
      )
    )
    side(k, low, 2, (w) => masonry(k, [0, w], [footing, height], cream))
    flat(k, low, height)
  })
}

/** The white house across the street, with its long front to Argyle Street. */
function rosaHouse(k: Kit, site: Feature) {
  const eaves = 5.5,
    ridge = 7
  fronted(k, site, 3, (ring) => {
    const w = span(ring)
    const entry = (x: number, paint: string) =>
      door(k, x, grade(k, site, x) + 0.05, 2.45, 0.82, paint, { surround: '', fan: 0.36 })
    const cornice = (w: number) => {
      k.box(w / 2, eaves - 0.09, 0.07, w + 0.1, 0.14, 0.14, joinery)
      k.box(w / 2, eaves - 0.24, 0.03, w + 0.04, 0.1, 0.06, white)
      const n = Math.round(w / 0.28)
      for (let i = 0; i < n; i++) k.box(((i + 0.5) * w) / n, eaves - 0.35, 0.03, 0.12, 0.12, 0.06, white)
    }
    masonry(
      k,
      [0, w],
      [footing, eaves],
      white,
      [
        ...[2.1, 7.4, 11.4].map((x, i) => sash(k, x, 0.75, 0.82, 1.65, { cols: 1, blind: i === 1 })),
        entry(4.7, '#d9d6cc'),
        entry(9.5, '#c9ccc8'),
        ...[2.1, 5.9, 9.1, 11.4].map((x, i) => sash(k, x, 3.4, 0.75, 1.45, { blind: i === 2 })),
      ],
      black
    )
    cornice(w)
    side(k, ring, 1, (w) => {
      masonry(
        k,
        [0, w],
        [footing, eaves],
        white,
        [sash(k, w * 0.53, 0.72, 1.65, 1.7, { cols: 3, blind: true })],
        black
      )
      cornice(w)
      pane(k, [w * 0.54 - 0.42, w * 0.54 + 0.42], [4.12, 4.62], 0.012, '#e8e6de')
      rim(k, [w * 0.54 - 0.42, w * 0.54 + 0.42], [4.12, 4.62], 0.06, 0.024, black)
      k.box(0.98, 3.35, 0.012, 1.5, 0.22, 0.024, '#efeee8')
      k.sign(0.98, 3.35, 0.028, 1.46, 0.19, 'STOCKWELL STREET', '#f0efe9', '#22231f', 0, {
        weight: 600,
        height: 0.58,
        border: true,
      })
    })
    side(k, ring, 2, (w) => masonry(k, [0, w], [footing, eaves], white))
    side(k, ring, 3, (w) => masonry(k, [0, w], [footing, eaves], white))
    roof(k, ring, { eaves, ridge, finish: slates[0], ends: [white], hips: [0, 2] })
    chimney(k, w - 4.6, (ring[3][1] + ring[2][1]) / 4, [1.15, 0.7], eaves + 0.6, 8.5, sooty, [2, 2])
  })
}

/** One of the two buff brick houses of 2021. The first has the metal dormer and the tall gable stack. */
function newHouse(k: Kit, site: Feature, first: boolean) {
  const eaves = 5.6,
    ridge = 8,
    brick = 'stock:#f0f1e8',
    proud = 'stock:#e2e2d6',
    grey: Look = { frame: dark, rows: 1, sill: '', deep: 0.16 }
  fronted(k, site, 3, (ring) => {
    const w = span(ring),
      main = part(ring, [0, w], [0, 8]),
      back = part(ring, [0, w], [8, 16])
    // The two houses mirror each other about their doors.
    const at = (x: number) => (first ? x : w - x)
    masonry(k, [0, w], [footing, eaves], brick, [
      sash(k, at(1.3), 0.75, 1.15, 1.7, grey),
      sash(k, at(1.3), 3.5, 1.1, 1.5, grey),
      sash(k, at(3.95), 3.5, 0.7, 1.5, grey),
      door(k, at(4.05), grade(k, site, at(4.05)) + 0.03, 2.5, 0.86, first ? '#5e8a6c' : '#55806a', {
        frame: dark,
        surround: '',
        fan: 0.34,
      }),
    ])
    // Headers stand out from the wall in the same brick at the first floor and the eaves.
    for (const [y, rows] of [
      [2.72, 4],
      [eaves - 0.42, 3],
    ])
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < 20; i++) {
          if ((i + j) % 2) continue
          const u = ((i + 0.5) * w) / 20
          k.box(u, y + j * 0.085, 0.014, w / 22, 0.066, 0.028, proud)
        }
    side(k, main, first ? 3 : 1, (w) => masonry(k, [0, w], [first ? footing : 4.6, eaves], brick))
    side(k, main, 2, (w) =>
      masonry(k, [0, w], [2.6, eaves], brick, [sash(k, w / 2, 3.6, 1.5, 1.3, { ...grey, cols: 2 })])
    )
    roof(k, main, {
      eaves,
      ridge,
      finish: 'slate:#878b94',
      ends: first ? [brick] : [undefined, brick],
      over: 0.1,
    })
    if (first) {
      dormer(k, 1.75, [2.6, 1.75], 0.3, { eaves, ridge }, 4, 'metal:#4a4e52', (y) => [
        sash(k, 1.75, y + 0.3, 1.35, 1.2, { frame: '#2f3437', cols: 2, rows: 1, sill: '', deep: 0.05 }),
      ])
      k.at(0.45, 0, -0.3, 0, () => {
        const y = eaves + 0.3 * 0.6
        for (const u of [0.02, 0.35, 0.68, 2.58]) k.box(u, y + 0.87, 0.02, 0.03, 1.75, 0.04, '#383c40')
      })
      // The stack has two openings under a flat cap.
      const z = -3.4
      k.box(0.3, 7.9, z, 0.6, 3.2, 1.5, brick)
      for (const v of [-0.34, 0.34])
        for (const [u, turn] of [
          [-0.004, -Math.PI / 2],
          [0.604, Math.PI / 2],
        ])
          k.at(u, 0, z + v, turn, () => pane(k, [-0.22, 0.22], [8.95, 9.3], 0.012, '#4a443b'))
    } else {
      // Rooflight
      const u = 2.2,
        pitch = Math.atan2(ridge - eaves, 4)
      k.box(u, eaves + 1.15, -1.92 + 0.03, 0.8, 1.1, 0.07, '#2f3437', pitch - Math.PI / 2)
      k.box(u, eaves + 1.18, -1.9 + 0.03, 0.66, 0.96, 0.07, 'glass:#5b6770', pitch - Math.PI / 2)
    }
    // Low rear range over the rest of the plot
    for (const i of [1, 2, 3]) side(k, back, i, (w) => masonry(k, [0, w], [footing, 2.9], brick))
    flat(k, back, 2.9)
  })
}

const rosaTerrace: Row = {
  front: 0,
  houses: 6,
  eaves: 5.7,
  ridge: 7.4,
  doors: 1,
  slate: 1,
  paints: ['#2f4a3a', '#8b8e8c', '#22305c', '#25282a', '#5f8f8c', '#dcd9cf'],
  // The slates of the white house run on over this end.
  ends: [slates[1], sooty],
}
const westRow: Row = {
  front: 0,
  houses: 13,
  eaves: 5.6,
  ridge: [
    [25, 7.1],
    [60, 7.5],
  ],
  doors: 0,
  slate: 2,
  brick: 'stock:#dcdccb',
  banded: [0, 6],
  fronts: { 3: white, 7: cream, 9: white, 10: cream, 12: white },
  paints: ['#22305c', '#e0ddd2', '#8d5a34', '#25282a', '#2f4a3a', '#8fa3ad', '#7a2f2a', '#dcd9cf'],
  ends: [sooty, sooty],
  rear: [5, 12],
}
const eastRow: Row = {
  front: 2,
  houses: 12,
  eaves: 5.6,
  ridge: [
    [29, 7.1],
    [58, 7.6],
  ],
  doors: 1,
  slate: 0,
  fronts: { 4: cream },
  frames: { 6: '#2f6a4a', 7: '#2f6a4a', 10: '#3c5f4c' },
  paints: ['#25282a', '#2f4a3a', '#8fa3ad', '#dcd9cf', '#8d5a34', '#22305c', '#2f6a4a'],
  ends: [sooty],
  rear: [0, 4],
}
/** One house of a short row along Argyle Street. */
const argyle = (front: 1 | 3, doors: 0 | 1, paint: string, rest: Partial<Row> = {}): Row => ({
  front,
  houses: 1,
  eaves: 5.4,
  ridge: 7.5,
  doors,
  stacks: [],
  paints: [paint],
  ...rest,
})

/** The house at the corner of Charles Street, with roughcast on its gable. */
function charlesCorner(k: Kit, site: Feature) {
  const rough = 'matte:#c4bba4'
  terrace(k, site, argyle(1, 0, '#a9c0cc', { ends: [undefined, rough] }))
  fronted(k, site, 1, (ring) =>
    side(k, ring, 1, (w) => {
      k.box(w / 2, 0, 0.02, w, 0.6, 0.05, '#2f2d2a')
      k.box(1.15, 3.6, 0.02, 1.45, 0.24, 0.03, '#efeee8')
      k.sign(1.15, 3.6, 0.04, 1.4, 0.2, 'CHARLES STREET', '#f0efe9', '#22231f', 0, {
        weight: 600,
        height: 0.6,
        border: true,
      })
    })
  )
}

/** Dove House: flats in red and buff brick with box dormers. */
function doveHouse(k: Kit, site: Feature) {
  const eaves = 8.1,
    brick = 'brick:#d2cabf',
    upper = 'stock:#f2e4ca',
    frame = '#7c8583',
    strip = '#7d8a83'
  fronted(k, site, 2, (ring) => {
    const w = span(ring),
      bays = [0, 1, 2, 3, 4].map((i) => 2.5 + i * ((w - 5) / 4))
    const recess = (x: number, w: number, h: number, back: string): Opening => ({
      x,
      y: footing,
      w,
      h: h - footing,
      deep: 1.4,
      lining: brick,
      fill(z) {
        pane(k, [x - w / 2, x + w / 2], [footing, h], z, '#2b2726')
        pane(k, [x - w / 2 + 0.5, x + w / 2 - 0.5], [0.02, 2.1], z + 0.02, back)
        k.box(x, 0.0, z / 2, w, 0.06, -z, 'stone:#aaa599')
        // Railing across the mouth of the recess
        for (const y of [0.12, 1.05]) k.box(x, y, -0.06, w, 0.04, 0.04, black)
        for (let u = -w / 2 + 0.08; u < w / 2; u += 0.13) k.box(x + u, 0.58, -0.06, 0.02, 0.94, 0.02, black)
      },
    })
    const narrow = { frame, rows: 1, sill: '', deep: 0.09 }
    const lower: Opening[] = [recess(bays[0], 2.4, 2.45, '#4a4f50'), recess(bays[4], 2.4, 2.45, '#5b625f')]
    for (const i of [1, 2, 3])
      for (const u of [-0.75, 0.75]) lower.push(sash(k, bays[i] + u, 1, 0.6, 1.45, { ...narrow, sill: stone }))
    masonry(k, [0, w], [footing, 2.75], brick, lower)
    masonry(k, [0, w], [2.75, 3.15], upper)
    masonry(k, [0, w], [3.15, 3.6], brick)
    const tall = bays.flatMap((x) => [
      sash(k, x - 0.95, 4.5, 0.6, 1.6, narrow),
      sash(k, x, 3.62, 0.8, 2.48, { ...narrow, rows: 2 }),
      sash(k, x + 0.95, 4.5, 0.6, 1.6, narrow),
    ])
    masonry(k, [0, w], [3.6, eaves], upper, tall)
    for (const x of bays) {
      // Glass guard, then a pale panel up to the eaves
      k.box(x, 4.15, 0.03, 0.92, 0.95, 0.03, 'glass:#8fa3a4')
      k.box(x, 4.64, 0.03, 0.98, 0.05, 0.05, frame)
      k.box(x, 6.95, 0.01, 0.8, 1.45, 0.04, '#d9d6c8')
    }
    for (const i of [0, 3]) {
      const x = (bays[i] + bays[i + 1]) / 2
      k.box(x, eaves / 2 - 0.1, 0.02, 0.5, eaves, 0.05, strip)
      for (const y of [1.6, 4.9]) pane(k, [x - 0.17, x + 0.17], [y, y + 1.7], 0.06, 'glass:#4a565a')
    }
    for (const x of [(bays[1] + bays[2]) / 2, (bays[2] + bays[3]) / 2, w - 0.15])
      k.box(x, eaves / 2 - 0.1, 0.06, 0.09, eaves, 0.09, strip)
    // The ends and the rear are plain, with two columns of windows to the south.
    side(k, ring, 1, (w) => {
      masonry(
        k,
        [0, w],
        [footing, 2.75],
        brick,
        [3.4, 9.6].map((x) => sash(k, x, 1, 0.9, 1.4, { ...narrow, sill: stone }))
      )
      masonry(
        k,
        [0, w],
        [2.75, eaves],
        upper,
        [3.4, 9.6].flatMap((x) => [4, 6.5].map((y) => sash(k, x, y, 0.9, 1.3, { ...narrow, sill: stone })))
      )
    })
    side(k, ring, 3, (w) => masonry(k, [0, w], [footing, eaves], upper))
    side(k, ring, 2, (w) => {
      const n = 6
      masonry(k, [0, w], [footing, 2.75], brick)
      masonry(
        k,
        [0, w],
        [2.75, eaves],
        upper,
        Array.from({ length: 2 * n }, (_, i) =>
          sash(k, ((Math.floor(i / 2) + 0.5) * w) / n, i % 2 ? 6.3 : 3.8, 1.1, 1.3, { ...narrow, cols: 2 })
        )
      )
    })
    // Slate slopes rise to a level roof behind brick end walls.
    const top = 9.35,
      set = 1.7,
      deck = part(ring, [0, w], [set, length(ring[0], ring[3]) - set])
    const slope = (i: number) => {
      const p = ring[i],
        q = ring[(i + 1) % 4],
        r = deck[(i + 1) % 4],
        s = deck[i]
      const at = ([x, z]: Vec2, y: number): P3 => [x, y, z]
      const [a, b, c, d] = [at(p, eaves), at(q, eaves), at(r, top), at(s, top)]
      const run = Math.hypot(set, top - eaves),
        wide = length(p, q)
      k.tri(a, b, c, slates[2], [
        [0, 0],
        [wide, 0],
        [wide, run],
      ])
      k.tri(a, c, d, slates[2], [
        [0, 0],
        [wide, run],
        [0, run],
      ])
    }
    slope(0)
    slope(2)
    k.box(w / 2, eaves - 0.02, 0.08, w, 0.12, 0.14, '#3b4042')
    flat(k, deck, top, '#3b4042')
    for (const i of [1, 3])
      side(k, ring, i, (w) => {
        for (const [x, X, y, Y] of [
          [0, set, eaves, top],
          [set, w - set, top, top],
          [w - set, w, top, eaves],
        ])
          k.tri([x, eaves, 0], [X, eaves, 0], [x === 0 ? X : x, top, 0], upper)
        k.tri([w - set, top, 0], [set, top, 0], [w - set, eaves, 0], upper)
        k.box(w / 2, top + 0.05, -0.1, w - 2 * set, 0.12, 0.3, stone)
      })
    const pitch = { eaves, ridge: top }
    for (const x of bays)
      dormer(k, x + 0.35, [1.5, 1.55], 0.12, pitch, set, '#596164', (y) => [
        sash(k, 0.75, y + 0.2, 1.05, 1.15, { frame, cols: 2, rows: 1, sill: '', deep: 0.05 }),
      ])
  })
}

/** The Quad: flats over boarded garages and an open bay. */
function quad(k: Kit, site: Feature) {
  const eaves = 6.2,
    ridge = 6.9,
    brick = 'stock:#f2d3bb',
    piers = 'brick:#c6c4ba'
  fronted(k, site, 0, (ring) => {
    const w = span(ring),
      bay = w / 6
    const garages = Array.from({ length: 6 }, (_, i): Opening => {
      const x = (i + 0.5) * bay,
        open = i > 3,
        wide = bay - 0.42
      return {
        x,
        y: footing,
        w: wide,
        h: 2.4 - footing,
        deep: open ? 4 : 0.35,
        lining: piers,
        fill(z) {
          const tint = i % 2 ? '#7c786d' : '#8a8577'
          pane(k, [x - wide / 2, x + wide / 2], [footing, 2.4], z, open ? '#35302c' : tint)
          k.box(x, -0.02, z / 2, wide, 0.05, -z, 'stone:#9b978d')
          if (open) return
          for (let j = 1; j < 12; j++)
            pane(
              k,
              [x - wide / 2 + (j * wide) / 12 - 0.008, x - wide / 2 + (j * wide) / 12 + 0.008],
              [0.05, 2.35],
              z + 0.012,
              '#4f4c45'
            )
          k.box(x, 1.05, z + 0.03, 0.08, 0.12, 0.05, black)
        },
      }
    })
    masonry(k, [0, w], [footing, 2.65], piers, garages)
    masonry(
      k,
      [0, w],
      [2.65, eaves],
      brick,
      [1.9, 3.1, 7.2, 8.4, 12.4, 13.6].map((x) => sash(k, x, 3.9, 0.75, 1.15, { frame: '#4b4641', sill: '' }))
    )
    k.box(w / 2, 2.62, 0.02, w, 0.16, 0.06, '#5a5148')
    side(k, ring, 2, (w) =>
      masonry(
        k,
        [0, w],
        [footing, eaves],
        brick,
        [2, 6, 10, 14].map((x) => sash(k, Math.min(x, w - 1), 3.8, 1.1, 1.2, { cols: 2, rows: 1 }))
      )
    )
    side(k, ring, 3, (w) => masonry(k, [0, w], [footing, eaves], brick))
    roof(k, ring, { eaves, ridge, finish: slates[0], ends: [brick, brick] })
    k.box(0.12, eaves / 2 - 0.1, 0.06, 0.08, eaves, 0.08, black)
  })
}

/** A plain painted or brick front of one or more houses. Numbers are station, sill, width and height. */
type Plain = {
  front: number
  eaves: number
  ridge: number
  wall: string
  /** Second house of a pair, from this station on. */
  half?: [from: number, wall: string]
  windows: [x: number, y: number, w: number, h: number][]
  doors: [x: number, paint: string][]
  look?: Look
  gable?: string
  slate?: number
  stacks?: number[]
  /** Depth of the main range, with the height of a level one behind it. */
  deep?: Vec2
  end?: [x: number, y: number, w: number, h: number][]
}
function plain(k: Kit, site: Feature, house: Plain) {
  const { eaves, ridge, wall, half, look = {}, gable = wall, deep } = house
  fronted(k, site, house.front, (whole) => {
    const w = span(whole),
      ring = deep ? part(whole, [0, w], [0, deep[0]]) : whole
    const openings = [
      ...house.windows.map(([x, y, w, h]) => sash(k, x, y, w, h, look)),
      ...house.doors.map(([x, paint]) =>
        door(k, x, grade(k, site, x) + 0.05, 2.35, 0.86, paint, { fan: 0.26, glazed: x > w / 2 })
      ),
    ]
    const spans: [Vec2, string][] = half
      ? [
          [[0, half[0]], wall],
          [[half[0], w], half[1]],
        ]
      : [[[0, w], wall]]
    for (const [[l, r], finish] of spans)
      masonry(
        k,
        [l, r],
        [footing, eaves],
        finish,
        openings.filter(({ x }) => x > l && x < r),
        finish === pale ? '' : black
      )
    for (const i of [1, 3])
      side(k, ring, i, (w) =>
        masonry(
          k,
          [0, w],
          [footing, eaves],
          gable,
          i === 1 ? (house.end ?? []).map(([x, y, w, h]) => sash(k, x, y, w, h, look)) : []
        )
      )
    side(k, ring, 2, (w) =>
      masonry(k, [0, w], [footing, eaves], gable, [
        sash(k, w * 0.25, eaves - 2.1, 1, 1.2, { cols: 2 }),
        sash(k, w * 0.75, eaves - 2.1, 1, 1.2, { cols: 2 }),
      ])
    )
    roof(k, ring, { eaves, ridge, finish: slates[house.slate ?? 0], ends: [gable, gable] })
    for (const x of house.stacks ?? [])
      chimney(k, x, (ring[2][1] + ring[3][1]) / 4, [0.65, 1.1], eaves + 0.8, ridge + 1.05, sooty, [2, 2])
    k.box(w - 0.12, eaves / 2 - 0.1, 0.06, 0.08, eaves, 0.08, black)
    if (!deep) return
    const back = part(whole, [0, w], [deep[0], 30])
    for (const i of [1, 2, 3]) side(k, back, i, (w) => masonry(k, [0, w], [footing, deep[1]], gable))
    flat(k, back, deep[1])
  })
}
/** Flats beside the mouth of Campbell Street, under a slate roof with a level top. */
function campbellFlats(k: Kit, site: Feature) {
  const eaves = 7,
    top = 8.4,
    set = 1.8
  fronted(k, site, 2, (ring) => {
    const w = span(ring),
      depth = length(ring[0], ring[3])
    const windows = (xs: number[]) =>
      xs.flatMap((x) => [1, 4.1].map((y) => sash(k, x, y, 1.3, 1.25, { cols: 2, rows: 1, head: 'lintel' })))
    const entry = w / 2
    masonry(k, [0, w], [footing, eaves], pale, [
      ...windows([1.7, 4.1, w - 4.1, w - 1.7]),
      door(k, entry, grade(k, site, entry) + 0.04, 2.45, 1, '#3f5a66', { glazed: true, fan: 0.3 }),
      sash(k, entry, 4.1, 0.8, 1.25, { rows: 1, head: 'lintel' }),
    ])
    k.box(entry, 2.72, 0.35, 1.7, 0.1, 0.75, '#e2dfd5')
    k.box(w / 2, 3.1, 0.012, w, 0.16, 0.04, red)
    side(k, ring, 1, (w) => masonry(k, [0, w], [footing, eaves], pale, windows([2.6, w - 2.6])))
    side(k, ring, 2, (w) => masonry(k, [0, w], [footing, eaves], pale, windows([2.5, w / 2, w - 2.5])))
    side(k, ring, 3, (w) => masonry(k, [0, w], [footing, eaves], pale))
    const deck = part(part(ring, [set, w - set]), [0, w - 2 * set], [set, depth - set])
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        run = Math.hypot(set, top - eaves),
        wide = length(ring[i], ring[j])
      const p = (at: Vec2, y: number): P3 => [at[0], y, at[1]]
      k.tri(p(ring[i], eaves), p(ring[j], eaves), p(deck[j], top), slates[0], [
        [0, 0],
        [wide, 0],
        [wide - set, run],
      ])
      k.tri(p(ring[i], eaves), p(deck[j], top), p(deck[i], top), slates[0], [
        [0, 0],
        [wide - set, run],
        [set, run],
      ])
      side(k, ring, i, (w) => k.box(w / 2, eaves + 0.01, 0.06, w + 0.2, 0.16, 0.14, joinery))
    }
    flat(k, deck, top)
  })
}

// Ground. Neither street has raised pavements in the game, so the footways lie just
// above the feet and the carriageway just below them.
const path = 0.018,
  tar = -0.01,
  asphalt = 'asphalt:#c6c1b7',
  walk = 'asphalt:#d3cdc2',
  curb = 'stone:#b2ada3',
  yellow = 'marking:#d7b653',
  chalk = 'marking:#dcdad0',
  slabs = 'pavement:#cbc5b9',
  bricks = 'pavers:#b9a99b'
type Street = typeof stock
type Table = Vec2[]
/** Value of a table of stations and offsets at one station. */
const read = (table: Table, s: number) => {
  const i = Math.max(
      1,
      table.findIndex((p) => p[0] >= s)
    ),
    [a, b] = [table[i - 1], table[i]]
  return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0])))
}
/** Stations of several tables between two limits, at most 9 m apart. */
function stations(from: number, to: number, ...tables: Table[]) {
  const stops = [from, to, ...tables.flat().map((p) => p[0])].filter((s) => s >= from && s <= to)
  const sorted = [...new Set(stops)].sort((a, b) => a - b)
  return sorted.flatMap((s, i) => {
    const next = sorted[i + 1] ?? s,
      n = Math.max(1, Math.ceil((next - s) / 9))
    return next === s ? [s] : Array.from({ length: n }, (_, j) => s + ((next - s) * j) / n)
  })
}
/** A surface between two lines of the same length, with a height for each. */
function between(k: Kit, a: Vec2[], b: Vec2[], y: number, Y: number, finish: string) {
  const p = ([x, z]: Vec2, h: number): P3 => [x, h, z]
  for (let i = 1; i < a.length; i++) {
    if (length(a[i - 1], a[i]) > 0.01) upward(k, p(a[i - 1], y), p(a[i], y), p(b[i], Y), finish)
    if (length(b[i - 1], b[i]) > 0.01) upward(k, p(a[i - 1], y), p(b[i], Y), p(b[i - 1], Y), finish)
  }
}
const lay = (k: Kit, at: Street, S: number[], from: Table, to: Table, y: number, finish: string) =>
  between(
    k,
    S.map((s) => at(s, read(from, s))),
    S.map((s) => at(s, read(to, s))),
    y,
    y,
    finish
  )
/** Offset a line to its right, sharing the mitre at each bend. */
function shifted(line: Vec2[], r: number): Vec2[] {
  const turn = (a: Vec2, b: Vec2): Vec2 => [(a[1] - b[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  return line.map((p, i) => {
    const m = turn(line[i && i - 1], line[i || 1]),
      n = turn(line[i < line.length - 1 ? i : i - 1], line[i + 1] ?? p),
      fit = r / Math.max(0.5, 1 + m[0] * n[0] + m[1] * n[1])
    return [p[0] + (m[0] + n[0]) * fit, p[1] + (m[1] + n[1]) * fit]
  })
}
/** Kerb with the road on the left of its line. */
function kerbs(k: Kit, line: Vec2[], top = path + 0.003) {
  between(k, line, shifted(line, 0.13), top, top, curb)
  line.slice(1).forEach((b, i) => {
    const a = line[i]
    k.groundWall(
      [a[0], -0.05, a[1]],
      [a[0], top, a[1]],
      [b[0], top, b[1]],
      [b[0], -0.05, b[1]],
      'stone:#807a6f'
    )
  })
}
const doubleYellow = (k: Kit, line: Vec2[], y = tar + 0.006) => {
  for (const r of [-0.24, -0.4]) between(k, shifted(line, r), shifted(line, r - 0.06), y, y, yellow)
}
const ring = (at: Street, points: Vec2[]) => points.map(([s, r]) => at(s, r))
/** Any outline in one level piece. Points along a straight edge would leave empty triangles. */
function slab(k: Kit, at: Street, points: Vec2[], y: number, finish: string) {
  const bends: Vec2[] = []
  points.forEach(([s, r], i) => {
    const [a, b] = [bends.at(-1) ?? points.at(-1)!, points[(i + 1) % points.length]]
    if (Math.abs((b[0] - a[0]) * (r - a[1]) - (b[1] - a[1]) * (s - a[0])) > 0.004 * length(a, b))
      bends.push([s, r])
  })
  pave(k, ring(at, bends), y, finish)
}
/** Cut the corners of a line twice, which rounds a kerb. */
const eased = (line: Vec2[], rounds = 2): Vec2[] =>
  rounds
    ? eased(
        [
          line[0],
          ...line.slice(1).flatMap((b, i): Vec2[] => {
            const a = line[i]
            return [
              [a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25],
              [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75],
            ]
          }),
          line.at(-1)!,
        ],
        rounds - 1
      )
    : line
/** Straight mark between two points of a street. */
function mark(k: Kit, at: Street, a: Vec2, b: Vec2, wide = 0.09, finish = chalk, y = tar + 0.006) {
  const [p, q] = [at(...a), at(...b)],
    d = length(p, q)
  k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () =>
    k.convexGround(
      [
        [-d / 2, -wide / 2],
        [-d / 2, wide / 2],
        [d / 2, wide / 2],
        [d / 2, -wide / 2],
      ],
      y,
      finish
    )
  )
}

// Kerbs and walls beside the mapped line of Stockwell Street, which runs too far west.
const westKerb: Table = [
    [4.6, -1.45],
    [110, -1.45],
    [114.9, -2.34],
  ],
  westWall: Table = [
    [4.6, -2.8],
    [35.72, -2.9],
    [36.1, -3.45],
    [37.05, -3.36],
    [97.1, -2.55],
    [112.8, -2.44],
    [114.9, -2.5],
  ],
  eastKerb: Table = [
    [7.5, 3.6],
    [80, 3.6],
    [82, 3.4],
    [86, 2.2],
    [88, 2],
    [105, 2],
    [107, 2.15],
    [110, 2.8],
    [112, 2.95],
    [114.9, 2.95],
  ],
  eastWall: Table = [
    [7.5, 5.2],
    [65.4, 5.38],
    [79.7, 5.3],
    [79.86, 3.62],
    [104.4, 3.23],
    [104.55, 4.6],
    [114.9, 4.5],
  ],
  // The drive south of Dove House crosses the pavement here.
  drive: Vec2 = [74.2, 77.8]
// Kerb returns at the mouth, then round the closure into Charles Street
const west = eased([
    [4.6, -1.45],
    [3.7, -1.72],
    [3.15, -2.3],
    [2.95, -3.2],
    [2.78, -5.83],
  ]),
  north = eased([
    [0.95, 7.2],
    [2.55, 7.2],
    [2.75, 5.9],
    [3.5, 4.6],
    [5, 3.8],
    [7.5, 3.6],
  ]),
  south = eased([
    [-3.13, -5.83],
    [-2.95, 0],
    [-2.95, 6],
    [-2.6, 6.9],
    [-1.9, 7.2],
    [-1.35, 7.2],
  ]),
  // The raised pavements of the next streets run on round the planters. Follow their kerb.
  arc: Vec2[] = [
    [3.21, 23.3],
    [3.07, 20.47],
    [2.35, 17.45],
    [0.95, 16.33],
    [-0.03, 15.54],
    [-1.35, 15.14],
    [-2.56, 14.77],
    [-4.98, 14.89],
  ],
  // Joins the same two kerbs where they reach their full height
  corner = eased([
    [-4.8, 20.78],
    [-3.7, 20.73],
    [-2.88, 20.75],
    [-2.79, 21.4],
    [-2.76, 22.07],
  ])

function* stockwell(k: Kit) {
  const S = stations(7.5, 114.9, westKerb, eastKerb)
  terrain(k, () => lay(k, stock, S, westKerb, eastKerb, tar, asphalt))
  yield
  // The mouth, up to the planters
  slab(
    k,
    stock,
    [
      [-2.95, -0.1],
      [2.95, -0.1],
      ...[...west].reverse(),
      [7.5, -1.45],
      ...[...north].reverse(),
      ...south.filter(([, r]) => r > 1).reverse(),
    ],
    tar,
    asphalt
  )
  yield
  const lines = [westWall, westKerb]
  terrain(k, () => {
    lay(
      k,
      stock,
      stations(4.6, 114.9, ...lines),
      westWall,
      westKerb.map(([s, r]): Vec2 => [s, r - 0.12]),
      path,
      walk
    )
    for (const [from, to] of [
      [7.5, drive[0]],
      [drive[1], 113.4],
    ])
      lay(
        k,
        stock,
        stations(from, to, eastKerb, eastWall),
        eastKerb.map(([s, r]): Vec2 => [s, r + 0.12]),
        eastWall,
        path,
        walk
      )
    // Fall to the lowered pavement at Mill Road
    between(
      k,
      ring(stock, [
        [113.4, 2.94],
        [113.4, 4.52],
      ]),
      ring(stock, [
        [114.9, 2.94],
        [114.9, 4.5],
      ]),
      path,
      -0.032,
      walk
    )
  })
  yield
  terrain(k, () => {
    const down = stations(4.6, 114.9, westKerb).reverse()
    kerbs(k, [...down.map((s) => stock(s, read(westKerb, s))), ...ring(stock, west.slice(1))])
    const up = (from: number, to: number) =>
      stations(from, to, eastKerb).map((s) => stock(s, read(eastKerb, s)))
    kerbs(k, [...ring(stock, north.slice(0, -1)), ...up(7.5, drive[0])])
    kerbs(k, up(drive[0], drive[1]), -0.002)
    kerbs(k, up(drive[1], 113.4))
  })
  yield
  terrain(k, () => {
    doubleYellow(k, [...ring(stock, north.slice(1)), ...ring(stock, [[21, 3.6]])])
    doubleYellow(k, [stock(10.4, -1.45), ...ring(stock, west)])
    const far = stations(90, 112, westKerb, eastKerb)
    doubleYellow(
      k,
      far.map((s) => stock(s, read(eastKerb, s)))
    )
    doubleYellow(
      k,
      [...far].reverse().map((s) => stock(s, read(westKerb, s)))
    )
    // Bay marks beside the cars
    for (const [from, to, r] of [
      [23, 38.8, 1.55],
      [42.8, 53.3, 1.55],
      [59.8, 70.3, 1.55],
      [11, 21.5, 0.58],
      [54, 59.2, 0.58],
    ])
      for (let s = from; s < to; s += 1.75) mark(k, stock, [s, r], [Math.min(to, s + 0.7), r], 0.07)
    for (const [s, r, w, d, tint] of [
      [22, 1.1, 4.4, 1.5, '#aca79e'],
      [41, 0.6, 2.6, 2.2, '#b5a69b'],
      [57.5, 2.4, 5.2, 1.4, '#b0aba2'],
      [73, 0.9, 3, 2.4, '#b5a69b'],
      [94, 0.2, 5.5, 1.3, '#aca79e'],
      [3.2, 1.2, 1.8, 2.6, '#b5a69b'],
    ] as const)
      mark(k, stock, [s - w / 2, r], [s + w / 2, r], d, 'asphalt:' + tint, tar + 0.003)
    // Dropped slabs at the crossing by each corner
    for (const [a, b] of [
      [
        [4.9, -2.1],
        [6.2, -2.1],
      ],
      [
        [4.6, 4.45],
        [6, 4.45],
      ],
    ] as [Vec2, Vec2][])
      mark(k, stock, a, b, 0.85, 'tactile:#d3bf92', path + 0.006)
  })
  yield
}

function* closure(k: Kit) {
  // Paving on both sides of the open way, from wall to wall
  slab(k, stock, [...north, [7.5, 5.2], [3.9, 5.2], [4.15, 15], [4.3, 23.3], ...arc.slice(0, 4)], path, walk)
  yield
  slab(
    k,
    stock,
    [...south, ...arc.slice(5), [-5.08, 14.75], [-5.1, 5.6], [-5.32, 1], [-5.42, -3.3], [-5.42, -5.83]],
    path,
    walk
  )
  slab(k, stock, [...west, [4.15, -5.83], [4.15, -2.6], [4.6, -2.6]], path, walk)
  yield
  terrain(k, () => {
    // Brick paving through the gap, flush with the road at each end
    const across = (r: number) =>
      ring(stock, [
        [-1.35, r],
        [0.95, r],
      ])
    between(k, across(6.5), across(7.3), tar + 0.004, path + 0.003, bricks)
    between(k, across(7.3), across(14.9), path + 0.003, path + 0.003, bricks)
    // Up to the back of the raised pavement, and over its kerb between the bollards
    for (const [finish, ...line] of [
      [walk, [4.2, 18.84], [3.67, 16.62], [0.95, 14.43]],
      [bricks, [0.95, 14.43], [0.67, 14.2], [-1.35, 13.59]],
      [walk, [-1.35, 13.59], [-2.38, 13.28], [-5.08, 13.41]],
    ] as [string, ...Vec2[]][]) {
      const back = ring(stock, line)
      between(k, back, shifted(back, 0.4), 0.067, path + 0.004, finish)
    }
    const drop = ring(stock, arc.slice(3, 6))
    between(k, drop, shifted(drop, -0.22), 0.031, -0.004, walk)
    kerbs(k, ring(stock, south))
    kerbs(k, ring(stock, corner), 0.03)
    doubleYellow(k, ring(stock, arc), 0.002)
    doubleYellow(k, ring(stock, [[-7.2, 20.89], ...corner, [-2.65, 24.2]]), 0.002)
    // The white box in front of the gap
    for (const [a, b] of [
      [
        [-1.35, 6.35],
        [0.95, 6.35],
      ],
      [
        [-1.35, 5.9],
        [-1.35, 6.4],
      ],
      [
        [0.95, 5.9],
        [0.95, 6.4],
      ],
    ] as [Vec2, Vec2][])
      mark(k, stock, a, b)
  })
  yield
  // Under the two carriageways that meet here, whose ends leave a notch at the kerb, then
  // over the square corner of their footways
  slab(k, stock, [...arc.slice(1), [-5, 18], [-0.5, 24], [3.3, 24]], -0.021, asphalt)
  slab(
    k,
    stock,
    [...corner.filter(([, r]) => r < 22.3), [-2.45, 22.3], [-2.45, 20.4], [-7.2, 20.4]],
    -0.005,
    asphalt
  )
  slab(
    k,
    stock,
    [...corner, [-4, 24.2], [-5.25, 24.2], [-5.25, 23.65], [-7.2, 23.65], [-7.2, 22.1]],
    path,
    walk
  )
  // Behind the raised footways, down to the ground at the house walls
  const behind = (back: Vec2[], wall: Vec2[], top: number) => {
    const foot = back.map(([s, r], i): Vec2 => {
      const t = Math.min(1, 0.4 / length([s, r], wall[i]))
      return [s + (wall[i][0] - s) * t, r + (wall[i][1] - r) * t]
    })
    terrain(k, () => {
      between(k, ring(stock, back), ring(stock, foot), top, 0.004, walk)
      between(k, ring(stock, foot), ring(stock, wall), 0.004, 0.004, walk)
    })
  }
  behind(
    [
      [-3.98, 24.2],
      [-3.92, 36.9],
      [-3.88, 42],
    ],
    [
      [-5.5, 24.2],
      [-4.95, 36.9],
      [-4.65, 42],
    ],
    0.06
  )
  behind(
    [
      [-7.2, 22.1],
      [-12.4, 22.35],
    ],
    [
      [-7.2, 23.68],
      [-12.4, 23.95],
    ],
    0.02
  )
  terrain(k, () => {
    between(
      k,
      ring(stock, [
        [4.02, -2.6],
        [3.68, -15.7],
      ]),
      ring(stock, [
        [4.2, -2.6],
        [4.2, -15.7],
      ]),
      0.004,
      0.004,
      walk
    )
    // Where the footways of the two parts of Campbell Street meet
    for (const [r, R] of [
      [-5.4, -2.95],
      [2.95, 5.5],
    ])
      between(
        k,
        ring(camp, [
          [-0.7, r],
          [0.05, r],
        ]),
        ring(camp, [
          [-0.7, R],
          [0.05, R],
        ]),
        -0.03,
        -0.03,
        walk
      )
  })
  yield
  for (const [[s, S], [r, R]] of planters) {
    planter(k, [s, S], [r, R])
    yield
    for (let i = 0; i < 7; i++) {
      const at = stock((s + S) / 2 + (i % 2 ? 0.26 : -0.24), r + 0.8 + (i * (R - r - 1.6)) / 6)
      // They grow from the soil and hang over the coping, clear of the brickwork.
      k.at(0, 0.42, 0, 0, () =>
        shrub(k, ...at, 0.95 + ((i * 3) % 4) * 0.08, ['#5d7f45', '#6c8a4c', '#547341'][i % 3])
      )
    }
    yield
  }
  for (const at of bollards) {
    const [x, z] = stock(...at)
    terrain(k, () => {
      k.cyl(x, 0.45, z, 0.075, 0.085, 1.1, 'enamel:#25282a', 10)
      k.cyl(x, 1.03, z, 0.03, 0.08, 0.07, 'enamel:#25282a', 10)
    })
  }
  const facing = yawOf(stock(1, 0), stock(0, 0))
  permits.forEach((at, i) => {
    const [x, z] = stock(...at)
    terrain(k, () =>
      k.at(x, 0, z, facing, () => {
        k.cyl(0, 1.28, 0, 0.038, 0.038, 2.7, 'enamel:#25282a', 8)
        k.box(0, 2.28, 0.05, 0.42, 0.52, 0.02, '#f0f0ec')
        k.sign(0, 2.42, 0.064, 0.2, 0.2, 'P', '#1c4f9c', '#ffffff', 0, {
          font: 'Arial,sans-serif',
          height: 0.8,
          border: false,
        })
        for (const [j, text] of ['Resident', 'permit holders', 'only'].entries())
          k.sign(0, 2.25 - j * 0.075, 0.064, 0.38, 0.07, text, '#f0f0ec', '#1d1e1f', 0, {
            font: 'Arial,sans-serif',
            height: 0.7,
            border: false,
          })
        if (!i) {
          k.box(0, 1.9, 0.05, 0.42, 0.17, 0.02, '#1c4f9c')
          k.sign(0, 1.9, 0.064, 0.4, 0.15, 'CYCLES \u2192', '#1c4f9c', '#ffffff', 0, {
            font: 'Arial,sans-serif',
            height: 0.6,
            border: false,
          })
        }
      })
    )
  })
  // Both sides of Argyle Street are closed to motors coming from the gap.
  for (const [s, r, turn] of oneWay) {
    const [x, z] = stock(s, r)
    terrain(k, () =>
      k.at(x, 0, z, facing + Math.PI + turn, () => {
        k.cyl(0, 1.35, 0, 0.03, 0.03, 2.8, 'metal:#8d9292', 8)
        k.cyl(0, 2.45, 0.05, 0.3, 0.3, 0.02, '#e9e8e3', 20, Math.PI / 2)
        k.cyl(0, 2.45, 0.06, 0.275, 0.275, 0.02, '#c2282d', 20, Math.PI / 2)
        k.box(0, 2.45, 0.074, 0.42, 0.09, 0.012, '#f2f1ec')
      })
    )
  }
  yield
}
/** Low brick walls round a bed, with black railings on their coping. */
function planter(k: Kit, [s, S]: Vec2, [r, R]: Vec2) {
  const line = ring(stock, [
    [s + 0.11, r + 0.11],
    [s + 0.11, R - 0.11],
    [S - 0.11, R - 0.11],
    [S - 0.11, r + 0.11],
    [s + 0.11, r + 0.11],
  ])
  terrain(k, () => {
    line.slice(1).forEach((b, i) => {
      const a = line[i],
        d = length(a, b),
        n = Math.round(d / 0.16)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        k.box(0, 0.17, 0, d + 0.22, 0.62, 0.22, 'stock:#dcc9a4')
        k.box(0, 0.51, 0, d + 0.26, 0.07, 0.27, 'stone:#b3a994')
        for (const y of [0.6, 0.93]) k.box(0, y, 0, d, 0.03, 0.03, black)
        for (let j = 0; j < n; j++) k.box((j / n - 0.5) * d, 0.75, 0, 0.018, 0.4, 0.018, black)
      })
    })
  })
  slab(
    k,
    stock,
    [
      [s + 0.2, r + 0.2],
      [s + 0.2, R - 0.2],
      [S - 0.2, R - 0.2],
      [S - 0.2, r + 0.2],
    ],
    0.42,
    'aggregate:#5d4c3d'
  )
}

const campEast: Table = [
    [0, -2.95],
    [3, -3.2],
    [57.1, -3.2],
  ],
  campWest: Table = [
    [0, 2.95],
    [3, 2],
    [44.6, 2],
    [47.4, 5],
    [57.1, 5],
  ],
  eastEdge: Table = [
    [0, -5.35],
    [12.5, -5.35],
    [12.7, -5.05],
    [57.1, -5.05],
  ],
  westEdge: Table = [
    [0, 5.5],
    [4.15, 5.5],
    [4.25, 3.05],
    [13.1, 3.1],
    [13.2, 7],
    [20.1, 7],
    [20.2, 3.6],
    [29.5, 3.8],
    [29.7, 4.8],
    [34.7, 4.8],
    [34.9, 3.65],
    [44, 3.9],
    [47.5, 6.75],
    [57.1, 6.95],
  ]
function* campbell(k: Kit) {
  const S = stations(0, 57.1, campEast, campWest, [[8, 0]]),
    setts = S.filter((s) => s <= 8),
    rest = S.filter((s) => s >= 8)
  terrain(k, () => {
    lay(k, camp, setts, campEast, campWest, tar, 'setts:#beb5a8')
    lay(k, camp, rest, campEast, campWest, tar, asphalt)
  })
  yield
  terrain(k, () => {
    lay(
      k,
      camp,
      stations(0, 57.1, campEast, eastEdge),
      eastEdge,
      campEast.map(([s, r]): Vec2 => [s, r - 0.12]),
      path,
      walk
    )
    lay(
      k,
      camp,
      stations(0, 57.1, campWest, westEdge),
      campWest.map(([s, r]): Vec2 => [s, r + 0.12]),
      westEdge,
      path,
      walk
    )
  })
  yield
  terrain(k, () => {
    const down = stations(0, 57.1, campWest)
    kerbs(
      k,
      down.map((s) => camp(s, read(campWest, s)))
    )
    kerbs(
      k,
      stations(0, 57.1, campEast)
        .reverse()
        .map((s) => camp(s, read(campEast, s)))
    )
    doubleYellow(
      k,
      stations(1, 19, campWest).map((s) => camp(s, read(campWest, s)))
    )
    doubleYellow(
      k,
      stations(1, 57.1, campEast)
        .reverse()
        .map((s) => camp(s, read(campEast, s)))
    )
    mark(k, camp, [8, -3.15], [8, 1.95], 0.28, 'stone:#a9a297', tar + 0.004)
    // Damp gutter of granite along the east kerb
    mark(k, camp, [8, -2.98], [30, -2.98], 0.3, 'setts:#b3aa9d', tar + 0.003)
    for (const [s, r, w, d] of [
      [17, -0.9, 5, 1.4],
      [35, -1.7, 3.4, 1.7],
      [49.5, 1.6, 4, 2.6],
    ])
      mark(k, camp, [s - w / 2, r], [s + w / 2, r], d, 'asphalt:#aca79e', tar + 0.0035)
    for (let s = 20.4; s < 41; s += 1.75) mark(k, camp, [s, -0.02], [s + 0.7, -0.02], 0.07)
  })
  yield
  // Bins, cabinets and bollards around the tree
  const facing = yawOf(camp(0, 0), camp(1, 0)) + Math.PI
  for (const [s, r, tint] of bins) {
    const [x, z] = camp(s, r)
    terrain(k, () =>
      k.at(x, 0, z, facing, () => {
        k.box(0, 0.68, 0, 1.24, 0.98, 0.95, tint)
        k.box(0, 1.2, 0.02, 1.32, 0.12, 1.06, shade(tint, 0.8))
        k.box(0, 0.98, 0.5, 1.3, 0.06, 0.06, shade(tint, 0.7))
        for (const u of [-0.5, 0.5])
          for (const v of [-0.36, 0.36]) k.box(u, 0.09, v, 0.07, 0.18, 0.16, '#1d1f20')
      })
    )
  }
  for (const [s, r, w, h] of [
    [13.55, 6.4, 0.6, 1.2],
    [13.55, 5.6, 0.75, 1.35],
  ]) {
    const [x, z] = camp(s, r)
    terrain(k, () => k.at(x, 0, z, facing, () => k.box(0, h / 2 - 0.05, 0, 0.42, h + 0.1, w, 'enamel:#42584a')))
  }
  // No through road
  const [x, z] = camp(1.5, 3.5)
  terrain(k, () =>
    k.at(x, 0, z, yawOf(camp(0, 0), camp(0, 1)), () => {
      k.cyl(0, 1.4, 0, 0.03, 0.03, 2.9, 'metal:#8d9292', 8)
      k.box(0, 2.5, 0.045, 0.5, 0.5, 0.02, '#1c4f9c')
      k.box(0, 2.42, 0.06, 0.1, 0.3, 0.012, '#f2f1ec')
      k.box(0, 2.6, 0.06, 0.34, 0.1, 0.012, '#c2282d')
    })
  )
  yield
}

function boundary(k: Kit, [name, line, depth, height]: (typeof boundaries)[number]) {
  const kind = name.split('-')[0]
  if (kind === 'brick') return gardenWall(k, line, height - 0.08, sooty, 'brick:#b8a48c', depth)
  if (kind === 'board') return boardFence(k, line, height, name === 'board-end' ? '#a08a68' : '#83715a')
  const [a, b] = line,
    w = length(a, b)
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, height / 2, 0, w + 0.2, height, 0.05, '#4b5a4e')
      for (let i = 1; i < 9; i++)
        k.box((i / 9 - 0.5) * w, height / 2, 0.028, 0.012, height - 0.1, 0.01, '#38443b')
    })
  )
}
/** Timber pole. Each wire ends below the gutter of a house. */
function telegraphPole(k: Kit, [x, z]: Vec2, wires: Vec2[]) {
  const ground = terrainHeight(x, z),
    top = 8.3
  rigid(k, ground, () => {
    k.cyl(x, 4.2, z, 0.1, 0.145, 8.6, '#5d4a3b', 8)
    k.cyl(x, top - 0.12, z, 0.15, 0.15, 0.3, '#2f3133', 8)
    for (let i = 0; i < 7; i++)
      k.box(x, 3.4 + i * 0.6, z, i % 2 ? 0.42 : 0.05, 0.03, i % 2 ? 0.05 : 0.42, '#6e7173')
    for (const [X, Z] of wires) k.rod(x, top, z, X, terrainHeight(X, Z) - ground + 5.35, Z, 0.006, '#2b2c2d', 3)
  })
}
function* furniture(k: Kit) {
  const north = Math.atan2(0.3889, -0.9213),
    southward = Math.atan2(-0.4186, 0.9081)
  const park = ([x, z]: Vec2, yaw: number, paint: number, seed: number) =>
    parkedCar(k, {
      way: 'w4196779',
      segment: 0,
      centre: [x, z],
      yaw,
      paint,
      scale: 1 - (seed % 3) * 0.05,
      height: seed % 2 ? 1.05 : 0.99,
    })
  // Traffic runs north on Stockwell Street.
  for (const [i, [s, r, paint]] of cars.stockwell.entries()) {
    park(stock(s, r), north, paint, i)
    yield
  }
  for (const [i, [s, r, paint]] of cars.campbell.entries()) {
    park(camp(s, r), southward + (i % 3 === 1 ? Math.PI : 0), paint, i + 1)
    yield
  }
  for (const [s, r, paint] of last) {
    park(stock(s, r), north + Math.PI / 2, paint, 1)
    yield
  }
  for (const [s, r] of wheeled) {
    const [x, z] = stock(s, r)
    terrain(k, () =>
      k.at(x, 0, z, yawOf(stock(0, 0), stock(1, 0)) + (r < 0 ? 0 : Math.PI), () => {
        k.box(0, 0.5, 0, 0.52, 0.9, 0.56, r < 0 ? '#27292a' : '#2f5b38')
        k.box(0, 1, 0.03, 0.58, 0.08, 0.68, r < 0 ? '#1e2021' : '#28502f')
        for (const u of [-0.24, 0.24]) k.cyl(u, 0.1, -0.24, 0.1, 0.1, 0.05, '#1b1c1c', 8, 0, 0, Math.PI / 2)
      })
    )
  }
  yield
  telegraphPole(k, stock(...poles.closure), [
    stock(4.1, 6),
    stock(4.1, 11.5),
    stock(4.35, 25.4),
    stock(4.4, 33.4),
    stock(4.5, 38.6),
    stock(-5.35, 24.4),
    stock(-5.1, 31.8),
    stock(-5, 14.2),
    stock(-5.05, 9.4),
  ])
  telegraphPole(
    k,
    stock(...poles.stockwell),
    [
      [30, 5.15],
      [39.5, 5.18],
      [49, 5.2],
      [56.5, 5.22],
      [33.5, -2.8],
      [42, -3.15],
      [51, -3.05],
      [59, -2.95],
    ].map(([s, r]) => stock(s, r))
  )
  telegraphPole(
    k,
    camp(...poles.campbell),
    [
      [22.5, 3.5],
      [27, 3.6],
      [32, 4.68],
      [37, 3.6],
      [41, 3.7],
      [11, -5.25],
    ].map(([s, r]) => camp(s, r))
  )
  yield
  const lamps: [Street, s: number, r: number, yaw: number][] = [
    [stock, 24, 4.95, north + Math.PI / 2 + Math.PI],
    [stock, 71.6, 5.05, north + Math.PI / 2 + Math.PI],
    [stock, 107.2, 4.25, north + Math.PI / 2 + Math.PI],
    [stock, 3.75, 17.2, north + Math.PI],
    [camp, 3.4, -4.95, southward - Math.PI / 2],
    [camp, 43.5, -4.7, southward - Math.PI / 2],
  ]
  for (const [at, s, r, yaw] of lamps) lampColumn(k, ...at(s, r), yaw, 6)
  yield
  // Bed beside the drive, and the hedge behind the end of Campbell Street
  slab(
    k,
    stock,
    [
      [77.8, 5.3],
      [77.8, 16.6],
      [79.65, 16.6],
      [79.85, 5.3],
    ],
    -0.012,
    'aggregate:#6f5a47'
  )
  for (const [i, r] of [6.4, 8.6, 10.6, 13, 15.4].entries()) {
    shrub(k, ...stock(78.8, r), 0.8 + ((i * 2) % 3) * 0.16, i % 2 ? '#5d7f45' : '#4f7040')
    yield
  }
  thicket(
    k,
    ring(camp, [
      [58.2, 5.8],
      [58.6, -4.4],
    ]),
    1,
    2.5,
    { rough: 0.12, size: 0.7, sprays: 7 }
  )
  yield
}

/** Notice board, hand rails and bollards in front of the church. */
function forecourt(k: Kit) {
  const { board, rails, bollards } = church,
    yaw = yawOf(stock(125, 16), stock(125, 4))
  const [x, z] = stock(board[0], board[1])
  slab(
    k,
    stock,
    [
      [124.9, 4.35],
      [124.9, 18],
      [129.35, 18],
      [129.35, 4.35],
    ],
    0.004,
    slabs
  )
  // Behind the railings on the west side
  slab(
    k,
    stock,
    [
      [104.6, 4.55],
      [124.95, 4.3],
      [124.95, 5.2],
      [104.6, 5.4],
    ],
    0.004,
    walk
  )
  terrain(k, () => {
    k.at(x, 0, z, yaw, () => {
      for (const u of [-0.85, 0.85]) k.box(u, 1, 0, 0.09, 2.2, 0.09, '#dedbd1')
      k.box(0, 1.45, 0, 1.62, 1.1, 0.07, '#dedbd1')
      k.sign(0, 1.86, 0.045, 1.55, 0.2, 'MILL ROAD BAPTIST CHURCH', '#35545a', '#f2f0e8', 0, {
        font: 'Arial,sans-serif',
        weight: 700,
        height: 0.62,
        border: false,
      })
      for (const u of [-0.38, 0.38]) {
        pane(k, [u - 0.34, u + 0.34], [0.98, 1.7], 0.042, 'plateGlass:#8b979b')
        rim(k, [u - 0.36, u + 0.36], [0.96, 1.72], 0.04, 0.05, '#35545a')
      }
    })
    for (const r of rails) {
      const [a, b] = [stock(125.25, r), stock(126.65, r)]
      k.rod(a[0], 0.95, a[1], b[0], 0.95, b[1], 0.024, 'metal:#b9bdbc', 8)
      for (const [x, z] of [a, b]) k.cyl(x, 0.42, z, 0.022, 0.022, 1.06, 'metal:#b9bdbc', 8)
    }
    for (const r of bollards) {
      const [x, z] = stock(127.2, r)
      k.cyl(x, 0.4, z, 0.065, 0.08, 0.98, 'enamel:#25282a', 8)
    }
  })
}

const place: Place = {
  *paint(k) {
    yield* stockwell(k)
    yield* closure(k)
    yield* campbell(k)
    for (const wall of plan.walls) {
      boundary(k, wall)
      yield
    }
    forecourt(k)
    yield
    yield* furniture(k)
  },
  homes: {
    w133169132: creamHouse,
    w1185852810: rosaHouse,
    w1447352081: (k, site) => newHouse(k, site, true),
    w133169120: (k, site) => newHouse(k, site, false),
    w133169121: (k, site) => terrace(k, site, rosaTerrace),
    w133177039: (k, site) => terrace(k, site, westRow),
    w1447352080: (k, site) => terrace(k, site, eastRow),
    w133177037: doveHouse,
    w133177034: quad,
    w133177035: (k, site) =>
      plain(k, site, {
        front: 0,
        eaves: 6.3,
        ridge: 8.2,
        wall: white,
        windows: [
          [1, 3.8, 0.6, 1.6],
          [1.9, 3.8, 0.6, 1.6],
          [5.4, 3.9, 0.8, 1.5],
          [1.2, 0.9, 0.55, 1.5],
          [6, 0.85, 0.95, 1.6],
        ],
        doors: [[2.7, '#3a3d3f']],
        slate: 2,
      }),
    w1446978984: charlesCorner,
    w1446978985: (k, site) => terrace(k, site, argyle(1, 1, '#dcd9cf', { stacks: [0] })),
    w1446978986: (k, site) => terrace(k, site, argyle(1, 0, '#8fa3ad')),
    w1446978987: (k, site) => terrace(k, site, argyle(1, 1, '#25282a', { stacks: [0], ends: [sooty] })),
    // One stack stands on every second party wall, from the houses of 2021 eastwards.
    w1447352087: (k, site) => terrace(k, site, argyle(3, 1, '#7a2f2a', { stacks: [0] })),
    w1447352086: (k, site) => terrace(k, site, argyle(3, 0, '#e0ddd2', { stacks: [1], slate: 1 })),
    w1447352085: (k, site) => terrace(k, site, argyle(3, 1, '#2f4a3a')),
    w1447352084: (k, site) => terrace(k, site, argyle(3, 0, '#22305c', { stacks: [1], slate: 1 })),
    w1447352083: (k, site) => terrace(k, site, argyle(3, 1, '#8d5a34', { ends: [undefined, sooty] })),
    w133175137: campbellFlats,
    w133175142: (k, site) =>
      plain(k, site, {
        front: 0,
        eaves: 6,
        ridge: 8,
        wall: cream,
        half: [4.65, white],
        gable: pale,
        windows: [
          [1.5, 0.85, 1.1, 1.5],
          [7.8, 0.85, 1.1, 1.5],
          [1.5, 3.6, 1.05, 1.35],
          [7.8, 3.6, 1.05, 1.35],
          [3.8, 3.65, 0.65, 1.3],
          [5.5, 3.65, 0.65, 1.3],
        ],
        doors: [
          [3.8, '#2c3338'],
          [5.5, '#5a3b2e'],
        ],
        end: [
          [2.2, 3.7, 0.9, 1.3],
          [5, 3.7, 0.9, 1.3],
        ],
        stacks: [4.65],
      }),
    w133175141: (k, site) =>
      plain(k, site, {
        front: 0,
        eaves: 5.5,
        ridge: 6.9,
        wall: cream,
        windows: [
          [2.7, 0.85, 1.2, 1.4],
          [1.1, 3.3, 0.8, 1.25],
          [2.9, 3.3, 0.8, 1.25],
        ],
        doors: [[1, '#47606b']],
        look: { cols: 2, rows: 1 },
        slate: 1,
      }),
    w133175144: (k, site) =>
      plain(k, site, {
        front: 0,
        eaves: 6.2,
        ridge: 8,
        wall: white,
        half: [4.5, pale],
        gable: pale,
        windows: [
          [3.2, 0.85, 1.05, 1.55],
          [5.8, 0.85, 1.05, 1.55],
          [3.2, 3.7, 0.95, 1.4],
          [5.8, 3.7, 0.95, 1.4],
          [1, 3.7, 0.6, 1.4],
          [8, 3.7, 0.6, 1.4],
        ],
        doors: [
          [1, '#2f4a3a'],
          [8, '#22305c'],
        ],
        look: { cols: 2 },
        stacks: [4.5],
        slate: 1,
      }),
    w133175140: (k, site) =>
      plain(k, site, {
        front: 0,
        eaves: 6,
        ridge: 8.4,
        wall: pale,
        deep: [7.6, 5.4],
        windows: [
          [1.5, 0.9, 1.6, 1.25],
          [7.4, 0.9, 1.6, 1.25],
          [1.5, 3.7, 1.4, 1.2],
          [7.4, 3.7, 1.4, 1.2],
          [3.7, 3.7, 0.8, 1.2],
          [5.2, 3.7, 0.8, 1.2],
        ],
        doors: [
          [3.7, '#e6e4dc'],
          [5.2, '#7a2f2a'],
        ],
        look: { cols: 2, rows: 1, head: 'lintel' },
        slate: 2,
      }),
  },
}
export default place
