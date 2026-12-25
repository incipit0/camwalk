import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import {
  band,
  bays,
  brick,
  felt,
  flatRoof,
  glassDoor,
  sideSteps,
  steelWindow,
  storeys,
  type Row,
} from '../regional/bakerWindows'
import { pitch } from '../regional/groveJudgeParts'
import { onSide, rect, sweep } from '../regional/judgeParts'
import { bandAt } from '../regional/scroopeFront'
import { yawOf } from '../streetPlan'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Inglis A Building of the Department of Engineering. The outline is mapped and
// the 1 m survey gives the parapet, the saw-tooth roof and the higher east part.
// The city's Fen Causeway appraisal (2016) describes the engineering school as
// three to five storeys of dark red or purple brick, partly by Murray Easton. No
// photograph of this wing was found, so its windows, bands and door follow the
// Baker Building and are estimates.
// https://www.greatercambridgeplanning.org/
const parapet = 14.8,
  high = 18.5,
  third = [1 / 3, 2 / 3]
const rows = (at: number[], from = 0): Row[] =>
  [1.35, 4.6, 8.1, 11.5]
    .filter((y) => y >= from)
    .map((y) => ({ y, h: y < 2 ? 1.6 : 1.85, w: 2.4, at, posts: third, rails: [0.74] }))

const model: BuildingDetail = {
  id: 'w136211507',
  name: 'Inglis A Building',
  view: [108, 626, 124, 641.6, 7],
  wall: brick,
  eaves: parapet,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6 || !near(p[4], 164.2, 631.9)) return false
    const yaw = yawOf(p[0], p[1]),
      level = foundationLevel(site),
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    // X runs east from the south-west corner. The lane lies towards -Z.
    const r = p.map(([x, z]): Vec2 => {
      const u = x - p[0][0],
        v = z - p[0][1]
      return [u * c - v * s, u * s + v * c]
    })
    const strings = (w: number) => {
      sweep(k, 0, w, bandAt(3.6, 0.22, 0.07), band)
      sweep(k, 0, w, bandAt(13.85, 0.22, 0.07), band)
    }
    k.at(p[0][0], 0, p[0][1], yaw, () => {
      const door = r[4][0] - 43.25
      onSide(k, r[4], r[5], (w) => {
        const at = bays(0.2, w - 0.2, 12),
          all = rows(at)
        all[0] = { ...all[0], at: at.slice(1) }
        storeys(k, [0, w], [-1.2, parapet], all, 4)
        strings(w)
        glassDoor(k, door, 1.2)
      })
      onSide(k, r[5], r[0], (w) => {
        storeys(k, [0, w], [-1.2, parapet], rows(bays(0.4, w - 0.4, 7)), 9)
        strings(w)
      })
      onSide(k, r[0], r[1], (w) => rect(k, 0, w, -0.6, parapet, 0, brick))
      onSide(k, r[1], r[2], (w) => rect(k, 0, w, -0.6, parapet, 0, brick))
      // The Inglis Building adjoins the south and east sides up to its own roof.
      onSide(k, r[2], r[3], (w) => rect(k, 0, w, 0, parapet, 0, brick))
      onSide(k, r[3], r[4], (w) => storeys(k, [0, w], [0, parapet], rows(bays(1, w - 1, 6), 11), 2))
      flatRoof(k, r, parapet, 0.3, band)

      const base = parapet + 0.24,
        [u, U, back, front] = [29, 41, r[3][1] - 0.4, r[4][1] + 0.4]
      const tall: Vec2[] = [
        [u, back],
        [U, back],
        [U, front],
        [u, front],
      ]
      tall.forEach((a, i) =>
        onSide(k, a, tall[(i + 1) % 4], (w) =>
          storeys(
            k,
            [0, w],
            [base, high],
            [{ y: 15.8, h: 1.6, w: 1.9, at: bays(0.5, w - 0.5, i % 2 ? 6 : 3), posts: third }],
            i
          )
        )
      )
      flatRoof(k, tall, high, 0.3, band)
      // Five saw-teeth with glass to the north
      const x = 3,
        X = u - 0.2
      for (let i = 0; i < 5; i++) {
        const z = -22.6 + i * 3.9,
          end = z + 3.9
        pitch(
          k,
          [
            [x, 16.95, z],
            [X, 16.95, z],
            [X, base + 0.05, end],
            [x, base + 0.05, end],
          ],
          felt
        )
        onSide(k, [X, z], [x, z], (w) =>
          steelWindow(k, [0, w], [base + 0.3, 16.85], 0, { posts: bays(0, 1, 12) }, i * 4)
        )
        k.tri([x, base, z], [x, base, end], [x, 16.95, z], brick, [
          [z, base],
          [end, base],
          [z, 16.95],
        ])
      }
      // Steps along the front, down towards the end wall
      if (k.scope === 'district')
        onSide(k, r[4], r[5], () =>
          sideSteps(k, door + 0.95, door - 0.95, door - 1.4, 1.2, k.ground(0.4, 2) - level, 2.4)
        )
    })
    return true
  },
}
export default model
