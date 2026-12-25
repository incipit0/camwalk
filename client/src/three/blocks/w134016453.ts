import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { climber } from '../regional/newnhamPlanting'
import { vineryTerraces } from '../regional/vineryTerraces'
import {
  alongEdge,
  box,
  coat,
  eavesBoard,
  flat,
  groundAt,
  hole,
  inPlan,
  light,
  paintRoofs,
  panel,
  pitched,
  placeOn,
  sheet,
  sheetOf,
  wall,
  type Place,
  type Roof,
} from '../regional/vineryWork'
import type { BuildingDetail } from './types'

// 2A Vinery Road. A long brown tile roof slides down to the south from the
// flank of No. 2, over a white painted gable with black boards above it. A
// white wall with a blue door closes the yard towards the pavement.
// https://www.geograph.org.uk/photo/6944679 (26 August 2021, from the south-west)
// https://www.geograph.org.uk/photo/6923023 (3 October 2020, along the wall)
// Roofs from the Environment Agency 1 m LiDAR flown on 11 December 2019. The
// low range behind the yard is only known from that survey. The openings to the
// yard and the rear are estimates.
const white = 'paintedStock:#f1e8d5',
  black = '#26272a',
  tiles = 'plain:#55483f'
const length = 10.22,
  deep = 6.7
const high = 5.5,
  fall = 0.74,
  foot = 4.3
const over = (u: number) => high - fall * u
const slide: Roof = {
  ring: box([-0.02, foot + 0.24], [-0.09, deep + 0.09]),
  planes: [[-fall, 0, high]],
  cover: tiles,
}
const yard: Vec2 = [3.35, deep]
const low = pitched({
  u: [foot - 1.4, 9.1],
  v: yard,
  along: 'u',
  eaves: 2.42,
  ridge: 3.5,
  out: 0.2,
  verge: 0.08,
  cover: tiles,
  crest: '#54443b',
})
// Only the range beside the tall part has eaves to the east. Where it runs in under the slide it ends at the wall.
const lowRoof: Roof[] = [
  { ...low, ring: box([foot - 1.4, foot], [yard[0], deep]) },
  { ...low, ring: box([foot, 9.18], [yard[0] - 0.2, deep + 0.2]) },
]

// The white gable has a point of its own. Boards fill the space above it.
const point: Vec2 = [2.5, over(2.5) - 0.06]
const doorAt = 8.2,
  wallTop = 2.42
function street(k: Kit, place: Place) {
  const step = groundAt(place, doorAt, -0.2) + 0.06
  const end = 3.95
  wall(
    k,
    place,
    [0, 0],
    [length, 0],
    {
      paint: () => flat(white),
      top: 2.22,
      holes: [hole(doorAt, 0.9, step, step + 2.04, 0.12)],
    },
    (w, base) => {
      const paint = flat(white)
      // Gable, then the level wall as far as the south end.
      sheetOf(k, [[0, 2.22], [end, 2.22], [end, over(end) - 0.06], point], 0, paint)
      panel(k, end, w, 2.22, wallTop, 0, paint)
      sheetOf(k, [[0, 2.22], point, [0, over(0) - 0.02]], -0.035, flat('#2c2d30'))
      // Vertical joints of the boarding under the verge.
      for (let x = 0.14; x < point[0] - 0.1; x += 0.145) {
        const y0 = 2.22 + ((point[1] - 2.22) * x) / point[0]
        sheet(k, x - 0.007, x + 0.007, y0, over(x) - 0.06, -0.03, '#101112')
      }
      const strip = ([x, y]: Vec2, [a, b]: Vec2, wide: number, z: number, thick: number) =>
        k.box(
          (x + a) / 2,
          (y + b) / 2,
          z,
          Math.hypot(a - x, b - y),
          wide,
          thick,
          black,
          0,
          0,
          Math.atan2(b - y, a - x)
        )
      strip([-0.02, high - 0.1], [3.98, over(3.98) - 0.1], 0.18, 0.055, 0.05)
      strip([0.0, 2.3], [point[0] + 0.03, point[1] + 0.02], 0.15, 0.03, 0.07)
      // Narrow light in the boards, cut to the slope.
      const [l, r, sill] = [0.92, 1.34, 3.78]
      sheetOf(
        k,
        [
          [l - 0.05, sill - 0.05],
          [r + 0.05, sill - 0.05],
          [r + 0.05, over(r + 0.05) - 0.24],
          [l - 0.05, over(l - 0.05) - 0.24],
        ],
        -0.026,
        flat('#d9d8d2')
      )
      sheetOf(
        k,
        [
          [l, sill],
          [r, sill],
          [r, over(r) - 0.3],
          [l, over(l) - 0.3],
        ],
        -0.021,
        flat('glass:#7d8a92')
      )
      // Black plinth, broken by the door.
      for (const [a, b] of [
        [0, doorAt - 0.45],
        [doorAt + 0.45, w],
      ])
        k.box((a + b) / 2, (base + 0.4) / 2, 0.012, b - a, 0.4 - base, 0.03, '#2b2b2d')
      // Coping and the dark timber behind the climber.
      k.box((end + w) / 2, wallTop + 0.02, -0.11, w - end, 0.05, 0.28, '#dcd8cb')
      k.box(7.75, wallTop + 0.17, -0.05, 4.9, 0.26, 0.05, black)
      for (const x of [5.4, 7.0, 8.7]) k.box(x, wallTop + 0.1, -0.12, 0.09, 0.6, 0.09, black)
      // Plank door and its letter plate. A small meter hatch stands beside it.
      const blue = '#2f6ea6',
        z = -0.12
      for (const s of [-1, 1]) k.box(doorAt + s * 0.42, step + 1.02, z + 0.04, 0.06, 2.04, 0.08, '#24557f')
      k.box(doorAt, step + 2.01, z + 0.04, 0.8, 0.06, 0.08, '#24557f')
      k.box(doorAt, step + 0.99, z + 0.02, 0.8, 1.98, 0.045, blue)
      for (let i = -2; i < 3; i++)
        sheet(
          k,
          doorAt + i * 0.14 - 0.006,
          doorAt + i * 0.14 + 0.006,
          step + 0.03,
          step + 1.96,
          z + 0.044,
          '#225078'
        )
      k.box(doorAt + 0.3, step + 1.02, z + 0.06, 0.03, 0.14, 0.04, 'metal:#c4c0b2')
      k.box(doorAt - 0.72, step + 1.45, 0.02, 0.18, 0.26, 0.05, '#3a3b3c')
      k.box(doorAt, step - 0.05, 0.03, 0.94, 0.1, 0.36, 'stone:#9c958a')
    }
  )
  // Back of the free-standing part of the wall.
  alongEdge(k, [length, 0.22], [foot, 0.22], (w) => panel(k, 0, w, -0.1, wallTop, 0, flat(white)))
}

function rest(k: Kit, place: Place) {
  const paint = () => flat(white)
  // South end of the yard and of the low range. The mapped outline stands more
  // than a metre in front of Vinery House here, so the black plinth turns the
  // corner with the wall. Geograph 6923023 and the 2019 survey show one straight
  // line of walls. See the site record.
  wall(k, place, [length, 0], [length, yard[0]], { paint, top: wallTop }, (_, foot) =>
    k.box(0.72, (foot + 0.4) / 2, 0.012, 1.5, 0.4 - foot, 0.03, '#2b2b2d')
  )
  wall(k, place, [length, yard[0]], [length, deep], { paint, top: wallTop })
  k.box(length - 0.11, wallTop + 0.02, -deep / 2, 0.28, 0.05, deep, '#dcd8cb')
  wall(k, place, [9.1, yard[0]], [9.1, deep], {
    paint: () => coat('board:#2c2d30'),
    base: 0,
    under: low.planes,
  })
  // East side: the tall part under the slide, then the low range.
  wall(k, place, [length, deep], [foot, deep], { paint, top: 2.42 })
  wall(k, place, [foot, deep], [0, deep], { paint, under: [slide.planes[0]] })
  // No. 2 stands back a little, so the head of the slide shows past its corner.
  wall(k, place, [0, deep], [0, 0], { paint: (y) => (y > 2.22 ? flat('#2c2d30') : flat(white)), top: high })
  // Glazed doors of the house and windows of the range towards the yard.
  const dark = { frame: '#34373a', glass: 'glass:#46535c' }
  wall(
    k,
    place,
    [foot, 0.22],
    [foot, yard[0]],
    { paint, base: 0, top: over(foot), holes: [hole(1.6, 2, 0.06, 2.06, 0.08)] },
    () => {
      for (const s of [-1, 1]) light(k, 1.6 + s * 0.5, [0.06, 2.06], 1, -0.08, dark)
    }
  )
  const xs = [1.1, 3.3]
  wall(
    k,
    place,
    [foot, yard[0]],
    [9.1, yard[0]],
    { paint, base: 0, top: 2.42, holes: xs.map((x) => hole(x, 1.3, 0.9, 2.1, 0.08)) },
    () => {
      for (const x of xs) for (const s of [-1, 1]) light(k, x + s * 0.325, [0.9, 2.1], 0.65, -0.08, dark)
    }
  )
  const style = { board: black, gutter: '#1f2022', high: 0.12, soffit: 0.2 }
  eavesBoard(k, [foot + 0.24, -0.02], [foot + 0.24, yard[0]], over(foot + 0.24), style)
  eavesBoard(k, [foot, yard[0] - 0.2], [9.18, yard[0] - 0.2], 2.31, style)
  eavesBoard(k, [9.18, deep + 0.2], [foot, deep + 0.2], 2.31, style)
  // Roof lights on the slide, one near the top and one by the gutter.
  const pitch = Math.atan(fall)
  for (const [u, v, w, h] of [
    [1.75, 3.5, 0.94, 1.18],
    [3.45, 4.7, 0.78, 0.98],
  ])
    k.at(u, over(u), -v, 0, () => {
      k.box(0.02, 0.045, 0, h + 0.12, 0.08, w + 0.12, '#55585a', 0, 0, -pitch)
      k.box(0.03, 0.07, 0, h - 0.05, 0.08, w - 0.05, 'glass:#8b9aa4', 0, 0, -pitch)
    })
}

/** Variegated climber which hangs over the wall from the yard. */
function planting(k: Kit) {
  const green = ['#b9d183', '#dbd98a', '#a3c277', '#ece29a', '#8fb36a']
  const grow = (u0: number, u1: number, v: number, seed: number, face: 1 | -1) =>
    k.at((u0 + u1) / 2, 0, -v, face > 0 ? 0 : Math.PI, () => {
      const half = (u1 - u0) / 2
      climber(
        k,
        seed,
        [-half, half],
        (x) => 2.55 + 1.25 * Math.sqrt(Math.max(0, 1 - (x / half) ** 4)) + 0.1 * Math.sin(x * 5 + seed),
        [],
        green,
        { z: 0.05, size: 0.42, density: 60, foot: 2.2 }
      )
    })
  grow(4.3, 9.6, -0.14, 71, 1)
  grow(4.5, 9.5, 0.1, 72, 1)
  grow(4.6, 9.3, 0.35, 74, 1)
  grow(4.5, 9.4, 0.62, 73, -1)
  grow(4.8, 9.1, 0.4, 75, -1)
  // Dark heart of the growth, well inside the leaves.
  for (let i = 0; i < 8; i++)
    k.ball(5.0 + i * 0.56, 2.85, -0.25, 0.42, 0.42 + 0.06 * Math.sin(i * 2.1), 0.26, 'grass:#86a45c')
}

const house: BuildingDetail = {
  id: 'w134016453',
  name: '2A Vinery Road',
  view: [2308.4, 771.4, 2315.2, 763.6, 2.6],
  wall: white,
  roof: tiles,
  eaves: wallTop,
  mass(k, b) {
    const place = placeOn(k, b, b.points[2], b.points[3])
    inPlan(k, place, () => {
      paintRoofs(k, place, [slide, ...lowRoof], 0.08)
      street(k, place)
      rest(k, place)
      if (place.inStreet) {
        planting(k)
        terrain(k, () =>
          k.convexGround(
            box([foot, 9.9], [0.25, yard[0]]).map(([u, v]): Vec2 => [u, -v]),
            -0.012,
            'flags:#b9ad9b'
          )
        )
      }
    })
    if (place.inStreet) vineryTerraces(k)
    return true
  },
}
export default house
