import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat, face, type Coat } from '../regional/homeFinish'
import { glazed, pitched, sheet, stack, walls, type P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Pavilion of the Emmanuel College sports ground by R F Wheatly and E F Duncanson, 1910,
// listed grade II. The groundsman's house behind it belongs to ../regional/streets/w3997927.
//
// Measured: the plan from the mapped outline, the flat roofs, both ridges, the stable and
//   the cupola from the 1 m height survey of 11 December 2019.
// Seen: https://www.geograph.org.uk/photo/3024687 (July 2012) has the north wing, the
//   columns, the clock, the cupola and the chimney.
// Read: https://historicengland.org.uk/listing/the-list/list-entry/1422595 names the Tuscan
//   columns, the doors and tall windows behind them, the arches of the east wing towards the
//   yard, the piers of the south-west wing and the tile-hung bays of the stable.
// Estimates: the sizes of all openings which the photograph does not show, and the yard side.
const cast = 'matte:#e6dcc4',
  roughcast = coat('dash:#ece3cd'),
  white = '#eeece5',
  blue = '#43598a',
  black = '#2b2b2c',
  copper = 'metal:#79b6a0',
  tiles = coat('plain:#5d463b').tint,
  hung = coat('tile:#93563f'),
  brick = coat('brick:#7d5a4b').tint
const top = 3
/** Half the length of the front with the columns, and how far its back wall stands behind them. */
const half = 7,
  porch = 2.9

/** The front as a frame: +X to the right along it from its middle, +Z towards the pitch. */
const onFront = (k: Kit, { points: p }: Feature, paint: () => void) =>
  k.at((p[15][0] + p[16][0]) / 2, 0, (p[15][1] + p[16][1]) / 2, yawOf(p[15], p[16]), paint)

/** Upright face from `l` to `r` with the grain of roughcast or tiles. */
const skin = (k: Kit, l: number, r: number, low: number, high: number, z: number, finish: Coat = roughcast) =>
  face(
    k,
    [
      [l, low, z],
      [r, low, z],
      [r, high, z],
      [l, high, z],
    ],
    finish,
    [
      [l, low],
      [r, low],
      [r, high],
      [l, high],
    ]
  )

const casement = (k: Kit, x: number, y: number, w: number, h: number) => {
  glazed(k, x, y, w, h, { frame: white, transom: 0.68, sill: white })
  for (const s of [-1, 1]) k.box(x + (s * w) / 4, y + h / 2, 0.03, 0.025, h, 0.03, white)
  k.box(x, y + h * 0.34, 0.03, w, 0.025, 0.03, white)
}

function flat(k: Kit, ring: Vec2[]) {
  for (const face of ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new Vector2(x, z)),
    []
  )) {
    const [a, b, c] = face.map((i): P3 => [ring[i][0], top + 0.12, ring[i][1]])
    const down = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) > 0
    sheet(k, down ? [a, c, b] : [a, b, c], 'matte:#6f7170')
  }
}

function front(k: Kit) {
  const back = -porch
  skin(k, -half - 0.65, half + 0.65, -0.3, top, back)
  k.box(0, 0.02, back / 2 + 0.1, 2 * half + 0.3, 0.2, porch + 0.5, 'flags:#c9c3b6')
  sheet(
    k,
    [
      [-half, top - 0.28, back],
      [half, top - 0.28, back],
      [half, top - 0.28, 0],
      [-half, top - 0.28, 0],
    ],
    white
  )
  k.at(0, 0.12, back, 0, () => {
    // A pair of doors in the middle, tall windows and a door on each side of them
    k.box(0, 1.2, 0.02, 1.9, 2.4, 0.06, white)
    for (const s of [-1, 1]) {
      k.box(s * 0.43, 1.12, 0.05, 0.8, 2.16, 0.05, blue)
      k.box(s * 0.43, 1.6, 0.08, 0.5, 0.7, 0.01, 'glass:#46505a')
      casement(k, s * 2.4, 0.7, 1.1, 1.7)
      k.box(s * 4.3, 1.1, 0.03, 0.95, 2.15, 0.06, blue)
      casement(k, s * 6, 0.7, 1.1, 1.7)
    }
  })
  // Three columns at each corner and four between them
  const line: Vec2[] = [-1, 1].flatMap((s): Vec2[] => [
    [s * 6.65, -0.35],
    [s * 6.15, -0.35],
    [s * 6.65, -0.85],
    [s * 3.95, -0.35],
    [s * 1.35, -0.35],
    [s * 6.65, -2.3],
  ])
  for (const [x, z] of line) {
    k.cyl(x, 1.4, z, 0.125, 0.15, 2.4, blue, 10)
    k.box(x, 0.17, z, 0.36, 0.12, 0.36, blue)
    k.box(x, 2.64, z, 0.34, 0.12, 0.34, blue)
  }
}

/** The hall: a low wall above the flat roofs, a hipped roof, the clock and the cupola. */
function hall(k: Kit) {
  k.at(0, 0, -6.2, 0, () => {
    for (const i of [0, 1, 2, 3])
      k.at(0, 0, 0, (i * Math.PI) / 2, () => skin(k, i % 2 ? -3 : -5, i % 2 ? 3 : 5, top, 4.45, i % 2 ? 5 : 3))
    pitched(k, {
      w: 5,
      d: 3,
      eaves: 4.45,
      ridge: 7,
      finish: tiles,
      wall: white,
      hips: [2.3, 2.3],
      over: 0.35,
      trim: '#5b4a40',
    })
    // A louvred gablet at the end towards the road
    k.at(-2.95, 0, 0, -Math.PI / 2, () =>
      sheet(
        k,
        [
          [-0.62, 6.42, 0.12],
          [0.62, 6.42, 0.12],
          [0, 6.98, 0.12],
        ],
        white
      )
    )
    // The front rises to a low gable around the clock
    k.box(0, (top + 4.15) / 2, 3.2, 3.8, 4.15 - top, 0.44, cast)
    sheet(
      k,
      [
        [-1.9, 4.14, 3.42],
        [1.9, 4.14, 3.42],
        [0, 5.05, 3.42],
      ],
      cast
    )
    for (const s of [-1, 1]) {
      const ridge: P3[] = [
        [0, 5.05, 2.2],
        [0, 5.05, 3.5],
      ]
      sheet(k, [[s * 2, 4.12, 3.5], ...(s > 0 ? ridge : ridge.reverse())], tiles)
      k.rod(s * 2, 4.12, 3.46, 0, 5.05, 3.46, 0.06, '#5b4a40', 4)
    }
    k.at(0, 4.4, 3.4, 0, () => {
      k.cyl(0, 0, 0.03, 0.32, 0.32, 0.08, black, 16, Math.PI / 2)
      k.cyl(0, 0, 0.08, 0.26, 0.26, 0.02, '#e9e6da', 16, Math.PI / 2)
      k.box(0, 0.08, 0.1, 0.03, 0.2, 0.01, black)
      k.box(0.06, 0, 0.1, 0.14, 0.03, 0.01, black)
    })
    k.box(0, 7.25, 0, 0.86, 1.5, 0.86, copper)
    k.box(0, 8.02, 0, 1.02, 0.08, 1.02, copper)
    for (const x of [-0.33, 0.33]) for (const z of [-0.33, 0.33]) k.cyl(x, 8.45, z, 0.05, 0.05, 0.8, white, 6)
    k.box(0, 8.35, 0, 0.3, 0.6, 0.3, '#5c6a66')
    k.cyl(0, 8.88, 0, 0.62, 0.66, 0.1, copper, 12)
    k.cyl(0, 9.05, 0, 0.42, 0.6, 0.26, copper, 12)
    k.cyl(0, 9.3, 0, 0.08, 0.42, 0.26, copper, 12)
    k.rod(0, 9.4, 0, 0, 10.6, 0, 0.02, black, 5)
    for (const yaw of [0, Math.PI / 2]) k.at(0, 10, 0, yaw, () => k.box(0, 0, 0, 0.62, 0.025, 0.025, black))
    k.box(0.12, 10.45, 0, 0.5, 0.14, 0.015, black)
  })
  // The range behind it runs back to the house. Its chimney stands at the join.
  k.at(0, 0, -11.6, Math.PI / 2, () => {
    k.box(0, 3.1, 0, 5.2, 0.6, 4.2, cast)
    pitched(k, { w: 2.8, d: 2.1, eaves: 3.35, ridge: 5.3, finish: tiles, wall: cast, over: 0.25, trim: white })
  })
  k.at(0, 0, -10.2, 0, () => stack(k, 0, 0, 4.4, 8.4, brick, 2))
}

/** The stable on the lane: a steep middle bay between two lower ones hung with tiles. */
function stable(k: Kit, { points: p }: Feature) {
  k.at(p[2][0], 0, p[2][1], yawOf(p[2], p[3]), () => {
    k.at(4.2, 0, -2.45, Math.PI / 2, () => {
      k.box(0, 1.8, 0, 4.7, 3.7, 4.3, cast)
      pitched(k, { w: 2.35, d: 2.15, eaves: 3.6, ridge: 5.9, finish: tiles, wall: cast, over: 0.3, verge: 0.3 })
    })
    // The opening of the stable and the hatch of the loft above it
    k.box(4.2, 1.25, 0.02, 2.3, 2.5, 0.06, '#4a3b30')
    k.box(4.2, 3.9, 0.05, 0.9, 1, 0.06, '#5b4a3c')
  })
}

const model: BuildingDetail = {
  id: 'w23442118',
  name: 'Emmanuel College Sports Pavilion',
  view: [-1236.6, -457.5, -1262, -437.5, 4],
  wall: cast,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 22) return false // A new survey falls back to the default.
    walls(k, site, top, ({ w }, base, i) => {
      // White edge of the flat roofs
      k.box(0, top, 0.08, w + 0.2, 0.26, 0.24, white)
      if (i >= 14 && i <= 16) return
      const shed = i <= 2 || i >= 19
      skin(k, -w / 2, w / 2, base, top, 0, shed && i !== 2 ? hung : roughcast)
      if (shed && i !== 2 && w > 3) casement(k, 0, 1.1, 1.15, 1.2)
      k.box(0, base / 2 + 0.06, 0.01, w, 0.24 - base, 0.04, '#4b4a48')
      const at = (s: number) => (s - 0.5) * w
      if (i === 13) {
        for (const s of [0.16, 0.53, 0.72, 0.9]) {
          k.box(at(s), 1.5, 0.01, 2.2, 2.5, 0.03, white)
          k.at(0, 0, 0.02, 0, () => casement(k, at(s), 0.95, 1.15, 1.3))
        }
        casement(k, at(0.36), 1.45, 0.72, 0.7)
        for (const s of [0.445, 0.985]) k.rod(at(s), 0, 0.09, at(s), 2.8, 0.09, 0.045, black, 6)
      } else if (i === 17) {
        for (let n = 0; n < 4; n++) casement(k, at((n + 0.5) / 4), 0.95, 1.15, 1.3)
        for (let n = 0; n <= 4; n++) k.box(at(0.02 + n * 0.24), 1.4, 0.06, 0.36, 2.9, 0.12, cast)
      } else if (i === 12) casement(k, 0, 0.95, 1.15, 1.3)
      else if (i === 11)
        for (const s of [0.36, 0.56, 0.76]) {
          k.box(at(s), 0.95, 0.01, 1.9, 1.9, 0.03, '#6b665c')
          k.cyl(at(s), 1.9, 0.01, 0.95, 0.95, 0.03, '#6b665c', 20, Math.PI / 2)
        }
    })
    flat(k, site.points)
    onFront(k, site, () => {
      front(k)
      hall(k)
    })
    stable(k, site)
    return true
  },
  facade: () => true,
}
export default model
