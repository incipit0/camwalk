import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { coat } from '../homeFinish'
import type { Place } from '../placePainters'
import { along, alongParts, glazed, hedge, pave, sheet, walls, type P3 } from '../placeParts'
import { gates, leaves, links, low, rails } from './plans/canterburyLodge'

// The lodge of the cemetery on Histon Road, by E. B. Lamb, 1843, listed Grade II with
// its gates, piers and railings. It is a private house now, so it has no name here.
//
// List entry of the cemetery: two storeys in grey gault brick with red diapering, stone
// dressings and octagonal slates, between two pairs of cast-iron gates.
//   https://historicengland.org.uk/listing/the-list/list-entry/1001569
// Photographs: north side and street, 21 March 2008, https://www.geograph.org.uk/photo/732495
//   south side and street, 6 April 2000,
//   https://www.cambridge2000.com/cambridge2000/html/0004/P4060540.html
//   south gates, railings and the later flat-roofed rooms behind, 13 October 2021,
//   https://commons.wikimedia.org/wiki/File:Histon_Road_Cemetery,_gates_and_railings.jpg
//   the same rooms from across the road, 18 June 2016, https://www.geograph.org.uk/photo/5226693
// Ridge and flat roof: Environment Agency 1 m height survey, 11 December 2019.
// Estimated: heights below the ridge, scaled from the photographs, the side towards the
// cemetery, and how far the gates stand back. The south gates are drawn open, because
// the map has a path through them.
const gault = coat('gault:#a2977a').tint,
  brick = coat('gault:#b39f74').tint,
  plinth = coat('gault:#80765f').tint,
  red = '#a3492f',
  stone = 'stone:#d3cab4',
  weathered = 'stone:#a9a18e',
  slates = coat('slate:#7b838c').tint,
  iron = 'metal:#23272a',
  frame = 'stone:#ddd5c0'

/** A flat piece of red brickwork, just proud of the wall. */
function patch(k: Kit, x: number, y: number, w: number, h: number, z = 0.012) {
  const u = w / 2,
    v = h / 2
  sheet(
    k,
    [
      [x - u, y - v, z],
      [x + u, y - v, z],
      [x + u, y + v, z],
      [x - u, y + v, z],
    ],
    red
  )
}
/** Lozenge of red headers, hollow in the middle. */
function lozenge(k: Kit, x: number, y: number, size = 3) {
  for (let r = -size; r <= size; r++) {
    const out = (size - Math.abs(r)) * 0.1
    if (out < 0.05) patch(k, x, y + r * 0.15, 0.2, 0.075)
    else for (const s of [-1, 1]) patch(k, x + s * out, y + r * 0.15, 0.16, 0.075)
  }
}
/** Red bricks up a corner or a chimney, every second course. */
function ladder(k: Kit, x: number, from: number, to: number, w = 0.2) {
  for (let y = from; y < to; y += 0.15) patch(k, x + (Math.round(y / 0.15) % 2 ? 0.03 : -0.03), y, w, 0.075)
}
const leaded = (k: Kit, x: number, y: number, w: number, h: number, lights: number) => {
  k.box(x, y + h / 2, 0.006, w + 0.3, h + 0.3, 0.03, frame)
  glazed(k, x, y, w, h, { frame, lights, sill: '' })
  k.box(x, y + h + 0.2, 0.06, w + 0.44, 0.09, 0.12, stone)
}

const half = 3.3,
  deep = 1.93,
  eaves = 3.9,
  ridge = 7.7,
  foot = -0.35

function lodge(k: Kit) {
  // Local X runs from north to south along the street, +Z looks at the street.
  k.at(-432.5, 0, -1347.3, -Math.PI / 2 - 0.015, () => {
    const pitch = Math.atan2(ridge - eaves, deep)
    k.box(0, (foot + eaves) / 2, 0, half * 2, eaves - foot, deep * 2, gault)
    k.box(0, 0.22, 0, half * 2 + 0.12, 0.44, deep * 2 + 0.12, gault)
    for (const s of [-1, 1]) {
      const low = eaves - 0.25 * Math.tan(pitch),
        z = s * (deep + 0.25)
      const slope: P3[] = [
        [-half + 0.1, low, z],
        [half - 0.1, low, z],
        [half - 0.1, ridge, 0],
        [-half + 0.1, ridge, 0],
      ]
      sheet(k, s > 0 ? slope : [slope[1], slope[0], slope[3], slope[2]], slates)
      k.box(0, low - 0.02, s * (deep + 0.28), half * 2 - 0.2, 0.09, 0.11, iron)
    }
    k.box(0, ridge + 0.03, 0, half * 2 - 0.3, 0.12, 0.16, weathered)
    // Gables with raised stone copings, kneelers and a low square bay below.
    for (const s of [-1, 1])
      k.at(s * half, 0, 0, (s * Math.PI) / 2, () => {
        sheet(
          k,
          [
            [-deep, eaves, 0],
            [deep, eaves, 0],
            [0, ridge + 0.12, 0],
          ],
          gault
        )
        const run = Math.hypot(ridge - eaves, deep) + 0.25
        for (const t of [-1, 1]) {
          k.box(
            (t * deep) / 2 + t * 0.04,
            (eaves + ridge) / 2 + 0.12,
            -0.06,
            run,
            0.13,
            0.34,
            weathered,
            0,
            0,
            -t * pitch
          )
          k.box(t * (deep + 0.05), eaves - 0.05, -0.06, 0.34, 0.62, 0.36, stone)
          ladder(k, t * 1.62, 0.6, 3.8)
        }
        leaded(k, 0, 4.05, 1, 1.2, 2)
        k.box(0, 6.25, 0.02, 0.3, 0.42, 0.05, frame)
        for (const t of [-1, 1])
          for (let i = 0; i < 5; i++) patch(k, t * (0.32 + (i % 2) * 0.1), 5.75 + i * 0.16, 0.22, 0.08)
        lozenge(k, 0, 6.95, 2)
        k.at(0, 0, 0.42, 0, () => {
          k.box(0, (foot + 2.75) / 2, -0.24, 2.5, 2.75 - foot, 0.48, gault)
          k.box(0, 2.8, -0.22, 2.66, 0.12, 0.58, stone)
          leaded(k, 0, 1.05, 1.1, 1.25, 2)
          for (const t of [-1, 1]) ladder(k, t * 1.08, 0.6, 2.6, 0.18)
        })
      })
    // Stair turret with a brick parapet between two chimney breasts.
    const ring: Vec2[] = [
      [-1.3, deep - 0.1],
      [-1.3, 3.65],
      [-0.75, 4.4],
      [0.45, 4.4],
      [1, 3.65],
      [1, deep - 0.1],
    ]
    const prism = (grow: number, from: number, to: number, finish: string, cap = false) => {
      const points = ring.map(
        ([x, z], i): Vec2 => [
          x + (i < 3 ? -grow : grow),
          z + (i === 2 || i === 3 ? grow : i === 1 || i === 4 ? grow * 0.4 : 0),
        ]
      )
      points.slice(1).forEach(([X, Z], i) => {
        const [x, z] = points[i]
        k.at((x + X) / 2, 0, (z + Z) / 2, Math.atan2(z - Z, X - x), () => {
          const w = Math.hypot(X - x, Z - z) / 2
          sheet(
            k,
            [
              [-w, from, 0],
              [w, from, 0],
              [w, to, 0],
              [-w, to, 0],
            ],
            finish
          )
        })
      })
      if (cap)
        sheet(
          k,
          points.map(([x, z]): P3 => [x, to, z]),
          finish
        )
    }
    prism(0, foot, 5.75, gault)
    prism(0.06, foot, 0.44, gault, true)
    prism(0.07, 5, 5.14, plinth, true)
    prism(0.07, 5.72, 5.84, weathered, true)
    ring.slice(1).forEach(([X, Z], i) => {
      const [x, z] = ring[i]
      k.at((x + X) / 2, 0, (z + Z) / 2, Math.atan2(z - Z, X - x), () => {
        if (i === 2) {
          leaded(k, 0, 2.95, 0.42, 1.25, 1)
          k.box(0, 4.66, 0.02, 0.36, 0.42, 0.05, frame)
          k.box(0, 4.66, 0.05, 0.2, 0.26, 0.02, 'glass:#46505a')
          lozenge(k, 0, 1.6)
        } else {
          lozenge(k, i > 2 ? 0.05 : -0.05, 2.7)
          ladder(k, 0, 3.3, 3.9, 0.16)
          ladder(k, 0, 1.5, 2.1, 0.16)
        }
        patch(k, 0, 5.42, 0.34, 0.08)
        for (const y of [5.34, 5.5]) patch(k, 0, y, 0.16, 0.08)
      })
    })
    k.rod(0.42, 0.1, 4.46, 0.42, 5.1, 4.46, 0.05, iron, 6)
    for (const x of [-1.95, 1.65]) {
      k.box(x, (foot + 5.1) / 2, deep + 0.25, 1.3, 5.1 - foot, 0.8, gault)
      k.box(x, 5.16, deep + 0.22, 1.36, 0.14, 0.84, stone)
      k.at(0, 0, deep + 0.65, 0, () => {
        lozenge(k, x, 3)
        ladder(k, x, 3.6, 4.9)
        ladder(k, x, 1.2, 2.4)
      })
      for (const s of [-1, 1]) {
        const u = x + s * 0.33
        k.box(u, 6.5, deep + 0.18, 0.54, 2.8, 0.54, gault)
        k.box(u, 5.6, deep + 0.18, 0.64, 0.6, 0.64, gault)
        k.box(u, 7.96, deep + 0.18, 0.68, 0.16, 0.68, weathered)
        k.cyl(u, 8.28, deep + 0.18, 0.12, 0.15, 0.5, '#c9ab7d', 8)
        k.at(0, 0, deep + 0.46, 0, () => ladder(k, u, 6.2, 7.8, 0.26))
        k.at(u + s * 0.275, 0, deep + 0.18, (s * Math.PI) / 2, () => ladder(k, 0, 6.2, 7.8, 0.26))
      }
    }
  })
}

/** The later rooms behind: pale brick with a coping and a few red crosses. */
function rooms(k: Kit, site: Feature) {
  const top = 3.05
  walls(k, site, top, ({ w }, base, i) => {
    sheet(
      k,
      [
        [-w / 2, base, 0],
        [w / 2, base, 0],
        [w / 2, top, 0],
        [-w / 2, top, 0],
      ],
      brick
    )
    k.box(0, top + 0.03, -0.1, w + 0.12, 0.09, 0.34, stone)
    if (i === 10 || i === 0) lozenge(k, i ? 1.2 : 0, 1.7, 4)
    if (i === 3) {
      k.box(-1.6, 1.15, 0.03, 2.6, 2.3, 0.06, 'metal:#3b4144')
      for (const x of [-2.25, -0.95]) k.box(x, 1.15, 0.065, 1.15, 2.1, 0.02, 'glass:#46505a')
      glazed(k, 2.2, 0.95, 1.4, 1.2, { frame: '#3b4144', lights: 2 })
    }
  })
  const ring = site.points.map(([x, z]) => new Vector2(x, z))
  for (const face of ShapeUtils.triangulateShape(ring, [])) {
    const [a, b, c] = face.map((i) => site.points[i])
    const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
    const [p, q, r] = (down ? [a, c, b] : [a, b, c]).map(([x, z]): P3 => [x, top - 0.05, z])
    k.tri(p, q, r, 'matte:#77787a')
  }
}

/** Square brick pier with stone cap. The tall ones have a weathered shoulder below the shaft. */
function pier(k: Kit, [x, z]: Vec2, tall: boolean) {
  const bands = (r: number, from: number, to: number, w: number) => {
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => k.at(0, 0, r, 0, () => ladder(k, 0, from, to, w)))
  }
  const cap = (y: number, r: number) => {
    k.box(0, y + 0.05, 0, r * 2 + 0.14, 0.1, r * 2 + 0.14, weathered)
    k.cyl(0, y + 0.24, 0, r * 0.35, r * 1.42, 0.3, weathered, 4, 0, Math.PI / 4)
  }
  along(
    k,
    [
      [x, z - 0.05],
      [x, z + 0.05],
    ],
    1,
    () => {
      k.box(0, 0.12, 0, 0.72, 0.7, 0.72, plinth)
      if (!tall) {
        k.box(0, 1.05, 0, 0.6, 1.6, 0.6, brick)
        bands(0.3, 0.65, 1.6, 0.3)
        return cap(1.85, 0.3)
      }
      k.box(0, 1.35, 0, 0.66, 1.8, 0.66, brick)
      bands(0.33, 0.65, 1.9, 0.3)
      k.cyl(0, 2.42, 0, 0.36, 0.52, 0.36, stone, 4, 0, Math.PI / 4)
      k.box(0, 2.95, 0, 0.48, 1.1, 0.48, brick)
      bands(0.24, 2.7, 3.4, 0.24)
      cap(3.5, 0.24)
    }
  )
}

/** Iron bars with spear heads between two rails. `from` is the top of the dwarf wall. */
function bars(k: Kit, size: number, from: number, top: number) {
  const n = Math.max(2, Math.round(size / 0.17))
  for (const y of [from + 0.12, top - 0.14]) k.box(0, y, 0, size, 0.045, 0.045, iron)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * size
    k.box(x, (from + top) / 2, 0, 0.026, top - from, 0.026, iron)
    k.box(x, top - 0.02, 0, 0.075, 0.09, 0.02, iron)
  }
}

export default {
  *paint(k) {
    pave(
      k,
      [
        [-437.5, -1351.4],
        [-437.8, -1343.4],
        [-434.2, -1343.4],
        [-434.2, -1351.4],
      ],
      -0.016,
      'aggregate:#cbb78e'
    )
    for (const p of low) pier(k, p, false)
    for (const p of gates.flat()) pier(k, p, true)
    yield
    for (const line of rails) {
      yield* alongParts(k, line, 2.6, (size) => {
        k.box(0, 0.12, 0, size + 0.02, 0.6, 0.34, gault)
        k.box(0, 0.45, 0, size + 0.02, 0.08, 0.42, weathered)
        bars(k, size, 0.48, 1.75)
      })
      // Clipped yew behind the bars.
      hedge(
        k,
        line.map(([x, z]): Vec2 => [x + 0.75, z]),
        1.6,
        0.7,
        '#6d8a4a'
      )
      yield
    }
    for (const line of links) along(k, line, 3, (size) => bars(k, size, 0.1, 1.75))
    yield
    for (const line of leaves) along(k, line, 3, (size) => bars(k, size, 0.12, 1.95))
  },
  homes: { w136312587: lodge, w136312595: rooms },
} satisfies Place
