import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  block,
  flat,
  framed,
  freshOak,
  gabled,
  headers,
  lead,
  oakEntrance,
  oakWindow,
  slate,
  stack,
  wall,
  weathered,
  type Hole,
} from '../regional/downingEast'
import { panel } from './botolphMasonry'
import { sheet } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Heong Gallery, Downing College. Stables of 1902 to 1903, converted by Caruso St John
// and opened in February 2016. The entrance at the north end is new.
// https://www.dow.cam.ac.uk/about/downing-college-archive/archives-college-history/history-heong-gallery-building
// https://carusostjohn.com/projects/heong-gallery-downing-college/
// Court side: March 2016, https://www.cambridge2000.com/cambridge2000/html/2016/P3165270m.html
// Heights: Environment Agency 1 m lidar. The number and spacing of the closed arches,
// the garden side and the south gable are estimated.
const foot = -0.4,
  eaves = 4.4,
  ridge = 6.9,
  /** End of the old stable along the court, then the parapet of the new part. */
  old = 19.5,
  low = 3.4
const mixed = 'stock:#fff6e6',
  // The old stable is greyer, so that its closed arches show.
  aged = 'stock:#d3c8b6',
  oakFrame = 'matte:#bd8e5a',
  black = 'metal:#2c2f30'

/** Dark and pale bricks among the others, as laid from reclaimed stock. */
function speckle(k: Kit, w: number, [base, top]: Vec2, holes: Hole[], count: number, seed: number) {
  let n = seed
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < count; i++) {
    const row = Math.floor(((top - base) / 0.075) * rand()),
      x = 0.14 + Math.floor(((w - 0.3) / 0.225) * rand()) * 0.225 + (row % 2) * 0.11,
      y = base + row * 0.075 + 0.04
    if (holes.some((o) => Math.abs(o.x - x) < o.w / 2 + 0.13 && y > o.sill - 0.06 && y < o.head + 0.06))
      continue
    panel(k, x, y, 0.011, 0.21, 0.062, ['stock:#4a4a4e', 'stock:#5d5a58', 'stock:#ecdcba'][i % 3])
  }
}

function court(k: Kit) {
  // Pairs of oak doors, then a row of arches closed in paler brick
  const doors: Hole = { x: 17, w: 4.6, sill: 0.05, head: 3.05, depth: 0.1 },
    arches: Hole[] = [1.8, 4.1, 6.4, 9.2, 11.4].map((x, i) => ({
      x,
      w: i === 3 ? 1.5 : 1,
      sill: i % 2 ? 0.9 : 0.05,
      head: 2.35,
      depth: 0.07,
    })),
    hatches: Hole[] = [5.2, 13].map((x) => ({ x, w: 0.7, sill: 3.05, head: 3.95, depth: 0.07 }))
  const closed = [...arches, ...hatches]
  wall(k, [0, 0], [old, 0], [foot, eaves], aged, [doors, ...closed], (w) => {
    for (const o of closed) {
      panel(k, o.x, (o.sill + o.head) / 2, -0.07, o.w, o.head - o.sill, mixed)
      // A course of bricks on edge stands over each one.
      k.box(o.x, o.head + 0.11, 0.008, o.w + 0.3, 0.22, 0.03, headers)
    }
    for (const s of [-1, 1]) {
      const x = doors.x + s * 1.15
      k.box(x, 1.55, -0.05, 2.27, 3, 0.08, freshOak)
      for (let i = 0; i < 9; i++) panel(k, x - 1.02 + i * 0.255, 1.55, -0.008, 0.012, 2.96, 'matte:#8a5d30')
      for (const y of [0.17, 2.93]) k.box(x, y, 0, 2.27, 0.24, 0.05, oakFrame)
      for (const t of [-1, 1]) k.box(x + t * 1.06, 1.55, 0, 0.15, 3, 0.05, oakFrame)
    }
    k.box(doors.x, 3.14, 0.02, 4.8, 0.18, 0.1, oakFrame)
    k.box(w / 2, eaves - 0.04, 0.12, w + 0.1, 0.13, 0.15, black)
    speckle(k, w, [0.1, 4.2], [doors, ...closed], 130, 41)
  })

  // The new entrance: a deep recess with one big pane and an oak door
  const at = (u: number): Vec2 => [old + u, 0],
    entry: Hole = { x: 1.95, w: 2.6, sill: 0, head: 2.45, depth: 0.5 }
  wall(k, at(0), at(6.99), [foot, low], mixed, [entry], (w) => {
    oakEntrance(k, entry)
    // Conical zinc wall light
    k.cyl(5.35, 2.6, 0.2, 0.03, 0.17, 0.3, 'metal:#aeb2b2', 14)
    k.box(5.35, 2.68, 0.08, 0.05, 0.05, 0.2, 'metal:#aeb2b2')
    speckle(k, w, [0.05, 3.2], [entry], 190, 77)
    k.box(w / 2, low + 0.02, -0.12, w + 0.05, 0.05, 0.36, weathered)
  })
}

const model: BuildingDetail = {
  id: 'w479033673',
  name: 'Heong Gallery',
  aliases: ['The Heong Gallery at Downing College', 'Downing College art gallery'],
  view: [522.2, 304.8, 514.6, 312.5, 2.2],
  wall: aged,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    framed(k, site, 1, (ring) => {
      const back = ring[3][1],
        w = ring[2][0],
        mid = back / 2
      court(k)
      gabled(k, [-0.12, old + 0.12], [back - 0.2, 0.2], [eaves - 0.12, ridge], slate)
      // Gables, the north one above the flat roof
      for (const [x, z] of [
        [0, 1],
        [old, -1],
      ]) {
        const [p, q]: Vec2[] =
          z > 0
            ? [
                [x, back],
                [x, 0],
              ]
            : [
                [x, 0],
                [x, back],
              ]
        wall(k, p, q, [z > 0 ? foot : low - 0.3, eaves], aged, [], (deep) =>
          speckle(k, deep, [low, eaves], [], 12, 9)
        )
        sheet(
          k,
          [
            [x, eaves, p[1]],
            [x, eaves, q[1]],
            [x, ridge - 0.05, mid],
          ],
          aged
        )
      }
      stack(k, [old - 0.55, mid - 1.15], [5.4, 8.35], [0.95, 0.95], aged, {
        cap: headers,
        pots: 1,
        pot: '#a5553c',
      })

      // Garden side, with one big oak window at each end
      const lights: Hole[] = [2.6, old - 2.4].map((x) => ({
        x: w - x,
        w: 2.5,
        sill: 0.75,
        head: 3.25,
        depth: 0.12,
      }))
      wall(
        k,
        [old, back],
        [0, back],
        [foot, eaves],
        aged,
        lights.map((o) => ({ ...o, x: o.x - (w - old) })),
        (deep) => {
          for (const o of lights) oakWindow(k, { ...o, x: o.x - (w - old) })
          k.box(deep / 2, eaves - 0.04, 0.12, deep + 0.1, 0.13, 0.15, black)
          speckle(
            k,
            deep,
            [0.1, 4.2],
            lights.map((o) => ({ ...o, x: o.x - (w - old) })),
            90,
            13
          )
        }
      )
      wall(k, [w, back], [old, back], [foot, low], mixed, [], (deep) =>
        speckle(k, deep, [0.1, 3.2], [], 50, 19)
      )
      wall(k, [w, 0], [w, back], [foot, low], mixed, [], (deep) => speckle(k, deep, [0.1, 3.2], [], 60, 23))
      flat(k, [old, w], [back, 0], low - 0.12, lead)
      block(k, [w - 0.3, w], [back, 0], [low - 0.15, low + 0.04], weathered)
      block(k, [old, w - 0.3], [back, back + 0.3], [low - 0.15, low + 0.04], weathered)

      // Long rooflight on the garden slope, just proud of the slates
      const rise = ridge - eaves + 0.12,
        run = -mid + 0.2,
        on = (t: number, up: number): [number, number] => [eaves - 0.12 + rise * t + up, back - 0.2 + run * t]
      const [a, b] = [on(0.5, 0.07), on(0.78, 0.07)]
      sheet(
        k,
        [
          [16.5, ...a],
          [3, ...a],
          [3, ...b],
          [16.5, ...b],
        ],
        'glass:#7f929a'
      )
      for (let i = 0; i <= 6; i++) k.rod(3 + i * 2.25, ...a, 3 + i * 2.25, ...b, 0.035, lead, 4)
    })
    return true
  },
}
export default model
