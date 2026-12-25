import { streetPaving, villageGate } from '../regional/magdaleneVillageGround'
import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  along,
  casement,
  downpipe,
  edge,
  iron,
  opening,
  outset,
  panel,
  pitch,
  plinth,
  saddle,
  stack,
  wall,
  white,
  type Opening,
  type Point,
} from '../regional/magdaleneVillage'
import type { BuildingDetail } from './types'

// 20 Magdalene Street and the long wing beside the college passage. The
// shop took over the front of a timber-framed house. The wing holds
// Mallory staircases G and H.
// https://commons.wikimedia.org/wiki/File:20_Magdalene_Street,_Cambridge.jpg
// https://www.geograph.org.uk/photo/5342313
// https://www.geograph.org.uk/photo/6674856
// https://www.british-history.ac.uk/rchme/cambs/pp319-358 (monument 208, No. 20)
const sage = 'paintedStock:#ced6c3',
  limed = 'paintedStock:#f1f0ea',
  brown = 'stock:#dcc7a4',
  green = '#2b5142',
  dim = '#3f575a',
  tar = '#1f2022',
  tile = 'slate:#a98f7b',
  red = 'slate:#c08a72',
  leadwork = '#6d7072'

export const shop = { eaves: 5.15, ridge: 7.7 }
export const wing = {
  eaves: 5,
  ridge: 7.2,
  lowEaves: 4.3,
  lowRidge: 6.3,
  endEaves: 4.6,
  endRidge: 7.3,
  lean: 2.7,
}

// Box frames for the sashes on the passage wall.
function sash(k: Kit, o: Opening, bars: [number, number]) {
  const y = (o.sill + o.head) / 2,
    h = o.head - o.sill
  casement(k, { ...o, sill: y - 0.02 }, 1, { bars: [bars[0], bars[1]] })
  casement(k, { ...o, head: y + 0.02, depth: o.depth - 0.03 }, 1, { bars: [bars[0], bars[1]] })
  for (const s of [-1, 1]) k.box(o.x + s * (o.w / 2 + 0.04), y, 0.01, 0.09, h + 0.12, 0.04, white)
  k.box(o.x, o.head + 0.04, 0.01, o.w + 0.17, 0.08, 0.04, white)
  k.box(o.x, o.sill - 0.04, 0.03, o.w + 0.22, 0.08, 0.13, white)
}

function dormer(k: Kit, w: number) {
  const x = 2.72 - w / 2,
    half = 0.98,
    foot = shop.eaves + 0.12,
    head = 7.02,
    apex = 7.95,
    back = -2.5
  const slope = (apex - head) / half
  // Front, with three painted lights under a moulded gable.
  panel(k, x, (foot + head) / 2, 0, half * 2, head - foot, sage)
  k.tri([x - half, head, 0], [x + half, head, 0], [x, apex, 0], sage)
  for (const s of [-1, 1]) {
    const cheek: Point[] = [
      [x + s * half, foot, 0],
      [x + s * half, foot, back],
      [x + s * half, head, back],
      [x + s * half, head, 0],
    ]
    if (s < 0) cheek.reverse()
    k.tri(cheek[0], cheek[1], cheek[2], tile)
    k.tri(cheek[0], cheek[2], cheek[3], tile)
    const over = 0.17
    pitch(
      k,
      [
        [x + s * (half + over), head - over * slope + 0.05, 0.2],
        [x, apex + 0.05, 0.2],
        [x, apex + 0.05, back],
        [x + s * (half + over), head - over * slope + 0.05, back],
      ],
      tile,
      '#5d5147'
    )
    const tilt = s * -Math.atan(slope)
    const len = Math.hypot(half + over, (half + over) * slope)
    k.box(
      x + (s * (half + over)) / 2,
      (head - over * slope + apex) / 2 - 0.06,
      0.13,
      len,
      0.15,
      0.09,
      dim,
      0,
      0,
      tilt
    )
    k.box(x + s * (half - 0.05), (foot + head) / 2, 0.02, 0.12, head - foot, 0.06, dim)
  }
  edge(k, [x, apex + 0.08, 0.2], [x, apex + 0.08, back], 0.07, 'slate:#8d6d5b')
  k.box(x, head + 0.02, 0.05, half * 2, 0.13, 0.12, dim)
  k.box(x, 5.97, 0.05, half * 2, 0.09, 0.12, dim)
  panel(k, x, 6.49, 0.012, 1.72, 0.96, dim)
  for (const s of [-1, 0, 1])
    casement(k, opening(x + s * 0.55, 0.49, 6.05, 6.93, -0.018), 1, { bars: [2, 3], paint: '#e9e6da' })
}

function shopfront(k: Kit, holes: Opening[], w: number, base: number, grade: (x: number) => number) {
  const [door, show, first] = holes,
    left = -w / 2
  const post = (u: number, wide: number, top = 2.6) => {
    const x = left + u,
      foot = grade(x)
    k.box(x, (foot + top) / 2, 0.05, wide, top - foot, 0.1, green)
    k.box(x, foot + 0.13, 0.065, wide + 0.05, 0.26, 0.13, green)
    k.box(x, top - 0.09, 0.075, wide + 0.06, 0.12, 0.15, green)
    for (const s of [-1, 1])
      k.box(x + s * wide * 0.22, (foot + top) / 2 + 0.05, 0.102, 0.022, top - foot - 0.65, 0.012, '#1d3a2f')
  }
  post(0.2, 0.2)
  post(1.36, 0.2)
  post(1.9, 0.24)
  post(4.72, 0.24)
  // Half-glazed door with a raised panel
  const step = Math.max(0.03, grade(door.x)) + 0.06
  k.box(door.x, (step + base) / 2 - 0.01, -0.02, door.w + 0.04, step - base, 0.32, 'stone:#a7a193')
  k.box(door.x, (step + 2.13) / 2, -0.13, door.w, 2.13 - step, 0.05, green)
  k.box(door.x, 2.28, -0.12, door.w, 0.26, 0.05, '#234237')
  panel(k, door.x, 1.52, -0.1, 0.62, 1, 'glass:#39444a')
  for (const s of [-1, 1]) k.box(door.x + s * 0.33, 1.52, -0.09, 0.04, 1.06, 0.03, green)
  for (const y of [1, 2.04]) k.box(door.x, y, -0.09, 0.7, 0.04, 0.03, green)
  k.box(door.x, 0.48, -0.095, 0.6, 0.46, 0.03, '#31594a')
  k.box(door.x, 0.48, -0.08, 0.42, 0.29, 0.025, '#2a4d3f')
  k.box(door.x, 0.84, -0.095, 0.25, 0.06, 0.02, '#a88a4c')
  k.ball(door.x + 0.34, 0.86, -0.07, 0.03, 0.03, 0.03, '#a88a4c')
  // The wide shop window slides in two horizontal sashes.
  const mid = (show.sill + show.head) / 2
  panel(k, show.x, mid, -show.depth, show.w, show.head - show.sill, 'glass:#46525a')
  for (const [y, z, h] of [
    [show.head - 0.03, -0.09, 0.07],
    [mid + 0.02, -0.08, 0.07],
    [show.sill + 0.05, -0.05, 0.1],
  ])
    k.box(show.x, y, z, show.w, h, 0.07, white)
  for (const s of [-1, 1])
    k.box(show.x + s * (show.w / 2 - 0.03), mid, -0.075, 0.06, show.head - show.sill, 0.08, white)
  k.box(show.x, show.sill - 0.05, 0.05, show.w + 0.12, 0.08, 0.14, green)
  for (const s of [-1, 1]) k.box(show.x + s * 0.68, 0.3, 0.006, 0.26, 0.08, 0.012, '#8f9a90')
  // Cornice and its lead flat
  k.box(left + 2.66, 2.66, 0.09, 5.2, 0.13, 0.2, green)
  k.box(left + 2.66, 2.79, 0.14, 5.3, 0.13, 0.3, green)
  k.box(left + 2.66, 2.87, 0.17, 5.42, 0.05, 0.38, green)
  k.box(left + 2.66, 2.95, 0.15, 5.44, 0.035, 0.4, leadwork, 0.24)
  // The board carries only the house number.
  const x = left + 2.56,
    y = 3.4
  k.box(x, y, 0.045, 4.5, 0.6, 0.07, '#e9e7e2')
  for (const s of [-1, 1]) {
    k.box(x, y + s * 0.29, 0.09, 4.3, 0.035, 0.03, '#f3f1ec')
    k.box(x + s * 2.24, y, 0.09, 0.035, 0.42, 0.03, '#f3f1ec')
  }
  k.sign(x, y, 0.082, 4.3, 0.5, '20', '#e9e7e2', '#33363a', 0, { border: false, height: 0.34 })
  // First-floor lights
  casement(k, first, 3, { bars: [2, 3], paint: '#e9e6da', curtain: '#bfb1ad' })
  for (const s of [-1, 1]) {
    k.box(
      first.x + s * (first.w / 2 + 0.05),
      (first.sill + first.head) / 2,
      0.01,
      0.12,
      first.head - first.sill + 0.16,
      0.06,
      dim
    )
    k.box(first.x, s > 0 ? first.head + 0.05 : first.sill - 0.05, 0.02, first.w + 0.24, 0.11, 0.09, dim)
  }
  // Raised borders divide the old plaster into panels.
  for (const u of [0.12, 1.55, 4.2]) k.box(left + u, 4.36, 0.006, 0.05, 1.1, 0.012, sage)
  k.box(0, shop.eaves - 0.16, 0.07, w, 0.24, 0.14, green)
  dormer(k, w)
  downpipe(k, w / 2 - 0.1, shop.eaves - 0.05, 4.1, iron, 0.12, true)
}

const model: BuildingDetail = {
  id: 'w137983087',
  name: '20 Magdalene Street',
  aliases: ['Mallory Court, staircases G and H'],
  view: [-132.2, -714.2, -137, -708.8, 3.9],
  wall: limed,
  roof: tile,
  eaves: shop.eaves,
  roofRise: shop.ridge - shop.eaves,
  mass(k, site) {
    const p = site.points
    const q = along(p[10], p[11], 5.2)
    // The upper wall of the wing stands behind a low range on this side.
    const u1: Vec2 = [-143.7, -697.9],
      u2: Vec2 = [-149.1, -691]
    const at = (v: Vec2, y: number): Point => [v[0], y, v[1]]

    // Street front
    wall(
      k,
      site,
      p[9],
      p[10],
      shop.eaves,
      sage,
      [
        opening(0.78, 0.94, 0.05, 2.42, 0.16),
        opening(3.3, 2.5, 0.93, 2.5, 0.12),
        opening(2.72, 1.86, 3.84, 4.84, 0.08),
      ],
      (holes, w, base, grade) => shopfront(k, holes, w, base, grade)
    )
    wall(k, site, p[8], p[9], shop.eaves, sage)
    saddle(k, [p[9], p[10], q, p[8]], shop.eaves, shop.ridge, {
      tint: tile,
      wall: sage,
      over: 0.26,
      verge: 0.1,
      crest: 'slate:#8d6d5b',
      gutter: iron,
    })
    const yaw = Math.atan2(p[9][0] - p[8][0], p[9][1] - p[8][1])
    const back = along(p[10], p[11], 3.15)
    const chimney = along(back, along(p[9], p[8], 3.15), 1.15)
    stack(k, ...chimney, 0.72, 0.6, 6.4, 8.55, 'stock:#a99b86', { pots: 2, yaw })

    // Passage wall. Cream paint covers the end of the shop.
    wall(k, site, p[10], q, shop.eaves, sage, [], (_, w, base, grade) => {
      plinth(k, w, base, grade, 0.22, 'paintedStock:#a9b3a6')
      for (let i = 0; i < 5; i++)
        k.box(-w / 2 + 0.16, 3.62 + i * 0.08, 0.02 + i * 0.012, 0.32, 0.07, 0.04 + i * 0.024, sage)
      downpipe(k, w / 2 - 0.98, 2.85, base, iron, 0.1)
      k.box(w / 2 - 0.98, 2.88, 0.09, 0.2, 0.14, 0.18, iron)
    })
    wall(
      k,
      site,
      q,
      p[11],
      wing.eaves,
      limed,
      [
        opening(0.75, 0.98, 0.86, 2.36, 0.09),
        opening(1.72, 0.56, 3.62, 4.42, 0.08),
        opening(5.72, 0.9, 0.86, 2.3, 0.09),
        opening(5.8, 0.78, 3.5, 4.5, 0.08),
      ],
      ([a, b, c, d], w, base, grade) => {
        sash(k, a, [3, 2])
        casement(k, b, 1, { bars: [2, 2], sill: white })
        sash(k, c, [3, 2])
        casement(k, d, 2, { bars: [1, 2], sill: white })
        k.box(-w / 2 + 1.2, 2.66, 0.015, 2.3, 0.14, 0.05, limed)
        // The old flue projects over the lane on stepped corbels.
        const x = 3.55 - w / 2
        // It dies into the wall under the gutter.
        const head = wing.eaves - 0.34
        k.box(x + 0.34, (base + head) / 2, 0.14, 1.1, head - base, 0.28, limed)
        for (let i = 0; i < 9; i++)
          k.box(x - 0.24 - i * 0.03, 2.3 + i * 0.13, 0.13, 0.1 + i * 0.06, 0.14, 0.26, limed)
        k.box(x + 0.02, (3.44 + head) / 2, 0.14, 1.74, head - 3.44, 0.28, limed)
        plinth(k, w, base, grade, 0.34, tar, 0.02)
        k.box(x + 0.34, (base + grade(x) + 0.34) / 2, 0.15, 1.13, grade(x) + 0.34 - base, 0.29, tar)
        downpipe(k, 2.42 - w / 2, wing.eaves - 0.1, base, iron, 0.09, true)
        downpipe(k, w / 2 - 0.3, wing.eaves - 0.1, base, iron, 0.09)
      }
    )
    wall(
      k,
      site,
      p[11],
      p[12],
      wing.eaves,
      limed,
      [
        opening(1.5, 0.9, 0.86, 2.3, 0.09),
        opening(1.5, 0.84, 3.5, 4.5, 0.08),
        opening(4.3, 0.96, 0.02, 2.12, 0.18),
        opening(4.3, 0.84, 3.5, 4.5, 0.08),
        opening(7.2, 0.9, 0.86, 2.3, 0.09),
        opening(7.2, 0.84, 3.5, 4.5, 0.08),
      ],
      (holes, w, base, grade) => {
        holes.forEach((o, i) => {
          if (i === 2) plank(k, o, base, grade)
          else if (i % 2) casement(k, o, 2, { bars: [1, 2], sill: white })
          else sash(k, o, [3, 2])
        })
        for (const [l, r] of [
          [0, 3.75],
          [4.85, 9.7],
        ])
          k.at((l + r) / 2 - w / 2, 0, 0, 0, () =>
            plinth(k, r - l, base, (x) => grade(x + (l + r) / 2 - w / 2), 0.34, tar, 0.02)
          )
        downpipe(k, 3 - w / 2, wing.eaves - 0.1, base, iron, 0.09)
      }
    )
    // The two halves of the wing share one ridge round the bend.
    for (const ring of [
      [q, p[11], u1, p[8]],
      [p[11], p[12], u2, u1],
    ])
      saddle(k, ring, wing.eaves, wing.ridge, {
        tint: tile,
        wall: limed,
        verge: 0.02,
        crest: 'slate:#8d6d5b',
        over: 0.2,
      })
    // Its ridge runs into the back of the street roof between two valleys.
    const mid = (a: Vec2, b: Vec2): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    const start = mid(q, p[8]),
      reach = along(start, mid(p[9], p[10]), 2.3)
    pitch(k, [at(q, wing.eaves), at(start, wing.ridge), at(reach, wing.ridge)], tile)
    pitch(k, [at(p[8], wing.eaves), at(start, wing.ridge), at(reach, wing.ridge)], tile)
    edge(k, at(start, wing.ridge), at(reach, wing.ridge), 0.1, 'slate:#8d6d5b')
    wall(k, site, p[12], u2, wing.eaves, limed, [], undefined, 4)
    wall(k, site, u2, u1, wing.eaves, brown, [], undefined, 2.5)
    wall(k, site, u1, p[8], wing.eaves, brown, [], undefined, 2.5)

    porch(k, site)

    // Lower range beside the lawn, as far as the brown south-west house.
    wall(
      k,
      site,
      p[12],
      p[17],
      wing.lowEaves,
      limed,
      [opening(2, 0.95, 2.86, 4.02, 0.1)],
      ([o]) => casement(k, o, 2, { bars: [1, 2] }),
      2.5
    )
    wall(
      k,
      site,
      p[17],
      p[18],
      wing.lowEaves,
      limed,
      [1.5, 4.5, 7.4].flatMap((x) => [opening(x, 1.1, 0.86, 2.1, 0.09), opening(x, 1, 3.02, 4, 0.08)]),
      (holes, w, base, grade) => {
        for (const o of holes) casement(k, o, 2, { bars: [1, 2], sill: white })
        plinth(k, w, base, grade, 0.3, tar, 0.02)
        downpipe(k, 3 - w / 2, wing.lowEaves - 0.1, base, iron, 0.09)
      }
    )
    wall(
      k,
      site,
      p[2],
      p[3],
      wing.lowEaves,
      brown,
      [1.5, 4.1, 6.6].flatMap((x) => [opening(x, 1.15, 0.86, 2.06, 0.1), opening(x, 1.05, 3, 4, 0.1)]),
      (holes, w, base) => {
        for (const o of holes) casement(k, o, 2, { bars: [1, 2], sill: white })
        downpipe(k, 2.8 - w / 2, wing.lowEaves - 0.1, base, iron, 0.09)
      }
    )
    wall(k, site, p[3], u2, wing.lowEaves, brown, [], undefined, 2.5)
    // The outer slope runs on to meet the taller gable at its skewed end.
    for (const ring of [
      [p[12], p[17], p[3], u2],
      [p[17], p[18], along(p[19], p[1], 4.74), p[3]],
    ])
      saddle(k, ring, wing.lowEaves, wing.lowRidge, { tint: red, wall: brown, verge: 0.02, over: 0.2 })

    // Close the small corner between the skewed walls.
    pitch(
      k,
      [at(p[1], wing.endEaves), at(p[2], wing.endEaves), at(along(p[19], p[1], 4.74), wing.endEaves)],
      leadwork
    )

    // South-west end
    const pair = (xs: number[]) =>
      xs.flatMap((x) => [opening(x, 1.1, 0.86, 2.06, 0.1), opening(x, 1, 3.2, 4.2, 0.1)])
    const lights = (holes: Opening[], w: number, base: number) => {
      for (const o of holes) casement(k, o, 2, { bars: [1, 2], sill: white })
      downpipe(k, w / 2 - 0.2, wing.endEaves - 0.1, base, iron, 0.09)
    }
    wall(k, site, p[18], p[19], wing.endEaves, brown)
    wall(k, site, p[1], p[2], wing.endEaves, brown)
    wall(
      k,
      site,
      p[19],
      p[20],
      wing.endEaves,
      brown,
      [opening(1.1, 0.96, 0.02, 2.12, 0.18), ...pair([3, 4.8])],
      ([door, ...rest], w, base, grade) => {
        plank(k, door, base, grade)
        lights(rest, w, base)
      }
    )
    wall(k, site, p[0], p[1], wing.endEaves, brown, pair([1.7, 4.9]), lights)
    wall(k, site, p[20], p[0], wing.endEaves, brown, pair([2.43]), lights)
    wall(k, site, p[1], p[19], wing.endEaves, brown, [], undefined, 4)
    saddle(k, [p[19], p[20], p[0], p[1]], wing.endEaves, wing.endRidge, {
      tint: red,
      wall: brown,
      over: 0.2,
      verge: 0.08,
    })
    stack(k, ...along(mid(p[20], p[0]), mid(p[19], p[1]), 0.5), 0.62, 0.62, 6.4, 8.2, brown, {
      pots: 1,
      yaw: 0.68,
    })

    // One lean-to covers the ground floor on the Benson side.
    const face = (a: number, b: number, holes: Opening[], doors: number[] = []) =>
      wall(k, site, p[a], p[b], wing.lean, brown, holes, (list, w, base, grade) => {
        list.forEach((o, i) =>
          doors.includes(i) ? plank(k, o, base, grade) : casement(k, o, 2, { bars: [1, 2], sill: white })
        )
        edge(k, [-w / 2, wing.lean - 0.06, 0.2], [w / 2, wing.lean - 0.06, 0.2], 0.05)
      })
    face(
      3,
      4,
      [
        opening(2.6, 1.3, 1, 2.1, 0.1),
        opening(5.3, 0.92, 0.02, 2.1, 0.16),
        opening(7.7, 1.3, 1, 2.1, 0.1),
        opening(10.2, 1.3, 1, 2.1, 0.1),
      ],
      [1]
    )
    face(4, 5, [])
    face(5, 6, [])
    face(6, 7, [opening(1.6, 0.92, 0.02, 2.1, 0.16), opening(4, 1.2, 1, 2.1, 0.1)], [0])
    face(7, 8, [])
    const ring = [p[3], p[4], p[5], p[6], p[7], p[8], u1, u2]
    const out = outset(ring, [0.18, 0.18, 0.18, 0.18, 0.02, 0, 0, 0])
    const rim = (i: number) => at(out[i], wing.lean - 0.04),
      top = 3.95
    const facets: Point[][] = [
      [rim(0), rim(1), at(u2, top)],
      [rim(1), at(u1, top), at(u2, top)],
      [rim(1), rim(2), at(u1, top)],
      [rim(2), rim(3), at(u1, top)],
      [rim(3), rim(4), at(p[8], top), at(u1, top)],
    ]
    for (const f of facets) pitch(k, f, red, '#4a443d')
    k.tri(at(p[7], wing.lean), at(p[8], wing.lean), at(p[8], top), brown)
    if (k.scope !== 'building') {
      villageGate(k)
      // Carry the flags across the mouth of the passage to No. 18.
      streetPaving(k, [p[9], p[10], [-140.7, -711.9]])
    }
    return true
  },
}
export default model

function plank(k: Kit, o: Opening, base: number, grade: (x: number) => number) {
  const step = Math.max(0.03, grade(o.x)) + 0.06,
    h = o.head - step
  k.box(o.x, step + h / 2, -o.depth + 0.02, o.w, h, 0.05, '#23262a')
  for (const s of [-1, 1]) k.box(o.x + s * (o.w / 2 + 0.03), step + h / 2, 0, 0.09, h + 0.1, 0.05, white)
  k.box(o.x, o.head + 0.04, 0, o.w + 0.16, 0.09, 0.05, white)
  for (const s of [-1, 1])
    for (const y of [0.55, 1.45])
      k.box(o.x + s * o.w * 0.22, step + y, -o.depth + 0.055, o.w * 0.3, 0.66, 0.02, '#2d3136')
  k.ball(o.x + o.w * 0.38, step + 0.98, -o.depth + 0.07, 0.03, 0.03, 0.03, '#a88a4c')
  k.box(o.x, (step + base) / 2, 0.06, o.w + 0.2, step - base, 0.42, 'stone:#a7a193')
}

// White lights over black boards, with a railed terrace on the flat roof.
function porch(k: Kit, site: Feature) {
  const p = site.points,
    top = 2.72
  const lights: Record<number, [number, number, number]> = {
    12: [0.68, 0.98, 2],
    13: [1.13, 1.9, 4],
    14: [0.71, 1, 2],
    15: [0.78, 1.1, 2],
    16: [0.7, 1, 2],
  }
  for (let i = 12; i < 17; i++) {
    const [x, w, n] = lights[i]
    wall(k, site, p[i], p[i + 1], top, '#e9e8e2', [opening(x, w, 0.92, 2.34, 0.06)], ([o], w, base, grade) => {
      casement(k, o, n, { bars: [1, 2] })
      plinth(k, w + 0.08, base, grade, 0.86, '#25272a', 0.03)
      k.box(0, 0.88, 0.05, w + 0.06, 0.05, 0.12, white)
      k.box(0, top - 0.07, 0.05, w + 0.14, 0.2, 0.14, white)
      k.box(0, top + 0.06, 0.06, w + 0.2, 0.06, 0.18, leadwork)
      // Timber balustrade
      for (const y of [top + 0.2, top + 1.05]) k.box(0, y, -0.04, w, 0.06, 0.06, tar)
      const m = Math.round(w / 0.14)
      for (let j = 0; j <= m; j++)
        k.box(
          (j / m - 0.5) * w,
          top + 0.58,
          -0.04,
          j % m ? 0.028 : 0.08,
          j % m ? 0.9 : 1.1,
          j % m ? 0.028 : 0.08,
          tar
        )
    })
  }
  const at = (i: number): Point => [p[i][0], top + 0.05, p[i][1]]
  pitch(k, [12, 13, 14, 15].map(at), leadwork)
  pitch(k, [12, 15, 16, 17].map(at), leadwork)
}
