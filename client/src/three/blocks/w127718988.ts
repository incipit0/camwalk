import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { plane } from '../regional/conduitShell'
import { band, deck, face, fronted, wall } from '../regional/trumpingtonRowParts'
import { dark, even, light, like, part, ranks, steel, type Side } from '../regional/unionRoadParts'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The University Chemical Laboratory on Lensfield Road, by Easton and Robertson, 1953 to
// 1960. Nicholas Ray Associates put the grey screens, the raking skirt and the copper flues
// before its south range in 2000 to 2003.
// https://www.greatercambridgeplanning.org/media/1513/historic-core-appraisal-2016-lensfield-road.pdf
// Seen: Lensfield Road in https://www.cambridge2000.com/cambridge2000/html/0004/P4090675.html
// of 9 April 2000, Panton Street in .../0002/P2260203.html of 26 February 2000 and the south
// side in https://www.geograph.org.uk/photo/974531 of 21 September 2008 and 3988357 of 2014.
// Measured: ranges, set-back attics and flues from the Environment Agency 1 m height survey
// flown on 11 December 2019. Storeys are read from the photographs.
// Estimated: all walls to the court, the east wing and the number of bays on Lensfield Road.
const brick = like('gault:#956a4c'),
  stone = 'portland:#d8d2c2',
  attic = 'portland:#c6c8ba',
  screen = 'metal:#a9b4b8',
  copper = 'metal:#4f9c86'
const metal = { across: 3, bars: [0.72], frame: '#e8e8e0', edge: 0.09, trim: '#d9d6c9' }
const plain = { across: 2, bars: [0.7], frame: '#e4e4dc' }

/** Brick wall with the same windows on every storey, for the sides away from the streets. */
const storeys =
  (n: number, rows: Vec2[], w = 1.5, margin = 1.2): Side =>
  (long) => ({ holes: ranks(even(margin, long - margin, n), w, rows), look: plain, flat: true })

/** The laboratories: two tall storeys of glass in one stone frame, and small windows above them. */
function laboratories(k: Kit, long: number) {
  const n = 17,
    [l, r] = [0.9, long - 0.4],
    [low, mid, high] = [1.5, 6.9, 12.5],
    step = (r - l) / n,
    x = (l + r) / 2,
    w = r - l
  const top = even(l, r, n).flatMap((u) => [u - step / 4, u + step / 4])
  const cellar = even(l, r, n)
  const holes = [
    { x, w, sill: low, head: high, depth: 0.42 },
    ...ranks(top, 1.05, [[13.7, 15.4]]),
    ...ranks(cellar, 2.4, [[0.1, 0.95]], 0.2),
  ]
  wall(k, [0, long], [-0.8, 17], brick, holes, stone)
  for (const o of holes.slice(1, 1 + top.length)) light(k, o, metal)
  for (const o of holes.slice(1 + top.length)) light(k, o, { across: 3 })
  for (const [a, b] of [
    [low + 0.75, mid - 0.45],
    [mid + 1.2, high],
  ]) {
    panel(k, x, (a + b) / 2, -0.42, w, b - a, 'glass:#4d5b66', 0.85, 1)
    panel(k, x, a + (b - a) * 0.72, -0.39, w, 0.07, '#dedcd0')
  }
  for (const [a, b] of [
    [low, low + 0.75],
    [mid + 0.35, mid + 1.2],
  ])
    panel(k, x, (a + b) / 2, -0.4, w, b - a, '#4a5254')
  k.box(x, mid - 0.05, -0.18, w, 0.8, 0.44, stone)
  for (let i = 0; i <= n; i++) k.box(l + i * step, (low + high) / 2, -0.12, 0.42, high - low, 0.56, stone)
  for (const u of even(l, r, n)) {
    k.box(u, (low + high) / 2, -0.24, 0.16, high - low, 0.36, stone)
    for (const s of [-1, 1]) panel(k, u + s * step * 0.24, (low + high) / 2, -0.38, 0.06, high - low, '#dedcd0')
  }
  band(k, [l - 0.3, r + 0.3], [high, high + 0.35], 0.2, stone)
  band(k, [l - 0.3, r + 0.3], [low - 0.3, low], 0.16, stone)
  band(k, [0, long], [16.8, 17.1], 0.45, 'metal:#7fa294', 0.1)
}

/** End of the Panton Street wing beside the road, with its stair behind tall white fins. */
function stairEnd(k: Kit, long: number) {
  const rows: Vec2[] = [
    [5.8, 7.9],
    [9.6, 11.7],
    [13.4, 15.5],
    [17.2, 19.2],
  ]
  const lower: Vec2[] = [
    [1.5, 3.9],
    [-0.1, 0.8],
  ]
  const slot = { x: 1.6, w: 1.5, sill: 0.2, head: 20.4, depth: 0.5 },
    stair = { x: 11.6, w: 7, sill: 4.9, head: 20.6, depth: 0.55 },
    bay = ranks([5.2], 1.7, [...rows, ...lower])
  wall(k, [0, long], [-0.8, 21.2], brick, [slot, stair, ...bay], stone)
  panel(k, slot.x, 10.3, -0.5, slot.w, 20.2, '#3d3a37')
  for (const [a, b] of rows) light(k, { x: slot.x, w: 1.4, sill: a, head: b, depth: 0.46 }, plain)
  for (const o of bay) light(k, o, metal)
  k.box(2.6, 10.4, 0.03, 0.22, 21, 0.2, stone)
  panel(k, stair.x, 12.75, -0.55, stair.w, 15.7, 'glass:#54626b', 0.85, 1)
  for (let i = 0; i < 5; i++) k.box(8.3 + i * 1.65, 12.75, -0.1, 0.34, 15.7, 0.9, '#e4e3da')
  for (const y of [8.7, 12.5, 16.3]) panel(k, stair.x, y, -0.53, stair.w, 0.8, '#8c9698')
  // Carved panel of wood beside the corner
  k.box(11.6, 3, 0.06, 4, 1.5, 0.12, '#5b4433')
  for (let i = 0; i < 8; i++) k.box(9.9 + i * 0.49, 3, 0.13, 0.3, 1.3, 0.05, i % 3 ? '#8a5a3c' : '#a77a4e')
  band(k, [0, long], [21, 21.4], 0.35, stone, 0.1)
}

/** Panton Street: fifteen windows on four floors over a colonnade of stone and glass. */
function entranceFront(k: Kit, long: number) {
  const xs = even(4.6, long - 5.2, 15)
  const holes = ranks(xs, 1.75, [
    [6.6, 9.1],
    [10.4, 12.9],
    [14.2, 16.7],
    [18, 20.4],
  ])
  const n = 20,
    step = (long - 0.8) / n,
    low = { x: long / 2, w: long - 0.8, sill: 0.95, head: 4.7, depth: 0.7 }
  wall(k, [0, long], [5.2, 21.2], brick, holes, stone)
  wall(k, [0, long], [-0.8, 5.2], stone, [low], stone)
  for (const o of holes) light(k, o, { ...metal, across: 3, edge: 0.12 })
  panel(k, low.x, 2.82, -0.7, low.w, 3.75, 'glass:#4c5a64', 0.85, 1)
  for (let i = 0; i <= n; i++) k.box(0.4 + i * step, 2.82, -0.3, 0.34, 3.75, 0.7, stone)
  for (let i = 0; i < n; i++) {
    const u = 0.4 + (i + 0.5) * step
    if (i > 7 && i < 11) continue
    for (const s of [-1, 1]) panel(k, u + s * 0.4, 2.82, -0.66, 0.06, 3.75, '#e4e4dc')
    panel(k, u, 1.9, -0.655, step, 0.07, '#e4e4dc')
  }
  // Oiled doors at the back of three open bays, up five steps
  const door = 0.4 + 9.5 * step
  k.box(door, 2.6, -0.62, 3 * step - 0.4, 3.3, 0.1, '#3a2c24')
  for (const s of [-1.5, -0.5, 0.5, 1.5]) k.box(door + s * 1.15, 2.2, -0.54, 0.95, 2.4, 0.08, '#74452a')
  for (let i = 0; i < 5; i++)
    k.box(door, 0.38 - i * 0.18, 0.2 + i * 0.32, 3 * step + 0.6, 1.1, 0.7, 'portland:#d2ccbc')
  for (const s of [-1, 1]) {
    const u = door + s * (1.5 * step + 0.2)
    k.rod(u, 1.85, 0, u, 1, 1.7, 0.025, steel, 6)
    for (const z of [0.05, 1.65]) k.rod(u, 0, z, u, z > 1 ? 1 : 1.85, z, 0.022, steel, 6)
  }
  band(k, [0, long], [4.75, 5.2], 0.22, stone)
  band(k, [0, long], [21, 21.4], 0.4, stone, 0.1)
}

/** Tapering flue in copper with four vents, before the wall and through the eaves. */
function flue(k: Kit, x: number, top: number) {
  const [a, b, c, d] = [
      [-1.3, 0.4],
      [1.3, 0.4],
      [1.3, -4.4],
      [-1.3, -4.4],
    ] as Vec2[],
    foot = 19.2,
    small = (p: Vec2): [number, number, number] => [x + p[0] * 0.82, top, p[1] > 0 ? 0.2 : -2],
    low = (p: Vec2): [number, number, number] => [x + p[0], foot, p[1]]
  const quad = (p: Vec2, q: Vec2) => {
    k.tri(low(p), low(q), small(q), copper)
    k.tri(low(p), small(q), small(p), copper)
  }
  quad(a, b)
  quad(b, c)
  quad(c, d)
  quad(d, a)
  k.box(x, top + 0.05, -0.9, 2.5, 0.25, 2.6, copper)
  for (const s of [-0.55, 0.55]) k.cyl(x + s, top + 0.4, -0.9, 0.3, 0.38, 0.6, '#d9dcd8', 8)
}

/** The south side as rebuilt: grey screens over brick recesses, a raking skirt and sun shades. */
function southScreen(k: Kit, long: number, flues: number[]) {
  const [low, high] = [7.4, 22.6]
  wall(k, [0, long], [-0.8, high], brick)
  for (const [i, x] of flues.entries()) {
    const w = 5.2
    k.box(x, (low + high) / 2, 0.55, w, high - low, 1.1, screen)
    for (const s of [-1.32, 1.32]) panel(k, x + s, (low + high) / 2, 1.112, 0.05, high - low, '#7f8b90')
    for (const y of [9.9, 13.6, 17.3]) {
      panel(k, x, y, 1.115, 2.5, 2.5, 'glass:#5a6a76', 0.85, 1)
      panel(k, x, y - 1.9, 1.114, w, 0.04, '#7f8b90')
    }
    panel(k, x, 20.8, 1.118, 2.5, 3.6, copper)
    k.at(0, 0, 1.1, 0, () => flue(k, x, i % 3 ? 29.6 : 28.4))
  }
  // Between them three storeys of the old windows stand back in shade
  const ends = [0, ...flues.flatMap((x) => [x - 2.6, x + 2.6]), long]
  for (let i = 0; i < ends.length; i += 2) {
    const [l, r] = [ends[i], ends[i + 1]],
      [x, w] = [(l + r) / 2, r - l]
    if (w < 0.8) continue
    k.box(x, 20.7, 0.55, w, 3.8, 1.1, screen)
    const n = Math.max(1, Math.round(w / 2.4))
    for (const y of [8.2, 12, 15.8])
      for (const u of even(l + 0.3, r - 0.3, n))
        light(k, { x: u, w: 1.6, sill: y, head: y + 2.1, depth: -0.04 }, { ...metal, edge: 0 })
    for (const y of [11.4, 15.2]) k.box(x, y, 0.75, w, 0.1, 1.3, '#c3c8c8')
    for (let j = 0; j < 4; j++) k.box(x, 10.4 + j * 0.2, 1.2, w, 0.07, 0.06, '#c3c8c8')
  }
  plane(
    k,
    [
      [0, 5.1, 3.4],
      [long, 5.1, 3.4],
      [long, low, 1.1],
      [0, low, 1.1],
    ],
    screen
  )
  k.box(long / 2, 5.05, 3.4, long, 0.14, 0.16, '#c3c8c8')
  for (const u of even(0, long, 14)) k.rod(u, 5, 3.2, u - 0.9, 0, 1.4, 0.13, '#c3c8c8', 6)
  for (const u of even(0.5, long - 0.5, 14))
    light(k, { x: u, w: 2.4, sill: 0.9, head: 3.6, depth: -0.03 }, metal)
  // Open steel eaves
  for (const z of [1.5, 3.1]) k.box(long / 2, 22.9, z, long + 3, 0.16, 0.16, '#c9cdcc')
  for (const u of even(-1.4, long + 1.4, 24)) k.box(u, 22.86, 2.1, 0.1, 0.12, 2.3, '#c9cdcc')
}

const model: BuildingDetail = {
  id: 'w127718988',
  name: 'Department of Chemistry, University of Cambridge',
  aliases: ['University Chemical Laboratory'],
  view: [505, 642.5, 512, 657, 9],
  wall: brick,
  roof: 'matte:#6b6d6c',
  eaves: 21.2,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 28) return false
    fronted(k, site, 26, (ring) => {
      const wide = ring[27][0],
        west = wide - 18
      const rows: Vec2[] = [
        [2, 4],
        [5.8, 7.8],
        [9.6, 11.6],
        [13.4, 15.4],
        [17.2, 19.2],
      ]
      const flat = { roof: 'matte:#6b6d6c', wall: brick }

      // Laboratories along Lensfield Road, with a low attic behind their eaves
      face(k, [0, 0], [west, 0], (n) => laboratories(k, n))
      part(k, {
        ...flat,
        at: [0, west, 0, 17],
        top: 17,
        front: false,
        right: false,
        left: storeys(5, rows.slice(0, 4), 1.4),
      })
      part(k, {
        ...flat,
        at: [3, west, 2.6, 15.6],
        foot: 16.9,
        top: 19.9,
        wall: attic,
        coping: 'metal:#8fa79b',
        right: false,
        front: (n) => ({
          holes: ranks(even(0.8, n - 0.8, 24), 1.3, [[17.9, 18.9]], 0.06),
          look: { across: 1, frame: dark },
          flat: true,
        }),
      })

      // Wing on Panton Street
      face(k, [west, 0], [wide, 0], (n) => stairEnd(k, n))
      face(k, [wide, 0], [wide, -53.4], (n) => entranceFront(k, n))
      part(k, {
        ...flat,
        at: [west, wide, 0, 53.4],
        top: 21.2,
        front: false,
        right: false,
        back: storeys(4, rows, 1.6),
      })
      part(k, {
        ...flat,
        at: [west + 1.6, wide - 1.6, 2, 51.8],
        foot: 21.1,
        top: 24.6,
        wall: attic,
        coping: 'metal:#8fa79b',
        front: (n) => ({
          holes: ranks(even(1, n - 1, 5), 1.5, [[22, 23.3]], 0.06),
          look: { across: 1, frame: dark },
          flat: true,
        }),
        right: (n) => ({
          holes: ranks(
            even(2, n - 5, 22).filter((_, i) => i % 6 !== 3),
            1.3,
            [[22, 23.3]],
            0.06
          ),
          look: { across: 1, frame: dark },
          flat: true,
        }),
      })

      // South range with its screens and flues. Its front turns a little from the line of the road.
      const [p, q]: Vec2[] = [
        [west, -55.8],
        [9.6, -61.4],
      ]
      const inner: Vec2[] = [
        [q[0], -39],
        [west, -39],
      ]
      face(k, p, q, (n) => southScreen(k, n, [7.2, 16.7, 34.3, 46.4]))
      face(k, q, [q[0], -55], (n) => wall(k, [0, n], [-0.8, 22.6], brick))
      face(k, inner[0], inner[1], (n) => wall(k, [0, n], [5.7, 22.6], brick))
      deck(k, [p, q, ...inner], 22.5, 'matte:#6b6d6c')

      // The wing which goes on to the east, lower on the side of the polar institute
      part(k, {
        ...flat,
        at: [-35, q[0], 43.6, 56],
        foot: -1,
        top: 25.4,
        coping: stone,
        front: storeys(
          12,
          [
            [17.2, 19.2],
            [21, 23],
          ],
          1.7
        ),
        back: storeys(12, [...rows.slice(1), [21, 23]], 1.7),
        left: storeys(3, [[21, 23]], 1.7),
        right: false,
      })
      part(k, {
        ...flat,
        at: [-41.6, -35, 43.6, 54.6],
        foot: -1,
        top: 20.6,
        coping: stone,
        front: storeys(2, [[17.2, 19]], 1.7),
        back: storeys(2, rows, 1.7),
        left: storeys(4, rows, 1.7),
        right: false,
      })
      part(k, {
        ...flat,
        at: [-41.6, -17, 39.6, 43.6],
        foot: -1.4,
        top: 15.8,
        coping: stone,
        back: false,
        front: storeys(8, rows.slice(0, 4), 2.1),
        left: storeys(2, rows.slice(0, 4), 1.2, 0.4),
        right: storeys(1, rows.slice(2, 4), 1.4),
      })
      part(k, {
        ...flat,
        at: [-17, 0.6, 41.2, 43.6],
        foot: -1.4,
        top: 9.6,
        coping: stone,
        back: false,
        left: false,
        right: false,
        front: storeys(5, rows.slice(0, 2), 2.1),
      })
      // Wing towards Union Road, stepped down behind the data centre
      part(k, {
        ...flat,
        at: [-17.6, -2.6, 56, 79.4],
        foot: -1,
        top: 24.6,
        coping: stone,
        front: false,
        left: storeys(6, [...rows, [20.8, 22.6]], 1.6),
        right: storeys(6, [...rows, [20.8, 22.6]], 1.6),
        back: storeys(3, [[20.8, 22.6]], 1.6),
      })
      part(k, {
        ...flat,
        at: [-17.6, -2.6, 79.4, 84.6],
        foot: -1,
        top: 17,
        front: false,
        left: false,
        right: storeys(1, rows.slice(0, 4), 1.6),
      })
      part(k, {
        ...flat,
        at: [-38.8, -17.6, 56, 62.6],
        foot: -1.2,
        top: 6.8,
        coping: stone,
        front: false,
        right: false,
        back: storeys(6, [[1.4, 3.4]], 2),
      })

      // Closed side of the court towards the polar institute, and the lecture theatre inside
      part(k, {
        ...flat,
        at: [0.6, 9.6, 17, 43.6],
        top: 14.4,
        coping: stone,
        front: false,
        back: false,
        left: storeys(6, rows.slice(0, 3), 1.7),
      })
      part(k, {
        ...flat,
        at: [9.6, west, 17, 39],
        top: 5.8,
        roof: 'matte:#77797a',
        front: false,
        back: false,
        left: false,
        right: false,
      })
      part(k, { ...flat, at: [12, 38, 19, 37.6], foot: 5.7, top: 10, wall: '#b9bcb4', roof: 'metal:#a3a9a7' })
      for (const [x, y, z] of [
        [west + 9, 25.6, -20],
        [west + 9, 25.6, -40],
        [30, 20.8, -9],
        [-8, 26.2, -50],
        [-24, 26.2, -50],
      ])
        k.box(x, y, z, 5, 2.4, 3, '#9aa09d')
    })
    return true
  },
}
export default model
