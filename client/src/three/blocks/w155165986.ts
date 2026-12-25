import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  block,
  brick,
  bronze,
  concrete,
  face,
  felt,
  inCourt,
  light,
  lining,
  onWall,
  opening,
  parapet,
  pierced,
  plate,
  skin,
  upright,
  weathered,
  type Hole,
} from '../regional/newHallCourt'
import type { P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Library of Murray Edwards College, Chamberlin, Powell and Bon, 1962 to 1966.
// Plan: OpenStreetMap. Levels and lengths of the shoulders and shells:
// Environment Agency lidar. Eight shells, tall round-headed openings and the
// low arched window at the end: inside view by Cmglee, July 2019,
//   https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_New_Hall_library.jpg
// Staggered bays and doors to the terrace: cut-away drawing in the estates
// strategy by Walters and Cohen, 2024,
//   https://www.waltersandcohen.com/projects/murray-edwards-college-cambridge
// There is no close view from outdoors. The sizes of the windows are estimates.
const [west, east, south, north] = [-51.46, -41.42, 15.46, -15.03]
const shoulder = 24.9,
  middle = -46.44,
  half = 3.4,
  spring = 25.3,
  bay = 3.07

/** Concrete shell between two stations, as an arch of the given rise over the shoulders. */
function shell(k: Kit, from: number, to: number, rise: number, lift = 0) {
  const n = 14,
    r = half + lift,
    arch = Array.from({ length: n + 1 }, (_, i): Vec2 => {
      const a = (i / n) * Math.PI
      return [middle + r * Math.cos(a), spring + (rise + lift) * Math.sin(a)]
    })
  const line: Vec2[] = [[middle + r, shoulder], ...arch, [middle - r, shoulder]]
  const finish = lift < 0 ? 'plaster:#8f8a7e' : 'plaster:#d6d1c5'
  skin(
    k,
    line.map(([x, y]): P3[] => [
      [x, y, to],
      [x, y, from],
    ]),
    finish,
    (j) => 0.86 + 0.16 * Math.abs(j / 8 - 1)
  )
  if (lift < 0) return
  k.at(0, 0, to, 0, () => upright(k, line, 0, weathered))
  k.at(0, 0, from, Math.PI, () =>
    upright(
      k,
      line.map(([x, y]) => [-x, y]),
      0,
      weathered
    )
  )
}

/** Tall shallow recess under a segmental head, with dark glass above and below the gallery floor. */
function recess(k: Kit, x: number, foot: number, floor = true) {
  const w = 1.5,
    crown = 24.05,
    hole: Hole = [x - w / 2, foot, w, crown - foot]
  lining(k, hole, 0.35, brick)
  light(k, hole, -0.35, bronze, { rails: [crown - foot - 1.6] })
  if (floor) k.box(x, 18.55, -0.17, w, 0.5, 0.3, concrete)
  // The arch closes the corners of the square opening.
  const arc = Array.from({ length: 9 }, (_, i): Vec2 => {
    const u = i / 4 - 1
    return [x + (u * w) / 2, crown - 0.32 * u * u]
  })
  upright(k, [[x + w / 2, crown + 0.02], [x - w / 2, crown + 0.02], ...arc], 0.012, concrete)
  k.box(x, crown + 0.13, 0, w + 0.24, 0.24, 0.1, concrete)
  return hole
}

const model: BuildingDetail = {
  id: 'w155165986',
  name: 'Murray Edwards College Library',
  aliases: ['Rosemary Murray Library', 'New Hall Library'],
  view: [-671.2, -1154.7, -660.2, -1149.1, 7],
  wall: brick,
  eaves: 9.96,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 5) return false
    inCourt(k, site, () => {
      // Court side. Eight bays from the garden end, one below each shell.
      onWall(k, [east, south], [east, north], (w) => {
        const at = Array.from({ length: 8 }, (_, i) => 3.2 + (i + 0.5) * bay)
        const holes = at.map((x) => recess(k, x, 13.4))
        pierced(k, [0, w], [13.4, shoulder - 0.55], holes, brick)
        for (let i = 0; i <= 8; i++) {
          const x = 3.2 + i * bay,
            [l, r] = [i ? x - bay / 2 + 0.75 : 0, i < 8 ? x + bay / 2 - 0.75 : w]
          k.box((l + r) / 2, 18.55, 0, r - l, 0.42, 0.12, concrete)
        }
        parapet(k, 0, w, shoulder - 0.55, shoulder)
      })

      // Terrace side: three full-height blocks, and one storey of study bays between them
      onWall(k, [west, north], [west, south], (w) => {
        const back = -1.2,
          roof = 18.2,
          s = (d: number) => w - d,
          blocks: Vec2[] = [
            [s(30.49), s(23)],
            [s(18.5), s(15.5)],
            [s(9), s(5.5)],
          ],
          lows: Vec2[] = [
            [s(23), s(18.5)],
            [s(15.5), s(9)],
            [s(5.5), s(0)],
          ]
        for (const [l, r] of blocks) {
          const slit: Hole = [(l + r) / 2 - 0.3, 19.6, 0.6, 3.6]
          pierced(k, [l, r], [14.4, shoulder - 0.55], [slit], brick)
          opening(k, slit, 0.25, bronze, { rails: [1.8] })
          block(k, [l, r], [roof, shoulder - 0.55], [back, 0], brick, 'lr')
          parapet(k, l, r, shoulder - 0.55, shoulder)
          block(k, [l, r], [shoulder - 0.55, shoulder], [back, 0], weathered, 'lrt')
        }
        for (const [l, r] of lows) {
          const n = Math.round((r - l) / 2.2),
            step = (r - l) / n,
            upper = Array.from({ length: n - 1 }, (_, i) => l + (i + 1) * step)
          k.at(0, 0, back, 0, () => {
            const holes = upper.map((x) => recess(k, x, 19.3, false))
            pierced(k, [l, r], [roof, shoulder - 0.55], holes, brick)
            parapet(k, l, r, shoulder - 0.55, shoulder)
          })
          // Glazed bays under a flat concrete roof. Every second one is a door.
          for (let i = 0; i < n; i++) {
            const x = l + i * step
            light(k, [x + 0.16, 14.95, step - 0.32, roof - 14.95], -0.3, bronze, {
              posts: i % 2 ? [(step - 0.32) / 2] : [0.95],
              rails: [2.35],
            })
          }
          for (let i = 0; i <= n; i++)
            block(k, [l + i * step - 0.16, l + i * step + 0.16], [14.4, roof], [-0.4, 0], brick, 'flr')
          k.box((l + r) / 2, 14.7, -0.17, r - l, 0.5, 0.3, concrete)
          block(k, [l - 0.02, r + 0.02], [roof, roof + 0.4], [back, 0.12], concrete, 'fut')
        }
      })

      // Garden end. The range stands against its right-hand part.
      onWall(k, [west, south], [east, south], (w) => {
        const door: Hole = [2, 14.98, 2.7, 2.9],
          upper: Hole = [1.6, 19.5, 3.5, 2.2]
        pierced(k, [0, 6.85], [14.4, shoulder - 0.55], [door, upper], brick)
        face(k, 6.85, w, 18.4, shoulder - 0.55, 0, brick)
        opening(k, door, 0.4, bronze, { posts: [1.3, 1.4], rails: [0.72, 2.2], bar: 0.09 })
        k.box(3.35, 14.85, 0.05, 2.9, 0.26, 0.9, concrete)
        opening(k, upper, 0.3, bronze, { posts: [1.17, 2.34] })
        k.box(3.4, 18.55, 0, 6.8, 0.42, 0.12, concrete)
        parapet(k, 0, w, shoulder - 0.55, shoulder)
      })
      // North end over the low roof
      onWall(k, [east, north], [west, north], (w) => {
        const hole: Hole = [3.4, 20.4, 3.2, 2.2]
        pierced(k, [0, w], [18.4, shoulder - 0.55], [hole], brick)
        opening(k, hole, 0.3, bronze, { posts: [1.07, 2.14] })
        parapet(k, 0, w, shoulder - 0.55, shoulder)
      })
      plate(k, west + 1.2, north, east, south, shoulder - 0.06, felt)

      // Vault: a low shell at each end and eight equal ones with a groove at each joint
      const start = south - 3.2,
        gap = 0.06
      for (let i = 0; i < 8; i++) shell(k, start - (i + 1) * bay + gap, start - i * bay - gap, 2.9)
      shell(k, start - 8 * bay - 0.1, start + 0.1, 2.9, -0.16)
      shell(k, start, start + 1.2, 1.6)
      shell(k, start - 8 * bay - 1.2, start - 8 * bay, 1.6)
      for (const s of [1, -1])
        k.at(middle, 0, s > 0 ? start + 1.2 : start - 8 * bay - 1.2, s > 0 ? 0 : Math.PI, () => {
          const lunette = Array.from({ length: 11 }, (_, i): Vec2 => {
            const a = (i / 10) * Math.PI
            return [2.75 * Math.cos(a), 25.05 + 1.5 * Math.sin(a)]
          })
          upright(k, lunette, 0.02, 'glass:#5d6f74')
          for (const x of [-1.65, -0.55, 0.55, 1.65])
            k.box(
              x,
              25.05 + 0.75 * Math.sqrt(1 - (x / 2.75) ** 2),
              0.04,
              0.08,
              1.5 * Math.sqrt(1 - (x / 2.75) ** 2),
              0.06,
              bronze
            )
        })

      // Low end under the walkway roof
      const mid = -17.7,
        end = -20.36
      plate(k, west + 0.2, mid, east + 0.2, north, 18.62, felt)
      plate(k, west + 0.3, end, east + 0.2, mid, 19.72, felt)
      onWall(k, [west + 0.2, end], [west, north], (w) => {
        const door: Hole = [w - 2.6, 14.95, 1.9, 2.5]
        pierced(k, [0, w], [14.4, 18.25], [door], brick)
        opening(k, door, 0.4, bronze, { posts: [0.9, 1], rails: [0.7], bar: 0.09 })
        parapet(k, 2.66, w, 18.25, 18.7)
        parapet(k, 0, 2.66, 18.25, 19.9)
      })
      onWall(k, [-41.17, end], [west + 0.2, end], (w) => {
        const hole: Hole = [3.6, 16.2, 2.6, 1.9]
        pierced(k, [0, w], [14.3, 18.75], [hole], brick)
        opening(k, hole, 0.3, bronze, { posts: [1.3] })
        parapet(k, 0, w, 18.75, 19.9)
      })
      onWall(k, [west, mid], [east, mid], (w) => face(k, 0, w, 18.6, 19.9, 0, brick))
    })
    return true
  },
}
export default model
