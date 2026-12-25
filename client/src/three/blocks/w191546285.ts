import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  arch,
  black,
  coping,
  deck,
  downpipe,
  floor,
  fronted,
  glass,
  lattice,
  ledge,
  pale,
  ribbon,
  rows,
  segment,
  splay,
  volume,
  wall,
} from '../regional/regentShopParts'
import { opening, panel, sheet, type Opening } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Mandela House, council offices of 1932 to 1933 by George Banyard.
// Outline: OpenStreetMap. Roof and parapet levels: Environment Agency 1 m lidar.
// Front: photographs by N Chadwick, Geograph 6768222, 6964020 and 6025067, about 2018
// to 2020, and 4926389, about 2015. The recessed doors stand below the fifth to seventh
// upper windows in all of them. Window heights are estimated against the parapet.
// The rear, the plant room finish and the desks behind the windows are estimated.
// https://www.geograph.org.uk/photo/6768222
// https://www.geograph.org.uk/photo/6964020
// https://www.geograph.org.uk/photo/6025067
// https://www.greatercambridgeplanning.org/media/1539/historic-core-appraisal-2016-regent-street.pdf
const brick = 'brick:#e2cfd1',
  band = 'brick:#ead6d8',
  groove = 'brick:#a5969a',
  rubbed = 'brick:#f5c3b2',
  stone = 'portland:#f2e6c9',
  worn = 'portland:#d8cbab',
  frame = '#b7c2c5',
  roof = 11.1
/** Left end of the shop windows and of the plain upper floors. */
const bay = 3.2
const upper = Array.from({ length: 11 }, (_, i) => bay + (i + 0.5) * 3.555)
/** Recess of the public entrance. */
const door: Vec2 = [18.6, 27.3]
const shops: [left: number, right: number][] = [
  [4.3, 9.2],
  [10.25, 14.85],
  [15.85, 17.45],
  [28.45, 30.05],
  [31.05, 35.65],
  [36.7, 41.6],
]
const posters = ['#dde3e1', '#8fb0b3', '#e2dcc9', '#a9605a', '#d3dbe2', '#97a68a']

/** Small square lights with white margins along the head of a shop window. */
function squares(k: Kit, x: number, y: number, z: number, w: number) {
  const n = Math.round(w / 0.45)
  k.box(x, y, z, w, 0.38, 0.07, frame)
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) / n - 0.5) * (w - 0.08)
    panel(k, u, y, z + 0.047, 0.3, 0.3, pale)
    panel(k, u, y, z + 0.06, 0.18, 0.2, glass)
  }
}

function shopWindow(k: Kit, { x, w, sill, head }: Opening, seed: number) {
  const z = -0.12,
    lights = w > 3 ? 3 : 1,
    middle = 2.42,
    high = head - 0.42
  panel(k, x, (sill + head) / 2, -0.4, w, head - sill, '#59605f')
  squares(k, x, head - 0.2, z, w)
  for (const [y, h] of [
    [sill + 0.05, 0.1],
    [middle, 0.09],
    [high, 0.07],
  ])
    k.box(x, y, z, w, h, 0.1, frame)
  const post = (u: number, low: number, top: number) =>
    k.box(x + u * (w - 0.08), (low + top) / 2, z, 0.08, top - low, 0.1, frame)
  for (let i = 0; i <= lights; i++) post(i / lights - 0.5, sill, high)
  for (let i = 0; i < lights; i++) {
    const u = (i + 0.5) / lights - 0.5
    post(u, middle, high)
    const tint = posters[(seed + i * 2) % posters.length]
    if (lights > 1) {
      panel(k, x + u * w, 1.6, -0.3, 0.86, 1.14, tint)
      panel(k, x + u * w, 1.78, -0.29, 0.66, 0.5, posters[(seed + i + 3) % posters.length])
    }
  }
  k.box(x, (sill + high) / 2, z - 0.02, w, high - sill, 0.008, 'plateGlass:#a1b7be')
}

/** The cash machine fills the narrow window south of the doors. */
function cash(k: Kit, x: number) {
  k.box(x, 1.68, -0.13, 1.44, 1.42, 0.06, '#c9d0d1')
  k.box(x, 1.58, -0.09, 0.74, 0.92, 0.06, '#32383d')
  panel(k, x, 1.78, -0.05, 0.42, 0.3, '#5d87a8')
  k.box(x, 1.36, -0.02, 0.5, 0.06, 0.16, '#8f979b')
}

function entrance(k: Kit, lift: number) {
  const [l, r] = door,
    x = (l + r) / 2,
    w = r - l,
    back = -1.5
  floor(k, lift, door, [0, back], 'flags:#b9b4a8')
  wall(k, [l, 0], [l, back], [-0.3, 3.45], brick)
  wall(k, [r, back], [r, 0], [-0.3, 3.45], brick)
  sheet(k, [l, 3.44, back], [r, 3.44, back], [r, 3.44, 0], [l, 3.44, 0], '#c9c4b6')
  panel(k, x, 1.55, back, w, 3.6, glass)
  squares(k, x, 3.2, back + 0.05, w)
  for (const [y, h] of [
    [0.09, 0.22],
    [0.62, 0.06],
    [2.42, 0.08],
    [2.96, 0.08],
  ])
    k.box(x, y, back + 0.05, w, h, 0.09, frame)
  // The blue doors stand right of the middle, under the curved sign.
  const leaf = 23.2
  for (let i = 0; i <= 8; i++) {
    const u = l + 0.05 + (i * (w - 0.1)) / 8
    if (Math.abs(u - leaf) > 1.05) k.box(u, 1.5, back + 0.06, 0.08, 2.92, 0.1, frame)
  }
  for (const s of [-1, 1]) {
    panel(k, leaf + s * 0.47, 1.2, back + 0.12, 0.9, 2.34, 'glass:#556471')
    for (const u of [0.05, 0.94]) k.box(leaf + s * u, 1.2, back + 0.14, 0.09, 2.4, 0.07, '#2f5f92')
    k.box(leaf + s * 0.5, 0.12, back + 0.14, 0.86, 0.2, 0.07, '#2f5f92')
    k.box(leaf + s * 0.14, 1.12, back + 0.21, 0.035, 0.5, 0.05, 'metal:#c6cacb')
  }
  k.box(leaf, 2.42, back + 0.14, 2, 0.1, 0.07, '#2f5f92')
  // Three faces follow the shallow curve of the sign.
  const style = { font: 'Arial,sans-serif', weight: 700, border: false }
  const face: Vec2[] = [
    [20.95, -0.72],
    [21.75, -0.42],
    [24.65, -0.42],
    [25.45, -0.72],
  ]
  for (let i = 1; i < face.length; i++)
    wall(k, face[i - 1], face[i], [2.78, 3.42], '#e6e7e4', {
      trim: (w) => {
        if (i === 2)
          k.sign(w / 2, 3.1, 0.012, w, 0.6, 'Cambridge City Council', '#e6e7e4', '#30363b', 0, {
            ...style,
            height: 0.62,
          })
      },
    })
  sheet(k, [20.95, 2.78, -0.72], [25.45, 2.78, -0.72], [24.65, 2.78, -0.42], [21.75, 2.78, -0.42], '#b9bab6')
  k.sign(leaf, 2.6, back + 0.2, 1.7, 0.34, 'Customer Service Centre', '#e6e7e4', '#30363b', 0, {
    ...style,
    height: 0.4,
  })
}

/** Banded bay at the south end, with its own door and a tall mullioned window. */
function endBay(k: Kit, foot: number) {
  const x = bay / 2
  const leaf = opening(x, 1.2, foot, 2.85, 0.5),
    light = opening(x, 1.4, 4.95, 9.4, 0.22)
  wall(k, [0, 0], [bay, 0], [foot, 10.3], groove, { holes: [leaf, light], lining: '#a3936f' })
  k.box(x, (foot + 0.4) / 2, 0.03, bay, 0.4 - foot, 0.1, stone)
  for (let i = 1; i < 24; i++) {
    const y = i * 0.42 + 0.2
    if (y > 3.9 && y < 4.9) k.box(x, y, 0.03, bay, 0.36, 0.1, band)
    else for (const s of [-1, 1]) k.box(x + s * 1.24, y, 0.03, 0.72, 0.36, 0.1, band)
  }
  // Door case under a segmental hood
  for (const s of [-1, 1]) k.box(x + s * 0.74, 1.46, 0.07, 0.28, 3.1, 0.16, worn)
  k.box(x, 3.08, 0.07, 1.76, 0.44, 0.16, worn)
  k.box(x, 3.36, 0.17, 2.06, 0.12, 0.38, worn)
  const hood = arch(x, 3.42, 1.98, 0.46, segment, 8)
  for (let i = 1; i < hood.length; i++) k.tri([x, 3.42, 0.08], [...hood[i - 1], 0.08], [...hood[i], 0.08], worn)
  ribbon(k, hood, 0.13, 0.17, 0.4, worn)
  k.box(x, 1.3, -0.46, 1.2, 3.1, 0.07, '#4a3022')
  for (const s of [-1, 1])
    for (const [y, h] of [
      [0.55, 0.7],
      [1.42, 0.8],
      [2.2, 0.5],
    ])
      k.box(x + s * 0.29, y, -0.415, 0.42, h, 0.03, '#5d3d2a')
  // Stone window of four rows
  panel(k, x, (light.sill + light.head) / 2, -0.2, 1.4, light.head - light.sill, 'leaded:#46525a')
  for (const s of [-1, 1]) k.box(x + s * 0.76, 7.2, 0.03, 0.16, 4.7, 0.12, stone)
  k.box(x, 7.18, -0.1, 0.13, 4.45, 0.18, stone)
  for (const y of [6.15, 7.35, 8.55]) k.box(x, y, -0.1, 1.4, 0.12, 0.17, stone)
  ledge(k, x, 4.95, 1.7, stone)
  k.box(x, 9.62, 0.04, 1.7, 0.44, 0.13, stone)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.84, 9.7, 0.12, 0.16, 0.36, 0.22, worn)
    k.box(x + s * 0.53, 10.17, 0.16, 1.18, 0.11, 0.34, worn, 0, 0, -s * 0.4)
  }
  k.box(x, 9.92, 0.16, 2.14, 0.1, 0.34, worn)
  k.tri([x - 0.95, 9.95, 0.06], [x + 0.95, 9.95, 0.06], [x, 10.35, 0.06], stone)
  // Stone frieze with a shield
  k.box(x, 10.76, -0.1, bay + 0.04, 0.96, 0.34, stone)
  k.box(x, 10.86, 0.1, 0.5, 0.5, 0.08, worn)
}

const model: BuildingDetail = {
  id: 'w191546285',
  name: 'Mandela House',
  view: [494, 188, 480.4, 195.5, 5],
  wall: brick,
  eaves: roof,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    fronted(k, site, 2, (ring, foot, lift) => {
      const end = ring[3][0]
      endBay(k, foot)

      const lights = upper.flatMap((x) => [opening(x, 1.35, 5, 6.9, 0.13), opening(x, 1.35, 8.1, 9.8, 0.13)])
      wall(k, [bay, 0], [end, 0], [4.2, roof], brick, {
        holes: lights.map((o) => ({ ...o, x: o.x - bay })),
        lining: '#96644f',
      })
      for (const o of lights) {
        lattice(k, o, 3, 5)
        ledge(k, o.x, o.sill, o.w, stone)
        splay(k, o.x, o.head, o.w, 0.34, rubbed)
        k.box(o.x, o.head + 0.19, 0.03, 0.19, 0.4, 0.07, stone)
      }

      // Brick piers, stone plinth and one stone fascia, which carries on over the doors
      const glazed = shops.map(([l, r]) => opening((l + r) / 2, r - l, 0.9, 3.42, 0.4))
      for (const [l, r] of [
        [bay, door[0]],
        [door[1], end],
      ]) {
        const holes = glazed.filter((o) => o.x > l && o.x < r).map((o) => ({ ...o, x: o.x - l }))
        wall(k, [l, 0], [r, 0], [foot, 4.2], brick, { holes, lining: '#a7b0b2' })
        k.box((l + r) / 2, (foot + 0.9) / 2, 0.03, r - l, 0.9 - foot, 0.1, stone)
      }
      glazed.forEach((o, i) => {
        if (i === 2) {
          squares(k, o.x, 3.22, -0.12, o.w)
          panel(k, o.x, 2.7, -0.14, o.w, 0.62, glass)
          for (const y of [2.98, 2.42]) k.box(o.x, y, -0.12, o.w, 0.08, 0.1, frame)
          cash(k, o.x)
        } else shopWindow(k, o, i)
      })
      k.box((bay + end) / 2, 3.81, 0.03, end - bay, 0.78, 0.1, stone)
      k.box((bay + end) / 2, 4.25, 0.09, end - bay, 0.12, 0.24, worn)
      for (const u of [3.75, 9.72, 15.35, 18.03, 27.87, 30.55, 36.17, 41.95])
        k.box(u, 3.81, 0.05, u === 18.03 || u === 27.87 ? 1.1 : 0.98, 0.78, 0.1, worn)
      // A heavier ledge above the windows north of the doors
      k.box(31.5, 4.55, 0.12, 7.6, 0.62, 0.3, worn)
      entrance(k, lift)

      // Parapet with a stone string and two short raised lengths
      k.box((bay + end) / 2, 10.42, 0.05, end - bay, 0.2, 0.14, worn)
      coping(k, [0, 0], [end, 0], roof + 0.1, worn, 0.4)
      for (const u of [14.05, 31.45]) {
        k.box(u, 10.95, -0.08, 2.4, 0.86, 0.3, brick)
        k.box(u, 11.41, -0.08, 2.5, 0.08, 0.4, worn)
      }
      for (const u of [bay + 0.08, 41.98]) downpipe(k, u, 4.3, 10.1)
      // Blank hanging sign beside the doors
      k.box(21.2, 4.98, 0.48, 0.05, 0.05, 0.9, black)
      k.box(21.2, 4.6, 0.55, 0.05, 0.62, 0.66, '#e4e6e4')

      // The front range is 11 m deep. Light wells lie behind it.
      const at = (i: number, j: number, depth: number): Vec2 => {
        const [a, b] = [ring[i], ring[j]],
          t = (depth + a[1]) / (a[1] - b[1])
        return [a[0] + (b[0] - a[0]) * t, -depth]
      }
      const north = at(4, 5, 11),
        south: Vec2 = [ring[1][0] + 0.06, -11]
      wall(k, ring[3], ring[4], [9.8, roof], brick)
      wall(k, ring[4], north, [foot, roof], brick, { trim: (w) => rows(k, w, [4.9, 8], 3, [1.2, 1.7]) })
      wall(k, north, south, [4, roof], brick, { trim: (w) => rows(k, w, [5, 8.1], 4.2, [1.35, 1.8]) })
      wall(k, south, ring[1], [foot, roof], brick)
      wall(k, ring[1], ring[2], [9, roof], brick)
      for (const [p, q] of [
        [ring[4], north],
        [north, south],
      ])
        coping(k, p, q, roof, worn)
      deck(k, [ring[2], ring[3], ring[4], north, south, ring[1]], 10.7)
      volume(k, {
        ring: [south, north, ring[5], ring[0]],
        low: foot,
        top: 4.55,
        finish: brick,
        skip: [0, 2],
        cap: worn,
      })
      k.box(36.6, 12.15, -8.6, 5, 2.9, 3, 'metal:#8b9094')
      for (const u of [9, 21]) k.box(u, 10.95, -6, 1.6, 0.5, 1.1, 'metal:#8b9094')
    })
    return true
  },
}
export default model
