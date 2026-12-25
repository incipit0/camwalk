import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { sheet, walls, type P3 } from '../regional/placeParts'
import { light, panel, pierced, quad, type Hole } from '../regional/stationTerrace'
import { length } from '../streetPlan'
import type { BuildingDetail } from './types'

// Kett House, offices of 1962 refurbished in 2000. Consent to demolish it was
// given on 4 February 2026. No report of the work starting was found.
// Dates and photographs (pages 9 and 10): council report 25/04039/FUL and its
// plans. Heights: Environment Agency 1 m lidar, 11 December 2019. Kett's Oak
// is a sandstone relief by Willi Soukop, 1962 to 1963. Its branches, the bay
// spacing, the columns and the stair cage are estimates.
// https://democracy.cambridge.gov.uk/documents/s71668/25-04039-FUL%20Kett%20House%20Report.pdf
// https://democracy.cambridge.gov.uk/documents/s71678/4%20Feb%20Committee%20Plans%20Pack.pdf
// https://artuk.org/discover/artworks/ketts-oak-310790
// https://en.wikipedia.org/wiki/List_of_public_art_in_Cambridgeshire
const buff = 'stock:#f4e2c2',
  brown = 'stock:#cbb69d',
  pale = 'portland:#cfc6b2',
  cream = '#d9d2c0',
  frame = '#3b4746',
  glass = 'glass:#4d6466',
  teal = 'glass:#3f7f86',
  rim = 'metal:#c9cac6',
  gravel = 'aggregate:#a8a294',
  sandstone = 'stone:#b7a688'
const storey = 3.2,
  /** Top of the ground floor. */
  deck = 3.3,
  bar = 16.1,
  low = 9.7

/** Upper windows of one bay, in every storey between two heights. */
const openings = (xs: number[], wide: number, from: number, top: number): Hole[] =>
  xs.flatMap((x) =>
    Array.from(
      { length: Math.round((top - from) / storey) },
      (_, i): Hole => [x, from + i * storey + 1.2, wide, 1.75]
    )
  )

/** Banded front: brick piers at even bays, brown panels and three-light windows between them. */
function banded(k: Kit, w: number, from: number, top: number, bays: number, pier = 0.75) {
  const pitch = w / bays,
    xs = Array.from({ length: bays }, (_, i) => (i + 0.5) * pitch - w / 2)
  const holes = openings(xs, pitch - pier, from, top)
  pierced(k, [-w / 2, w / 2], [from, top], holes, brown, { depth: 0.16, lining: pale })
  for (const [x, y, a, h] of holes) {
    panel(k, x - a / 2, y, x + a / 2, y + h, -0.15, glass)
    for (const u of [-0.5, -0.17, 0.17, 0.5]) {
      const v = x + u * (a - 0.09)
      panel(k, v - 0.045, y, v + 0.045, y + h, -0.12, frame)
    }
    for (const v of [y + 0.045, y + h - 0.045])
      panel(k, x - a / 2, v - 0.045, x + a / 2, v + 0.045, -0.115, frame)
  }
  for (let i = 0; i <= bays; i++) {
    const end = i % bays === 0,
      x = i * pitch - w / 2
    k.box(
      end ? x + ((i ? -1 : 1) * pier) / 4 : x,
      (from + top) / 2,
      0.015,
      end ? pier / 2 : pier,
      top - from,
      0.05,
      buff
    )
  }
  for (let y = from; y < top - 1; y += storey)
    for (const v of [1.14, 3.01]) k.box(0, y + v, 0.03, w + 0.04, 0.1, 0.09, pale)
}

/** Glazed ground floor set back behind round columns, with its floor and soffit. */
function colonnade(k: Kit, w: number, base: number, bays: number, back: number, ends: Vec2, skip = 0) {
  const pitch = w / bays,
    l = -w / 2 + skip,
    [from, to] = [l - ends[0], w / 2 + ends[1]]
  for (let i = 0; i <= bays; i++) {
    const x = Math.max(-w / 2 + 0.3, Math.min(w / 2 - 0.3, i * pitch - w / 2))
    if (x > l - 0.1) k.cyl(x, (deck + base) / 2, -0.32, 0.225, 0.225, deck - base, cream, 14)
  }
  const line: Hole = [(from + to) / 2, 0.12, to - from, deck - 0.12]
  light(
    k,
    line,
    -back,
    frame,
    Array.from({ length: bays * 2 - 1 }, (_, i) => ((i + 1) / (bays * 2) - 0.5) * line[2]),
    0.3,
    glass
  )
  const [L, R] = [Math.min(l, from), Math.max(w / 2, to)]
  quad(k, [L, deck, 0], [L, deck, -back], [R, deck, -back], [R, deck, 0], cream)
  quad(k, [L, 0.1, -back], [L, 0.1, 0], [R, 0.1, 0], [R, 0.1, -back], 'flags:#b9b2a5')
  panel(k, l, base, w / 2, 0.1, 0, pale)
  k.box(0, deck + 0.06, 0.02, w + 0.04, 0.26, 0.1, pale)
}

/**
 * The oak, facing local +Z. A twisted trunk carries nine boughs with clusters of
 * leaves, all half sunk in the wall.
 */
function oak(k: Kit) {
  type Bough = [radius: number, ...points: Vec2[]]
  const boughs: Bough[] = [
    [0.3, [0.25, -3.1], [0.05, -2.2], [0.3, -1.3], [0.1, -0.4]],
    [0.24, [0.55, -3.05], [0.6, -2.1], [0.35, -1.2], [0.45, -0.3]],
    [0.17, [0.1, -0.5], [-0.7, 0], [-1.5, -0.1], [-2.2, -0.5]],
    [0.17, [0.1, -0.6], [-0.5, 0.6], [-1.4, 1.1], [-2.2, 1]],
    [0.16, [0.15, -0.2], [-0.2, 1.1], [-0.9, 2], [-1.6, 2.4]],
    [0.17, [0.3, -0.3], [0.3, 1], [0.1, 2], [0.3, 2.8]],
    [0.16, [0.45, -0.3], [0.9, 1], [1.2, 1.9], [1.1, 2.6]],
    [0.16, [0.45, -0.4], [1.2, 0.4], [1.9, 0.9], [2.3, 1.5]],
    [0.15, [0.4, -0.7], [1.2, -0.4], [1.9, -0.6], [2.3, -0.1]],
    [0.12, [0.05, -1.5], [-0.6, -1.3], [-1.2, -1.6]],
    [0.12, [0.55, -1.6], [1.1, -1.5], [1.5, -1.9]],
    [0.13, [0.2, -2.9], [-0.4, -3.2]],
    [0.13, [0.55, -2.9], [1.2, -3.15]],
  ]
  for (const [r, ...line] of boughs)
    line.slice(1).forEach(([x, y], i) => {
      const [u, v] = line[i],
        thin = r * (1 - i * 0.2)
      k.rod(u, v, 0.02 + thin * 0.3, x, y, 0.02 + thin * 0.3, thin, sandstone, 6)
    })
  // Knotted leaves spread like short fingers from each bough.
  let n = 0
  for (const [, ...line] of boughs.slice(2, 11)) {
    const tip = line[line.length - 1],
      before = line[line.length - 2]
    const lean = Math.atan2(tip[1] - before[1], tip[0] - before[0])
    for (const [t, side] of [
      [1, 0],
      [0.66, 1],
      [0.72, -1],
      [0.2, n % 2 ? 1 : -1],
    ]) {
      const x = before[0] + (tip[0] - before[0]) * t,
        y = before[1] + (tip[1] - before[1]) * t
      for (const spread of [-0.75, 0.05, 0.8]) {
        n++
        const a = lean + side * 1.05 + spread,
          long = 0.36 + (n % 3) * 0.11,
          thick = 0.1 + (n % 4) * 0.022
        k.rod(
          x,
          y,
          0.05,
          x + Math.cos(a) * long,
          y + Math.sin(a) * long,
          0.08 + (n % 2) * 0.05,
          thick,
          sandstone,
          6
        )
      }
    }
  }
}

function westEnd(k: Kit, w: number, base: number) {
  const l = -w / 2,
    r = w / 2
  const stair: Vec2 = [l + 0.5, l + 3.3]
  panel(k, l, base, stair[0], bar, 0, buff)
  panel(k, stair[1], deck, r, bar, 0, brown)
  // The stair is glazed from the ground to the roof.
  const mid = (stair[0] + stair[1]) / 2
  light(k, [mid, 0.1, 2.8, bar - 0.4], -0.08, frame, [0], 0, teal)
  for (let y = 1.7; y < bar - 1; y += storey / 2) k.box(mid, y, -0.04, 2.8, 0.08, 0.06, frame)
  panel(k, stair[0], base, stair[1], 0.1, 0, pale)
  for (const x of stair) k.box(x, (bar + base) / 2, 0.02, 0.12, bar - base, 0.12, pale)
  k.box(r - 0.06, (bar + deck) / 2, 0.02, 0.12, bar - deck, 0.08, pale)
  k.box((stair[1] + r) / 2, deck + 0.02, 0.03, r - stair[1], 0.5, 0.1, pale)
  // Cream panel and office window below the overhang
  const wall = stair[1] + 3.6
  panel(k, stair[1], base, r, deck - 0.2, -0.3, cream)
  light(k, [(wall + r - 0.5) / 2, 0.75, r - 0.5 - wall, 2.2], -0.28, frame, [-1.3, 0, 1.3], 0, glass)
  quad(
    k,
    [stair[1], deck - 0.2, 0],
    [stair[1], deck - 0.2, -0.3],
    [r, deck - 0.2, -0.3],
    [r, deck - 0.2, 0],
    cream
  )
  k.at(3.2, 9, 0, 0, () => oak(k))
  k.sign(3.2, deck + 0.02, 0.086, 3.5, 0.4, 'KETT HOUSE', 'transparent', '#2c2a28', 0, {
    font: 'Arial,sans-serif',
    height: 0.84,
    border: false,
    tracking: 0.14,
  })
}

/** Way through to the car park, closed by a grille under a height bar. */
function undercroft(k: Kit, x: number, w: number, base: number) {
  const [l, r] = [x - w / 2, x + w / 2],
    back = -2.6
  for (const [u, s] of [
    [l, 1],
    [r, -1],
  ])
    k.box(u + s * -0.1, (deck + base) / 2, back / 2, 0.2, deck - base, -back, '#a39a88')
  panel(k, l, base, r, deck, back, '#1d1f20')
  quad(k, [l, deck, 0], [l, deck, back], [r, deck, back], [r, deck, 0], '#5d5850')
  // The ground here is higher than the rest of the site.
  terrain(k, () =>
    k.convexGround(
      [
        [l, back],
        [l, 0.02],
        [r, 0.02],
        [r, back],
      ],
      -0.01,
      'asphalt:#6e6c69'
    )
  )
  for (let i = 0; i <= 16; i++)
    k.box(l + ((i + 0.5) / 17) * w, 1.45, back + 0.4, 0.03, 2.8, 0.03, 'metal:#6d7375')
  for (const y of [0.1, 1.4, 2.8]) k.box(x, y, back + 0.4, w, 0.06, 0.05, 'metal:#6d7375')
  k.box(x, 2.45, 0.1, w - 0.2, 0.16, 0.08, '#e0b222')
  for (let i = 0; i < 7; i++)
    k.box(x + ((i + 0.5) / 7 - 0.5) * (w - 0.2), 2.45, 0.142, 0.18, 0.16, 0.006, '#1d1f20')
}

/** Flat roof with a pale edge, from a ring that runs clockwise on the map. */
function flat(k: Kit, ring: Vec2[], y: number, edge: number[]) {
  sheet(
    k,
    ring.map(([x, z]): P3 => [x, y, z]),
    gravel
  )
  for (const i of edge) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
      k.box(0, y + 0.08, -0.12, length(a, b) + 0.1, 0.26, 0.36, rim)
    )
  }
}

const model: BuildingDetail = {
  id: 'w45675965',
  name: 'Kett House',
  view: [962, 1026, 980.2, 1019.4, 8.5],
  eaves: bar,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 8) return false
    walls(k, site, bar, ({ w }, base, i) => {
      if (i === 5) {
        // The drive passes under the second bay from the east.
        const pitch = w / 13,
          drive = -w / 2 + pitch * 1.18
        banded(k, w, deck, bar, 13)
        panel(k, -w / 2, base, drive - 2, deck, 0, buff)
        undercroft(k, drive, 4, base)
        colonnade(k, w, base, 13, 1.2, [0, -0.12], pitch * 1.18 + 2.15)
        panel(k, drive + 2, base, drive + 2.15, deck, 0, buff)
        quad(
          k,
          [drive + 2.15, base, 0],
          [drive + 2.15, base, -1.2],
          [drive + 2.15, deck, -1.2],
          [drive + 2.15, deck, 0],
          buff,
          [
            [0, 0],
            [1.2, 0],
            [1.2, 3],
            [0, 3],
          ]
        )
      } else if (i === 6) westEnd(k, w, base)
      else if (i === 4) {
        panel(k, -w / 2, base, w / 2, bar, 0, buff)
        for (let y = deck; y < bar; y += storey) k.box(0, y, 0.006, w, 0.04, 0.012, brown)
        k.box(0, bar - 0.1, 0.02, w, 0.2, 0.06, pale)
      } else {
        const long = i === 7 || i === 3,
          bays = i === 7 ? 7 : i === 1 ? 3 : i === 3 ? 3 : 5
        banded(k, w, deck, long ? bar : low, bays)
        // Each run of glass stops at the next one round the corner.
        const back = [1.5, 0.6, 1.5, 0.6][i] ?? 1
        const ends = (
          [
            [1, -0.6],
            [-1.5, -1.5],
            [-0.6, 0.6],
            [1.5, 0],
          ] as Vec2[]
        )[i] ?? [-0.32, 0]
        colonnade(k, w, base, bays, back, ends)
        if (i !== 7) return
        // Double-height entrance in the angle with the wing
        const x = w / 2 - 2.1
        k.box(x, 3.3, 0.06, 3.9, 6.5, 0.1, pale)
        light(k, [x, 0.12, 3.5, 6.2], 0.13, frame, [-0.85, 0, 0.85], 0.4, teal)
        k.box(x, 2.75, 0.75, 4.1, 0.14, 1.4, rim)
      }
    })
    // The bar rises two storeys above the roof of the wing.
    const [a, b] = [p[0], p[3]],
      w = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
      banded(k, w, low, bar, 3)
    )
    // Rings run clockwise on the map, so that the gravel faces up.
    flat(k, [p[7], p[4], p[5], p[6]], bar, [0, 1, 2, 3])
    flat(k, [p[1], p[2], p[3], p[0]], low, [0, 1, 3])
    k.at((p[6][0] + p[7][0]) / 2, 0, (p[6][1] + p[7][1]) / 2, -0.232, () => {
      // Local X runs east along the bar and local Z south.
      for (const [x, w, z, d, top] of [
        [32, 18, 1.8, 6.6, 18.2],
        [35.3, 4, 2.6, 3.6, 19.6],
      ]) {
        k.box(x, (bar + top) / 2, z, w, top - bar, d, 'stock:#e3cfae')
        k.box(x, top + 0.05, z, w + 0.2, 0.12, d + 0.2, rim)
        k.box(x, bar + 1.1, z - d / 2 - 0.01, w * 0.5, 1.1, 0.04, 'metal:#7b807e')
      }
    })
    // Grey spiral stair at the south end of the wing
    const steel = 'metal:#83888a',
      top = 9.6,
      r = 1.6
    k.at(1002.4, 0, 1054.4, 0, () => {
      k.cyl(0, top / 2, 0, 0.09, 0.09, top + 0.8, steel, 8)
      const n = 48,
        turn = 0.52
      const at = (i: number, out: number, y = 0): P3 => [
        out * Math.cos(i * turn),
        ((i + 1) / n) * top + y,
        out * Math.sin(i * turn),
      ]
      for (let i = 0; i < n; i++) {
        const [x, y, z] = at(i, r / 2 + 0.06)
        k.box(x, y, z, r - 0.1, 0.05, 0.42, steel, 0, -i * turn)
        k.rod(...at(i, r), ...at(i + 1, r), 0.03, steel, 5)
        k.rod(...at(i, r, 1), ...at(i + 1, r, 1), 0.024, steel, 5)
        k.rod(...at(i, r), ...at(i, r, 1), 0.012, steel, 5)
      }
      for (const y of [3.4, 6.6, 9.6]) k.box(0.2, y, -0.9, 1.9, 0.08, 1.5, steel)
      for (const [x, z] of [
        [-1.15, -1.15],
        [1.15, -1.15],
        [-1.15, 1.15],
        [1.15, 1.15],
      ])
        k.rod(x, -0.5, z, x, top + 0.3, z, 0.05, steel, 6)
    })
    return true
  },
}
export default model
