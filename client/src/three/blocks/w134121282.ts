import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { sheet, threshold, walls, type P3 } from '../regional/placeParts'
import { level, sides, slab, slopes, type Plan } from '../regional/tennisCourtWall'
import { yawOf } from '../streetPlan'
import { masonry, opening, panel } from './botolphMasonry'
import type { BuildingDetail, Elevation } from './types'

// Department of Pharmacology, 1989, by J T Design Build. Brown and buff brick with
// stone bands and slate: council appraisal of Tennis Court Road, 2016,
//   https://www.greatercambridgeplanning.org/media/1553/
// Lane front, corner piers and lamps: N Chadwick, 2018, https://www.geograph.org.uk/photo/6458109
// Forecourt side with its canopy and red oriel: N Chadwick, 27 October 2013, photo 3860551.
// Red bay in the inner corner: undated view of Kellet Lodge on Wikimedia Commons.
// Eaves, roofs and plant storey: Environment Agency 1 m survey. The outline is the
// mapped one. Estimated: the number of bays on the lane, the three gablets, the doors,
// and the north, west and yard sides.
const brown = 'stock:#a47f6b',
  soldier = 'stock:#a57c66',
  buff = 'stock:#e2c79c',
  stone = 'stone:#d8cbb0',
  slate = 'slate:#a3a19f',
  frame = 'matte:#6a2f2a',
  red = 'matte:#7c2226',
  door = 'matte:#a5292b',
  pale = 'matte:#d9d3c4',
  white = 'metal:#e4e6e4',
  glass = 'glass:#4a5a68',
  strip = 'glass:#3c4a57'
const foot = 4.1, // Head of the banded base
  attic = 12.2,
  eaves = 15.3,
  deck = 11.3 // Balcony of the south wing

type Span = [from: number, to: number]
/** The parts of a wall between openings. */
function rest(w: number, gaps: Span[]): Span[] {
  const parts: Span[] = []
  let from = -w / 2
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (a - from > 0.05) parts.push([from, a])
    from = b
  }
  if (w / 2 - from > 0.05) parts.push([from, w / 2])
  return parts
}

/** Brown brick base with four stone bands. A portal can break it. */
function banded(k: Kit, w: number, low: number, gaps: Span[] = [], piers: number[] = []) {
  for (const [a, b] of rest(w, gaps)) {
    panel(k, (a + b) / 2, (low + foot) / 2, 0, b - a, foot - low, brown)
    slab(k, [a, b], [low, 0.5], [-0.05, 0.06], stone)
    for (const y of [1.6, 2.7, 3.8]) slab(k, [a, b], [y, y + 0.3], [-0.05, 0.025], stone)
  }
  for (const x of piers) {
    slab(k, [x - 0.36, x + 0.36], [low, foot], [-0.05, 0.13], brown)
    for (const [y, Y] of [
      [low, 0.55],
      [1.6, 1.9],
      [2.7, 3],
      [3.8, 4.1],
    ])
      slab(k, [x - 0.38, x + 0.38], [y, Y], [-0.05, 0.155], stone)
  }
}

/** Two storeys of buff brick with square windows in deep red frames. */
function storeys(k: Kit, w: number, bays: number[], top: number, sills = [5.2, 8.7], gaps: Span[] = []) {
  const holes = sills.flatMap((y) =>
    bays
      .filter((x) => !gaps.some(([a, b]) => x + 0.75 > a && x - 0.75 < b))
      .map((x) => opening(x, 1.2, y, y + 1.5, 0.14))
  )
  masonry(k, w, foot, top, buff, holes, frame)
  for (const { x, sill, head } of holes) {
    const y = (sill + head) / 2
    panel(k, x, y, -0.13, 1.2, 1.5, glass)
    for (const s of [-1, 1]) {
      panel(k, x + s * 0.55, y, -0.07, 0.1, 1.5, frame)
      panel(k, x, y + s * 0.7, -0.07, 1, 0.1, frame)
    }
    panel(k, x + 0.12, y, -0.1, 0.05, 1.3, frame)
    panel(k, x, head + 0.12, 0.012, 1.46, 0.24, soldier)
    k.box(x, sill - 0.05, 0.02, 1.36, 0.1, 0.16, stone)
  }
  slab(k, [-w / 2, w / 2], [foot, foot + 0.2], [-0.05, 0.06], stone)
}

/** Glazed top storey behind brown posts, below deep boxed eaves on light brackets. */
function gallery(k: Kit, w: number, over = 1.2, ends: Span = [0, 0]) {
  slab(k, [-w / 2, w / 2], [attic, attic + 0.4], [-0.3, 0.06], stone)
  panel(k, 0, 13.6, -0.3, w - 0.5, 2, strip)
  panel(k, 0, 13.95, -0.28, w - 0.5, 0.06, frame)
  const n = Math.round((w - 0.6) / 1.6)
  for (let i = 0; i <= n; i++) {
    const x = -w / 2 + 0.3 + ((w - 0.6) * i) / n
    slab(k, [x - 0.14, x + 0.14], [attic + 0.4, 14.6], [-0.3, -0.02], brown)
    if (i % 2 === 0) k.rod(x, 14.25, 0, x, 14.98, over - 0.25, 0.035, pale, 5)
  }
  slab(k, [-w / 2, w / 2], [14.6, 15], [-0.3, 0], buff)
  const [l, r] = [-w / 2 - ends[0], w / 2 + ends[1]]
  sheet(
    k,
    [
      [l, 15, 0],
      [r, 15, 0],
      [r, 15, over],
      [l, 15, over],
    ],
    pale
  )
  slab(k, [l, r], [14.98, 15.3], [over - 0.05, over], pale)
  slab(k, [l, r], [15.24, 15.36], [over, over + 0.11], 'metal:#54575a')
}
const spread = (w: number, n: number) => Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * (w - 1.2))

/** Projecting bay in a red metal frame. Its outline runs from left to right. */
function bay(k: Kit, x: number, ring: [number, number][], [low, top]: Span, rows: number) {
  ring.slice(1).forEach(([X, Z], i) => {
    const [a, b] = ring[i],
      w = Math.hypot(X - a, Z - b)
    k.at(x + (a + X) / 2, 0, (b + Z) / 2, Math.atan2(b - Z, X - a), () => {
      panel(k, 0, (low + top) / 2, 0, w, top - low, 'glass:#50687c')
      const lights = Math.max(1, Math.round(w / 0.95))
      for (let j = 0; j <= lights; j++)
        slab(k, [(j / lights - 0.5) * w - 0.05, (j / lights - 0.5) * w + 0.05], [low, top], [-0.04, 0.07], red)
      for (let j = 0; j <= rows; j++) {
        const y = low + ((top - low) * j) / rows
        slab(k, [-w / 2, w / 2], [y - 0.05, y + 0.05], [-0.04, 0.06], red)
      }
      // Solid panels at the floors
      for (let j = 2; j < rows; j += 3)
        panel(k, 0, low + ((top - low) * (j + 0.5)) / rows, 0.02, w - 0.1, (top - low) / rows - 0.1, red)
    })
  })
  const face = ring.map(([X, Z]): P3 => [x + X, 0, Z])
  sheet(k, face.map(([X, , Z]): P3 => [X, low - 0.05, Z]).reverse(), red)
  sheet(
    k,
    face.map(([X, , Z]): P3 => [X, top + 0.05, Z]),
    'metal:#6f7376'
  )
}

function entrance(k: Kit, x: number, y: number) {
  for (const s of [-1, 1])
    slab(k, [x + s * 1.82 - 0.28, x + s * 1.82 + 0.28], [y - 0.3, 4], [-0.7, 0.16], stone)
  slab(k, [x - 2.1, x + 2.1], [3.3, 4], [-0.7, 0.2], stone)
  slab(k, [x - 2.18, x + 2.18], [3.95, 4.1], [-0.1, 0.27], stone)
  panel(k, x, (y + 3.3) / 2, -0.7, 3.1, 3.3 - y, strip)
  for (const s of [-1, 1]) {
    slab(k, [x + s * 0.5 - 0.46, x + s * 0.5 + 0.46], [y, y + 2.25], [-0.68, -0.6], door)
    panel(k, x + s * 0.5, y + 1.45, -0.59, 0.56, 1.2, 'glass:#53626b')
    k.rod(x + s * 0.12, y + 0.8, -0.54, x + s * 0.12, y + 1.5, -0.54, 0.018, 'metal:#c9cccb', 6)
    slab(k, [x + s * 1.02 - 0.05, x + s * 1.02 + 0.05], [y, 3.3], [-0.68, -0.58], door)
  }
  slab(k, [x - 1.54, x + 1.54], [y + 2.27, y + 2.4], [-0.68, -0.57], door)
  slab(k, [x - 1.9, x + 1.9], [y - 0.3, y + 0.01], [-0.7, 0.5], 'pavement:#b9ad97')
}

/** One wall of the main body or the wing, by the first corner of the outline. */
function wall(k: Kit, site: Feature, face: Elevation, base: number, i: number) {
  const { w } = face,
    low = base - 0.1
  if (i === 5) {
    // Lane front
    const piers = Array.from({ length: 6 }, (_, j) => (j - 2.5) * 6.3)
    banded(k, w, low, [], piers)
    storeys(k, w, spread(w, 14), attic)
    gallery(k, w, 1.2, [1.2, 1.2])
    for (const s of [-1, 1]) {
      // Stub at each corner, with a chamfered cap
      const x = s * (w / 2 - 0.4)
      slab(k, [x - 0.4, x + 0.4], [low, 1.75], [0, 0.28], 'stone:#c9bb9d')
      for (const y of [0.55, 1.15]) slab(k, [x - 0.41, x + 0.41], [y, y + 0.03], [0, 0.285], 'stone:#8f856f')
      sheet(
        k,
        [
          [x - 0.44, 1.75, 0.3],
          [x + 0.44, 1.75, 0.3],
          [x + 0.44, 2.05, 0],
          [x - 0.44, 2.05, 0],
        ],
        stone
      )
      for (const t of [-1, 1])
        k.tri(
          ...(t > 0
            ? ([
                [x + 0.44, 1.75, 0.3],
                [x + 0.44, 1.75, 0],
                [x + 0.44, 2.05, 0],
              ] as [P3, P3, P3])
            : ([
                [x - 0.44, 1.75, 0],
                [x - 0.44, 1.75, 0.3],
                [x - 0.44, 2.05, 0],
              ] as [P3, P3, P3])),
          stone,
          [
            [0, 0],
            [0.3, 0],
            [0.3, 0.3],
          ]
        )
    }
    // Large stone blocks stand below the first two bays from the forecourt.
    slab(k, [-w / 2 + 0.8, -w / 2 + 6.2], [low, 1.5], [0, 0.1], 'stone:#cdbf9f')
    sheet(
      k,
      [
        [-w / 2 + 0.8, 1.5, 0.1],
        [-w / 2 + 6.2, 1.5, 0.1],
        [-w / 2 + 6.2, 1.68, 0],
        [-w / 2 + 0.8, 1.68, 0],
      ],
      stone
    )
    for (const y of [0.55, 1.05])
      slab(k, [-w / 2 + 0.8, -w / 2 + 6.2], [y, y + 0.025], [0, 0.106], 'stone:#94896f')
  } else if (i === 6) {
    banded(k, w, low, [], [-9.4, -3.1, 3.1, 9.4])
    storeys(k, w, spread(w, 7), attic)
    gallery(k, w, 1.2, [1.2, 0])
  } else if (i === 4) {
    // Forecourt end. The entrance and its bay stand beside the inner corner.
    const x = -w / 2 + 2.55,
      gap: Span = [x - 1.56, x + 1.56]
    banded(k, w, low, [gap])
    for (const [a, b] of [gap]) panel(k, (a + b) / 2, 3.7, 0, b - a, 0.8, brown)
    storeys(k, w, [0.9, 4.1], attic, [5.2, 8.7], [[x - 1.7, x + 1.7]])
    gallery(k, w, 1.2, [0, 1.2])
    entrance(k, x, threshold(k, site, face, x))
    bay(
      k,
      x,
      [
        [-1.7, 0],
        [-1, 1.28],
        [1, 1.28],
        [1.7, 0],
      ],
      [4.6, 14.8],
      9
    )
    // Gablet over the bay, with a white verge and a red finial
    const [y, Y, z] = [14.8, 16.45, 1.36]
    k.tri([x - 1.5, y, z - 0.06], [x + 1.5, y, z - 0.06], [x, Y - 0.15, z - 0.06], 'glass:#50687c')
    k.rod(x, y, z - 0.03, x, Y - 0.2, z - 0.03, 0.05, red, 4)
    for (const s of [-1, 1]) {
      const p: P3[] = [
        [x + s * 1.85, y - 0.12, z + 0.1],
        [x + s * 1.85, y - 0.12, -4.4],
        [x, Y, -4.4],
        [x, Y, z + 0.1],
      ]
      sheet(k, s > 0 ? p : p.reverse(), slate)
      k.box(
        x + s * 0.93,
        (y + Y) / 2 - 0.12,
        z + 0.06,
        Math.hypot(1.85, Y - y + 0.12),
        0.2,
        0.08,
        '#eceae2',
        0,
        0,
        -s * Math.atan2(Y - y + 0.12, 1.85)
      )
    }
    k.rod(x, Y - 0.1, z, x, 17.5, z, 0.03, 'enamel:#a5292b', 6)
    k.cyl(x, 17.35, z, 0.1, 0.1, 0.04, 'enamel:#a5292b', 10, Math.PI / 2)
  } else if (i === 7) {
    // Back of the main body, over the yard
    banded(k, w, low)
    storeys(k, w, spread(w, 11), eaves, [5.2, 8.7, 12.4])
    slab(k, [-w / 2, w / 2], [eaves - 0.05, eaves + 0.08], [0, 0.14], 'metal:#54575a')
  } else if (i === 0) {
    banded(k, w, low, [[-w / 2 + 0.85, -w / 2 + 2.15]])
    const x = -w / 2 + 1.5
    panel(k, x, 3.3, 0, 1.3, 1.6, brown)
    slab(k, [x - 0.65, x + 0.65], [low, 2.5], [-0.12, -0.06], 'matte:#33383a')
    storeys(k, w, spread(w, 5), 14, [5.2, 8.7, 11.7])
    slab(k, [-w / 2, w / 2], [13.95, 14.08], [0, 0.14], 'metal:#54575a')
  } else {
    // South wing, up to its balcony
    const oriel: Span[] = i === 2 ? [[2.4, 5.4]] : []
    banded(k, w, low)
    storeys(k, w, i === 3 ? [0.6] : spread(w, i === 2 ? 8 : 4), deck, [5.2, 8.7], oriel)
    slab(k, [-w / 2, w / 2], [deck - 0.25, deck + 0.05], [-0.3, 0.08], stone)
    if (i === 2) {
      bay(
        k,
        3.9,
        [
          [-1.35, 0],
          [-1.35, 0.75],
          [1.35, 0.75],
          [1.35, 0],
        ],
        [4.9, 10.9],
        5
      )
      for (let j = 0; j < 3; j++) k.box(-9 + j * 3.1, 1, 0.05, 1.5, 1.6, 0.06, 'metal:#5b6063')
    }
    // White rails, and a slatted canopy on outriggers
    const n = Math.max(2, Math.round(w / 1.9))
    for (const y of [0.4, 0.72, 1.05]) k.box(0, deck + y, -0.05, w - 0.1, 0.045, 0.045, white)
    for (let j = 0; j <= n; j++) {
      const x = (j / n - 0.5) * (w - 0.1)
      k.box(x, deck + 0.55, -0.05, 0.05, 1.05, 0.05, white)
      if (j % 2 === 0) {
        slab(k, [x - 0.04, x + 0.04], [13.42, 13.56], [-1.7, 0.75], white)
        k.rod(x, 12.7, -1.65, x, 13.45, 0.35, 0.03, white, 5)
      }
    }
    for (let j = 0; j < 7; j++) k.box(0, 13.6, 0.7 - j * 0.32, w + (j ? 0 : 0.4), 0.04, 0.15, white, 0.35)
  }
}

const model: BuildingDetail = {
  id: 'w134121282',
  name: 'Department of Pharmacology',
  view: [371.4, 522.6, 357.5, 517.2, 6],
  wall: buff,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    walls(k, site, eaves, (face, base, i) => wall(k, site, face, base, i))
    const [a, b] = [site.points[5], site.points[6]]
    // X follows the lane front from the forecourt. The building lies behind it.
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const top: Plan = [6, 39.2, -15.8, -6]
      slopes(k, [-1.2, 46.5, -22.1, 1.2], eaves + 0.05, top, 16.8, slate)
      level(k, top, 16.8, 'matte:#74767a')
      const plant: Plan = [7, 37, -15.4, -7]
      sides(k, plant, (w) => {
        panel(k, 0, 17.75, 0, w, 1.9, 'metal:#8d9092')
        for (let j = 0; j < 4; j++) k.box(0, 17.1 + j * 0.42, 0.02, w, 0.05, 0.06, 'metal:#6c7073')
      })
      slopes(k, [6.6, 37.4, -15.8, -6.6], 18.65, [10.5, 33.5, -11.3, -11.1], 19.15, 'metal:#84888a')
      // Gablets on the long side
      for (const x of [9, 22.5, 36]) {
        const [y, Y, z] = [15.36, 16.45, 0.95]
        k.tri([x - 1.3, y, z], [x + 1.3, y, z], [x, Y, z], 'slate:#8a8f97')
        for (const s of [-1, 1]) {
          const p: P3[] = [
            [x + s * 1.42, y - 0.02, z + 0.12],
            [x, Y, z + 0.12],
            [x, Y, -4.2],
          ]
          sheet(k, s > 0 ? [p[0], p[2], p[1]] : p, slate)
          k.rod(x + s * 1.42, y, z + 0.12, x, Y + 0.02, z + 0.12, 0.05, pale, 4)
        }
      }
      // Set-back top storey of the south wing. Its north side is the outer wall.
      const upper: Plan = [-4.8, 7.25, -35.8, -14.3]
      sides(k, upper, (w, side) => {
        if (side === 1) return
        panel(k, 0, 12.65, 0, w, 2.7, strip)
        const n = Math.round(w / 1.5)
        for (let j = 0; j <= n; j++) k.box((j / n - 0.5) * (w - 0.1), 12.65, 0.03, 0.09, 2.7, 0.08, white)
        for (const y of [11.75, 13.9]) k.box(0, y, 0.03, w, 0.2, 0.09, white)
      })
      level(k, [-6.9, 7.2, -37.6, -12.5], deck + 0.02, 'matte:#8b8b86')
      slopes(k, [-5.2, 7.6, -37.6, -13.9], 14, [1.1, 1.3, -31, -20], 16, slate)
      sheet(
        k,
        [
          [-5.2, 13.98, -37.6],
          [7.6, 13.98, -37.6],
          [7.6, 13.98, -13.9],
          [-5.2, 13.98, -13.9],
        ],
        pale
      )
      k.rod(1.2, 16.02, -31, 1.2, 16.02, -20, 0.08, 'metal:#8d9294', 6)
    })
    return true
  },
}
export default model
