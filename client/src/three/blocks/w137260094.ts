import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { fan, panel } from '../regional/hughesHall'
import { sheet, stack } from '../regional/placeParts'
import {
  brick,
  cap,
  deck,
  felt,
  from,
  gardenRoom,
  glass,
  lead,
  metal,
  range,
  rect,
  ribbon,
  seen,
  shell,
  timber,
} from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// Bredon House, 1914, the first home of the college. Red brick under brown tiles with a
// gabled wing at each end. The college office of 1977 joins it on the east.
// Seen: garden front in April 2014, December 2020 and April 2024, door and yard in 2020.
// https://commons.wikimedia.org/wiki/File:Bredon_House,_Wolfson_College_Cambridge_(13760253093).jpg
// https://commons.wikimedia.org/wiki/File:Bredon_House,_Wolfson_College.jpg
// https://www.cambridge-colleges.co.uk/wolfson-college/
// Measured: ridges 8.9 and 9.2 m, back range 8.3 m, office 6.3 m, link 5.9 m.
// Environment Agency lidar, December 2019.
// Estimated: windows of the yard side east of the stair, and the east side of the office.
const red = seen('brick:#a5613f'),
  tile = seen('plain:#66534a'),
  dark = 'matte:#38352f',
  plaster = 'render:#d8cba9'

/** Mullioned window with leaded lights in a dark frame. */
function mullioned(k: Kit, x: number, y: number, w: number, h: number, n: number, transom = false) {
  k.box(x, y + h / 2, 0.03, w + 0.16, h + 0.14, 0.09, dark)
  for (let i = 0; i < n; i++) {
    const l = x - w / 2 + (i * w) / n
    panel(k, l + 0.035, l + w / n - 0.035, y, y + (transom ? h * 0.62 : h), 0.08, glass)
    if (transom) panel(k, l + 0.035, l + w / n - 0.035, y + h * 0.62 + 0.07, y + h, 0.08, glass)
  }
  k.box(x, y - 0.12, 0.07, w + 0.3, 0.09, 0.16, dark)
}
/** Round-headed opening. The ring of bricks is in the finish of `rim`. */
function arch(k: Kit, x: number, w: number, spring: number, z: number, finish: string) {
  const r = w / 2,
    n = 10
  const points: Vec2[] = [
    [x - r, 0],
    [x + r, 0],
  ]
  for (let i = 0; i <= n; i++)
    points.push([x + r * Math.cos((i * Math.PI) / n), spring + r * Math.sin((i * Math.PI) / n)])
  fan(k, points, z, finish)
}

const model: BuildingDetail = {
  id: 'w137260094',
  name: 'Bredon House',
  aliases: ['Wolfson College Office'],
  view: [-1094, 608, -1096, 590.8, 3.6],
  wall: red,
  roof: tile,
  eaves: 5.4,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    from(k, site.points[7], site.points[0], () => {
      const roof = { finish: tile, wall: red, over: 0.35, verge: 0.12, trim: dark }
      // West wing, from the garden to the yard
      shell(k, rect(0, 6.4, -11.6, 0), [-0.35, 5], red, [
        (w) => {
          arch(k, 1.75, 2.3, 1.55, 0.02, dark)
          arch(k, 1.75, 1.95, 1.5, 0.04, glass)
          for (const x of [1.1, 1.75, 2.4]) k.box(x, 1.2, 0.06, 0.06, 2.4, 0.05, dark)
          k.box(1.75, 1.5, 0.06, 1.95, 0.07, 0.05, dark)
          mullioned(k, 4.7, 0.95, 1.9, 1.4, 4, true)
          mullioned(k, w / 2, 3.75, 2.4, 1.15, 5)
        },
        undefined,
        (w) => {
          mullioned(k, w / 2, 3.7, 1.5, 1.2, 3)
          for (const x of [1.6, 4.8]) mullioned(k, x, 1, 0.7, 1, 2)
        },
        undefined,
      ])
      cap(k, [0, 6.4, -11.6, 0], 'z', { ...roof, eaves: 5, ridge: 8.9 })
      // Middle, with three dormers and a timbered oriel
      shell(k, rect(6.4, 14.7, -7.2, -0.35), [-0.35, 5.5], red, [
        (w) => {
          for (const [x, n] of [
            [1.35, 3],
            [6.7, 2],
          ]) {
            mullioned(k, x, 3.9, 1.2, 1.15, n + 1)
          }
          mullioned(k, 1.35, 0.8, 1.3, 1.6, 3, true)
          k.box(4.1, 4.15, 0.2, 2, 2.5, 0.4, plaster)
          for (let i = 0; i <= 6; i++) k.box(3.13 + i * 0.323, 3.45, 0.42, 0.1, 1.1, 0.05, dark)
          k.box(4.1, 2.93, 0.42, 2.1, 0.12, 0.06, dark)
          k.at(0, 0, 0.36, 0, () => mullioned(k, 4.1, 4.1, 1.8, 1.05, 4))
          mullioned(k, 4.1, 0.8, 1.7, 1.6, 4, true)
          // Garden door
          k.box(6.7, 1.15, 0.03, 1.2, 2.3, 0.09, dark)
          for (const s of [-0.28, 0.28]) panel(k, 6.7 + s - 0.22, 6.7 + s + 0.22, 0.3, 2.15, 0.08, glass)
        },
        null,
        (w) => {
          // Timbered upper wall over the porch
          k.box(w / 2, 4.75, 0.04, w, 1.5, 0.1, plaster)
          for (let i = 0; i <= 8; i++) k.box(0.1 + (i * (w - 0.2)) / 8, 4.75, 0.1, 0.13, 1.5, 0.05, dark)
          for (const x of [3.6, 5.2, 6.8]) mullioned(k, x, 4.2, 1, 1.05, 2)
        },
        null,
      ])
      cap(k, [6, 15, -7.2, -0.35], 'x', { ...roof, eaves: 5.5, ridge: 9.2, verge: 0 })
      for (const [x, wide] of [
        [8.5, 1.3],
        [10.55, 1.6],
        [12.6, 1.3],
      ]) {
        k.box(x, 7.65, -1.95, wide + 0.3, 1, 1.9, dark)
        k.at(0, 0, -1, 0, () =>
          ribbon(k, x - wide / 2, x + wide / 2, 7.3, 8, wide > 1.4 ? 3 : 2, '#e2dfd4', 0.06, 0.06)
        )
        k.box(x, 8.19, -1.85, wide + 0.6, 0.09, 2.3, lead)
      }
      // East gable to the garden
      shell(k, rect(14.7, 20.6, -7.2, 0), [-0.35, 5], red, [
        (w) => {
          mullioned(k, w / 2 + 0.3, 0.8, 2.1, 1.6, 5, true)
          mullioned(k, w / 2 + 0.3, 3.75, 2.1, 1.15, 4)
        },
        undefined,
        null,
        undefined,
      ])
      cap(k, [14.7, 20.6, -7.2, 0], 'z', { ...roof, eaves: 5, ridge: 9.1 })
      // Stair gable to the yard, and the range behind it
      shell(k, rect(12, 18, -12, -7), [-0.35, 5], red, [
        null,
        undefined,
        (w) => {
          mullioned(k, 1.5, 4, 1, 1.4, 2)
          mullioned(k, 3.8, 2.7, 1.05, 2.9, 2, true)
          mullioned(k, 1.5, 0.95, 1.2, 1.3, 2)
          mullioned(k, 4.4, 0.95, 0.9, 1.1, 2)
        },
        undefined,
      ])
      cap(k, [12, 18, -12, -5], 'z', { ...roof, eaves: 5, ridge: 8.8 })
      shell(k, rect(18, 24.4, -12, -5), [-0.35, 4.6], red, [
        undefined,
        (w) => mullioned(k, w / 2, 2.9, 1, 1.1, 2),
        (w) => {
          mullioned(k, 1.2, 3.1, 0.6, 0.85, 1)
          mullioned(k, 4.3, 3.1, 0.6, 0.85, 1)
          mullioned(k, w - 1.9, 0.9, 1.7, 1.3, 4)
          k.box(3.6, 2.55, 0.35, 5, 0.12, 0.7, tile)
        },
        null,
      ])
      cap(k, [15, 24.4, -12, -5], 'x', { ...roof, eaves: 4.6, ridge: 8.2 })
      // Porch in the yard: brick arch and gable before a lean-to
      shell(k, rect(6.4, 12, -10.1, -7.2), [-0.35, 2.5], red, [
        null,
        null,
        (w) => {
          mullioned(k, 0.8, 1.2, 0.8, 0.9, 2)
          mullioned(k, w - 0.8, 1.2, 0.8, 0.9, 2)
        },
        null,
      ])
      sheet(
        k,
        [
          [12, 2.4, -10.45],
          [6.4, 2.4, -10.45],
          [6.4, 4.1, -7.15],
          [12, 4.1, -7.15],
        ],
        tile
      )
      const porch = seen('brick:#b5794f')
      shell(k, rect(7.7, 10.7, -11.5, -8.6), [-0.35, 2.7], porch, [
        null,
        undefined,
        (w) => {
          arch(k, w / 2, 2.1, 1.65, 0.02, dark)
          arch(k, w / 2, 1.8, 1.65, 0.04, glass)
          k.box(w / 2, 0.85, 0.05, 1.8, 1.75, 0.06, timber)
          k.box(w / 2, 0.85, 0.085, 0.03, 1.75, 0.02, dark)
        },
        undefined,
      ])
      cap(k, [7.7, 10.7, -11.5, -7.4], 'z', { ...roof, wall: porch, eaves: 2.7, ridge: 4.5, over: 0.2 })
      for (const [x, z, top, pots] of [
        [2.6, -4.6, 10.4, 3],
        [10.4, -4.9, 10.9, 2],
        [19.6, -5.6, 10.7, 2],
        [22.6, -8.4, 9.6, 2],
      ])
        stack(k, x, z, 6, top, red, pots)
      // Joint to the east range, with a way through
      shell(k, rect(20.6, 25.3, -5, 3), [-0.35, 5.9], brick, [
        null,
        (w) => range(k, w, 'nn', { h: 5.9, floors: 2, bare: true, edge: 0.35 }),
        null,
        (w) => range(k, w, 'n', { h: 5.9, floors: 2, bare: true, edge: 0.35 }),
      ])
      deck(k, rect(20.6, 25.3, -5, 3), 5.88, felt)
      // College office
      const office = rect(24.6, 35, -12.2, -3.2)
      shell(k, office, [-0.35, 5.4], brick, [
        (w) => gardenRoom(k, w, { open: 3, n: 8 }),
        (w) => gardenRoom(k, w, { open: 0, n: 6 }),
        (w) => gardenRoom(k, w, { open: 0, n: 8 }),
        null,
      ])
      cap(k, [25, 34.6, -11.7, -3.7], 'x', {
        eaves: 6.28,
        ridge: 6.6,
        finish: metal,
        wall: lead,
        hips: [2, 2],
        over: 0.05,
        trim: lead,
      })
    })
    return true
  },
}
export default model
