import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { cap, chimney, face, grid, seen } from '../regional/cranmerParts'
import { arc, fan, panel, strip } from '../regional/hughesHall'
import { glazed, sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Leckhampton House, built in 1880 and 1881 to the design of W. C. Marshall for
// F. W. H. Myers. Corpus Christi College has used it for graduates since the 1960s.
// https://en.wikipedia.org/wiki/Leckhampton,_Corpus_Christi_College,_Cambridge
// Garden front: Cambridge 2000, photograph of 20 July 2000.
// http://www.cambridge2000.com/cambridge2000/html/0007/P7201772.html
// West gable above the dining hall: photograph of 22 April 2017.
// http://www.cambridge2000.com/cambridge2000/html/2017/P4229010m.html
// Ridge at 10.8 m, small gables at 9.4 m, garden wings at 8.7 m: Environment Agency
// lidar, December 2019.
// Estimated: the north and east sides, and the depth of the loggia. Its arches stand
// on the mapped wall here, so that the path along the terrace stays open.
const brick = seen('brick:#a87058'),
  deep = seen('brick:#94634f'),
  tile = seen('plain:#5d483d'),
  stone = 'stone:#dcd6ca',
  render = 'render:#e6e0d1'
const mullions = { frame: stone, sill: stone, lintel: stone }

/** Stone balustrade along +X with turned balusters. */
function balustrade(k: Kit, x: number, X: number, y: number, z: number) {
  k.box((x + X) / 2, y + 0.08, z, X - x, 0.16, 0.3, stone)
  k.box((x + X) / 2, y + 0.86, z, X - x, 0.14, 0.32, stone)
  const n = Math.round((X - x) / 0.34)
  for (let i = 1; i < n; i++) k.cyl(x + (i * (X - x)) / n, y + 0.47, z, 0.05, 0.085, 0.64, stone, 6)
}
/** Brick gable with a stone coping on kneelers, facing +Z on the wall line. */
function gable(k: Kit, x: number, half: number, [eaves, top]: Vec2, finish: string, depth = 0.34) {
  fan(
    k,
    [
      [x - half, eaves],
      [x + half, eaves],
      [x, top],
    ],
    0,
    finish
  )
  const pitch = Math.atan2(top - eaves, half),
    run = Math.hypot(top - eaves, half) + 0.12
  for (const s of [-1, 1]) {
    k.box(
      x + (s * half) / 2,
      (eaves + top) / 2 + 0.09,
      0.05 - depth / 2,
      run,
      0.14,
      depth,
      stone,
      0,
      0,
      -s * pitch
    )
    k.box(x + s * (half - 0.08), eaves - 0.02, 0.06 - depth / 2, 0.34, 0.3, depth, stone)
  }
}

const model: BuildingDetail = {
  id: 'w148617052',
  name: 'Leckhampton House',
  view: [-1112.5, 293, -1109.1, 284.5, 5],
  wall: brick,
  eaves: 7.5,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    grid(k, [-1119, 272.3], 11, () => {
      const wall = (a: Vec2, b: Vec2, [low, top]: Vec2, paint?: (w: number) => void, finish = brick) =>
        face(k, a, b, (w) => {
          panel(k, 0, w, low, top, 0, finish)
          paint?.(w)
        })
      const string = (w: number, y: number, x = 0) => k.box(x + w / 2, y, 0.05, w, 0.16, 0.12, stone)
      const [front, mid, back] = [12.1, 10.03, 7.6]

      // Garden wings: a tall mullioned window on each floor below a gable.
      for (const [x, X] of [
        [0, 6.03],
        [18.05, 23.6],
      ]) {
        const west = x === 0
        wall([x, front], [X, front], [-0.45, 6.2], (w) => {
          const c = west ? w / 2 - 0.35 : w / 2 + 0.4
          string(w, 3.72)
          k.box(w / 2, 0.18, 0.04, w, 0.14, 0.1, stone)
          glazed(k, c, 1, 2.7, 2.35, { ...mullions, lights: 4, transom: 0.55 })
          glazed(k, c, 4.4, 2.7, 1.95, { ...mullions, lights: 4, transom: 0.5 })
          gable(k, w / 2, w / 2, [6.2, 8.9], brick)
          glazed(k, w / 2, 6.95, 0.5, 0.7, { ...mullions, lights: 1 })
        })
        cap(k, [x, X, 4, front - 0.3], 'z', {
          eaves: 6.2,
          ridge: 8.78,
          finish: tile,
          wall: brick,
          over: 0.22,
          verge: 0.02,
          trim: '#5b4a3c',
        })
        // Return towards the terrace.
        wall(west ? [X, front] : [x, mid - 2.4], west ? [X, mid - 2.4] : [x, front], [-0.45, 6.2], (w) =>
          k.box(w / 2, 3.72, 0.04, w, 0.16, 0.1, stone)
        )
      }

      // Loggia of three arches, with a small window under a fourth.
      face(k, [6.03, mid], [18.05, mid], (w) => {
        const spring = 2.15,
          top = 3.62,
          arches: [number, number, number][] = [
            [2.05, 1.25, 1.02],
            [5, 1.25, 1.02],
            [7.95, 1.25, 1.02],
          ]
        panel(k, 0, 0.8, -0.45, top, 0, brick)
        let from = 0.8
        for (const [c, half, rise] of arches) {
          const line = arc(c, spring, half, rise, 8)
          const cut = (p: Vec2): P3 => [p[0], p[1], 0]
          if (c - half > from + 0.01) panel(k, from, c - half, spring, top, 0, brick)
          // Brick above the arch, its face and the underside.
          strip(
            k,
            line.map(([x]): P3 => [x, top, 0]),
            line.map(cut),
            brick
          )
          strip(
            k,
            line.map(cut),
            line.map(([x, y]): P3 => [x, y, -0.36]),
            brick
          )
          strip(
            k,
            arc(c, spring, half + 0.17, rise + 0.17, 8).map(([x, y]): P3 => [x, y, 0.03]),
            line.map(([x, y]): P3 => [x, y, 0.03]),
            stone
          )
          from = c + half
        }
        for (const x of [0.4, 3.525, 6.475]) {
          k.box(x, spring + 0.02, -0.17, 0.52, 0.2, 0.46, stone)
          if (x > 1) {
            k.cyl(x, 1.12, -0.17, 0.16, 0.18, 2, stone, 10)
            k.box(x, 0.1, -0.17, 0.52, 0.24, 0.5, stone)
          }
        }
        panel(k, from, w, -0.45, top, 0, brick)
        k.at(10.5, 0, 0, 0, () => {
          glazed(k, 0, 1.05, 1.25, 1.35, { ...mullions, lights: 2 })
          strip(
            k,
            arc(0, 2.35, 0.98, 0.8, 8).map(([x, y]): P3 => [x, y, 0.05]),
            arc(0, 2.35, 0.78, 0.6, 8).map(([x, y]): P3 => [x, y, 0.05]),
            stone
          )
        })
        // Room behind the arches, with its two windows and door.
        k.box(4.6, 0.02, -1.25, 9.2, 0.06, 2.4, 'flags:#b9b09c')
        k.box(4.6, top - 0.1, -1.25, 9.2, 0.1, 2.4, render)
        k.at(0, 0, back - mid, 0, () => {
          panel(k, 0, 9.3, 0, top, 0, render)
          glazed(k, 2, 0.75, 1.9, 1.9, { ...mullions, lights: 3 })
          glazed(k, 7.6, 0.75, 1.6, 1.9, { ...mullions, lights: 3 })
          k.box(4.95, 1.1, 0.03, 1.1, 2.2, 0.06, 'matte:#6b4a33')
          k.box(4.95, 1.5, 0.07, 0.8, 1.1, 0.02, 'glass:#454f52')
        })
        k.at(9.25, 0, 0, -Math.PI / 2, () => panel(k, back - mid, 0, 0, top, 0, render))
        k.box(w / 2, top + 0.1, -1.1, w, 0.2, 2.6, stone)
        balustrade(k, 0.05, 9.35, 3.8, -0.02)
      })

      // Main range behind the balcony, below two small gables.
      wall([6.03, back], [18.05, back], [3.6, 7.4], () => {
        for (const [c, lights] of [
          [2.9, 3],
          [7.1, 4],
        ]) {
          glazed(k, c, 4.55, lights * 0.68, 1.5, { ...mullions, lights, transom: 0.5 })
          gable(k, c + (c < 4 ? 0.05 : 0.1), 2.1, [7.4, 9.45], brick)
          glazed(k, c, 7.05, lights * 0.62, 1.05, { ...mullions, lights })
        }
        k.rod(5.05, 3.9, 0.08, 5.05, 7.2, 0.08, 0.06, 'metal:#3a3433', 8)
        k.box(5.05, 7.25, 0.12, 0.34, 0.3, 0.24, 'metal:#3a3433')
      })
      // Roofs of the small gables run back into the slope.
      for (const c of [8.98, 13.23])
        for (const s of [-1, 1]) {
          const eave = c + s * 2.12
          const p: P3[] = [
            [eave, 7.4, back - 0.02],
            [c, 9.4, back - 0.02],
            [c, 9.4, back - 4],
            [eave, 7.4, back - 1.4],
          ]
          sheet(k, s < 0 ? [p[0], p[1], p[2], p[3]].reverse() : p, tile)
        }
      // Oriel of timber and glass over the end of the loggia.
      face(k, [15.4, mid - 0.55], [18.05, mid - 0.55], (w) => {
        k.box(w / 2, 4.15, -0.9, w, 0.9, 1.8, stone)
        k.box(w / 2, 7.05, -0.9, w + 0.05, 0.75, 1.85, stone)
        for (let i = 0; i < 4; i++) k.box(0.42 + i * 0.62, 7.05, 0.04, 0.4, 0.42, 0.04, deep, 0, 0, Math.PI / 4)
        glazed(k, w / 2, 4.65, w - 0.1, 2, { frame: stone, lights: 4, transom: 0.65, sill: '' })
        k.box(w / 2, 7.5, -0.9, w + 0.2, 0.14, 2, 'metal:#8f9698')
      })
      face(k, [15.4, back], [15.4, mid - 0.55], (w) =>
        glazed(k, w / 2, 4.65, w, 2, { frame: stone, lights: 3, transom: 0.65, sill: '' })
      )

      // West gable end above the dining hall, and the plain east end.
      const [north, south] = [0, back + 0.2]
      wall([0, 0], [0, front], [-0.45, 6.2], (w) => {
        string(w, 3.72)
        glazed(k, 10.2, 4.4, 1.25, 1.7, { ...mullions, transom: 0.5 })
        for (const x of [2, 6.3]) glazed(k, x, 4.4, 1.25, 1.7, { ...mullions, transom: 0.5 })
      })
      wall([23.6, front], [23.6, 0], [-0.45, 6.2], (w) => {
        string(w, 3.72)
        for (const x of [2.4, 6.4, 10.2]) {
          glazed(k, x, 1.1, 1.4, 1.9, { ...mullions, transom: 0.55 })
          glazed(k, x, 4.4, 1.4, 1.7, { ...mullions, transom: 0.5 })
        }
      })
      for (const [a, b, at] of [
        [[0, north], [0, south], 1],
        [[23.6, south], [23.6, north], -1],
      ] as [Vec2, Vec2, number][])
        face(k, a, b, (w) => {
          panel(k, 0, w, 6.2, 7.4, 0, brick)
          gable(k, w / 2, w / 2, [7.4, 10.95], brick)
          for (const x of [-0.95, 0.95]) glazed(k, w / 2 + x, 7.6, 0.95, 1.15, { ...mullions, transom: 0.5 })
          k.box(w / 2 + at * 0.1, 9.55, 0.03, 0.5, 0.6, 0.05, stone)
        })
      cap(k, [0.3, 23.3, north, south], 'x', {
        eaves: 7.4,
        ridge: 10.8,
        finish: tile,
        wall: brick,
        over: 0.25,
        verge: 0.02,
        trim: '#5b4a3c',
      })

      // Entrance side to the north, with two cross gables.
      wall([23.6, 0], [0, 0], [-0.45, 7.4], (w) => {
        string(w, 3.72)
        // The mapped path from the yard ends at the door.
        for (const x of [2.3, 5.2, 7.7, 10.4, 12.9]) {
          if (x !== 7.7) glazed(k, x, 1.15, 1.5, 1.7, { ...mullions, lights: 3 })
          glazed(k, x, 4.5, 1.5, 1.6, { ...mullions, lights: 3, transom: 0.5 })
        }
        for (const [x, half, top] of [
          [20.1, 2.2, 10.2],
          [15.8, 1.9, 9.4],
        ]) {
          glazed(k, x, 4.4, 1.9, 1.8, { ...mullions, lights: 3, transom: 0.5 })
          gable(k, x, half, [7.4, top], brick)
          glazed(k, x, 7.75, 1.2, 0.95, { ...mullions, lights: 2 })
        }
        k.box(7.7, 1.35, 0.02, 1.7, 2.9, 0.1, stone)
        k.box(7.7, 1.1, 0.06, 1.15, 2.2, 0.08, 'matte:#6b4a33')
        k.box(7.7, 2.45, 0.07, 1.15, 0.36, 0.04, 'glass:#59666c')
        k.box(7.7, -0.02, 0.45, 2.1, 0.16, 0.9, stone)
      })
      for (const [x, half, top] of [
        [3.5, 2.2, 10.1],
        [7.8, 1.9, 9.3],
      ])
        cap(k, [x - half, x + half, 0.3, 4], 'z', {
          eaves: 7.4,
          ridge: top,
          finish: tile,
          wall: brick,
          over: 0.05,
          verge: 0.01,
          trim: '#5b4a3c',
        })

      // Ribbed stacks: two on the ridge and one outside each wing.
      const pots = 4
      chimney(k, [10.9, 4.1], [1.5, 0.95], [9.8, 13.4], deep, pots)
      chimney(k, [19.6, 4.1], [1.9, 0.95], [9.8, 13.2], deep, pots)
      for (const [x, z] of [
        [10.9, 0.95],
        [19.6, 0.95],
      ])
        for (let i = 0; i < 4; i++)
          for (const s of [-1, 1])
            k.box(x - 0.54 + i * 0.36, 11.8, 4.1 + (s * z) / 2 + s * 0.03, 0.14, 2.3, 0.08, brick)
      chimney(k, [0.4, 9.4], [0.72, 1.3], [5.6, 11.2], deep, 2)
      chimney(k, [23.2, 9.4], [0.72, 1.3], [5.6, 11.3], deep, 2)
    })
    return true
  },
}
export default model
