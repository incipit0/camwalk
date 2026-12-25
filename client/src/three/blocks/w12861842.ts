import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { foot, quad } from '../regional/mathsCentreParts'
import { glazed, sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Isaac Newton Institute for Mathematical Sciences, opened in July 1992, by Duncan
// Annand of Annand and Mustoe (keithmoffatt.com/newton-institute). Buff brick under a
// slate pyramid with a glazed cap, and a lower ground floor under its own slate skirt.
// Measured: eaves, slopes, cap and skirts, Environment Agency 1 m lidar, December 2019.
// South front, corner bay, dormers and cap: Isaac_Newton_Institute_building.jpg on
// Wikimedia Commons, 13 March 2008. Clerestory of the court sides and roof gablets:
// aerial view on cullinanstudio.com/project-cms.
// Estimated: the windows of the ground floor on the north, east and west.
const middle: [number, number] = [-996, -625.2],
  yaw = -0.3424,
  brick = 'stock:#f4dcc2',
  slate = 'slate:#6b6d73',
  white = '#eceae3',
  frame = '#3b4043',
  low = 4.8,
  // Upper floors stand a little north and east of the middle
  shift: [number, number] = [0.2, -0.6],
  upper = 11.8,
  lower = 13.5

/** Pyramid slopes from a square eaves line to a smaller square, or to a point. */
function hip(k: Kit, out: number, y: number, within: number, Y: number, finish = slate) {
  for (let s = 0; s < 4; s++)
    k.at(0, 0, 0, (s * Math.PI) / 2, () => {
      sheet(
        k,
        [
          [-out, y, out],
          [out, y, out],
          [within, Y, within],
          [-within, Y, within],
        ],
        finish
      )
      sheet(
        k,
        [
          [-out, y - 0.05, out - 0.7],
          [out, y - 0.05, out - 0.7],
          [out, y - 0.05, out],
          [-out, y - 0.05, out],
        ],
        white
      )
      k.box(0, y - 0.03, out + 0.03, 2 * out + 0.12, 0.13, 0.1, 'metal:#3a3d3f')
    })
}

const win = { frame, sill: 'stone:#dcd0b8', lights: 1 }

/** Ground floor with its skirt of slate. The west half of the south front stands back. */
function groundFloor(k: Kit) {
  const eaves = 9.45,
    top = 10.75
  // One run of wall in its own frame, seen from outside, with the slope to the upper wall
  const run = (
    x: number,
    z: number,
    turn: number,
    w: number,
    deep: number,
    ends: [number, number],
    paint: () => void
  ) =>
    k.at(x, 0, z, turn, () => {
      quad(k, -w / 2, w / 2, Math.min(low, foot(k, -w / 2, w / 2) - 0.2), eaves + 0.05, 0, brick)
      const [l, r] = [-w / 2 - 0.55, w / 2 + 0.55]
      sheet(
        k,
        [
          [l, eaves, 0.55],
          [r, eaves, 0.55],
          [r - ends[1], top, -deep],
          [l + ends[0], top, -deep],
        ],
        slate
      )
      sheet(
        k,
        [
          [l, eaves - 0.04, -0.02],
          [r, eaves - 0.04, -0.02],
          [r, eaves - 0.04, 0.55],
          [l, eaves - 0.04, 0.55],
        ],
        white
      )
      k.box(0, eaves - 0.02, 0.58, r - l, 0.12, 0.1, 'metal:#3a3d3f')
      k.box(0, eaves - 0.32, 0.03, w, 0.14, 0.06, brick)
      paint()
    })
  const row = (places: number[], y = 6.1, h = 1.85, w = 1.15) => {
    for (const x of places) glazed(k, x, y, w, h, { ...win, frame: white })
  }
  const n = upper - shift[1],
    e = upper + shift[0],
    q = upper - shift[0],
    s = upper + shift[1]
  // North, towards the court
  run(0, -lower, Math.PI, 2 * lower, lower - n, [lower - e + 0.55, lower - q + 0.55], () => {
    row([-11.6, -9.2, -6.8, 6.8, 9.2, 11.6])
    const y = k.ground(0, 0.5)
    k.box(0, y + 1.5, 0.05, 3.6, 3, 0.1, `metal:${frame}`)
    for (const x of [-1.25, -0.42, 0.42, 1.25])
      quad(k, x - 0.36, x + 0.36, y + 0.1, y + 2.8, 0.11, 'glass:#5b6c74')
    row([-3.4, 3.4], 6.1, 1.85, 1.6)
  })
  run(lower, 0, Math.PI / 2, 2 * lower, lower - e, [lower - s + 0.55, lower - n + 0.55], () =>
    row([-11.3, -8.4, -5.5, -2.6, 0.3, 3.2, 6.1, 9, 11.6])
  )
  run(-lower, -0.6, -Math.PI / 2, 25.8, lower - q, [lower - n + 0.55, 0.9], () =>
    row([-11, -8, -5, -2, 4, 7, 10])
  )
  // South: the projecting east part, then the set-back half with the main entrance
  const split = 3.4,
    back = 12.4
  run((split + lower) / 2, lower, 0, lower - split, lower - s, [0.55, lower - e + 0.55], () => {
    for (const [x, y, w, h] of [
      [-3.6, 6.4, 1.15, 1.5],
      [3.6, 5.95, 1.3, 2.4],
    ]) {
      glazed(k, x, y, w, h, { ...win, frame: white })
      quad(k, x - w / 2 + 0.1, x + w / 2 - 0.1, y + 0.1, y + h * 0.7, 0.05, 'matte:#d9d8d2')
    }
    k.box(0.2, 6.6, 0.03, 2.3, 3.2, 0.08, `metal:${frame}`)
    for (let i = 0; i < 7; i++) k.box(0.2, 7.35 + i * 0.12, 0.09, 2.1, 0.05, 0.06, `metal:${frame}`)
    for (const x of [-0.35, 0.75]) quad(k, x - 0.5, x + 0.5, 5.1, 7.2, 0.08, 'matte:#a08d74')
  })
  k.at(split, 0, (back + lower) / 2, -Math.PI / 2, () => quad(k, -0.55, 0.55, low, 10.2, 0, brick))
  run((split - lower) / 2, back, 0, lower + split, back - s, [0.6, 0.55], () => {
    row([-7.1, 1.6, 3.1, 6.2], 6.2, 1.5, 0.85)
    const y = k.ground(-3, 0.5)
    k.box(-3, y + 1.6, 0.03, 6.4, 3.2, 0.08, white)
    for (let i = 0; i < 6; i++) quad(k, -6 + i, -5.06 + i, y + 0.12, y + 2.55, 0.08, 'glass:#4d5c63')
    k.box(-3, y + 2.62, 0.08, 6, 0.1, 0.1, white)
    k.sign(
      -3,
      y + 2.92,
      0.1,
      5.6,
      0.3,
      'Isaac Newton Institute for Mathematical Sciences',
      '#eceae3',
      '#33383b',
      0,
      {
        border: false,
      }
    )
  })
}

/** Two upper floors, the great slate roof and its glazed cap. */
function above(k: Kit) {
  const eaves = 13.45,
    out = upper + 0.5,
    fall = (17.15 - eaves) / (out - 4.3)
  for (let s = 0; s < 4; s++)
    k.at(0, 0, 0, (s * Math.PI) / 2, () =>
      k.at(0, 0, upper, 0, () => {
        quad(k, -upper, upper, 9.6, eaves + 0.15, 0, brick)
        k.box(0, eaves - 0.3, 0.03, 2 * upper, 0.16, 0.07, brick)
        if (s) {
          // Pairs of small lights between the two roofs
          for (let i = 0; i < 6; i++) {
            const x = (i - 2.5) * 3.7
            for (const d of [-0.52, 0.52])
              glazed(k, x + d, 11.35, 0.95, 1.15, { ...win, frame: white, sill: '' })
          }
          return
        }
        const places = [-8.6, -5.4, -2.2, 1]
        // White sash with a pale blind in its lower half
        const sash = (x: number, y: number, w: number, h: number) => {
          glazed(k, x, y, w, h, { ...win, frame: white, transom: 0.5 })
          quad(k, x - w / 2 + 0.09, x + w / 2 - 0.09, y + 0.09, y + h * 0.47, 0.05, 'matte:#d9d8d2')
        }
        for (const x of places) {
          sash(x, 10.55, 1.15, 1.55)
          // Half dormer: the wall runs on up through the eaves under a gablet
          k.box(x, 13.45, 0.03, 1.75, 1.9, 0.12, brick)
          k.at(0, 0, 0.1, 0, () => sash(x, 12.65, 1.1, 1.65))
          const a: P3 = [x - 1, 14.35, 0.25],
            b: P3 = [x + 1, 14.35, 0.25],
            c: P3 = [x, 15.15, 0.25],
            deep = -1.9
          sheet(
            k,
            [
              [x - 0.85, 14.35, 0.1],
              [x + 0.85, 14.35, 0.1],
              [x, 15.05, 0.1],
            ],
            white
          )
          sheet(k, [b, [x + 1, 14.35, deep], [x, 15.15, deep - 1.6], c], slate)
          sheet(k, [[x - 1, 14.35, deep], a, c, [x, 15.15, deep - 1.6]], slate)
          for (const m of [-1, 1])
            k.at(x + m * 0.875, 0, -0.7, (m * Math.PI) / 2, () => quad(k, -0.75, 0.75, 13.2, 14.38, 0, brick))
        }
        sash(6.6, 11.5, 1.2, 1.8)
        for (const x of [-10.2, -0.6, 3.4, 7.6]) k.box(x, 11.9, 0.06, 0.09, 3, 0.09, 'metal:#2f3234')
      })
    )
  hip(k, out, eaves, 4.3, 17.15)
  // Glazed gablets on the slopes
  for (let s = 0; s < 4; s++)
    k.at(0, 0, 0, (s * Math.PI) / 2, () => {
      for (const x of [-3.1, 3.1]) {
        const z = 7.3,
          y = eaves + (out - z) * fall - 0.05,
          back = z - 1.15 / fall
        sheet(
          k,
          [
            [x - 1.1, y, z],
            [x + 1.1, y, z],
            [x, y + 1.15, z],
          ],
          'matte:' + white
        )
        sheet(
          k,
          [
            [x - 0.6, y + 0.18, z + 0.02],
            [x + 0.6, y + 0.18, z + 0.02],
            [x, y + 0.8, z + 0.02],
          ],
          'glass:#51616a'
        )
        sheet(
          k,
          [
            [x + 1.1, y, z],
            [x, y + 1.15, back],
            [x, y + 1.15, z],
          ],
          'metal:#8d9599'
        )
        sheet(
          k,
          [
            [x - 1.1, y, z],
            [x, y + 1.15, z],
            [x, y + 1.15, back],
          ],
          'metal:#8d9599'
        )
      }
      // Cap with a row of lights on each side
      k.at(0, 0, 4.25, 0, () => {
        quad(k, -4.25, 4.25, 17, 18.6, 0, white)
        for (let i = 0; i < 6; i++)
          quad(k, (i - 3) * 1.38 + 0.12, (i - 2) * 1.38 - 0.12, 17.4, 18.35, 0.02, 'glass:#64767e')
      })
    })
  hip(k, 4.95, 18.55, 0.05, 20.35)
  k.rod(0, 20.3, 0, 0, 21.2, 0, 0.03, white, 5)
}

/** Canted stair bay on the south-west corner under a slate cap. */
function bay(k: Kit) {
  const [x, z] = [-10.9, 11.2],
    ring: [number, number][] = [
      [-2.1, -0.6],
      [-2.1, 1],
      [-1, 2.1],
      [1, 2.1],
      [2.1, 1],
      [2.1, -0.6],
    ],
    eaves = 13.5
  k.at(x, 0, z, 0, () => {
    ring.slice(1).forEach((b, i) => {
      const a = ring[i],
        w = Math.hypot(b[0] - a[0], b[1] - a[1])
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
        quad(k, -w / 2, w / 2, 9.6, eaves, 0, brick)
        if (i % 2) glazed(k, 0, 10.6, 0.7, 2.2, { ...win, transom: 0.7 })
      })
      const o = (p: [number, number]): P3 => [p[0] * 1.2, eaves - 0.05, p[1] * 1.2]
      sheet(k, [o(a), o(b), [0, 15, -0.6]], slate)
    })
  })
}

const model: BuildingDetail = {
  id: 'w12861842',
  name: 'Isaac Newton Institute for Mathematical Sciences',
  aliases: ['Isaac Newton Institute', 'Newton Institute'],
  view: [-1003, -600, -999, -613, 6],
  wall: brick,
  eaves: 8,
  roofRise: 0,
  mass(k, site) {
    k.at(middle[0], -foundationLevel(site), middle[1], yaw, () => {
      groundFloor(k)
      k.at(shift[0], 0, shift[1], 0, () => above(k))
      bay(k)
    })
    return true
  },
}
export default model
