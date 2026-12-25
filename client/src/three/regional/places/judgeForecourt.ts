import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { at, band, bearing, frame, iron, laid, lid, pier, spears, type Spot } from '../groveJudgeParts'
import type { Place } from '../placePainters'
import { alongParts, cycleStand, glazed, hedge, lampColumn, pave, shrub, walls, type P3 } from '../placeParts'
import {
  balls,
  bench,
  drivePiers,
  driveTurn,
  gate,
  lanterns,
  railings,
  toStreet,
  yews,
} from './plans/judgeForecourt'

// Forecourt of the old Addenbrooke's Hospital, before the Judge Business School:
// main gates, avenue, lawns, the drive to Keynes House and Union Hut.
// Geograph 8207326 (29 November 2025): slabs, pale strips, trees, blue lanterns,
// box balls. 6430752 (26 October 2018) and 4282436 (5 October 2014): gates,
// overthrow and yew. 6450386 (21 April 2020): street railings, trees and the old
// vent pipe. 4282438 (5 October 2014) and 711521 (22 February 2008): block
// drive, its piers, posts and planting. 6887654 (6 June 2021) and 594060 (25
// August 2007): cycle stands, hedges and bench.
// Lawns and paths: OpenStreetMap. Lines of the hedges: Environment Agency 1 m
// survey. Tree positions, planting, lamp, posts and all of Union Hut above its
// outline and height are estimates. Temporary banners are left out.
const slabs = 'pavement:#cfae8c',
  edging = 'pavement:#a6968a',
  pale = 'stone:#d3cbbb',
  flags = 'flags:#e2d4be',
  blocks = 'herringbone:#a6b2a8',
  soil = 'aggregate:#6f5f49'
const avenue = frame([249.4, 466.6], [282.3, 449.8]),
  course = bearing([249.4, 466.6], [282.3, 449.8]),
  diagonal = course + Math.PI / 4
const drive = frame([217.1, 458.3], [234.9, 440.6])
const slab = -0.015 // Just over the ribbons of the mapped footpaths
const standing = ([x, z]: Vec2): P3 => [x, 0, z]

function* paving(k: Kit) {
  // The avenue: diagonal slabs between pale strips, then darker flags to the grass.
  // Both ends follow the ends of the lawns.
  const start = (r: number) => avenue(0.87 - 0.056 * r, r),
    end = (r: number) => avenue(32.3 - 0.055 * r, r)
  laid(k, at([start(-1.8), start(1.8), avenue(36.6, 1.8), avenue(36.6, -1.8)], slab), slabs, diagonal)
  yield
  for (const s of [-1, 1]) {
    laid(k, at([start(s * 1.8), start(s * 2.05), end(s * 2.05), end(s * 1.8)], slab), pale, course)
    const out =
      s < 0
        ? [
            [248.4, 462.2],
            [276.5, 448.2],
          ]
        : [
            [251.8, 469.9],
            [279.9, 455.9],
          ]
    laid(k, at([start(s * 2.05), ...(out as Vec2[]), end(s * 2.05)], slab), edging, course)
  }
  yield
  // Forecourt inside the gates
  laid(
    k,
    at(
      [
        [239.7, 468.4],
        [245.5, 464.4],
        [248.4, 462.2],
        [251.8, 469.9],
        [249, 471.8],
        [245.2, 474.7],
      ],
      slab
    ),
    slabs,
    diagonal
  )
  yield
  // Paths between the lawns, and along the front of the school
  const paths: Vec2[][] = [
    [
      [239.6, 453.2],
      [242.9, 451.2],
      [248.4, 462.2],
      [245.5, 464.4],
    ],
    [
      [230, 451.2],
      [230.9, 449.2],
      [232.9, 451.8],
      [237.9, 448.4],
      [239.6, 453.2],
      [234.5, 456.3],
    ],
    [
      [237.9, 448.4],
      [273.05, 430.55],
      [271, 437.1],
      [242.9, 451.2],
      [239.6, 453.2],
    ],
    [
      [249, 471.8],
      [251.95, 469.83],
      [257.5, 480.9],
      [255.8, 485.8],
    ],
    [
      [255.8, 485.8],
      [257.3, 481],
      [266, 476.6],
      [267.6, 480.1],
    ],
  ]
  for (const outline of paths) {
    laid(k, at(outline, slab), edging, course)
    yield
  }
  // The avenue runs on to the door across the last path.
  laid(
    k,
    at(
      [[271, 437.1], [273.05, 430.55], avenue(36.6, -2.0), avenue(36.6, -1.8), end(-1.8), [276.5, 448.2]],
      slab
    ),
    edging,
    course
  )
  laid(
    k,
    at([end(1.8), avenue(36.6, 1.8), [288.9, 463.4], [283.7, 463.5], [279.9, 455.9]], slab),
    edging,
    course
  )
  yield
  // Street paving from the back of the core flags to the railings
  const street = bearing([229.51, 461.82], [240.04, 473.25])
  const front: Spot[][] = [
    [
      [224.7, 456.6, 0.032],
      [229.51, 461.82, 0.032],
      [235.6, 463.6, 0.004],
      [227.2, 453.6, 0.004],
    ],
    [
      [229.51, 461.82, 0.032],
      [240.04, 473.25, 0.032],
      [245.2, 474.7, 0.004],
      [239.7, 468.4, 0.004],
      [235.6, 463.6, 0.004],
    ],
    [
      [240.04, 473.25, 0.032],
      [252.64, 487.97, 0.032],
      [254.2, 486.6, 0.004],
      [245.2, 474.7, 0.004],
    ],
  ]
  for (const outline of front) {
    laid(k, outline, flags, street)
    yield
  }
  // Brown blocks from the pavement to the school. They widen before Keynes House.
  laid(
    k,
    [
      [220.2, 451.8, 0.032],
      [224.7, 456.6, 0.032],
      [227.2, 453.6, 0],
      [226.68, 453.1, 0],
      [230, 451.2, slab],
      [230.9, 449.2, slab],
      [235.9, 444.6, slab],
      [237.9, 448.4, slab],
      [273.05, 430.55, slab],
      [265.4, 414.4, slab],
      [262.8, 416, slab],
      [251.3, 421.6, slab],
      [252.2, 423.3, slab],
      [231.7, 433.7, slab],
      [231.9, 437.1, slab],
      [229.3, 441.9, slab],
      [223.12, 449.5, 0],
      [222.3, 449.7, 0.004],
    ],
    blocks,
    bearing([217.1, 458.3], [234.9, 440.6])
  )
  yield
  // Passage to the footpath under the link
  laid(
    k,
    at(
      [
        [262.8, 416],
        [265.4, 414.4],
        [260.3, 403.6],
        [257.2, 404.2],
      ],
      -0.034
    ),
    edging,
    course
  )
  // Hatched margin for walkers, and double yellow lines opposite
  const white = 'marking:#dedbd0'
  for (const r of [1.15, 2.35]) band(k, [drive(13.2, r), drive(21.4, r)], 0.09, -0.0045, white)
  for (let s = 13.2; s < 21; s += 0.85) band(k, [drive(s, 1.2), drive(s + 0.55, 2.3)], 0.09, -0.0045, white)
  // The blocks fall away from the street, and the lines follow them.
  for (const r of [-1.62, -1.76])
    laid(
      k,
      [
        [...drive(12, r - 0.025), 0.003],
        [...drive(24, r - 0.025), -0.0035],
        [...drive(24, r + 0.025), -0.0035],
        [...drive(12, r + 0.025), 0.003],
      ],
      'marking:#d0b355',
      course
    )
  yield
  // Beds beside No. 25, at the corner of Keynes House and on the little island
  pave(
    k,
    [
      [222.3, 448.6],
      [223.9, 449],
      [229.3, 441.9],
      [231.9, 437.1],
    ],
    -0.024,
    soil
  )
  for (const [x, z, size, tint] of [
    [224.1, 447, 1.2, '#5a7a3e'],
    [225.9, 445, 1.5, '#4d6b3c'],
    [227.7, 443.2, 1.3, '#6d8544'],
    [229.4, 441, 1.4, '#4d6b3c'],
    [232.6, 449.9, 1.2, '#5a7a3e'],
    [234.3, 448.7, 1.1, '#6d8544'],
    [235.9, 447.2, 1.3, '#5a7a3e'],
    [233.8, 450.6, 0.9, '#6d8544'],
  ] as [number, number, number, string][]) {
    shrub(k, x, z, size, tint)
    yield
  }
}

const gold = 'metal:#c9a24a'

/** Scroll of flat iron in the plane of the gates. It winds in from the given angle. */
function scroll(k: Kit, x: number, y: number, r: number, from: number, turns: number) {
  const n = Math.ceil(Math.abs(turns) * 9)
  const point = (i: number): Vec2 => {
    const a = from + (i / n) * turns * 2 * Math.PI,
      reach = r * (1 - (0.8 * i) / n)
    return [x + reach * Math.cos(a), y + reach * Math.sin(a)]
  }
  for (let i = 1; i <= n; i++) k.rod(...point(i - 1), 0, ...point(i), 0, 0.02, iron, 4)
}

/** One leaf from its hinge at x = 0, with dog bars in the lower half. */
function leaf(k: Kit, w: number) {
  const high = 2.8
  for (const x of [0.03, w - 0.03]) k.box(x, high / 2 + 0.03, 0, 0.06, high, 0.06, iron)
  for (const y of [0.14, 1.2, 1.36, high - 0.05]) k.box(w / 2, y, 0, w, 0.05, 0.035, iron)
  const n = Math.round(w / 0.13)
  for (let i = 1; i < n; i++) {
    const x = (i * w) / n
    k.box(x, high / 2 + 0.05, 0, 0.022, high - 0.1, 0.022, iron)
    k.box(x + w / n / 2, 0.58, 0, 0.018, 0.9, 0.018, iron)
    k.box(x + w / n / 2, 1.06, 0, 0.045, 0.045, 0.016, iron, 0, 0, Math.PI / 4)
  }
}

function* gates(k: Kit) {
  const spot = (u: number): Vec2 => [gate[0] + u * Math.cos(toStreet), gate[1] - u * Math.sin(toStreet)]
  for (const s of [-1, 1]) {
    pier(k, ...spot(s * 2.8), toStreet, 1, 3.6, 8)
    yield
  }
  rigid(k, terrainHeight(...gate), () =>
    k.at(gate[0], 0, gate[1], toStreet, () => {
      for (const s of [-1, 1]) {
        // Fixed panel beside the pier, then the leaf folded back from it
        k.at(s * 2.3, 0, 0, s > 0 ? Math.PI : 0, () => leaf(k, 0.7))
        k.at(s * 1.6, 0, 0, s > 0 ? 1.474 : 1.668, () => leaf(k, 1.55))
      }
      // Overthrow: a grille between two rails, with the name board in front
      for (const y of [2.94, 3.3]) k.box(0, y, 0, 4.6, 0.06, 0.06, iron)
      for (let i = 1; i < 30; i++) {
        const x = -2.3 + (i * 4.6) / 30
        if (Math.abs(x) > 1.3) k.box(x, 3.12, 0, 0.022, 0.34, 0.022, iron)
      }
      k.box(0, 3.12, 0, 2.66, 0.36, 0.05, '#17191b')
      k.sign(0, 3.12, 0.028, 2.6, 0.3, 'JUDGE BUSINESS SCHOOL', '#17191b', '#cfa850', 0, {
        font: 'Georgia,serif',
        height: 0.62,
        border: false,
        tracking: 0.04,
      })
      for (const [x, field] of [
        [-1.75, '#a8322c'],
        [1.75, '#3c5a8c'],
      ] as const) {
        k.box(x, 3.12, 0.04, 0.24, 0.3, 0.03, 'enamel:#e6dfcd')
        k.box(x, 3.13, 0.058, 0.07, 0.24, 0.01, field)
        k.box(x, 3.17, 0.058, 0.2, 0.06, 0.01, field)
      }
      k.box(0, 4.1, 0, 0.05, 1.6, 0.05, iron)
      k.cyl(0, 4.94, 0, 0.1, 0.05, 0.14, gold, 8)
      k.cyl(0, 5.08, 0, 0.02, 0.07, 0.16, gold, 8)
      for (const s of [-1, 1]) {
        const turn = (from: number) => (s > 0 ? from : Math.PI - from)
        // The middle crest falls away in four scrolls on each side.
        for (const [x, y, r, from, turns] of [
          [0.36, 4.2, 0.34, 2.6, -1.5],
          [0.42, 3.62, 0.3, 3.4, 1.6],
          [0.98, 3.68, 0.34, 2.4, -1.6],
          [1.42, 3.5, 0.18, 3.6, 1.4],
          // A smaller one stands over each fixed panel.
          [1.78, 3.62, 0.2, 5.4, 1.4],
          [2.12, 3.6, 0.18, 4, -1.4],
          [1.95, 3.95, 0.16, 4.7, 1.3],
        ] as const)
          scroll(k, s * x, y, r, turn(from), s * turns)
        k.rod(s * 0.03, 4.62, 0, s * 0.62, 4.02, 0, 0.018, iron, 4)
        k.rod(s * 0.62, 4.02, 0, s * 1.24, 3.86, 0, 0.018, iron, 4)
        k.rod(s * 1.24, 3.86, 0, s * 1.6, 3.33, 0, 0.018, iron, 4)
        k.box(s * 1.95, 3.8, 0, 0.03, 0.95, 0.03, iron)
        k.box(s * 1.95, 4.3, 0, 0.06, 0.06, 0.03, iron, 0, 0, Math.PI / 4)
      }
    })
  )
}

/** Black lantern on a blue iron column. */
function lantern(k: Kit, [x, z]: Vec2) {
  const blue = 'enamel:#22418c'
  k.at(x, 0, z, 0.47, () => {
    k.box(0, 0.35, 0, 0.2, 0.8, 0.2, blue)
    k.cyl(0, 0.8, 0, 0.06, 0.1, 0.14, blue, 8)
    k.cyl(0, 2.1, 0, 0.042, 0.055, 2.6, blue, 8)
    k.cyl(0, 3.45, 0, 0.12, 0.05, 0.12, iron, 6)
    k.cyl(0, 3.7, 0, 0.17, 0.11, 0.4, 'glass:#8c989a', 6)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      k.rod(
        0.11 * Math.sin(a),
        3.5,
        0.11 * Math.cos(a),
        0.172 * Math.sin(a),
        3.9,
        0.172 * Math.cos(a),
        0.012,
        iron,
        4
      )
    }
    k.cyl(0, 3.97, 0, 0.05, 0.21, 0.16, iron, 6)
    k.cyl(0, 4.09, 0, 0.012, 0.04, 0.12, iron, 6)
  })
}

function* furniture(k: Kit) {
  for (const line of railings) {
    // A low stone kerb carries the spears.
    for (const _ of alongParts(k, line, 3, (size) =>
      k.box(0, 0.05, 0, size + 0.01, 0.4, 0.34, 'portland:#b9b0a0')
    ))
      continue
    yield
    spears(k, line, 0.25, 1.4)
    yield
  }
  for (const [line, height] of yews) {
    hedge(k, line, height, 1.1, '#4f7044')
    yield
  }
  for (const [x, z] of drivePiers) pier(k, x, z, driveTurn, 0.9, 2.6, 6)
  yield
  terrain(k, () => {
    for (const p of lanterns) lantern(k, p)
    for (const [x, z] of balls) {
      k.ball(x, 0.3, z, 0.32, 0.31, 0.32, 'foliage:#557545')
      k.cyl(x, 0.04, z, 0.12, 0.14, 0.14, '#4a4034', 8)
    }
  })
  yield
  terrain(k, () => {
    k.at(...standing(bench), toStreet, () => {
      const oak = 'matte:#8b7355'
      for (const s of [-1, 1]) {
        k.box(s * 0.72, 0.2, 0.18, 0.07, 0.5, 0.07, oak)
        k.box(s * 0.72, 0.42, -0.2, 0.07, 0.96, 0.07, oak)
        k.box(s * 0.72, 0.62, 0, 0.06, 0.05, 0.46, oak)
      }
      for (const z of [-0.12, 0, 0.12, 0.24]) k.box(0, 0.44, z, 1.6, 0.035, 0.1, oak)
      for (const y of [0.6, 0.72, 0.84]) k.box(0, y, -0.2, 1.6, 0.085, 0.03, oak)
    })
    // Stands beside the path, in line with the hedge
    k.at(257.9, 0, 437.2, 0.471, () => {
      for (let i = 0; i < 6; i++) cycleStand(k, (i - 2.5) * 1.1, 0)
      for (const z of [-0.36, 0.36]) k.box(0, 0.02, z, 6.2, 0.05, 0.05, 'metal:#8d9292')
    })
    // Red and white posts stand on each side of the lowered barrier.
    for (const r of [-1.98, 2.62])
      k.at(...standing(drive(15, r)), driveTurn, () => {
        for (let i = 0; i < 6; i++)
          k.box(0, 0.09 + i * 0.18, 0, 0.13, 0.18, 0.13, i % 2 ? '#e9e6de' : '#b5302a')
      })
    band(k, [drive(15, -1.55), drive(15, 1.1)], 0.5, -0.008, 'grate:#8f9294')
    for (const p of [drive(10.6, 4.6), drive(12.6, 2.62), drive(18.2, 2.62), drive(20.4, 2.62)])
      k.at(...standing(p), driveTurn, () => {
        k.cyl(0, 0.5, 0, 0.085, 0.085, 1.1, '#24272a', 10)
        k.cyl(0, 0.93, 0, 0.088, 0.088, 0.09, '#d9d6cc', 10)
        k.cyl(0, 1.09, 0, 0.05, 0.085, 0.08, '#24272a', 10)
      })
    // Small dark sign at the mouth of the path
    k.at(...standing(drive(14.4, 3.3)), driveTurn - Math.PI / 2 - 0.35, () => {
      for (const s of [-0.42, 0.42]) k.box(s, 0.5, -0.03, 0.06, 1.2, 0.05, '#2b2e31')
      k.box(0, 0.98, 0, 1.1, 0.5, 0.04, '#25282b')
      for (const [i, text] of ['UNIVERSITY OF CAMBRIDGE', 'KEYNES HOUSE'].entries())
        k.sign(0, 1.09 - i * 0.2, 0.024, 1, 0.15, text, '#25282b', '#e9e6dc', 0, {
          font: 'Arial,sans-serif',
          height: 0.6,
          border: false,
        })
    })
    // Rusted vent pipe of the old sewer, near the kerb
    k.at(247.9, 0, 484.9, 0, () => {
      const rust = 'matte:#9a6b52'
      k.cyl(0, 0.35, 0, 0.13, 0.16, 0.9, rust, 12)
      k.cyl(0, 0.82, 0, 0.18, 0.18, 0.07, rust, 12)
      k.cyl(0, 1.05, 0, 0.13, 0.17, 0.4, rust, 12)
      k.cyl(0, 4.2, 0, 0.085, 0.1, 6, 'matte:#a8785c', 12)
      k.cyl(0, 7.2, 0, 0.13, 0.1, 0.16, rust, 12)
      k.cyl(0, 7.34, 0, 0.09, 0.13, 0.12, rust, 12)
    })
  })
  lampColumn(k, 221, 450.7, driveTurn - Math.PI, 8, 'metal:#8d5a46')
}
const place: Place = {
  *paint(k) {
    yield* furniture(k)
    yield
    yield* gates(k)
    yield
    yield* paving(k)
  },
  homes: {
    // Union Hut
    w134022562(k, site) {
      const top = 3,
        white = 'paintedStock:#e8e4d8'
      const openings: Record<number, number[]> = { 4: [-2.2, 1.6], 5: [-4.6, -1.4, 4.2], 6: [2.6], 7: [-1.8] }
      walls(k, site, top, ({ w }, base, i) => {
        k.box(0, (top + base) / 2, -0.1, w, top - base, 0.2, white)
        k.box(0, top - 0.02, 0.04, w + 0.16, 0.2, 0.12, '#d3cfc4')
        for (const x of openings[i] ?? []) glazed(k, x, 1, 1.3, 1.15, { lights: 2, sill: '#d3cfc4' })
        if (i !== 5) return
        k.box(1.6, 1.03, 0.02, 1.1, 2.14, 0.05, '#d3cfc4')
        k.box(1.6, 1.02, 0.05, 0.92, 2.04, 0.04, '#4a5a66')
      })
      lid(k, site.points, top + 0.07, 'matte:#5e5f5d')
    },
  },
}
export default place
