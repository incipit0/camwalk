import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { band, bays, brick, felt, glassDoor, storeys, type Row } from '../regional/bakerWindows'
import { lid, pitch } from '../regional/groveJudgeParts'
import { block, curve, face, onSide, rect, sweep } from '../regional/judgeParts'
import { chimney, elevation, sill } from '../regional/leysParts'
import { pitched } from '../regional/placeParts'
import { bandAt } from '../regional/scroopeFront'
import { yawOf } from '../streetPlan'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Inglis Building of the Department of Engineering, begun in the early 1920s and
// extended since. The outline is mapped, and the 1 m survey of 2019 gives a gabled
// range on the west, a central workshop below eight north lights, and an east
// range with sixteen more round a higher flat part. The city's Fen Causeway
// appraisal (2016) describes dark red or purple brick with slate and lead. A
// photograph of 22 November 2020 shows half-round upper windows and a tall
// chimney. Window counts and doors are estimates.
// https://www.greatercambridgeplanning.org/media/1498/historic-core-appraisal-2016-fen-causeway.pdf
// https://mynameismwd.org/photos/inglis_building/
const slate = 'slate:#7f868d',
  third = [1 / 3, 2 / 3]
const row = (y: number, h: number, w: number, at: number[]): Row => ({
  y,
  h,
  w,
  at,
  posts: third,
  rails: [0.7],
})

export default {
  id: 'w46928888',
  name: 'Inglis Building',
  aliases: ['Department of Engineering, Inglis Building'],
  view: [178.7, 734.4, 175.8, 724.8, 5],
  wall: brick,
  eaves: 6,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 20 || !near(p[0], 132.7, 698) || !near(p[16], 178.7, 623.2)) return false
    const yaw = yawOf(p[19], p[18]),
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      level = foundationLevel(site)
    // X runs east from the north-west corner and Z south to the road.
    const r = p.map(([x, z]): Vec2 => {
      const u = x - p[19][0],
        v = z - p[19][1]
      return [u * c - v * s, u * s + v * c]
    })
    k.at(p[19][0], 0, p[19][1], yaw, () => {
      const [west, mid, east] = [14.6, 50.8, 63.1],
        wall = (a: number, b: number, top: number, rows: Row[] = [], foot = -0.5, seed = 0) =>
          onSide(k, r[a], r[b], (w) => {
            storeys(k, [0, w], [foot, top], rows, seed)
            block(k, [0, w], [top, top + 0.12], [-0.35, 0.06], band, 'ftb')
            face(
              k,
              [
                [w, top - 0.6, -0.34],
                [0, top - 0.6, -0.34],
                [0, top, -0.34],
                [w, top, -0.34],
              ],
              brick
            )
          })

      // Workshop walls: half-round windows light the bays along the road.
      const low = 5.7
      for (const [a, b, n] of [
        [1, 2, 6],
        [2, 3, 1],
        [4, 5, 3],
        [6, 7, 2],
        [8, 9, 2],
        [10, 11, 2],
      ]) {
        onSide(k, r[a], r[b], (w) => {
          const at = bays(0.4, w - 0.4, n),
            door = a === 8 ? at[0] : -9
          elevation(
            k,
            [0, w],
            [-0.5, low],
            [
              {
                y: 1.15,
                h: 3.35,
                w: Math.min(2.9, w / n - 1),
                at: at.filter((x) => x !== door),
                rise: 1.2,
                sash: [4, 4],
              },
            ],
            { wall: brick, dress: band, bands: [[5.1, 0.18]], seed: a }
          )
          block(k, [0, w], [low, low + 0.12], [-0.35, 0.06], band, 'ftb')
          if (door > 0) glassDoor(k, door, sill(k, door, level) + 0.05, 2.2, 2.6)
        })
      }
      for (const [a, b] of [
        [3, 4],
        [5, 6],
        [7, 8],
        [9, 10],
        [11, 12],
        [12, 13],
      ])
        wall(a, b, low)
      lid(k, [...r.slice(1, 14), [mid, 0.4], [1.4, 0.4]], 5.15, felt)
      // North lights over the workshop, glazed on their steep side
      const teeth = (
        x: number,
        X: number,
        z: number,
        n: number,
        pitchOf: number,
        y: number,
        crown: number,
        steep: number
      ) => {
        for (let i = 0; i < n; i++) {
          const a = z + i * pitchOf,
            b = a + steep,
            d = a + pitchOf
          pitch(
            k,
            [
              [x, crown, b],
              [X, crown, b],
              [X, y, d],
              [x, y, d],
            ],
            slate
          )
          pitch(
            k,
            [
              [x, y, a],
              [X, y, a],
              [X, crown, b],
              [x, crown, b],
            ],
            'glass:#64727c'
          )
          for (const [u, side] of [
            [x, -1],
            [X, 1],
          ]) {
            const end: [number, number, number][] = [
              [u, y, d],
              [u, y, a],
              [u, crown, b],
            ]
            face(k, side > 0 ? end : end.reverse(), brick)
          }
          k.rod(x, crown, b, X, crown, b, 0.07, 'metal:#8f979c', 5)
        }
      }
      teeth(west, mid - 0.1, 0.6, 4, 7.55, 5.2, 7.8, 2.6)
      teeth(2.2, mid - 0.1, 30.9, 4, 7.55, 5.2, 7.8, 2.6)

      // Gabled range on the west
      const gable = 14.4,
        eaves = 11
      const three = (n: number, w: number) =>
        [1.3, 4.7, 8.1].map((y) => row(y, 1.9, 2.3, bays(0.5, w - 0.5, n)))
      onSide(k, r[19], r[0], (w) => {
        storeys(k, [0, w], [-0.5, eaves], three(8, w), 3)
        sweep(k, 0, w, bandAt(3.75, 0.2, 0.06), band)
        sweep(k, 0, w, bandAt(10.6, 0.25, 0.1), band)
      })
      for (const [a, b, foot] of [
        [[0, 30.5], [west, 30.5], -0.5],
        [[west, 0.2], [0, 0.2], -0.5],
      ] as [Vec2, Vec2, number][])
        onSide(k, a, b, (w) => {
          storeys(k, [0, w], [foot, eaves], b[0] ? [row(8.1, 1.9, 2.3, bays(1, w - 1, 4))] : [], 6)
          face(
            k,
            [
              [0, eaves, 0],
              [w, eaves, 0],
              [w / 2, gable, 0],
            ],
            brick
          )
          if (b[0]) {
            const head = curve(w / 2, 11.9, 1.1, 1.05, 8)
            face(
              k,
              [[w / 2 - 1.1, 11.4], [w / 2 + 1.1, 11.4], ...[...head].reverse()].map(
                ([u, v]): [number, number, number] => [u, v, 0.02]
              ),
              'glass:#46525e'
            )
          }
        })
      onSide(k, [west, 30.5], [west, 0.2], (w) =>
        storeys(k, [0, w], [5, eaves], [row(8.1, 1.9, 2.3, bays(0.5, w - 0.5, 8))], 5)
      )
      k.at(west / 2, 0, 15.35, Math.PI / 2, () =>
        pitched(k, {
          w: 15.15,
          d: west / 2,
          eaves,
          ridge: gable,
          finish: slate,
          wall: brick,
          over: 0.3,
          verge: 0.05,
          trim: band,
        })
      )
      chimney(k, 11.4, 24, [12, 21], brick, 2, 1.1)

      // East range
      const high = 9.9,
        two = (w: number, n: number) =>
          [1.3, 5.6].map((y) => row(y, y < 2 ? 2.3 : 2.5, 2.5, bays(0.5, w - 0.5, n)))
      const side = (a: number, b: number, n: number, seed: number) => {
        onSide(k, r[a], r[b], (w) => {
          sweep(k, 0, w, bandAt(4.5, 0.2, 0.06), band)
          sweep(k, 0, w, bandAt(9.05, 0.22, 0.07), band)
        })
        const w = Math.hypot(r[b][0] - r[a][0], r[b][1] - r[a][1])
        wall(a, b, high, two(w, n), -0.5, seed)
      }
      side(14, 15, 3, 2)
      side(15, 16, 25, 4)
      side(16, 17, 4, 7)
      side(17, 18, 8, 1)
      onSide(k, [mid, r[14][1]], [mid, 0.4], (w) => storeys(k, [0, w], [5, high], [], 0))
      onSide(k, [mid, 0.4], r[18], (w) => rect(k, 0, w, 5, high, 0, brick))
      lid(k, [r[14], r[15], r[16], r[17], r[18], [mid, 0.5]], 9.35, felt)
      teeth(47.6, east - 0.5, -29.9, 6, 5.5, 9.4, 11.5, 1.7)
      teeth(mid + 0.5, east - 0.5, 3, 2, 5.3, 9.4, 11.5, 1.7)
      teeth(mid + 0.5, east - 0.5, 23, 8, 5.5, 9.4, 11.3, 1.7)
      const upper: Vec2[] = [
        [mid, 22.6],
        [east, 22.6],
        [east, 13.7],
        [mid, 13.7],
      ]
      upper.forEach((a, i) =>
        onSide(k, a, upper[(i + 1) % 4], (w) => {
          storeys(k, [0, w], [9.3, 14.6], [row(11.2, 1.8, 2.3, bays(0.6, w - 0.6, i % 2 ? 2 : 3))], i)
          block(k, [0, w], [14.6, 14.72], [-0.3, 0.06], band, 'ftb')
        })
      )
      lid(k, upper, 14.55, felt)
    })
    return true
  },
} satisfies BuildingDetail
