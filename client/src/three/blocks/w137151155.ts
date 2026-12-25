import type { Vec2 } from '../../geo'
import { sheet, type P3 } from '../regional/placeParts'
import { fronted, wall } from '../regional/regentShopParts'
import { band, front, ink, spread, stacks, volume, type Floor } from '../regional/regentTerraceParts'
import type { BuildingDetail } from './types'

// Grain & Hop Store, a pub between Regent Street and Regent Terrace. The brick works of the
// early 20th century was built for the scale makers Avery and became a pub in 1996.
// Outline: OpenStreetMap. Heights: Environment Agency 1 m lidar, 11 December 2019.
// Front to the Terrace: cambridge2000.com P4060476, April 2000. Use and history: Historic
// Core Appraisal, Regent Terrace, 2016. Trading name: pub and review pages of 2026,
// https://www.greeneking.co.uk/pubs/cambridgeshire/grain-and-hop-store
// Estimated: every side away from the Terrace, and the present colours and signs.
const brick = 'stock:#8f8a7e',
  tiles = 'plain:#6b5648',
  frame = '#39464c'
const block: BuildingDetail = {
  id: 'w137151155',
  name: 'Grain & Hop Store',
  view: [638.6, 360, 630, 368.4, 4],
  eaves: 7.2,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 9) return false
    fronted(k, site, 6, (r, foot, lift) => {
      const eaves = 7.2,
        split = 4.9,
        w = r[7][0]
      const xs = spread(8, 0.5, w - split - 0.4),
        a: Vec2 = [split, 0]
      const door = xs[4],
        low = xs.filter((x) => x !== door)
      const bays: Floor[] = [
        {
          at: low,
          w: 2,
          sill: 0.85,
          head: 2.4,
          look: [4, 2],
          frame,
          over: 'flat',
          stone: 'stock:#a7a193',
          ledge: 'stone:#a8a296',
        },
        {
          at: xs,
          w: 1.75,
          sill: 3.8,
          head: 6.5,
          look: [4, 4],
          frame,
          over: 'arch',
          stone: 'stock:#a7a193',
          ledge: 'stone:#a8a296',
        },
      ]
      front(k, a, r[7], [foot, eaves], brick, {
        lift,
        floors: bays,
        doors: [{ x: door, w: 1.3, paint: ink, head: 2.4, deep: 0.35 }],
        trim: (l) => {
          // Brick piers between the bays
          for (let i = 0; i <= 8; i++)
            k.box(
              Math.min(l - 0.25, 0.5 + (i * (l - 0.9)) / 8),
              (foot + eaves - 0.3) / 2,
              0.09,
              0.5,
              eaves - 0.3 - foot,
              0.2,
              brick
            )
          band(k, l, eaves - 0.15, 0.3, 0.24, brick)
          band(k, l, eaves + 0.02, 0.12, 0.42, ink)
          for (const x of [xs[1], xs[6]])
            k.sign(x, 3.12, 0.22, 4.4, 0.52, 'GRAIN & HOP STORE', '#1f2d2b', '#e2c98a')
          k.box(xs[1] + 1.65, 3.05, 0.1, 6.4, 0.66, 0.2, '#1f2d2b')
          k.box(xs[6] - 1.65, 3.05, 0.1, 6.4, 0.66, 0.2, '#1f2d2b')
        },
      })
      front(k, r[6], a, [foot, 5.9], brick, {
        lift,
        floors: [
          {
            at: [2.4],
            w: 1.7,
            sill: 3.4,
            head: 4.8,
            look: [4, 2],
            frame,
            over: 'splay',
            stone: 'stock:#a7a193',
          },
        ],
        doors: [{ x: 3.3, w: 1.1, paint: ink, head: 2.3, light: false }],
        trim: (l) => band(k, l, 5.9, 0.12, 0.36, ink),
      })
      // Side and rear walls
      const plain = (p: Vec2, q: Vec2, top: number) => {
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          n = Math.floor(l / 3.4)
        front(k, p, q, [foot, top], brick, {
          floors:
            l > 4
              ? [
                  { at: spread(n, 0, l), w: 1.4, sill: 1, head: 2.5, look: [3, 2], frame },
                  ...(top > 7
                    ? [{ at: spread(n, 0, l), w: 1.4, sill: 3.9, head: 6.1, look: [3, 3] as Vec2, frame }]
                    : []),
                ]
              : [],
        })
      }
      plain(r[7], r[8], eaves)
      plain(r[8], r[0], eaves)
      plain(r[0], r[1], eaves)
      plain(r[1], r[2], eaves)
      plain(r[2], r[3], 5.4)
      plain(r[3], r[4], 5.4)
      plain(r[4], r[5], 5.4)
      wall(k, r[5], r[6], [foot, 5.9], brick)
      // Tiled roofs, hipped at both ends
      const hip = (c: [Vec2, Vec2, Vec2, Vec2], low: number, ridge: number, [l, e]: Vec2) => {
        const over = 0.35,
          [p, q, s, t] = c
        const out: P3[] = [
          [p[0] - over, low, p[1] + over],
          [q[0] + over, low, q[1] + over],
          [s[0] + over, low, s[1] - over],
          [t[0] - over, low, t[1] - over],
        ]
        const m = (u: Vec2, v: Vec2): Vec2 => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]
        const [f, g] = [m(p, t), m(q, s)]
        const A: P3 = [f[0] + l, ridge, f[1]],
          B: P3 = [g[0] - e, ridge, g[1]]
        sheet(k, [out[0], out[1], B, A], tiles)
        sheet(k, [out[2], out[3], A, B], tiles)
        sheet(k, [out[1], out[2], B], tiles)
        sheet(k, [out[3], out[0], A], tiles)
        k.rod(...A, ...B, 0.09, tiles, 6)
      }
      hip([a, r[7], [w + 2.2, -9.2], [split, -10]], eaves + 0.05, 9.6, [4.6, 4.6])
      hip([[r[1][0], -7], r[7], r[8], r[0]], eaves + 0.05, 8.7, [2, 2.4])
      hip([r[6], a, [split, -10.2], [0.8, -10.2]], 5.9, 8.2, [2, 0])
      wall(k, [split, -10], a, [5.6, eaves + 0.1], brick)
      volume(k, {
        ring: [[0.8, -10.2], [7.8, -10.3], r[3], r[4]],
        low: 5.2,
        top: 5.5,
        finish: brick,
        cap: 'stone:#a8a296',
      })
      stacks(k, brick, [
        [split + 0.4, 8.6, 7.6, 10.6, 3],
        [w - 0.6, 8.2, 7.6, 10.4, 3],
      ])
    })
    return true
  },
}
export default block
