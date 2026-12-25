import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from '../regional/placeParts'
import { deck, from, glass, lion, rect, seen, shell } from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// Lee Seng Tee Hall, Wolfson College, 1990. A broad tiled roof with a small gable at each
// end of its ridge, on red posts round brick walls and red glazed screens.
// Seen: way in with its lions in December 2020, a long side in November 2004, the roof in an
// air photograph of about 2018.
// https://www.cambridge-colleges.co.uk/wolfson-college/
// https://commons.wikimedia.org/wiki/File:Wolfson_College,_Cambridge_(1).jpg
// https://www.wolfson.cam.ac.uk/about/our-history
// Measured: ridge 8.5 m, roof edge 2.7 m, side room 4.3 m. Environment Agency lidar, 2019.
// Estimated: the east end, the north side as the south, and the side room.
const tile = seen('plain:#745343'),
  brick = seen('gault:#b08a66'),
  red = 'enamel:#8c1c22',
  dark = 'matte:#26282a',
  white = '#ece7d6'

/**
 * Roof over a rectangle with its ridge along Z. Both ends are hipped up to a small gable.
 * Heights are the edge, the foot of the gable and the ridge.
 */
function gablet(
  k: Kit,
  [x, X, z, Z]: [number, number, number, number],
  [low, mid, top]: [number, number, number]
) {
  const half = (X - x) / 2,
    c = (x + X) / 2,
    slope = (top - low) / half,
    run = (mid - low) / slope,
    wide = half - run
  const p = (u: number, y: number, v: number): P3 => [u, y, v]
  for (const s of [-1, 1]) {
    const [e, end] = [c + s * half, s > 0]
    // Long slope, below and above the foot of the gables
    const lower = [p(e, low, Z), p(e, low, z), p(c + s * wide, mid, z + run), p(c + s * wide, mid, Z - run)]
    sheet(k, end ? lower : [lower[1], lower[0], lower[3], lower[2]], tile)
    const upper = [
      p(c + s * wide, mid, Z - run),
      p(c + s * wide, mid, z + run),
      p(c, top, z + run),
      p(c, top, Z - run),
    ]
    sheet(k, end ? upper : [upper[1], upper[0], upper[3], upper[2]], tile)
    // Hip and gable at one end
    const edge = end ? Z : z,
      foot = edge - s * run
    const hip = [p(c - half, low, edge), p(c + half, low, edge), p(c + wide, mid, foot), p(c - wide, mid, foot)]
    sheet(k, end ? hip : [hip[1], hip[0], hip[3], hip[2]], tile)
    k.at(c, 0, foot + s * 0.05, end ? 0 : Math.PI, () => {
      sheet(k, [p(-wide, mid, 0), p(wide, mid, 0), p(0, top + 0.05, 0)], dark)
      const q = 0.62
      sheet(
        k,
        [
          p(-wide * q, mid + 0.28, 0.02),
          p(wide * q, mid + 0.28, 0.02),
          p(0, mid + 0.28 + (top - mid) * q, 0.02),
        ],
        white
      )
    })
    k.box(e, low - 0.02, (z + Z) / 2, 0.14, 0.2, Z - z + 0.1, dark)
    k.box(c, low - 0.02, edge, X - x, 0.2, 0.14, dark)
  }
  deck(k, rect(x, X, z, Z), low - 0.05, white, true)
  k.rod(c, top + 0.02, z + run, c, top + 0.02, Z - run, 0.1, tile, 6)
}

/** Red framed glass with square lights. */
function screen(k: Kit, x: number, X: number, y: number, Y: number, z = 0) {
  const n = Math.max(1, Math.round((X - x) / 0.75)),
    rows = Math.round((Y - y) / 0.6)
  k.box((x + X) / 2, (y + Y) / 2, z + 0.02, X - x, Y - y, 0.03, glass)
  for (let i = 0; i <= n; i++) {
    const wide = i % 2 ? 0.05 : 0.1
    k.box(x + ((X - x) * i) / n, (y + Y) / 2, z + 0.05, wide, Y - y, 0.07, red)
  }
  for (let j = 0; j <= rows; j++)
    k.box((x + X) / 2, y + ((Y - y) * j) / rows, z + 0.045, X - x, 0.055, 0.06, red)
}

const model: BuildingDetail = {
  id: 'w24620646',
  name: 'Lee Seng Tee Hall',
  aliases: ['Lee Hall, Wolfson College'],
  view: [-1069, 573.5, -1059.6, 571.2, 3],
  wall: brick,
  roof: tile,
  eaves: 2.7,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    from(k, site.points[6], site.points[7], (w) => {
      const long = 30.3,
        c = w / 2
      gablet(k, [0, w, -long, 0], [2.75, 6.2, 8.5])
      // Walls under the roof
      const [l, r, near, far] = [1.8, w - 1.8, -1.7, -long + 1.7]
      const end = (d: number, door: boolean) => {
        const m = d / 2
        for (const s of [-1, 1]) screen(k, m + s * 3.5 - 1.3, m + s * 3.5 + 1.3, 2.05, 2.7)
        screen(k, m - 2.15, m + 2.15, 0.05, 2.15, 0.06)
        for (const s of [-1, 1]) k.box(m + s * 2.25, 1.35, 0.22, 0.28, 2.8, 0.44, red)
        k.box(m, 2.46, 0.24, 4.8, 0.56, 0.42, red)
        if (!door) return
        for (const s of [-1, 1]) {
          k.box(m + s * 0.72, 1.08, 0.13, 0.13, 2.1, 0.07, red)
          k.box(m + s * 0.07, 1.08, 0.13, 0.11, 2.1, 0.07, red)
          k.cyl(m + s * 2.15, 2.46, 0.47, 0.13, 0.13, 0.03, white, 10, Math.PI / 2)
        }
        k.sign(m, 2.47, 0.46, 3.1, 0.3, 'LEE SENG TEE HALL', '#8c1c22', '#d8bd78', 0, {
          border: false,
          tracking: 0.08,
        })
      }
      const flank = (d: number) => {
        const n = 6,
          bay = (d - 3.2) / n
        for (let i = 0; i < n; i++) screen(k, 1.6 + i * bay + 0.08, 1.6 + (i + 1) * bay - 0.08, 0.08, 2.65)
      }
      shell(k, rect(l, r, far, near), [-0.35, 3.6], brick, [
        (d) => end(d, true),
        flank,
        (d) => end(d, false),
        flank,
      ])
      // Posts at the edge of the roof
      for (const x of [0.25, w - 0.25]) {
        for (let i = 0; i <= 7; i++) {
          const z = -0.3 - (i * (long - 0.6)) / 7
          if (x > c && i > 0 && i < 3) continue
          k.box(x, 1.25, z, 0.24, 2.9, 0.24, red)
        }
      }
      for (const z of [-0.3, -long + 0.3]) for (const x of [4, w - 4]) k.box(x, 1.25, z, 0.2, 2.9, 0.2, red)
      // White lions and pots either side of the doors
      for (const x of [3.1, w - 3.1]) {
        k.box(x, 0.2, -0.95, 0.72, 0.5, 0.95, '#cfcac0')
        lion(k, x, 0.45, -0.95, '#ece8df', 0.95)
      }
      // Side room to the south, with a small roof of the same form
      const [a, b] = [-10.25, -3.45]
      const room: Vec2[] = rect(w + 0.3, w + 4.9, a + 0.5, b - 0.5)
      shell(k, rect(w - 1.6, room[1][0], a + 0.5, b - 0.5), [-0.35, 2.8], brick, [
        (d) => screen(k, d - 2.6, d - 0.7, 0.9, 2.4),
        (d) => screen(k, d / 2 - 1.5, d / 2 + 1.5, 0.08, 2.4),
        (d) => screen(k, 0.7, 2.6, 0.9, 2.4),
        null,
      ])
      k.at(w + 1.8, 0, (a + b) / 2, Math.PI / 2, () => gablet(k, [-3.4, 3.4, -3.4, 3.4], [2.65, 3.7, 4.6]))
    })
    return true
  },
}
export default model
