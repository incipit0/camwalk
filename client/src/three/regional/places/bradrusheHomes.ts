import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import {
  boards,
  brown,
  buff,
  door,
  dormer,
  downpipe,
  elevation,
  glazedDoors,
  lead,
  leanTo,
  light,
  onSide,
  outerStack,
  plot,
  rake,
  range,
  rooflight,
  timber,
  trellis,
  vehicle,
  type LeanTo,
  type Range,
} from '../bradrusheParts'
import { pave, shrub } from '../placeParts'
import type { Place } from '../placePainters'

// Nos 1 to 8 Bradrushe Fields and their garages, one scheme of the 1990s,
// approved in 1990: https://ihbconline.co.uk/context/65/11/
// Heights and roof shapes: Environment Agency 1 m LiDAR, December 2019.
// Nos 5 to 8 and the garages from the west: photograph on page 7 of the
// Conduit Head Road Conservation Area Appraisal, January 2024.
//   https://www.greatercambridgeplanning.org/media/hrvfkgtz/conduit-head-road-conservation-area-appraisal.pdf
// No. 3 and its garage: committee drawings for 20/03250/HFUL, November 2020.
//   https://democracy.cambridge.gov.uk/documents/b15558/2%20Dec%20Drawing%20Pack%2002nd-Dec-2020%2010.00%20Planning.pdf?T=9
// The loft works approved there are left out, because nothing shows them built.
// Estimated: every opening of Nos 1, 2 and 4, all garden fronts except No. 3,
// and the doors of Nos 5 to 7. No. 1 repeats No. 8 in reverse, as its plan does.
const slope = ({ x, z, eaves, ridge, along = 'x' }: Range) => ({
  eaves,
  slope: (ridge - eaves) / ((along === 'x' ? z[1] - z[0] : x[1] - x[0]) / 2),
})
const lantern = (k: Kit, x: number) => {
  k.box(x, 1.98, 0.08, 0.03, 0.3, 0.14, 'metal:#1f2021')
  k.box(x, 1.95, 0.17, 0.12, 0.2, 0.12, 'glass:#5e5a4e')
}
const flags = 'flags:#cbbfa9'
/** Narrow garden path. It lies just below the drives it meets. */
const path = (k: Kit, line: Vec2[], width = 1.2) =>
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = ((b[1] - a[1]) / d) * (width / 2),
      v = ((b[0] - a[0]) / d) * (width / 2)
    const e = i < line.length - 2 ? width / 2 / d : 0
    const [x, z] = [b[0] + (b[0] - a[0]) * e, b[1] + (b[1] - a[1]) * e]
    pave(
      k,
      [
        [a[0] + u, a[1] - v],
        [a[0] - u, a[1] + v],
        [x - u, z + v],
        [x + u, z - v],
      ],
      -0.034 - i * 0.004,
      flags
    )
  })
const attic = { x: 3.72, y: 6.2, w: 1.16, h: 1 }

const place: Place = {
  at: [-1822, -1172],
  reach: 40,
  paint(k) {
    // Paths and aprons from the shared drives to Nos 2 to 5 and the garages
    path(k, [
      [-1833.5, -1169.1],
      [-1847.8, -1176.8],
    ])
    path(
      k,
      [
        [-1831.8, -1190.6],
        [-1835.1, -1192.8],
      ],
      1.3
    )
    path(k, [
      [-1810.7, -1180.1],
      [-1803.8, -1190.6],
      [-1801.7, -1189.6],
    ])
    pave(
      k,
      [
        [-1815.5, -1168.3],
        [-1811.4, -1166.1],
        [-1814.7, -1163.9],
        [-1818.2, -1165.8],
      ],
      -0.034,
      'asphalt:#b1ada2'
    )
    pave(
      k,
      [
        [-1807.6, -1201.2],
        [-1804.7, -1207.6],
        [-1805.2, -1208.8],
        [-1811.9, -1206.8],
        [-1811, -1202.6],
      ],
      -0.034,
      'aggregate:#cdb998'
    )
    // The lean-to of No. 3 is smaller than its mapped outline. Fill the rest.
    const bed: [number, number, number][] = [
      [-1836.3, -1186.3, 0.8],
      [-1835.3, -1187.7, 0.65],
      [-1834.6, -1188.9, 0.75],
      [-1838.4, -1187, 0.7],
      [-1840.3, -1188.3, 0.8],
    ]
    for (const [x, z, size] of bed) shrub(k, x, z, size, size > 0.7 ? '#59753f' : '#6f8450')
  },
  homes: {
    // No. 8
    w119245411: (k, site) =>
      plot(k, site, 4, (p) => {
        const main: Range = {
          x: [6.5, 15],
          z: [-6.8, 0],
          eaves: 5.1,
          ridge: 8.3,
          front: [door(0.85), light(3.05, 3.52), light(5.7, 1.02, 3, 1.2, true)],
          right: [light(1.15, 4.1, 1, 0.8)],
          back: [light(1.1, 3.95, 3, 0.7), light(5.6, 3.95, 2, 0.7)],
        }
        const garage: Range = {
          x: [15, 19.4],
          z: [-6.6, -0.3],
          eaves: 2.6,
          ridge: 5.5,
          joined: ['left'],
          front: [vehicle(0.65, 3.3)],
          back: [light(1.4, 1.2)],
        }
        range(p, main)
        range(p, garage)
        range(p, {
          x: [-0.1, 6.5],
          z: [-16.5, -0.3],
          along: 'z',
          hips: ['front'],
          eaves: 2.7,
          ridge: 5.55,
          front: [light(0.8, 1.22), light(4, 1.22, 3)],
          left: [light(3.2, 1.6, 1, 0.58), light(9.4, 1.22)],
          right: [glazedDoors(8.4, 3.22), light(13.2, 1.22)],
          back: [light(2.4, 1.22, 3)],
        })
        leanTo(p, {
          x: [8.5, 13.2],
          z: [-8.6, -6.8],
          low: 'back',
          eaves: 2.4,
          top: 3.8,
          back: [glazedDoors(1, 2.4, 2)],
        })
        onSide(p, main, 'front', () => {
          downpipe(p, 8.06, main.eaves)
          trellis(k, 2.45)
          lantern(k, 7.75)
        })
        k.at(-0.1, 0, -0.3, 0, () => {
          trellis(k, 6.2)
          lantern(k, 3.3)
        })
        onSide(p, main, 'right', () => {
          for (const x of [0, 6.8]) rake(k, [x, 2.5], [3.45, 5.64], { z: 0.02, h: 0.24, d: 0.05, finish: lead })
        })
      }),

    // No. 7
    w119245433: (k, site) =>
      plot(k, site, 8, (p) => {
        const main: Range = {
          x: [0, 14.3],
          z: [-7.05, 0],
          eaves: 4.9,
          ridge: 8.2,
          brick: brown,
          front: [
            light(0.65, 3.42, 1),
            light(2.65, 3.42, 1),
            light(4.2, 1.75),
            door(6.3),
            light(6.9, 3.42),
            light(9.6, 1.05, 3, 1.15),
            light(11.4, 3.42),
          ],
          right: [light(2.2, 1.21, 1, 1), light(3.4, 3.42)],
          back: [light(1.6, 3.42, 3), light(6.2, 3.42), light(10.6, 3.42, 3), light(1.8, 1.05, 3)],
          left: [light(4.6, 1.21, 1, 1)],
        }
        range(p, main)
        onSide(p, main, 'front', () => {
          downpipe(p, 13.9, main.eaves)
          k.rod(5.2, 7.2, -2.7, 5.2, 8.15, -2.7, 0.055, 'metal:#d9d5ca', 8)
        })
        // Low garden room, glazed to the south and east.
        const glazedWall = (w: number) => [{ ...glazedDoors(0.25, w - 0.5, Math.round(w / 0.9)), head: 2.12 }]
        for (const [x, z] of [
          [
            [5.05, 8.65],
            [-11.35, -7.05],
          ],
          [
            [3.2, 5.05],
            [-10.2, -7.05],
          ],
        ] as [Vec2, Vec2][]) {
          for (const side of ['left', 'back', 'right'] as const)
            onSide(p, { x, z }, side, (w) =>
              elevation(
                p,
                [
                  [0, p.base],
                  [w, p.base],
                  [w, 2.3],
                  [0, 2.3],
                ],
                brown,
                side === 'back' || x[0] > 5 ? glazedWall(w) : []
              )
            )
          const [cx, cz, w, d] = [(x[0] + x[1]) / 2, (z[0] + z[1]) / 2, x[1] - x[0], z[1] - z[0]]
          k.box(cx, 2.36, cz, w + 0.24, 0.16, d + 0.24, x[0] > 5 ? lead : 'metal:#979ca0')
        }
      }),

    // No. 6. Its boarded gable closes the view up the road.
    w119245513: (k, site) =>
      plot(k, site, 3, (p) => {
        const main: Range = {
          x: [1.9, 13.6],
          z: [-8.6, 0],
          eaves: 5.1,
          ridge: 9.2,
          brick: brown,
          front: [
            light(0.9, 3.5, 1),
            light(3.3, 3.5, 3),
            light(3.1, 1.05, 3),
            light(8.2, 3.5),
            light(8.6, 1.21, 1, 1),
          ],
          right: [{ ...light(attic.x, attic.y, 2, attic.h), sill: false }],
          back: [light(5, 3.5), light(8.4, 3.5, 3), glazedDoors(5.4, 3.22)],
        }
        const { eaves, ridge } = main
        range(p, main)
        onSide(p, main, 'right', (w) => {
          const half = w / 2
          boards(
            k,
            2.6,
            ridge - 0.1,
            0.18,
            timber,
            (y) => {
              const inset = Math.max(0.01, ((y - eaves) / (ridge - eaves)) * half)
              return [inset, w - inset]
            },
            attic
          )
          k.box(half, 5.3, 0.1, 0.18, 0.14, 0.16, '#d9d6cc')
          k.box(half, 2.58, 0.03, w, 0.05, 0.08, lead)
        })
        leanTo(p, {
          x: [0, 1.9],
          z: [-8.5, -0.1],
          low: 'left',
          eaves: 2.9,
          top: 4.6,
          brick: brown,
          left: [light(1.2, 1.05, 3), glazedDoors(4.4, 2.4, 2)],
        })
        leanTo(p, {
          x: [9.8, 13.6],
          z: [-10.9, -8.6],
          low: 'back',
          eaves: 2.7,
          top: 4.6,
          brick: brown,
          right: [door(0.4, '#33402f', 0.4)],
          back: [light(1.3, 1.05)],
        })
      }),

    // No. 5
    w119245519: (k, site) =>
      plot(k, site, 6, (p) => {
        const main: Range = {
          x: [0, 14.7],
          z: [-7.3, 0],
          eaves: 4.85,
          ridge: 8.2,
          front: [
            light(1.1, 3.4),
            light(1.3, 1.05, 3),
            light(4.7, 3.7, 1, 0.58),
            door(5.4, '#4a3226'),
            light(7.4, 1.21, 1, 1),
            light(8.6, 3.4, 3),
            light(9.2, 1.05, 3),
            light(12.4, 3.4, 1),
          ],
          right: [light(1.4, 1.21, 1, 1)],
          back: [light(2.6, 3.52), light(10.4, 4.15, 2, 0.5)],
          left: [light(2.8, 3.4), light(4.6, 1.05)],
        }
        range(p, main)
        onSide(p, main, 'front', () => {
          for (const x of [5.6, 9.7, 11.1]) rooflight(k, x, 2, slope(main))
          downpipe(p, 14.35, main.eaves)
        })
        onSide(p, main, 'right', () => outerStack(p, 5.4, 8.75))
        const garden: LeanTo = {
          x: [0.8, 8.7],
          z: [-9.8, -7.3],
          low: 'back',
          eaves: 2.45,
          top: 4.05,
          back: [glazedDoors(0.9, 3.22), light(5.4, 1.05, 3)],
        }
        leanTo(p, garden)
        leanTo(p, {
          x: [8.7, 12.7],
          z: [-8.65, -7.3],
          low: 'back',
          eaves: 2.4,
          top: 3.3,
          ends: ['verge', 'wall'],
          back: [light(1.1, 1.05, 3)],
        })
      }),

    // Pair of garages beside the turning head
    w119245429: (k, site) =>
      plot(k, site, 1, (p) => {
        const pair: Range = {
          x: [0, 11],
          z: [-5.6, 0],
          eaves: 2.6,
          ridge: 5.1,
          back: [vehicle(6.15, 4.2)],
          right: [vehicle(0.65, 4.3)],
          front: [light(1.6, 1.3), light(8.4, 1.3)],
        }
        range(p, pair)
        onSide(p, pair, 'back', () => {
          dormer(k, 7, 1.25, 0.85, 0.7, slope(pair))
          k.box(10.65, 2.28, 0.08, 0.16, 0.16, 0.14, '#e4e1d8')
          // Climbers trained on the left half, bare in the photograph
          for (const x of [1.3, 3.1, 4.9])
            for (let i = -3; i < 4; i++) {
              const lean = i * 0.31 + Math.sin(x * 5 + i) * 0.12,
                size = 1.8 - Math.abs(i) * 0.12 + Math.sin(x + i * 2) * 0.2
              for (const [from, to, turn] of [
                [0, 1, 0],
                [0.45, 0.8, 0.6],
                [0.6, 0.95, -0.55],
              ]) {
                const run = (to - from) * size,
                  u = x + Math.sin(lean) * from * size + (Math.sin(lean + turn) * run) / 2,
                  v = Math.cos(lean) * from * size + (Math.cos(lean + turn) * run) / 2
                k.box(u, v, 0.05, 0.026, run, 0.026, '#6b5847', 0, 0, -lean - turn)
              }
            }
          downpipe(p, 0.2, pair.eaves)
        })
      }),

    // No. 1, the reverse of No. 8 without its garage
    w176206701: (k, site) =>
      plot(k, site, 2, (p) => {
        const brick = 'stock:#e9c898'
        const main: Range = {
          x: [0, 8.1],
          z: [-7.2, 0],
          eaves: 5.1,
          ridge: 8.35,
          brick,
          front: [light(0.65, 1.02, 3, 1.2, true), light(3.9, 3.52), door(5.95, '#2f3a34')],
          left: [light(1.2, 1.21, 1, 1), light(2.5, 3.52), light(4.4, 1.21)],
          back: [light(3.6, 3.52, 3), glazedDoors(3.4, 3.22)],
        }
        range(p, main)
        range(p, {
          x: [8.1, 14.3],
          z: [-20.3, -0.3],
          along: 'z',
          hips: ['front', 'back'],
          eaves: 2.7,
          ridge: 5.5,
          brick,
          front: [light(0.6, 1.22, 3), light(4.3, 1.22)],
          right: [light(2.2, 1.22), light(6.4, 1.6, 1, 0.58), door(8.6, timber, 0.3), light(13.4, 1.22, 3)],
          left: [light(1.4, 1.22, 3), glazedDoors(5.2, 3.22), light(10.4, 1.22)],
          back: [light(2.2, 1.22, 3)],
        })
        onSide(p, main, 'front', () => {
          downpipe(p, 0.42, main.eaves)
          trellis(k, 5.65)
          lantern(k, 2.7)
        })
      }),

    // No. 2 and the pair of garages at the roadside
    w176206702: (k, site) =>
      plot(k, site, 3, (p) => {
        const pair: Range = {
          x: [0, 11.9],
          z: [-6.7, 0],
          eaves: 2.55,
          ridge: 5,
          brick: 'stock:#eac691',
          back: [vehicle(0.85, 4.2), vehicle(6.85, 4.2)],
          front: [light(2.4, 1.3), light(8.2, 1.3)],
        }
        const main: Range = {
          x: [16.1, 24],
          z: [-4, 7.2],
          along: 'z',
          eaves: 5,
          ridge: 8.6,
          left: [
            door(4.7, '#51302a'),
            light(6.7, 1.05, 3),
            light(4.6, 3.45, 1),
            light(6.9, 3.45, 3),
            light(9.6, 1.21, 1, 1),
          ],
          front: [light(1.2, 3.45), light(4.8, 3.45), glazedDoors(2.2, 3.22)],
          back: [light(1.2, 1.05, 3), light(3.4, 3.45), light(5.6, 1.21, 1, 1)],
          right: [light(1.2, 3.45), light(4.4, 1.05, 3), light(5, 3.7, 1, 0.58), light(7.8, 3.45, 3)],
        }
        range(p, pair)
        range(p, main)
        range(p, {
          x: [11.9, 16.1],
          z: [-3.9, -0.3],
          eaves: 2.35,
          ridge: 3.8,
          joined: ['left', 'right'],
          front: [light(1.6, 1.05)],
          back: [light(0.8, 1.21, 1, 0.9), door(2, timber, 0.3)],
        })
        onSide(p, pair, 'back', () => {
          downpipe(p, 11.55, pair.eaves)
          lantern(k, 5.95)
        })
        onSide(p, main, 'left', () => downpipe(p, 10.8, main.eaves))
      }),

    // No. 3, its own garage and car port
    w176206715: (k, site) =>
      plot(k, site, 5, (p) => {
        const main: Range = {
          x: [0, 10.5],
          z: [-8.1, 0],
          eaves: 4.97,
          ridge: 8.94,
          front: [light(1.93, 3.54), light(3.99, 2.29), light(2.59, 1.21, 1, 1), light(5.88, 1.21, 1, 1)],
          left: [door(3.24), light(5.6, 1.03, 2, 1.16), light(3.3, 3.52)],
          right: [light(1.21, 3.52, 3), light(4.82, 3.52, 3), glazedDoors(3.34, 3.22)],
          back: [{ ...light(5, 4.07, 1, 0.58), w: 0.28 }, light(5.55, 4.07, 1, 0.58)],
        }
        range(p, main)
        leanTo(p, {
          x: [-2, 5.8],
          z: [-10.1, -8.1],
          low: 'back',
          eaves: 2.35,
          top: 4.4,
          ends: ['hip', 'corner'],
        })
        leanTo(p, {
          x: [-2, 0],
          z: [-10.1, -4.95],
          low: 'left',
          eaves: 2.35,
          top: 4.4,
          ends: ['corner', 'verge'],
          left: [light(0.72, 1.21, 1, 0.98), light(2.68, 1.21, 3, 0.98)],
        })
        onSide(p, main, 'front', () => outerStack(p, 7.55, 9.05))
        onSide(p, main, 'left', () => downpipe(p, 7.85, main.eaves))
        range(p, {
          x: [9.3, 15.1],
          z: [-16.45, -11.25],
          eaves: 2.25,
          ridge: 4.9,
          left: [vehicle(0.45, 4.3)],
          front: [{ ...vehicle(2.4, 0.95), depth: 0.08 }],
        })
        // Flat car port in front of the garage door
        k.box(7.4, 2.4, -13.4, 3.8, 0.2, 4.1, timber)
        k.box(7.4, 2.52, -13.4, 3.7, 0.05, 4, 'matte:#6f6e69')
        for (const z of [-15.2, -11.6]) k.box(5.8, (2.3 + p.base) / 2, z, 0.12, 2.3 - p.base, 0.12, timber)
      }),

    // No. 4, at the end of the private drive
    w176206710: (k, site) =>
      plot(k, site, 4, (p) => {
        const brick = 'stock:#eecb9f'
        const main: Range = {
          x: [0, 14.6],
          z: [-7.5, 0],
          eaves: 4.8,
          ridge: 7.95,
          brick,
          back: [
            light(1.3, 3.35),
            light(1.1, 1.05, 3),
            light(4.6, 3.6, 1, 0.58),
            light(5.2, 1.21, 1, 1),
            light(7.4, 3.35, 3),
            light(7.8, 1.05, 3),
            light(11.6, 3.35),
          ],
          front: [
            light(1.4, 3.35, 3),
            glazedDoors(1.2, 3.22),
            light(6.6, 3.35),
            light(6.2, 1.05, 3),
            light(10.8, 3.35, 3),
          ],
          right: [light(2, 3.35), light(4.4, 1.05)],
          left: [light(4.9, 3.6, 1, 0.58)],
        }
        range(p, main)
        range(p, {
          x: [-7.4, -1.5],
          z: [-9, 1.7],
          along: 'z',
          eaves: 2.7,
          ridge: 5,
          brick,
          back: [vehicle(0.8, 4.3)],
          front: [light(1.9, 1.05, 3)],
          left: [light(1.8, 1.21, 1, 1), light(5.6, 1.05), light(8.4, 1.21, 1, 1)],
        })
        range(p, {
          x: [-1.5, 0],
          z: [-8.8, -4.6],
          eaves: 2.75,
          ridge: 4.75,
          joined: ['left'],
          brick,
          back: [door(0.12, '#39443c', 0.4)],
        })
        leanTo(p, {
          x: [-1.5, 0],
          z: [-4.6, -2.6],
          low: 'front',
          eaves: 2.5,
          top: 3.4,
          ends: ['wall', 'wall'],
          brick,
        })
        onSide(p, main, 'back', () => downpipe(p, 0.35, main.eaves))
      }),
  },
}
export default place
