import type { Kit } from '../kit'
import { sheet } from '../regional/placeParts'
import { arch, bar, cut, jambs, opening, quad, rect, type V2 } from '../regional/stoneYardParts'
import { yawOf } from '../streetPlan'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// The Hobson, built in 1901 as the police station, by John Morley. Listed Grade II.
// Sizes across the front are scaled from Geograph 7199943 (2021), which looks
// straight at it, and 6025069 (2018), both by N Chadwick. Dormers and ends:
// Geograph 1341553 by Stanley Howe (2008). Door and arms: Geograph 1784630 by
// Keith Edkins (2010).
// https://www.geograph.org.uk/photo/7199943 https://www.geograph.org.uk/photo/6025069
// https://www.geograph.org.uk/photo/1341553 https://www.geograph.org.uk/photo/1784630
// https://britishlistedbuildings.co.uk/101068682-former-police-station-cambridge-market-ward
// Wide glazed screen in the south bays: planning report of 17 June 2019.
// https://democracy.cambridge.gov.uk/documents/s46352/181877LBC%20-%20Report.pdf
// Cleaned stone and the present name: the opening on 10 November 2025.
// https://www.hospitalitynet.org/announcement/41013367.html
// Cornice, parapet and dormer heights: Environment Agency 1 m lidar. The look of
// the glazed screen, its lettering, the stacks and the rear are estimates.
const stone = 'portland:#e6d8bc',
  light = 'portland:#eee3cc',
  worn = 'portland:#c6b698',
  shade = 'portland:#a3947a',
  brick = 'stock:#f4e2ba',
  slate = 'slate:#80858a',
  leaded = 'leaded:#46525a',
  glass = 'glass:#35424a',
  oak = 'matte:#3a2a22',
  panel = 'matte:#4a362b',
  iron = '#26282a',
  bronze = 'matte:#3a322b',
  pale = 'portland:#f5ecdb'
const half = 13.87,
  depth = 6.95
const right = Math.PI / 2

/** Paired round-headed lights in a surround of alternating blocks. */
function lowerWindow(k: Kit, x: number) {
  const ring = rect(x - 0.6, 2.05, x + 0.6, 4),
    z = -0.16
  jambs(k, ring, 0, z, stone)
  const lights = [-0.3, 0.3].map((u) => opening(x + u, 2.05, 0.5, 3.68, 0.25, 3, true))
  cut(k, ring, lights, z, stone)
  for (const l of lights) jambs(k, l, z, z - 0.12, shade)
  quad(k, x - 0.6, 2.05, x + 0.6, 4, z - 0.11, leaded)
  for (const u of [-0.3, 0.3]) k.box(x + u, 3.3, z - 0.05, 0.5, 0.09, 0.1, stone)
  bar(k, ring, 0.14, 0.05, 0.05, light, true)
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) k.box(x + s * 0.78, 2.2 + i * 0.49, 0.045, 0.34, 0.25, 0.09, stone)
  for (const u of [-0.42, 0, 0.42]) k.box(x + u, 4.22, 0.05, 0.27, 0.34 + (u ? 0 : 0.1), 0.1, stone)
  k.box(x, 1.94, 0.08, 1.7, 0.16, 0.2, light)
}

/** One tall frame with a window on each floor and carved panels between. */
function upperWindow(k: Kit, x: number) {
  const w = 1.34,
    ring = rect(x - w / 2, 5.65, x + w / 2, 9.65),
    z = -0.2
  jambs(k, ring, 0, z, stone)
  quad(k, x - w / 2, 5.65, x + w / 2, 7.12, z + 0.01, glass)
  quad(k, x - w / 2, 8, x + w / 2, 9.65, z + 0.01, leaded)
  k.box(x, 7.56, -0.12, w, 0.92, 0.12, worn)
  k.box(x, 7.65, -0.04, 0.15, 4, 0.18, light)
  for (const y of [7.08, 8.02, 8.84]) k.box(x, y, -0.06, w, 0.11, 0.18, light)
  for (const s of [-1, 1]) {
    // Strapwork and a boss on each panel
    const c = x + s * 0.36
    bar(k, rect(c - 0.2, 7.3, c + 0.2, 7.82), 0.05, -0.03, 0.03, light, true)
    k.box(c, 7.56, -0.04, 0.2, 0.2, 0.06, worn, 0, 0, Math.PI / 4)
    for (const y of [6.36, 8.44, 9.26]) k.box(c, y, z + 0.03, 0.022, y < 7 ? 1.3 : 0.7, 0.02, iron)
  }
  bar(k, ring, 0.16, 0.06, 0.06, light, true)
}

/** Shallow bow over the door, with five lights by four and an open parapet. */
function bow(k: Kit) {
  const xs = [-1.62, -1.15, -0.69, -0.23, 0.23, 0.69, 1.15, 1.62]
  const out = (x: number) => 0.04 + 0.4 * (1 - (x / 1.62) ** 2)
  const facet = (paint: (w: number, i: number) => void, more = 0) =>
    xs.slice(1).forEach((b, i) => {
      const a = xs[i],
        dz = out(b) - out(a)
      k.at((a + b) / 2, 0, (out(a) + out(b)) / 2 + more, Math.atan2(-dz, b - a), () =>
        paint(Math.hypot(b - a, dz), i)
      )
    })
  const sill = 6.2,
    top = 9.55
  facet((w, i) => {
    const open = i > 0 && i < 6
    quad(k, -w / 2, 5.55, w / 2, open ? sill : 10, 0, stone)
    k.box(0, 5.5, -0.1, w + 0.06, 0.16, 0.42, light)
    k.box(0, 6.16, -0.05, w + 0.04, 0.14, 0.34, light)
    for (const [y, h, d] of [
      [10.02, 0.14, 0.24],
      [10.24, 0.2, 0.56],
      [10.46, 0.14, 0.36],
      [11.46, 0.16, 0.42],
    ])
      k.box(0, y, d / 2 - 0.12, w + 0.05 + d * 0.3, h, d, y > 10.1 && y < 10.3 ? light : stone)
    quad(k, -w / 2, 10.5, w / 2, 11.42, 0.02, worn)
    // Lattice carved on the parapet
    for (const s of [-1, 1])
      bar(
        k,
        [
          [-w / 2, 10.96 - s * 0.32],
          [w / 2, 10.96 + s * 0.32],
        ],
        0.05,
        0.05,
        0.03,
        light
      )
    if (!open) return
    const y = top - 0.42,
      r = w / 2 - 0.055,
      head = opening(0, y, 2 * r, y + 0.12, r, 3, true)
    cut(k, rect(-w / 2, y, w / 2, 10), [head.map(([u, v]): V2 => [u, v + 0.001])], 0, stone)
    quad(k, -w / 2, sill, w / 2, top, -0.14, leaded)
    for (const v of [7.02, 7.84, 8.66]) k.box(0, v, -0.06, w, 0.08, 0.13, light)
  })
  xs.slice(1, -1).forEach((x) =>
    k.box(x, (sill + top) / 2 + 0.02, out(x) - 0.04, 0.095, top - sill, 0.2, light)
  )
  // Roof of the bow and back of its parapet
  const lead = 'metal:#83898b'
  xs.slice(1).forEach((b, i) =>
    sheet(
      k,
      [
        [xs[i], 10.6, out(xs[i])],
        [b, 10.6, out(b)],
        [b, 10.6, -0.4],
        [xs[i], 10.6, -0.4],
      ],
      lead
    )
  )
}

/** City arms between two sea horses, with a castle on the helm. */
function arms(k: Kit) {
  k.at(0, 0, 0.5, 0, () => {
    k.box(0, 5.12, -0.1, 3.1, 0.3, 0.5, stone)
    quad(k, -0.92, 5.3, 0.92, 6.14, -0.03, shade)
    for (const s of [-1, 1]) {
      bar(k, rect(s > 0 ? 0.95 : -1.5, 5.32, s > 0 ? 1.5 : -0.95, 5.95), 0.07, -0.02, 0.1, pale, true)
      k.box(s * 1.22, 5.63, -0.06, 0.24, 0.24, 0.08, worn, 0, 0, Math.PI / 4)
      // Head and neck, body, then a coiled tail
      bar(
        k,
        [
          [s * 0.3, 6.28],
          [s * 0.48, 6.36],
          [s * 0.6, 6.2],
          [s * 0.56, 5.96],
          [s * 0.68, 5.7],
          [s * 0.62, 5.42],
          [s * 0.4, 5.36],
          [s * 0.34, 5.5],
        ],
        0.17,
        0.12,
        0.2,
        pale
      )
      bar(
        k,
        [
          [s * 0.56, 6.0],
          [s * 0.34, 5.98],
          [s * 0.26, 5.86],
        ],
        0.08,
        0.14,
        0.12,
        pale
      )
      k.box(s * 0.38, 6.31, 0.06, 0.22, 0.13, 0.2, pale)
    }
    cut(
      k,
      [
        [0, 5.38],
        [0.26, 5.62],
        [0.28, 6],
        [-0.28, 6],
        [-0.26, 5.62],
      ],
      [],
      0.12,
      stone
    )
    quad(k, -0.25, 5.76, 0.25, 5.8, 0.13, shade)
    bar(
      k,
      [
        [0.27, 6],
        [0.26, 5.62],
        [0, 5.38],
        [-0.26, 5.62],
        [-0.27, 6],
      ],
      0.06,
      0.15,
      0.2,
      light
    )
    k.ball(0, 6.16, 0.04, 0.15, 0.16, 0.14, pale)
    k.box(0, 6.4, 0.04, 0.34, 0.16, 0.16, pale)
    for (const u of [-0.13, 0, 0.13]) k.box(u, 6.54, 0.04, 0.08, 0.18, 0.12, pale)
    k.box(0, 5.22, 0.02, 1.5, 0.16, 0.26, pale)
  })
}

function door(k: Kit) {
  const spring = 2.55,
    ring = opening(0, 0, 2.2, spring, 1.1, 6, true)
  jambs(k, ring, 0, -0.55, stone)
  // Voussoirs, every other one longer
  for (let i = 0; i < 13; i++) {
    const a = (Math.PI * i) / 13 + 0.012,
      b = (Math.PI * (i + 1)) / 13 - 0.012,
      R = i % 2 ? 1.58 : 1.98
    const p = (r: number, t: number): V2 => [r * Math.cos(t), spring + r * Math.sin(t)]
    const block = [
      p(1.1, a),
      p(Math.min(R, 1.5 / Math.max(0.01, Math.abs(Math.cos(a)))), a),
      p(Math.min(R, 1.5 / Math.max(0.01, Math.abs(Math.cos(b)))), b),
      p(1.1, b),
    ]
    cut(k, block, [], 0.06, i % 2 ? stone : light)
    jambs(k, [...block].reverse(), 0.06, 0, worn)
  }
  // Leaves of small raised panels under a spoked fanlight
  k.box(0, spring / 2, -0.5, 2.2, spring, 0.08, oak)
  for (const s of [-1, 1])
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 5; j++) k.box(s * (0.3 + i * 0.47), 0.36 + j * 0.47, -0.45, 0.36, 0.36, 0.05, panel)
  k.box(0, spring / 2, -0.44, 0.05, spring, 0.05, panel)
  k.box(0, spring, -0.44, 2.2, 0.14, 0.14, oak)
  cut(k, arch(0, spring, 1.1, 1.1, 6, true).reverse(), [], -0.5, glass)
  for (const r of [0.34, 0.74]) bar(k, arch(0, spring, r, r, 4, true), 0.035, -0.45, 0.03, iron)
  for (let i = 1; i < 10; i++) {
    const a = (Math.PI * i) / 10
    bar(
      k,
      [
        [0.3 * Math.cos(a), spring + 0.3 * Math.sin(a)],
        [1.08 * Math.cos(a), spring + 1.08 * Math.sin(a)],
      ],
      0.028,
      -0.45,
      0.02,
      iron
    )
  }
  k.box(0.12, 1.25, -0.4, 0.05, 0.3, 0.05, 'metal:#b08d48')
  k.box(0, 0.02, 0.02, 2.2, 0.1, 0.5, worn)
  for (const s of [-1, 1]) {
    const x = s * 1.72
    k.box(x, 0.2, 0.22, 0.52, 0.6, 0.48, stone)
    k.box(x, 0.98, 0.2, 0.42, 1, 0.4, light)
    k.box(x, 1.54, 0.22, 0.54, 0.14, 0.5, light)
    k.cyl(x, 1.67, 0.2, 0.16, 0.2, 0.14, light, 12)
    k.cyl(x, 2.86, 0.2, 0.125, 0.15, 2.3, stone, 12)
    k.cyl(x, 4.06, 0.2, 0.17, 0.13, 0.12, light, 12)
    k.box(x, 4.15, 0.2, 0.42, 0.09, 0.42, light)
    quad(k, x - 0.24, 0, x + 0.24, 4.2, 0.012, worn)
  }
  k.box(0, 4.45, 0.17, 3.86, 0.52, 0.44, stone)
  k.box(0, 4.3, 0.2, 3.9, 0.08, 0.46, light)
  k.box(0, 4.8, 0.24, 4.2, 0.2, 0.62, light)
  k.sign(0, 4.52, 0.402, 1.5, 0.3, 'POLICE', 'transparent', '#6f5d3d', 0, {
    border: false,
    raised: true,
    tracking: 0.12,
    height: 0.8,
  })
}

/** Wide glazed screen where two bays of the ground floor were. */
function screen(k: Kit) {
  const l = -12.86,
    r = -8.06,
    w = r - l,
    x = (l + r) / 2
  jambs(k, rect(l, 0, r, 4.1), 0, -0.34, stone)
  quad(k, l, 0, r, 4.1, -0.3, 'glass:#46525a')
  for (let i = 0; i <= 5; i++) k.box(l + (i * w) / 5, 2.05, -0.24, i % 5 ? 0.07 : 0.12, 4.1, 0.12, bronze)
  for (const [y, h] of [
    [0.16, 0.32],
    [2.72, 0.07],
    [4.04, 0.12],
  ])
    k.box(x, y, -0.24, w, h, 0.12, bronze)
  k.box(x, 3.02, -0.2, w, 0.5, 0.12, bronze)
  k.sign(x, 3.02, -0.135, 1.9, 0.34, 'THE HOBSON', '#3a322b', '#d9c08a', 0, {
    border: false,
    tracking: 0.14,
    height: 0.6,
  })
  for (const s of [-1, 1]) k.box(x + s * 0.09, 1.3, -0.15, 0.035, 0.7, 0.05, 'metal:#b08d48')
}

type Head = 'triangle' | 'segment'
function dormer(k: Kit, x: number, head: Head) {
  k.at(x, 0.3, 0.02, 0, () => {
    const body: V2[] = [
      [-1.38, 10.1],
      [1.38, 10.1],
      [1.38, 11.5],
      [0.86, 11.56],
      [0.86, 12.2],
      [-0.86, 12.2],
      [-0.86, 11.56],
      [-1.38, 11.5],
    ]
    const light = opening(0, 10.2, 0.76, 11.52, 0.38, 4, true)
    const niches = [-0.98, 0.98].map((u) => opening(u, 10.5, 0.36, 11.05, 0.18, 3, true))
    cut(k, body, [light, ...niches], 0, pale)
    jambs(k, light, 0, -0.26, stone)
    cut(k, light, [], -0.24, leaded)
    for (const n of niches) {
      jambs(k, n, 0, -0.16, stone)
      cut(k, n, [], -0.16, shade)
    }
    bar(k, arch(0, 11.52, 0.47, 0.47, 4, true), 0.12, 0.05, 0.05, pale)
    k.box(0, 12.02, 0.03, 0.18, 0.26, 0.08, pale)
    for (const s of [-1, 1]) {
      // Scroll on each shoulder
      bar(
        k,
        [
          [s * 1.34, 11.5],
          [s * 1.26, 11.78],
          [s * 1.04, 11.84],
          [s * 0.92, 12.12],
        ],
        0.17,
        0,
        0.3,
        pale
      )
      k.box(s * 1.1, 11.5, 0.02, 0.62, 0.1, 0.4, pale)
      k.at(s * 1.38, 0, 0, s * right, () => quad(k, s > 0 ? 0 : -0.5, 10.1, s > 0 ? 0.5 : 0, 11.5, 0, stone))
    }
    // Cheeks run back into the roof, under a lead top.
    k.box(0, 11.3, -1.35, 1.7, 1.8, 2.1, slate)
    k.box(0, 12.22, 0, 2.16, 0.12, 0.44, pale)
    if (head === 'triangle') {
      cut(
        k,
        [
          [-1, 12.28],
          [1, 12.28],
          [0, 12.98],
        ],
        [],
        0.04,
        stone
      )
      bar(
        k,
        [
          [-1.12, 12.27],
          [0, 13.05],
          [1.12, 12.27],
        ],
        0.13,
        0.2,
        0.5,
        pale
      )
      k.cyl(0, 12.52, 0.06, 0.12, 0.12, 0.05, pale, 10, right)
      for (const s of [-1, 1]) {
        const e: [number, number, number][] = [
          [s * 1.12, 12.27, 0],
          [s * 1.12, 12.27, -2.3],
          [0, 12.88, -3.36],
          [0, 13.05, 0],
        ]
        sheet(k, s > 0 ? e : [e[1], e[0], e[3], e[2]], 'matte:#6f7679')
      }
    } else {
      const curve = arch(0, 12.26, 1.08, 0.72, 4, true)
      cut(k, [...curve].reverse(), [], 0.04, stone)
      bar(k, curve, 0.13, 0.2, 0.5, pale)
      k.cyl(0, 12.56, 0.06, 0.15, 0.15, 0.05, pale, 10, right)
      curve.slice(1).forEach((b, i) => {
        const a = curve[i]
        sheet(
          k,
          [
            [a[0], a[1], 0],
            [b[0], b[1], 0],
            [b[0], b[1], -2.7],
            [a[0], a[1], -2.7],
          ],
          'matte:#6f7679'
        )
      })
    }
  })
}

/** Half dormer that closes each end of the parapet. X runs out to the corner. */
function endPiece(k: Kit, s: number) {
  const x = s * 13.1
  cut(
    k,
    [
      [x - 0.74, 10.1],
      [x + 0.74, 10.1],
      [x + 0.74, 11.45],
      [x - 0.74, 11.45],
    ],
    [opening(x, 10.42, 0.4, 11.02, 0.2, 3, true)],
    0.02,
    pale
  )
  k.box(x, 10.77, -0.2, 1.46, 1.34, 0.34, shade)
  k.box(x, 11.5, -0.1, 1.6, 0.12, 0.6, pale)
  const curve = arch(x, 11.55, 0.5, 0.42, 4, true)
  cut(k, [...curve].reverse(), [], 0.02, stone)
  bar(k, curve, 0.11, 0.06, 0.4, pale)
  k.ball(x, 12.1, -0.1, 0.12, 0.14, 0.12, pale)
}

function balustrade(k: Kit, a: number, b: number) {
  const n = Math.max(2, Math.round((b - a) / 0.44)),
    step = (b - a) / n
  const holes = Array.from({ length: n }, (_, i) =>
    opening(a + (i + 0.5) * step, 10.6, step - 0.17, 11.08, (step - 0.17) / 2, 3, true)
  )
  cut(k, rect(a, 10.42, b, 11.4), holes, -0.02, stone)
  for (const h of holes) jambs(k, h, -0.02, -0.26, worn)
  k.box((a + b) / 2, 11.43, -0.14, b - a, 0.14, 0.4, light)
  k.box((a + b) / 2, 10.46, -0.1, b - a, 0.12, 0.44, light)
}

function front(k: Kit) {
  const low = [-6.2, -3.68, 3.58, 6.35, 9.05, 11.75],
    high = [3.62, 5.78, 8.62, 10.86].flatMap((x) => [-x, x])
  cut(
    k,
    rect(-half, -0.7, half, 10),
    [
      ...low.map((x) => rect(x - 0.6, 2.05, x + 0.6, 4)),
      ...high.map((x) => rect(x - 0.67, 5.65, x + 0.67, 9.65)),
      opening(0, 0, 2.2, 2.55, 1.1, 6, true),
      rect(-12.86, 0, -8.06, 4.1),
    ],
    0,
    stone
  )
  for (const x of low) lowerWindow(k, x)
  for (const x of high) upperWindow(k, x)
  door(k)
  screen(k)
  bow(k)
  arms(k)
  // A pair of frames shares its sill and the flat strips around it.
  for (const s of [-1, 1])
    for (const x of [4.7, 9.74]) {
      k.box(s * x, 5.52, 0.09, 3.9, 0.17, 0.22, light)
      for (const u of [-1.86, 0, 1.86]) k.box(s * x + u, 7.72, 0.03, 0.3, 4.2, 0.06, stone)
    }
  for (const [a, b] of [
    [-half, -8.06],
    [-8.06, -1.14],
    [1.14, half],
  ]) {
    if (b > -8) {
      k.box((a + b) / 2, 0.42, 0.05, b - a, 1, 0.1, stone)
      k.box((a + b) / 2, 1, 0.07, b - a, 0.14, 0.14, worn)
    }
  }
  for (const s of [-1, 1]) {
    k.box((s * (half + 2)) / 2, 4.84, 0.1, half - 2, 0.24, 0.24, light)
    k.box((s * (half + 2)) / 2, 4.66, 0.05, half - 2, 0.1, 0.12, stone)
    const from = 1.62,
      mid = (s * (from + half)) / 2,
      run = half - from
    k.box(mid, 10.02, 0.08, run, 0.14, 0.18, stone)
    for (let i = 0; i < 34; i++) k.box(s * (from + (i + 0.5) * (run / 34)), 10.13, 0.14, 0.15, 0.1, 0.22, light)
    k.box(mid, 10.26, 0.14, run + 0.1, 0.18, 0.56, light)
    k.box(mid, 10.38, 0.05, run, 0.08, 0.4, worn)
    balustrade(k, s > 0 ? 1.72 : -3.02, s > 0 ? 3.02 : -1.72)
    balustrade(k, s > 0 ? 5.78 : -7.62, s > 0 ? 7.62 : -5.78)
    balustrade(k, s > 0 ? 10.38 : -12.36, s > 0 ? 12.36 : -10.38)
    dormer(k, s * 4.4, 'triangle')
    dormer(k, s * 9, 'segment')
    k.at(0, 0.3, 0, 0, () => endPiece(k, s))
    // Channelled corner stones
    for (let i = 0; i < 9; i++) k.box(s * (half - 0.42), 0.4 + i * 0.53, 0.04, 0.86, 0.44, 0.08, stone)
    for (let i = 0; i < 9; i++) k.box(s * (half - 0.3), 5.3 + i * 0.53, 0.035, 0.6, 0.44, 0.07, stone)
    // Rainwater pipe with a square head
    k.box(s * 7.2, 9.55, 0.17, 0.34, 0.4, 0.3, iron)
    k.rod(s * 7.2, 9.4, 0.17, s * 7.2, 0.1, 0.17, 0.06, iron, 8)
    for (const y of [1.6, 3.4, 5.1, 7]) k.box(s * 7.2, y, 0.12, 0.26, 0.09, 0.2, iron)
  }
  // Pier beside the screen, in the same banded stone
  for (let i = 0; i < 8; i++) k.box(-7.72, 0.4 + i * 0.52, 0.04, 0.56, 0.43, 0.08, stone)
  k.cyl(10.42, 3.5, 0.015, 0.2, 0.2, 0.03, '#3f78a8', 16, right)
}

function shell(k: Kit) {
  const ridge = 13.2,
    eaves = 10.45,
    back = -depth
  const top = -3.35
  sheet(
    k,
    [
      [-half + 0.2, eaves, -0.3],
      [half - 0.2, eaves, -0.3],
      [half - 0.2, ridge, top],
      [-half + 0.2, ridge, top],
    ],
    slate
  )
  sheet(
    k,
    [
      [half - 0.2, eaves - 0.15, back - 0.2],
      [-half + 0.2, eaves - 0.15, back - 0.2],
      [-half + 0.2, ridge, top],
      [half - 0.2, ridge, top],
    ],
    slate
  )
  k.rod(-half + 0.3, ridge, top, half - 0.3, ridge, top, 0.09, 'matte:#6f7679', 6)
  // End walls: a stone return, then brick. The south one shows above its neighbour.
  for (const s of [-1, 1])
    k.at(s * half, 0, 0, s * right, () => {
      const m = -s // Local X runs from the street on the north and towards it on the south.
      const at = (d: number, y: number): V2 => [-m * d, y]
      const foot = s > 0 ? -0.7 : 10
      const face = (ring: V2[], finish: string) => cut(k, ring, [], 0, finish)
      if (s > 0) face([at(0, foot), at(1.1, foot), at(1.1, 10.4), at(0, 10.4)], stone)
      face(
        [
          at(s > 0 ? 1.1 : 0, foot),
          at(depth, foot),
          at(depth, 10.4),
          at(3.35, 13.45),
          at(0.3, 10.7),
          at(s > 0 ? 1.1 : 0, 10.4),
        ],
        brick
      )
      bar(k, [at(0.1, 10.6), at(3.35, 13.52), at(depth + 0.1, 10.3)], 0.16, 0.06, 0.34, light)
    })
  for (const s of [-1, 1]) {
    k.box(s * (half - 0.55), 12.4, -2.5, 1, 4, 2.2, stone)
    k.box(s * (half - 0.55), 14.1, -2.5, 1.2, 0.16, 2.4, light)
    k.box(s * (half - 0.55), 14.46, -2.5, 1.12, 0.16, 2.32, worn)
    for (const z of [-3.2, -2.5, -1.8]) k.cyl(s * (half - 0.55), 14.72, z, 0.12, 0.14, 0.4, '#a5775a', 8)
  }
  // Rear wall to the yard
  k.at(0, 0, back, Math.PI, () => {
    quad(k, -half, -0.7, half, 10.3, 0, brick)
    k.box(0, 10.28, 0.12, 2 * half, 0.14, 0.24, iron)
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 3.3
      for (const y of [2, 5.4, 8.6]) {
        if (y < 3 && i === 4) continue
        plainSash(k, x, y, 0, 1.1, 1.7)
        k.box(x, y + 0.98, 0.012, 1.4, 0.24, 0.03, 'brick:#c98a72')
        k.box(x, y - 0.92, 0.05, 1.3, 0.1, 0.14, light)
      }
    }
    k.box(1.65, 1.08, 0.02, 1.2, 2.3, 0.06, bronze)
    k.box(1.65, 1.2, 0.05, 0.9, 1.9, 0.02, glass)
  })
}

export default {
  id: 'w191546289',
  name: 'The Hobson',
  aliases: ['Hobson House', 'Former Police Station'],
  view: [476, 157.5, 463.5, 163.5, 5.5],
  wall: stone,
  eaves: 10.4,
  roofRise: 0,
  // The street painter paves in front, so the block draws no ground.
  mass(k, site) {
    if (site.points.length !== 4) return false
    const [, a, b] = site.points
    k.at((a[0] + b[0]) / 2, -0.06, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      front(k)
      shell(k)
    })
    return true
  },
} satisfies BuildingDetail
