import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { atFront, box, deck, roof, shell, side, wall } from '../regional/bartonCloseParts'
import { glazed, stack } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// 75 Barton Road, a house of 1911 called Toll Bar, in a free Classical manner: gault brick
// with stone dressings. A language school since 1962, with low classrooms behind it.
// History: https://capturingcambridge.org/newnham/barton-road/75-barton-road-toll-bar/
// Description: Cambridge Suburbs and Approaches, Barton Road, March 2009.
// Seen: the gabled bay, the canted bay, dormers and stacks from the street,
// https://www.languageinternational.co.uk/school/kaplan-international-cambridge-28136
// (undated), and the classroom roofs and the rear bay from the air,
// https://www.rightmove.co.uk/properties/168223925 (about autumn 2025).
// Measured: ridge, eaves, wing and classrooms, Environment Agency survey, December 2019.
// Estimated: that the photograph shows the side to Grantchester Road, as the outline and
// the survey suggest, the whole north side, and the windows of the classrooms.
const brick = 'stock:#ddd3ba',
  stone = 'stone:#d9c193',
  tile = 'slate:#8d6350',
  lead = 'metal:#6f7476',
  white = '#ecebe4'
const low = -0.45,
  eaves = 6.2

/** Sash without glazing bars in a stone surround. */
function light(k: Kit, x: number, y: number, w: number, h: number, sashes = 1) {
  k.box(x, y + h / 2, -0.02, w + 0.36, h + 0.42, 0.1, stone)
  const each = w / sashes
  for (let i = 0; i < sashes; i++)
    k.at(x + (i + 0.5 - sashes / 2) * each, 0, 0.03, 0, () =>
      glazed(k, 0, y, each - (sashes > 1 ? 0.14 : 0), h, { lights: 1, transom: 0.5, frame: white, sill: '' })
    )
}
/** Course of stone between the floors. */
const course = (k: Kit, w: number, y = 3.25) => k.box(w / 2, y, 0.04, w + 0.08, 0.2, 0.1, stone)
/** Two floors of a canted bay. Sides are named from left to right. */
function canted(k: Kit, plan: Vec2[], top: number, dressed: boolean) {
  for (let i = 0; i < 3; i++)
    side(k, plan[i], plan[i + 1], (w) => {
      wall(k, w, low, top, brick)
      const n = w > 1.5 ? 2 : 1
      for (const y of [0.85, 3.75]) {
        if (dressed) light(k, w / 2, y, w - 0.44, 1.75, n)
        else glazed(k, w / 2, y, w - 0.4, 1.5, { lights: n, transom: 0.5, frame: white })
      }
      course(k, w)
      k.box(w / 2, top - 0.08, 0.1, w + 0.2, 0.2, 0.24, dressed ? white : lead)
    })
}

export default {
  id: 'w175888427',
  name: '75 Barton Road',
  view: [-1143, 722.6, -1164, 746, 4],
  wall: brick,
  roof: tile,
  roofRise: 0,
  eaves,
  mass(k, building) {
    atFront(k, building, 4, () => {
      const cover = { finish: tile, wall: brick, trim: white, over: 0.42 }
      // Main block, hipped at both ends.
      shell(k, box(-1.7, 10.8, 1.6, 10.4), low, eaves, brick)
      roof(k, [-1.7, 10.8, 1.6, 10.4], { ...cover, eaves, ridge: 9.65, hips: [3.4, 4.4] })
      side(k, [-1.7, 1.6], [10.8, 1.6], (w) => {
        course(k, w)
        light(k, 2.6, 0.95, 1.7, 1.6, 2)
        light(k, 2.6, 3.95, 1.5, 1.45, 2)
        // Door beside the gabled bay, under a flat hood.
        k.box(9.4, 1.2, 0.02, 1.35, 2.5, 0.1, stone)
        k.box(9.4, 1.08, 0.07, 1.05, 2.16, 0.05, '#3a3f3a')
        k.box(9.4, 1.6, 0.1, 0.7, 0.7, 0.02, 'glass:#4d585c')
        k.box(9.4, 2.78, 0.62, 1.9, 0.16, 1.24, lead)
        k.rod(8.5, -0.1, 0.09, 8.5, eaves - 0.2, 0.09, 0.05, white, 6)
      })
      // Gabled bay with a Venetian window, whose middle light has an arch.
      shell(k, box(3.6, 7.1, 0, 1.6), low, 5.4, brick, [2])
      roof(
        k,
        [3.6, 7.1, 0, 4.4],
        { ...cover, eaves: 5.4, ridge: 7.3, over: 0.25, verge: 0.2, trim: stone },
        true
      )
      side(k, [3.6, 0], [7.1, 0], (w) => {
        course(k, w)
        light(k, w / 2, 0.95, 1.8, 1.6, 2)
        k.box(w / 2, 4.2, 0.02, 2.75, 1.55, 0.1, stone)
        for (const s of [-1, 1])
          k.at(0, 0, 0.06, 0, () =>
            glazed(k, w / 2 + s * 0.95, 3.62, 0.52, 1.2, { lights: 1, transom: 0.5, frame: white, sill: '' })
          )
        k.box(w / 2, 4.3, 0.06, 0.86, 1.36, 0.04, 'glass:#3c464c')
        const arch = (r: number, z: number, finish: string) => {
          for (let i = 0; i < 8; i++) {
            const [a, b] = [(i * Math.PI) / 8, ((i + 1) * Math.PI) / 8]
            k.tri(
              [w / 2, 4.96, z],
              [w / 2 + r * Math.cos(a), 4.96 + r * Math.sin(a), z],
              [w / 2 + r * Math.cos(b), 4.96 + r * Math.sin(b), z],
              finish
            )
          }
        }
        arch(0.63, 0.075, stone)
        arch(0.43, 0.09, 'glass:#3c464c')
      })
      // Stone bay of two floors at the corner.
      const bay: Vec2[] = [
        [8.75, 1.6],
        [9.35, 0.5],
        [10.7, 0.5],
        [11.3, 1.6],
      ]
      k.at(-0.02, 0, 0, 0, () => canted(k, bay, 5.95, true))
      deck(k, bay, 5.96, lead)
      // Lower range to the north.
      shell(k, box(10.8, 12.6, 4.7, 10.3), low, 5.7, brick, [3])
      roof(k, [7.6, 12.6, 4.7, 10.3], { ...cover, eaves: 5.7, ridge: 7.7, hips: [0.1, 2.4] })
      side(k, [12.6, 4.7], [12.6, 10.3], (w) => {
        course(k, w)
        for (const x of [1.5, 4.1]) {
          light(k, x, 0.95, 1.5, 1.55, 2)
          light(k, x, 3.8, 1.4, 1.35, 2)
        }
      })
      side(k, [10.8, 1.6], [10.8, 4.7], (w) => {
        course(k, w)
        light(k, 1.75, 0.95, 1.1, 1.55)
        light(k, 1.75, 3.8, 1.1, 1.35)
      })
      // Two floors towards the garden, and a bay under a pointed roof.
      side(k, [10.8, 10.4], [-1.7, 10.4], (w) => {
        course(k, w)
        for (const y of [0.95, 3.8]) for (const x of [2.2, 5]) light(k, x, y, 1.1, 1.5)
      })
      const rear: Vec2[] = [
        [3.6, 10.4],
        [2.9, 11.7],
        [1.2, 11.7],
        [0.5, 10.4],
      ]
      canted(k, rear, 5.9, false)
      for (let i = 0; i < 3; i++) {
        const [a, b] = [rear[i], rear[i + 1]]
        k.tri([a[0], 5.9, -a[1] - 0.1], [b[0], 5.9, -b[1] - 0.1], [2.05, 7.5, -10], tile)
      }
      // Rendered wing on the south side.
      shell(k, box(-5.6, -1.7, 4.6, 10.4), low, 4.9, 'render:#dcd7ca', [1])
      roof(k, [-5.6, -0.6, 4.6, 10.4], { ...cover, eaves: 4.9, ridge: 6.5, hips: [2.6, 0.1], over: 0.3 })
      side(k, [-1.7, 10.4], [-5.6, 10.4], () => {
        for (const x of [1.1, 2.7]) glazed(k, x, 3.5, 1, 1.1, { frame: white, sill: '' })
      })
      // Box dormers and tall stacks.
      for (const [u, w, y] of [
        [1.6, 2.1, 7.1],
        [6.6, 2.2, 7.9],
      ]) {
        const front = 1.6 + (y - eaves) / 0.785
        k.box(u, y + 0.55, -front - 1, w, 1.5, 2, white)
        k.box(u, y + 1.34, -front - 0.94, w + 0.24, 0.1, 2.2, lead)
        k.at(u, 0, -front, 0, () =>
          glazed(k, 0, y + 0.1, w - 0.3, 1, { lights: w > 2.1 ? 3 : 2, frame: white, sill: '' })
        )
      }
      stack(k, 8.2, -3.4, 6.8, 11.2, brick, 3)
      stack(k, -0.4, -7, 7.2, 11.4, brick, 3)
      stack(k, 7.8, -8.2, 7, 11, brick, 3)

      // Low classrooms.
      const rooms = [-11.6, -1.8, 10.4, 29.6]
      shell(k, box(-11.6, -5.6, 4.6, 10.4), low, 3.2, brick, [1, 2])
      deck(k, box(-11.6, -5.6, 4.6, 10.4), 3.15, 'matte:#77766f')
      shell(k, box(rooms[0], rooms[1], rooms[2], rooms[3]), low, 3.2, brick)
      deck(k, box(rooms[0], rooms[1], rooms[2], rooms[3]), 3.15, 'matte:#77766f')
      for (const [l, r, f, b] of [
        [-11.7, -5.6, 4.5, 4.7],
        [-11.7, -1.7, 29.5, 29.7],
        [-11.7, -11.5, 4.6, 29.6],
        [-1.9, -1.7, 10.4, 29.6],
      ])
        k.box((l + r) / 2, 3.12, -(f + b) / 2, r - l, 0.26, b - f, white)
      side(k, [-1.8, 10.4], [-1.8, 29.6], (w) => {
        for (let i = 0; i < 6; i++)
          glazed(k, ((i + 0.5) * w) / 6, i % 3 === 1 ? 0.1 : 1, 1.9, i % 3 === 1 ? 2.2 : 1.3, {
            lights: i % 3 === 1 ? 2 : 3,
            frame: white,
            sill: '',
          })
      })
      side(k, [-11.6, 4.6], [-5.6, 4.6], () => {
        for (const x of [1.6, 4.3]) glazed(k, x, 1, 1.8, 1.3, { lights: 3, frame: white, sill: '' })
      })
      for (const [u, v] of [
        [-8.6, 7.4],
        [-4.3, 13],
        [-9, 14.5],
        [-4.6, 19],
        [-9, 21],
        [-5, 25.4],
      ])
        k.box(u, 3.3, -v, 1.1, 0.34, 1.1, 'glass:#a9b4b6')
    })
    return true
  },
} satisfies BuildingDetail
