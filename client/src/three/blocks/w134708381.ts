import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  apron,
  black,
  cut,
  downpipe,
  face,
  frontage,
  leaves,
  onWall,
  plane,
  rake,
  reveal,
  ring,
  type Hole,
} from '../regional/tenisonMasonry'
import { displayCase } from './shopDisplays'
import type { BuildingDetail } from './types'

// Sally Ann’s, the Salvation Army shop at 5 Tenison Road. It opened in
// February 2019 in a former furniture showroom. The two-storey shop has its
// ridge along the street and a gable to the yard. Behind it is one storey
// under pale metal sheeting, with the shop entrance on the yard side.
// https://capturingcambridge.org/petersfield/tenison-road/tenison-road-salvation-army-hall-site/
// https://www.geograph.org.uk/photo/4816102
// https://www.salvationarmy.org.uk/news/cambridge-salvation-army-opens-new-charity-shop-next-its-church-and-community-centre
//
// Heights and depths are scaled from the 2020 oblique photograph. The rear
// range behind the first bay and all of its south side are estimates.
const paint = 'paintedStock:#f1eee6',
  navy = '#232c49',
  blue = '#3c5f8f',
  scarlet = '#b3202e',
  slate = 'slate:#a8a19f',
  sheeting = 'metal:#c3c6c4'
const w = 5.35,
  half = w / 2,
  deep = 4.7,
  eaves = 4.25,
  ridge = 6.05,
  length = 16.42
const low = 3.35,
  top = 4.5
const both = [-1, 1]

// The shield is a plain painted shape with three lines of lettering.
function shield(k: Kit, x: number, y: number, scale: number) {
  const side: Vec2[] = [
    [0, 0.86],
    [0.16, 0.77],
    [0.36, 0.735],
    [0.58, 0.77],
    [0.8, 0.84],
    [0.765, 0.6],
    [0.775, 0.3],
    [0.8, -0.06],
    [0.77, -0.3],
    [0.64, -0.53],
    [0.4, -0.71],
    [0, -0.86],
  ]
  const outline = (s: number): Vec2[] => [
    ...side.map(([u, v]): Vec2 => [x + u * s * scale, y + v * s * scale]),
    ...side
      .slice(1, -1)
      .reverse()
      .map(([u, v]): Vec2 => [x - u * s * scale, y + v * s * scale]),
  ]
  cut(k, outline(1.05), [], scarlet, 0.012)
  cut(k, outline(1), [], '#f6f2ec', 0.018)
  cut(k, outline(0.95), [], scarlet, 0.024)
  if (scale < 0.5) return
  const style = {
    font: "'Trebuchet MS','Gill Sans',Arial,sans-serif",
    weight: 600,
    height: 0.92,
    border: false,
  }
  for (const [text, u, v, wide] of [
    ['THE', -0.2, 0.42, 0.55],
    ['SALVATION', 0.02, -0.02, 1.32],
    ['ARMY', 0.2, -0.42, 0.78],
  ] as const) {
    // Step each line up to the right like the painted original.
    k.sign(x + u * scale, y + v * scale, 0.034, wide * scale, 0.36 * scale, text, 'transparent', '#f8f4ee', 0, {
      ...style,
      pixelsPerMetre: 300,
    })
  }
}

function shopfront(k: Kit, base: number, floor: number) {
  const window: Hole = { x: 0.02, w: 4.62, sill: 0.56 + floor, head: 2.58 }
  cut(
    k,
    [
      [-half, base],
      [half, base],
      [half, eaves],
      [-half, eaves],
    ],
    [ring(window)],
    paint
  )
  reveal(k, ring(window), 0, -0.3, blue)
  k.at(0.02, floor + 0.2, -0.33, 0, () => displayCase(k, 4.6, 2.36 - floor, blue, 'fashion', 5))
  for (const s of both) k.box(s * 2.46, (2.62 + base) / 2, 0.03, 0.3, 2.62 - base, 0.12, blue)
  k.box(0.02, 0.53 + floor, 0.05, 4.7, 0.09, 0.2, blue)
  k.box(0, 0.09 + base / 2, 0.015, 4.62, 0.18 - base, 0.05, '#d5d1c8')
  // Fascia, blind box and a weathered lead hood above it.
  k.box(0, 2.84, 0.07, w, 0.5, 0.2, navy)
  k.box(0, 3.1, 0.12, w + 0.06, 0.06, 0.32, blue)
  plane(
    k,
    [
      [-half - 0.05, 3.13, 0.3],
      [half + 0.05, 3.13, 0.3],
      [half + 0.05, 3.28, 0],
      [-half - 0.05, 3.28, 0],
    ],
    'metal:#84857f'
  )
  k.sign(0, 2.84, 0.176, 2.1, 0.32, 'SALLY ANN’S', 'transparent', '#efedf2', 0, {
    font: "'Trebuchet MS','Gill Sans',Arial,sans-serif",
    weight: 500,
    height: 0.72,
    border: false,
    pixelsPerMetre: 260,
  })
  for (const s of both) k.at(s * 2.3, 2.84, 0.172, 0, () => shield(k, 0, 0, 0.2))
  k.box(0, eaves - 0.06, 0.11, w + 0.1, 0.1, 0.12, black)
  k.box(0, eaves - 0.16, 0.03, w, 0.1, 0.08, '#dcd8ce')
}

// Yard side. Local x runs from the back of the shop to the street corner.
function yardSide(k: Kit, width: number, base: number, ground: (x: number) => number) {
  const street = width / 2,
    step = street - deep
  const door: Hole = { x: step - 2.1, w: 1.7, sill: base, head: 2.35 }
  cut(
    k,
    [
      [step, base],
      [street, base],
      [street, eaves],
      [street - deep / 2, ridge],
      [step, eaves],
    ],
    [],
    paint
  )
  cut(
    k,
    [
      [-width / 2, base],
      [step, base],
      [step, low],
      [-width / 2, low],
    ],
    [ring(door)],
    paint
  )
  reveal(k, ring(door), 0, -0.14, '#d8d5cc')
  face(k, ring(door), -0.14, navy)
  const floor = ground(door.x)
  leaves(k, door.x, floor, 1.6, 2.05, -0.1, 2, navy, [
    [0.2, 0.85, true],
    [1, 1.92, true],
  ])
  k.box(door.x, floor + 0.02, 0.05, 1.8, 0.08, 0.34, 'stone:#a9a295')
  k.box(door.x, 2.86, 0.03, 2.6, 0.36, 0.05, '#8f1f33')
  k.sign(door.x, 2.86, 0.062, 2.45, 0.3, 'Shop Entrance', 'transparent', '#f3ece8', 0, {
    font: "'Trebuchet MS','Gill Sans',Arial,sans-serif",
    smallCaps: true,
    weight: 500,
    height: 0.8,
    border: false,
    pixelsPerMetre: 260,
  })
  for (const x of [door.x - 4.1, door.x - 7.2]) {
    const o: Hole = { x, w: 1.5, sill: 1.15, head: 2.25 }
    k.box(o.x, 1.7, 0.02, o.w, 1.1, 0.06, '#e9e6de')
    for (const s of both) k.box(o.x + s * 0.37, 1.7, 0.045, 0.64, 0.98, 0.03, 'glass:#4a5560')
    k.box(o.x, 1.12, 0.05, o.w + 0.12, 0.07, 0.16, '#d8d4c9')
  }
  shield(k, street - 2.5, 3.83, 1)
  // The painted board points back to the entrance in the yard.
  const board = street - 2.28
  k.box(board, 2.44, 0.02, 3.15, 0.44, 0.045, '#262338')
  k.sign(board + 0.3, 2.44, 0.05, 2.3, 0.36, 'Sally Ann’s', 'transparent', '#f4f1ee', 0, {
    font: "'Trebuchet MS','Gill Sans',Arial,sans-serif",
    smallCaps: true,
    weight: 500,
    height: 0.86,
    border: false,
    pixelsPerMetre: 260,
  })
  k.tri([board - 1.42, 2.4, 0.052], [board - 1.24, 2.31, 0.052], [board - 1.2, 2.53, 0.052], '#f4f1ee')
  k.box(board - 1.12, 2.445, 0.05, 0.24, 0.07, 0.008, '#f4f1ee', 0, 0, 0.2)
  // A notice case and the white pier which carries the yard gate.
  k.box(street - 1.35, 1.48, 0.03, 1.36, 1.02, 0.07, navy)
  k.box(street - 1.35, 1.48, 0.06, 1.24, 0.9, 0.03, '#2f3a5c')
  for (const [u, v, a, b, tint] of [
    [-0.38, 0.12, 0.3, 0.42, '#e6e2da'],
    [0.02, 0.05, 0.28, 0.4, '#a9c0d8'],
    [0.4, 0.14, 0.26, 0.36, '#eee7d4'],
    [-0.2, -0.32, 0.3, 0.18, '#d7b34a'],
  ] as const)
    k.box(street - 1.35 + u, 1.48 + v, 0.079, a, b, 0.008, tint)
  k.box(street - 2.95, 0.95 + base / 2, 0.16, 0.42, 1.9 - base, 0.34, paint)
  k.box(street - 2.95, 1.93, 0.16, 0.48, 0.07, 0.4, '#55524d')
  for (const s of both) {
    const foot: Vec2 = [street - deep / 2 + s * (deep / 2 + 0.14), eaves - 0.1]
    rake(k, [street - deep / 2, ridge], foot, 0.04, 0.12, 0.1, '#5a5a5a', -0.05)
  }
  downpipe(k, street - 0.12, eaves - 0.1, ground(street) + 0.02)
  k.box((step - width / 2) / 2, low - 0.04, 0.1, step + width / 2, 0.13, 0.14, '#d5d7d6')
  k.box(street - 2.2, 3, 0.09, 0.2, 0.08, 0.2, '#33343a')
}

const model: BuildingDetail = {
  id: 'w134708381',
  name: 'Sally Ann’s',
  aliases: ['Salvation Army shop, Tenison Road', '5 Tenison Road'],
  view: [1301.6, 474.6, 1308.9, 481.2, 3],
  wall: paint,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    onWall(k, site, 2, (_w, base, ground) => {
      shopfront(k, base, ground(0))
      if (k.scope === 'district')
        apron(k, -half - 0.62, half + 0.45, 0, frontage(site, 2).reach, 'flags:#c3b9aa')
      const l = half + 0.09,
        foot = eaves - 0.09
      plane(
        k,
        [
          [-l, foot, 0.14],
          [l, foot, 0.14],
          [l, ridge, -deep / 2],
          [-l, ridge, -deep / 2],
        ],
        slate
      )
      plane(
        k,
        [
          [l, foot, -deep - 0.14],
          [-l, foot, -deep - 0.14],
          [-l, ridge, -deep / 2],
          [l, ridge, -deep / 2],
        ],
        slate
      )
      k.box(0, ridge + 0.02, -deep / 2, 2 * l, 0.07, 0.2, 'slate:#8b8685')
      // The upper back wall stands clear of the low metal roof.
      k.at(0, 0, -deep, Math.PI, () =>
        cut(
          k,
          [
            [-half, low - 0.2],
            [half, low - 0.2],
            [half, eaves],
            [-half, eaves],
          ],
          [],
          paint
        )
      )
      const r = half + 0.12,
        gutter = low - 0.05,
        end = -length
      plane(
        k,
        [
          [r, gutter, -deep],
          [r, gutter, end],
          [0, top, end],
          [0, top, -deep],
        ],
        sheeting
      )
      plane(
        k,
        [
          [-r, gutter, end],
          [-r, gutter, -deep],
          [0, top, -deep],
          [0, top, end],
        ],
        sheeting
      )
      k.box(0, top + 0.02, (end - deep) / 2, 0.36, 0.05, length - deep, sheeting)
      const pitch = Math.atan2(top - gutter, r),
        run = Math.hypot(top - gutter, r)
      const n = Math.round((length - deep) / 0.5)
      for (let i = 1; i < n; i++)
        for (const s of both)
          k.box(
            (s * r) / 2,
            (top + gutter) / 2 + 0.018,
            -deep + ((end + deep) * i) / n,
            run,
            0.035,
            0.05,
            sheeting,
            0,
            0,
            -s * pitch
          )
    })
    onWall(k, site, 1, (width, base, ground) => yardSide(k, width, base, (x) => ground(x)))
    onWall(k, site, 3, (width, base) => {
      // The south gable is bare gault brick, half a metre from the warehouse.
      const street = -width / 2,
        step = street + deep
      cut(
        k,
        [
          [street, base],
          [width / 2, base],
          [width / 2, low],
          [step, low],
          [step, eaves],
          [street + deep / 2, ridge],
          [street, eaves],
        ],
        [],
        'stock:#cdbfa4'
      )
      for (const s of both)
        rake(
          k,
          [street + deep / 2, ridge],
          [street + deep / 2 + s * (deep / 2 + 0.14), eaves - 0.1],
          0.04,
          0.12,
          0.1,
          '#5a5a5a',
          -0.05
        )
    })
    onWall(k, site, 0, (width, base) =>
      cut(
        k,
        [
          [-width / 2, base],
          [width / 2, base],
          [width / 2, low],
          [0, top],
          [-width / 2, low],
        ],
        [],
        paint
      )
    )
    return true
  },
}
export default model
