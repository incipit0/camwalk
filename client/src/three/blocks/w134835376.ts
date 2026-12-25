import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  barge,
  casement,
  door,
  gableWall,
  iron,
  leaf,
  lintel,
  sash,
  wall,
  type Part,
} from '../regional/mawsonJoinery'
import { pipe, plain, plot, range, stack } from '../regional/mawsonTerraces'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The former corner shop at Felton Street, 41 Mawson Road. The May 2020
// views show a tall gabled house, a blue shopfront turning the corner and a
// lower tiled wing. The photographs put the tall part at about 6 by 6.6 m,
// so the last bay of the mapped terrace is a separate low cottage. Shop use
// is unknown and the fascia stays blank. The rear is an estimate.
// https://capturingcambridge.org/petersfield/mawson-road/39-mawson-road/
// https://capturingcambridge.org/petersfield/felton-street/
const brick = 'stock:#dfd3ae',
  band = 'stock:#c79a80',
  board = '#dedcd4',
  blue = '#3b7f99',
  deep = '#2d6880',
  black = '#34363a',
  tile = 'slate:#94776a'
const cap = lintel(0.27, 0.06, 0.08, '#e3dfd2')
const eaves = 6.3,
  rise = 3.65

function dormer(k: Kit, x: number, h: number) {
  const half = 0.62,
    foot = h + 0.72,
    top = foot + 1.35,
    rise = 0.95,
    front = -0.62,
    slope = 3.65 / 3.3
  // The cheeks run back to where the main roof meets their top.
  const back = (y: number) => -(y - h) / slope
  k.at(x, 0, front, 0, () => {
    wall(k, 2 * half, foot, top, brick, [sash(0, foot + 0.2, 0.68, 1.02, { depth: 0.07, sill: '#e3dfd2' })])
    k.tri([-half, top, 0], [half, top, 0], [0, top + rise, 0], brick)
    barge(k, 2 * half, top, rise, board, 0.17, 0.14)
    k.box(0, top + rise + 0.1, 0.12, 0.07, 0.34, 0.07, black)
  })
  for (const s of [-1, 1]) {
    const u = x + s * half
    const [p, q] = s > 0 ? [front, back(top)] : [back(top), front]
    const low = (z: number) => h - slope * z - 0.02
    k.tri([u, low(p), p], [u, low(q), q], [u, top, q], 'slate:#6d5e57')
    k.tri([u, low(p), p], [u, top, q], [u, top, p], 'slate:#6d5e57')
    const e = x + s * (half + 0.18),
      fall = top - 0.18 * (rise / half),
      z = front + 0.2
    const ridge = top + rise
    const eave: [number, number, number][] = [
      [e, fall, z],
      [e, fall, back(fall) - 0.05],
    ]
    const peak: [number, number, number][] = [
      [x, ridge, z],
      [x, ridge, back(ridge) - 0.05],
    ]
    const uv = [0, back(fall), back(ridge)]
    if (s > 0) {
      k.tri(eave[0], eave[1], peak[1], tile, [
        [0, 0],
        [-uv[1], 0],
        [-uv[2], 1.3],
      ])
      k.tri(eave[0], peak[1], peak[0], tile, [
        [0, 0],
        [-uv[2], 1.3],
        [0, 1.3],
      ])
    } else {
      k.tri(eave[1], eave[0], peak[0], tile, [
        [-uv[1], 0],
        [0, 0],
        [0, 1.3],
      ])
      k.tri(eave[1], peak[0], peak[1], tile, [
        [-uv[1], 0],
        [0, 1.3],
        [-uv[2], 1.3],
      ])
    }
  }
  k.rod(x, top + rise, front + 0.2, x, top + rise, back(top + rise) - 0.05, 0.06, '#7a5a4c', 6)
}

const plateStyle = {
  font: 'Arial,sans-serif',
  weight: 700,
  height: 0.62,
  border: true,
  pixelsPerMetre: 420,
}

export default {
  id: 'w134835376',
  name: '41 Mawson Road',
  view: [1216.6, 503.6, 1218.4, 514.6, 3.6],
  mass(k, site) {
    const p = site.points
    const at = plot(p[4], p[5])
    const width = 6,
      back = 6.6
    const corner = at(0, 0),
      rear = at(0, back)
    const party = at(width, 0),
      yard = at(width, back)
    range(k, site, {
      plan: [corner, party, yard, rear],
      eaves,
      rise,
      wall: brick,
      roof: tile,
      ridgeTile: '#8a5e4d',
      verge: board,
      over: 0.22,
      attic: 'left',
      front(w, base, h) {
        const parts: Part[] = [
          sash(-0.82, 3.98, 0.78, 1.72, { head: cap, bars: 1 }),
          sash(0.62, 3.98, 0.78, 1.72, { head: cap, bars: 1 }),
        ]
        wall(k, w, base, h, brick, parts, '#d9d3c4')
        for (const y of [3.72, 6.02]) k.box(0, y, 0.004, w, 0.075, 0.03, band)
        for (let i = 0; i < 14; i++)
          k.box((i / 13 - 0.5) * (w - 0.2), h - 0.2, 0.08, 0.08, 0.13, 0.2, '#4a4641')
        // Painted window box below the pair.
        k.box(-0.1, 3.9, 0.17, 2.3, 0.16, 0.18, '#5a4a3f')
        // Blue timber front on two pilasters, with four tall panes.
        const l = -w / 2 + 0.55,
          r = 2.2,
          mid = (l + r) / 2,
          out = 0.2
        k.box(mid, (0.66 + base) / 2, out / 2, r - l, 0.66 - base, out, blue)
        k.box(mid, 0.7, out / 2 + 0.05, r - l - 0.2, 0.09, out + 0.12, deep)
        for (const x of [l + 0.17, r - 0.17]) {
          k.box(x, 1.72, out / 2, 0.34, 2.36, out, blue)
          k.box(x, 1.76, out + 0.006, 0.22, 1.7, 0.012, deep)
          k.box(x, 2.8, out / 2 + 0.03, 0.38, 0.1, out + 0.07, deep)
        }
        panel(k, mid, 1.82, 0.08, r - l - 0.66, 2.2, 'glass:#6b777b', 0.95, 0.7)
        const span = r - l - 0.68
        for (let i = 0; i <= 4; i++)
          k.box(mid + span * (i / 4 - 0.5), 1.82, 0.12, i % 4 ? 0.045 : 0.09, 2.2, 0.09, blue)
        k.box(mid, 1.86, 0.115, span, 0.045, 0.06, blue)
        k.box(mid, 2.88, 0.12, span, 0.1, 0.1, blue)
        k.sign(-1.95, 4.12, 0.02, 0.92, 0.17, 'MAWSON ROAD', '#f1f0ea', '#202224', 0, plateStyle)
        fascia(k, -w / 2 - 0.24, r + 0.12)
        dormer(k, 0.36, h)
        pipe(k, w / 2 - 0.08, base, h)
        k.at(1.15, 0, -back / 2, 0, () => {
          k.box(0, 9.9, 0, 1.6, 2.7, 0.62, brick)
          k.box(0, 10.98, 0, 1.72, 0.13, 0.74, brick)
          k.box(0, 11.13, 0, 1.8, 0.16, 0.82, brick)
          for (let i = 0; i < 5; i++) {
            const x = (i - 2) * 0.3
            k.cyl(x, 11.44, 0, 0.1, 0.13, 0.46, '#c9ad84', 9)
            k.cyl(x, 11.67, 0, 0.13, 0.13, 0.06, '#c9ad84', 9)
          }
        })
      },
      left(w, base, h, grade) {
        const floor = grade(-0.92)
        gableWall(
          k,
          w,
          base,
          h,
          rise,
          brick,
          [
            sash(0.05, 6.68, 0.8, 1.4, { head: cap }),
            sash(1.5, 3.95, 0.74, 1.68, { head: cap }),
            sash(-2.72, 2.72, 0.7, 1.8, { head: cap }),
            door(-0.92, 0.82, 2.72, floor, base, deep, { head: cap, frame: '#c3bdb0' }),
            sash(1.12, 0.9, 0.86, 1.55, { head: cap, paint: '#d5cfc1' }),
          ],
          '#c9c1af'
        )
        for (const [y, a, b] of [
          [2.56, -w / 2, -1.6],
          [3.72, -2.2, w / 2],
          [5.4, -w / 2, 0.9],
          [6.32, -w / 2, w / 2],
          [8.05, -1.4, -0.6],
        ])
          k.box((a + b) / 2, y, 0.004, b - a, 0.075, 0.03, band)
        barge(k, w, h, rise, board, 0.2, 0.2)
        // Boarded shop door on the return, in line with the fascia.
        const x = w / 2 - 0.86
        k.box(x, 1.44, 0.03, 0.98, 2.88, 0.07, blue)
        leaf(k, x, grade(x) + 0.05, 0.05, 0.9, 2.7, blue, 'board')
        k.box(x, 0.02, 0.12, 1.15, 0.16, 0.3, 'stone:#aca395')
        fascia(k, 0.36, w / 2 + 0.24)
        k.sign(2.22, 3.79, 0.03, 1.02, 0.17, 'FELTON STREET', '#f1f0ea', '#202224', 0, plateStyle)
        // Worn red and white paint from an old wall sign, without words.
        k.box(2.52, 4.42, 0.006, 1.3, 0.34, 0.012, 'paintedStock:#cf9c90')
        k.box(2.52, 4.67, 0.006, 1.3, 0.16, 0.012, 'paintedStock:#efe9dc')
      },
      back: plain(k, brick, () => [sash(1.6, 4, 0.8, 1.4)]),
    })
    // Low cottage at the south end of this mapped terrace.
    range(k, site, {
      plan: [party, p[5], p[0], at(width, 8.2)],
      eaves: 5.15,
      rise: 2.4,
      wall: brick,
      join: 'left',
      front: (w, base, h, grade) => {
        const head = lintel(0.24, 0.12)
        wall(
          k,
          w,
          base,
          h,
          'stock:#cdc4a6',
          [
            sash(-0.86, 0.78, 1.1, 1.55, { head, bars: 2 }),
            sash(0.42, 3.42, 0.9, 1.4, { head: lintel(0.2, 0.12), bars: 2 }),
            door(1.35, 0.86, 2.34, grade(1.35), base, '#3d4a4c', { head }),
          ],
          '#e3dfd2'
        )
        stack(k, 0.36 - w / 2, -4.1, h + 1.6, h + 3.4, 'stock:#b3a68c', 3)
        pipe(k, w / 2 - 0.08, base, h)
      },
      back: plain(k, brick, () => [sash(0.5, 3.4, 0.85, 1.3), sash(-0.6, 0.9, 1.1, 1.3)]),
    })
    // Flat scullery in the corner between the tall house and the wing.
    range(k, site, {
      plan: [at(5.2, back), yard, at(width, 8.2), at(5.2, 8.2)],
      eaves: 2.9,
      rise: 0,
      ridge: 'flat',
      wall: brick,
      front: false,
      right: false,
      left: false,
    })
    // Tiled wing on Felton Street, with a great stack rising off the wall.
    range(k, site, {
      plan: [p[3], rear, at(5.2, back), p[2]],
      eaves: 4.55,
      rise: 1.9,
      wall: brick,
      roof: tile,
      ridgeTile: '#8a5e4d',
      right: false,
      front(w, base, h) {
        wall(k, w, base, h, brick)
        const x = -0.25
        k.box(x, 5.3, -0.34, 1.35, 1.9, 0.68, brick)
        k.box(x, 6.9, -0.34, 1.12, 1.4, 0.62, brick)
        k.box(x, 6.22, -0.34, 1.24, 0.12, 0.66, 'stock:#a89c84')
        k.box(x, 7.55, -0.34, 1.26, 0.13, 0.76, brick)
        k.box(x, 7.7, -0.34, 1.36, 0.16, 0.86, 'stock:#a89c84')
        for (const u of [-0.32, 0, 0.32]) k.cyl(x + u, 7.99, -0.34, 0.1, 0.13, 0.44, '#c9ad84', 9)
        // The dark ground of a painted wall advertisement, now illegible.
        k.box(0.9, 3.25, 0.004, 3.3, 1.85, 0.012, 'paintedStock:#77796a')
        k.box(0.9, 2.3, 0.006, 3.36, 0.06, 0.016, 'paintedStock:#6d7a72')
        k.box(w / 2 - 0.6, 2.56, 0.004, 1.2, 0.075, 0.03, band)
        k.box(1.9, 2.72, 0.07, 0.17, 0.2, 0.14, iron)
        for (let i = 0; i < 16; i++)
          k.box((i / 15 - 0.5) * (w - 0.3), h - 0.19, 0.06, 0.07, 0.11, 0.16, '#4a4641')
      },
      left: plain(k, brick, () => [casement(-0.6, 1, 1.2, 1.2, 2, 0), casement(1.1, 1, 0.9, 1.2, 1, 0)]),
      back: plain(k, brick, () => [casement(0, 1, 1.4, 1.2, 2, 0)]),
    })
    return true
  },
} satisfies BuildingDetail

/** Blank blue fascia between two points on one face of the corner. */
function fascia(k: Kit, a: number, b: number) {
  const x = (a + b) / 2,
    w = b - a
  k.box(x, 3.18, 0.11, w, 0.46, 0.26, blue)
  k.box(x, 3.18, 0.245, w - 0.02, 0.3, 0.012, deep)
  k.box(x, 3.46, 0.15, w + 0.06, 0.12, 0.38, blue)
  k.box(x, 3.545, 0.14, w + 0.08, 0.05, 0.42, 'metal:#6d747b')
}
