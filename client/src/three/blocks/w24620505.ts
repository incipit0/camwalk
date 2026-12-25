import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel } from '../regional/hughesHall'
import {
  brick,
  deck,
  felt,
  frame,
  from,
  frustum,
  gardenRoom,
  glass,
  lead,
  metal,
  pipe,
  range,
  rect,
  ribbon,
  seen,
  shell,
  timber,
} from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// Dining hall and combination room of Wolfson College, with the club room below. Ferrey and
// Mennim of York, opened in 1977. Pale ribbed concrete over an open arcade.
// Seen: front, east side and garden rooms in photographs of December 2020, roofs in an air
// photograph of about 2018.
// https://www.cambridge-colleges.co.uk/wolfson-college/
// https://www.wolfson.cam.ac.uk/about/our-history
// Rooms and doors: college plan of July 2023.
// https://www.wolfson.cam.ac.uk/sites/default/files/2023-07/college_plan_colour_latest.pdf
// Measured: hall 7.5 m, roof lantern 9.7 m, kitchen plant 9 m, rooms to the west 6.3 m.
// Environment Agency lidar, December 2019.
// Estimated: the west side as a mirror of the east, and the kitchen side.
const pale = seen('render:#d3c4a6'),
  shade = seen('render:#b9ab90'),
  paving = 'flags:#cfc6b4'
const [under, top, bay] = [3.05, 7.55, 3.5]

/** Ribbed wall over the arcade with one tall window to each bay. */
function upper(k: Kit, w: number, n: number, start = 0) {
  for (let i = 0; i <= n; i++) {
    const x = Math.min(w - 0.4, Math.max(0.4, start + i * bay))
    k.box(x, (under + top) / 2, 0.04, 0.8, top - under + 0.16, 0.14, pale)
    if (i % 2 && i < n) pipe(k, x, top - 0.2, 0.16)
  }
  for (let i = 0; i < n; i++) {
    const x = start + (i + 0.5) * bay
    for (const s of [-1, 1]) k.box(x + s * 0.9, (under + top) / 2, 0.06, 0.26, top - under + 0.16, 0.16, pale)
    k.box(x, 5.25, 0.02, 1.3, 2.5, 0.07, frame)
    panel(k, x - 0.56, x + 0.56, 4.9, 6.42, 0.058, glass)
    panel(k, x - 0.56, x + 0.56, 4.08, 4.82, 0.058, glass)
    k.box(x, 3.94, 0.12, 1.42, 0.14, 0.26, lead)
  }
  k.box(w / 2, under + 0.16, 0.03, w, 0.32, 0.1, pale)
}
/** Wall behind the arcade: dark glass and panels of exposed aggregate in turn. */
function lower(k: Kit, w: number, n: number, door = -1) {
  const each = w / n
  for (let i = 0; i < n; i++) {
    const [l, r] = [i * each + 0.25, (i + 1) * each - 0.25],
      m = (l + r) / 2
    if (i === door) {
      ribbon(k, l, r, 0.16, under, 2)
      k.box(m, 1.28, 0.08, 1.9, 2.24, 0.08, timber)
      k.box(m, 1.28, 0.125, 0.04, 2.24, 0.02, frame)
    } else if (i % 2) ribbon(k, l, r, 0.16, under, 3)
    else
      for (let j = 0; j < 3; j++)
        panel(
          k,
          l + (j * (r - l)) / 3 + 0.03,
          l + ((j + 1) * (r - l)) / 3 - 0.03,
          0.2,
          2.9,
          0.02,
          'aggregate:#cbbfa9'
        )
  }
}

const model: BuildingDetail = {
  id: 'w24620505',
  name: 'Wolfson College',
  aliases: ['Wolfson College Dining Hall'],
  view: [-1132, 634, -1129, 610.5, 3.6],
  wall: pale,
  roof: felt,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 13) return false
    from(k, site.points[3], site.points[4], (w) => {
      const back = -29.4
      // Arcade
      k.box(w / 2, -0.12, back / 2, w + 0.7, 0.4, 0.7 - back, paving)
      k.box(w / 2, -0.04, back / 2, w - 0.1, 0.4, -back, paving)
      const post = (x: number, z: number) => k.box(x, under / 2, z, 0.7, under, 0.7, pale)
      for (let i = 1; i < 5; i++) post((i * w) / 5, -0.38)
      for (let i = 0; i < 9; i++) for (const x of [0.38, w - 0.38]) if (x < 1 || i < 8) post(x, -0.38 - i * bay)
      const inner = rect(2.1, w - 2.1, back, -2.1)
      shell(k, inner, [0.1, under], shade, [
        (d) => lower(k, d, 5, 2),
        (d) => lower(k, d, 8),
        null,
        (d) => lower(k, d, 8),
      ])
      deck(k, rect(0, w, back, 0), under, shade, true)
      // Hall above
      const ring = rect(0, w, back, 0)
      shell(k, ring, [under, top], pale, [
        (d) => upper(k, d, 5, (d - 5 * bay) / 2),
        (d) => upper(k, d, 7),
        null,
        (d) => upper(k, d, 8, d - 8 * bay),
      ])
      deck(k, ring, top, felt)
      // Lantern over the hall
      const lantern: [number, number, number, number] = [4, w - 4, -28, -7.6]
      shell(k, rect(...lantern), [top, 9.1], lead, [
        (d) => ribbon(k, 0.2, d - 0.2, top + 0.4, 8.9, 10, lead, 0.06),
        (d) => ribbon(k, 0.2, d - 0.2, top + 0.4, 8.9, 20, lead, 0.06),
        null,
        (d) => ribbon(k, 0.2, d - 0.2, top + 0.4, 8.9, 20, lead, 0.06),
      ])
      k.box(w / 2, 9.14, -17.8, w - 7.4, 0.2, 21, lead)
      frustum(k, [3.8, w - 3.8, -28.2, -7.4], [9.24, 9.75], 1.8, metal)
      // Kitchen
      const kitchen: Vec2[] = rect(-0.2, w + 0.35, -40.4, back)
      const [h, floors] = [7.4, 2]
      shell(k, kitchen, [-0.35, h], brick, [
        null,
        (d) => range(k, d, 'w.w', { h, floors, bare: true }),
        (d) => range(k, d, 'wDwww', { h, floors }),
        (d) => range(k, d, '...', { h, floors, bare: true }),
      ])
      deck(k, kitchen, h - 0.03, felt)
      shell(k, rect(2.4, w - 2.4, -39.2, -33), [h - 0.1, 9], 'metal:#4c4a48', [
        (d) => ribbon(k, 0.1, d - 0.1, h + 0.2, 8.8, 16, 'metal:#6d6a66', 0.08),
      ])
      deck(k, rect(2.4, w - 2.4, -39.2, -33), 9, felt)
      // Rooms towards the west court
      const west = rect(-9.2, -0.2, -37.7, -27.8)
      shell(k, west, [-0.35, 5.4], brick, [
        (d) => gardenRoom(k, d - 1.1, { open: 3, n: 7 }),
        null,
        (d) => gardenRoom(k, d, { open: 0, n: 7 }),
        null,
      ])
      deck(k, rect(-9.2, -0.2, -37.2, -28.3), 6.3, metal)
      shell(k, west, [5.4, 6.28], lead, [null, null, null, undefined])
    })
    return true
  },
}
export default model
