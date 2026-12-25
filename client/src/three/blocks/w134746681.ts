import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { buttress, face, gable, masonry, slope, strip } from '../regional/barnabasChurch'
import { fill, jambs, lining, outline, quoins, tracery, wider, type Arch } from '../regional/mawsonWestParts'
import { threshold } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// King's Church, Tenison Road, a red brick chapel dated 1895 in the council's
// draft appraisal of Mill Road and St Matthew's. The name and crown are on the
// front in October 2025. Four photographs of that month show the front, both
// aisles and part of each side wall.
// https://democracy.cambridge.gov.uk/documents/s4070
// https://commons.wikimedia.org/wiki/File:Kings_Church,_Tenison_Road,_Cambridge_(October_2025)_(1).jpg
// https://commons.wikimedia.org/wiki/File:Kings_Church,_Tenison_Road,_Cambridge_(October_2025)_(3).jpg
// https://commons.wikimedia.org/wiki/File:Kings_Church,_Tenison_Road,_Cambridge_(October_2025)_(4).jpg
// https://www.geograph.org.uk/photo/829605 (June 2008)
//
// Measured: eaves, ridge and gable from the Environment Agency 1 m height
// survey of 11 December 2019. Windows and doors are scaled from the square-on
// photograph (3).
// Estimated: the map draws the body without the part that stands forward, so
// here both fit inside its outline and the aisles stand 1.7 m further back than
// they do. The five windows of each side follow photograph (1). The back wall
// is plain and the low rooms behind it are left out.
const brick = 'brick:#d4c1b4',
  dark = 'brick:#a08a84',
  stone = 'portland:#e9dcbb',
  cap = 'portland:#b9b09c',
  slate = 'slate:#aeabae',
  leads = 'leaded:#434a55',
  grey = '#3a3e45',
  purple = '#96407a',
  gold = '#f4e9cd'
const wide = 12.6,
  long = 20.6,
  back = 1.7,
  from = 2.6,
  to = 10,
  mid = 6.3
const eaves = 6.3,
  ridge = 9.95,
  rise = (ridge - eaves) / mid,
  shoulder = 8.35,
  apex = 10.35,
  foot = -0.5
const roofAt = (x: number) => ridge - Math.abs(x - mid) * rise

const great: Arch = { x: mid, sill: 5, spring: 7.25, w: 2.4, rise: 1 }
const door: Arch = { x: mid, sill: -0.35, spring: 1.75, w: 1.6, rise: 0.8 }

function front(k: Kit, step: number) {
  const plate = wider(door, 0.12)
  masonry(
    k,
    [
      [from, foot],
      [to, foot],
      [to, shoulder],
      [mid, apex],
      [from, shoulder],
    ],
    [outline(wider(great, 0.24)), outline(plate)],
    brick
  )
  // Four lights under a depressed arch, with a hood on two stops.
  lining(k, wider(great, 0.24), great, 0, -0.26, stone)
  fill(k, great, -0.26, leads)
  tracery(k, great, 4, 6.75, -0.25, stone)
  jambs(k, mid, 1.44, 3.65, 7.2, stone)
  strip(k, outline(wider(great, 0.32)).slice(2), 0.08, 0, 0.09, stone)
  for (const s of [-1, 1]) k.box(mid + s * 1.58, 7.2, 0.07, 0.3, 0.14, 0.16, stone)
  // Purple board with the crown and the name of the church.
  k.box(mid, 4.32, 0.05, 2.72, 1.18, 0.1, purple)
  k.box(mid, 3.71, 0.07, 2.8, 0.1, 0.16, '#5d6570')
  k.box(mid, 4.94, 0.07, 2.8, 0.06, 0.14, '#5d6570')
  k.sign(mid, 4.02, 0.106, 2.4, 0.32, 'KING’S CHURCH', purple, gold, 0, {
    border: false,
    height: 0.72,
    weight: 700,
  })
  const tips: Vec2[] = [
    [-0.36, 4.42],
    [-0.42, 4.72],
    [-0.22, 4.55],
    [-0.13, 4.8],
    [0, 4.57],
    [0.13, 4.8],
    [0.22, 4.55],
    [0.42, 4.72],
    [0.36, 4.42],
  ]
  strip(
    k,
    tips.map(([u, v]): Vec2 => [mid + u, v]),
    0.022,
    0.1,
    0.02,
    gold
  )
  k.box(mid, 4.34, 0.112, 0.74, 0.045, 0.02, gold)

  // Square stone doorcase with a label over it, and glazed doors behind.
  const edge = 1.3,
    top = 3.12
  k.at(0, 0, 0.09, 0, () =>
    masonry(
      k,
      [
        [mid - edge, foot],
        [mid + edge, foot],
        [mid + edge, top],
        [mid - edge, top],
      ],
      [outline(plate)],
      stone
    )
  )
  for (const s of [-1, 1]) k.box(mid + s * (edge - 0.02), (top + foot) / 2, 0.04, 0.05, top - foot, 0.1, stone)
  jambs(k, mid, edge, 0, 2.6, stone)
  lining(k, plate, door, 0.09, -0.32, stone)
  strip(
    k,
    [
      [mid + edge + 0.06, 1.95],
      [mid + edge + 0.06, top + 0.05],
      [mid - edge - 0.06, top + 0.05],
      [mid - edge - 0.06, 1.95],
    ],
    0.075,
    0,
    0.2,
    stone
  )
  for (const s of [-1, 1]) {
    // Carved leaf in each corner over the arch.
    strip(
      k,
      [
        [mid + s * 0.72, 2.78],
        [mid + s * 1.05, 2.78],
        [mid + s * 1.05, 2.42],
        [mid + s * 0.72, 2.78],
      ],
      0.03,
      0.09,
      0.03,
      cap
    )
  }
  fill(k, door, -0.32, 'glass:#3c454c')
  const z = -0.29
  for (const u of [-0.77, -0.03, 0.03, 0.77])
    k.box(mid + u, (step + 1.95) / 2, z, 0.075, 1.95 - step, 0.05, grey)
  for (const v of [step + 0.06, 1.95]) k.box(mid, v, z, 1.58, 0.11, 0.055, grey)
  strip(k, outline(door).slice(2), 0.045, z - 0.02, 0.05, grey)
  for (const s of [-1, 1])
    k.rod(mid + s * 0.12, 0.75, -0.22, mid + s * 0.12, 1.35, -0.22, 0.016, 'metal:#c9ccce', 6)
  k.box(mid, step - 0.12, 0.02, 1.8, 0.24, 0.7, 'stone:#bdb5a6')

  // Lamps, the base course and the pipes in the corners of the aisles.
  for (const s of [-1, 1]) k.box(mid + s * 2.25, 3.95, 0.09, 0.3, 0.28, 0.18, '#d7d8d6')
  for (const [a, b] of [
    [from, mid - edge],
    [mid + edge, to],
  ])
    k.box((a + b) / 2, 0, 0.02, b - a, 0.7, 0.07, dark)
  quoins(k, from, 0, 0.35, shoulder - 0.7, -1, 1, stone)
  quoins(k, to, 0, 0.35, shoulder - 0.7, 1, 1, stone)
  gable(
    k,
    [
      [from - 0.05, shoulder],
      [mid, apex],
      [to + 0.05, shoulder],
    ],
    { finish: cap, depth: 0.45 }
  )
  k.at(to, 0, -0.38, Math.PI, () =>
    masonry(
      k,
      [
        [0, roofAt(to) - 0.2],
        [to - from, roofAt(to) - 0.2],
        [to - from, shoulder],
        [to - mid, apex],
        [0, shoulder],
      ],
      [],
      brick
    )
  )
}

/** Ogee light in a square stone frame at the end of an aisle. */
function lancet(k: Kit, x: number, sill: number, w: number, h: number) {
  const glass: Arch = { x, sill, spring: sill + h * 0.72, w, rise: h * 0.24 }
  k.at(0, 0, 0.03, 0, () =>
    masonry(
      k,
      [
        [x - w / 2 - 0.16, sill - 0.14],
        [x + w / 2 + 0.16, sill - 0.14],
        [x + w / 2 + 0.16, sill + h + 0.14],
        [x - w / 2 - 0.16, sill + h + 0.14],
      ],
      [outline(wider(glass, 0.05))],
      stone
    )
  )
  lining(k, wider(glass, 0.05), glass, 0.03, -0.12, stone)
  fill(k, glass, -0.12, leads)
  const half = w / 2 + 0.22,
    top = sill + h + 0.18
  strip(
    k,
    [
      [x + half, top - 0.5],
      [x + half, top],
      [x - half, top],
      [x - half, top - 0.5],
    ],
    0.055,
    0,
    0.11,
    stone
  )
  if (h > 1.5) jambs(k, x, w / 2 + 0.16, sill - 0.1, sill + h * 0.7, stone, 0.4)
}
const frame = (x: number, sill: number, w: number, h: number): Vec2[] => [
  [x - w / 2 - 0.1, sill - 0.08],
  [x + w / 2 + 0.1, sill - 0.08],
  [x + w / 2 + 0.1, sill + h + 0.08],
  [x - w / 2 - 0.1, sill + h + 0.08],
]

/** End of an aisle between its outer corner and the part that stands forward. */
function aisle(k: Kit, left: boolean) {
  const [a, b] = left ? [0, from] : [to, wide]
  face(k, [a, -back], [b, -back], (w) => {
    const x = left ? w / 2 - 0.1 : w / 2 + 0.1
    masonry(
      k,
      [
        [0, foot],
        [w, foot],
        [w, roofAt(b)],
        [0, roofAt(a)],
      ],
      [frame(x, 2, 0.46, 2.15)],
      brick
    )
    lancet(k, x, 2, 0.46, 2.15)
    k.box(w / 2, 0, 0.02, w, 0.7, 0.07, dark)
    // Moulded bricks under the verge.
    const slant = Math.atan2(roofAt(b) - roofAt(a), w)
    k.box(w / 2, (roofAt(a) + roofAt(b)) / 2 - 0.2, 0.05, w / Math.cos(slant), 0.22, 0.12, dark, 0, 0, slant)
    k.cyl(left ? w - 0.1 : 0.1, roofAt(from) / 2 - 0.2, 0.09, 0.05, 0.05, roofAt(from) - 0.3, '#22252a', 8)
  })
  quoins(k, left ? 0 : wide, -back, 0.35, eaves - 0.35, left ? -1 : 1, 1, stone)
  // The return wall is 1.7 m deep and holds a small light.
  const x = left ? from : to
  face(k, left ? [x, -back] : [x, 0], left ? [x, 0] : [x, -back], (w) => {
    const high = roofAt(from),
      s = (v: number) => (left ? v : w - v)
    const ring: Vec2[] = [
      [s(0), foot],
      [s(w), foot],
      [s(w), shoulder],
      [s(w - 0.38), shoulder],
      [s(w - 0.38), high],
      [s(0), high],
    ]
    masonry(k, left ? ring : ring.reverse(), [frame(w / 2, 1.35, 0.26, 1.15)], brick)
    lancet(k, w / 2, 1.35, 0.26, 1.15)
  })
}

/** Five windows under brick arches between stepped buttresses. */
function side(k: Kit, a: Vec2, b: Vec2) {
  face(k, a, b, (w) => {
    const lights = Array.from(
      { length: 5 },
      (_, i): Arch => ({
        x: ((i + 0.5) / 5) * w,
        sill: 1.95,
        spring: 4.35,
        w: 1.3,
        rise: 0.72,
      })
    )
    masonry(
      k,
      [
        [0, foot],
        [w, foot],
        [w, eaves],
        [0, eaves],
      ],
      lights.map((o) => outline(wider(o, 0.1))),
      brick
    )
    for (const o of lights) {
      lining(k, wider(o, 0.1), o, 0, -0.24, brick)
      fill(k, o, -0.24, leads)
      tracery(k, o, 2, 4.3, -0.23, stone)
      strip(k, outline(wider(o, 0.2)).slice(2), 0.1, 0, 0.03, dark)
      k.box(o.x, 1.88, 0.02, 1.62, 0.14, 0.2, stone)
    }
    for (let i = 1; i < 5; i++) buttress(k, (i / 5) * w, 0.45, 0.42, 1.5, 3.5, brick)
    k.box(w / 2, 0, 0.02, w, 0.7, 0.07, dark)
    k.box(w / 2, eaves - 0.16, 0.06, w, 0.26, 0.14, dark)
    k.box(w / 2, eaves - 0.12, 0.26, w + 0.2, 0.11, 0.13, '#22252a')
  })
}

const model: BuildingDetail = {
  id: 'w134746681',
  name: 'King’s Church',
  aliases: ['Kings Church Cambridge'],
  view: [1250.5, 588.6, 1269.4, 595.2, 4.6],
  wall: brick,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    if (site.points.length !== 4) return false
    const [a, b] = [site.points[2], site.points[3]],
      yaw = yawOf(a, b)
    const middle = { a, b, w: wide, h: eaves, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, yaw }
    const step = threshold(k, site, middle, 0)
    k.at(a[0], 0, a[1], yaw, () => {
      front(k, step)
      aisle(k, true)
      aisle(k, false)
      side(k, [wide, -back], [wide, -long])
      side(k, [0, -long], [0, -back])
      face(k, [wide, -long], [0, -long], (w) =>
        masonry(
          k,
          [
            [0, foot],
            [w, foot],
            [w, eaves],
            [w / 2, ridge],
            [0, eaves],
          ],
          [],
          brick
        )
      )
      const over = 0.3,
        end = -long - 0.15
      for (const s of [-1, 1]) {
        const x = (d: number) => mid + s * d
        const y = (d: number) => ridge + 0.05 - d * rise
        const low = mid + over
        slope(
          k,
          [
            [x(low), y(low), -back + 0.12],
            [x(low), y(low), end],
            [x(mid - from), y(mid - from), end],
            [x(mid - from), y(mid - from), -back + 0.12],
          ],
          slate
        )
        slope(
          k,
          [
            [x(mid - from), y(mid - from), -0.36],
            [x(mid - from), y(mid - from), end],
            [x(0), y(0), end],
            [x(0), y(0), -0.36],
          ],
          slate
        )
      }
      k.rod(mid, ridge + 0.07, -0.36, mid, ridge + 0.07, end, 0.09, 'matte:#4b4c50', 6)
    })
    return true
  },
}
export default model
