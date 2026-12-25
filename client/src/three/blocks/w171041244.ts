import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { foot } from '../regional/botanicWestParts'
import { chimney, hipped, on } from '../regional/groveParts'
import { bar, deck, flat, onSite, sash, wall, type Opening } from '../regional/hillsVillas'
import type { BuildingDetail } from './types'

// The Ancient India and Iran Trust, 23 Brooklands Avenue, a villa of the 1860s.
//
// Measured: eaves of 8 m, the roof with its hollow centre and the long north wing,
// Environment Agency 1 m height survey, flown on 11 December 2019.
// Seen: the garden front, April 2000: grey gault brick, five bays of white sashes, small
// brackets under the eaves, a black iron porch with a tented roof over six steps, tall stacks.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4060493.html
// Estimates: the sides, the rear and the windows of the wing.
const brick = 'stock:#b9bab5',
  head = 'stock:#cdcabd',
  slate = 'slate:#5d6268',
  white = '#efeee8',
  black = 'metal:#22262a'
const eaves = 7.95,
  floor = 1.05
const [wide, deep] = [14.72, -12.3]

const light = (x: number, y: number, w = 1.2, h = 2.1): Opening =>
  sash(x, y, w, h, { panes: [2, 2], frame: white, sill: 'stone:#dcd8cc' })
function lintels(k: Kit, openings: Opening[]) {
  for (const { ring } of openings) {
    const [[l], [r], [, t]] = ring
    flat(k, l - 0.14, r + 0.14, t, t + 0.26, 0.012, head)
  }
}
function side(k: Kit, a: Vec2, b: Vec2, base: number, top: number, openings: Opening[] = []) {
  on(k, a, b, (w) => {
    wall(k, [0, w, base, top], brick, openings)
    lintels(k, openings)
  })
}
const pair = (...xs: number[]) =>
  xs.flatMap((x) => [light(x, floor + 0.35, 1.2, 2.2), light(x, 5.05, 1.15, 1.95)])

/** Iron porch with trellised sides under a tented lead roof, and the steps up to it. */
function porch(k: Kit) {
  const [x, half, out] = [wide / 2, 1.5, 1.5]
  k.box(x, floor / 2 - 0.2, out / 2, 2 * half + 0.2, floor + 0.4, out, 'stone:#a8a294')
  for (let i = 0; i < 5; i++) {
    const y = floor - 0.18 * (i + 1)
    k.box(x, y / 2 - 0.2, out + 0.15 + i * 0.3, 2, y + 0.4, 0.3, 'stone:#b2ac9d')
  }
  for (const s of [-1, 1]) {
    k.box(x + s * 1.25, floor / 2 - 0.1, out + 0.9, 0.36, floor + 0.2, 1.9, brick)
    for (const z of [0.08, out - 0.06]) k.box(x + s * half, floor + 1.35, z, 0.07, 2.7, 0.07, black)
    k.box(x + s * (half - 0.5), floor + 1.35, out - 0.06, 0.05, 2.7, 0.05, black)
    k.at(x + s * half, 0, 0, (s * Math.PI) / 2, () => {
      for (let i = 1; i < 6; i++) bar(k, (-s * i * out) / 6, floor, floor + 2.7, 0, black)
      for (let i = 0; i < 6; i++) k.box((-s * out) / 2, floor + 0.2 + i * 0.48, 0, out, 0.03, 0.03, black)
    })
    for (let i = 0; i < 4; i++)
      k.box(x + s * (half - 0.25), floor + 0.3 + i * 0.7, out - 0.06, 0.5, 0.03, 0.03, black)
  }
  // Tent in three pitches
  const steps: Vec2[] = [
    [0, 3.0],
    [0.35, 3.2],
    [0.85, 3.6],
    [1.4, 4.2],
  ]
  steps.slice(1).forEach(([d, y], i) => {
    const [c, low] = steps[i],
      at = (q: number) => ({
        l: x - half - 0.15 + q * 0.75,
        r: x + half + 0.15 - q * 0.75,
        z: out + 0.15 - q * 1.1,
      })
    const [a, b] = [at(c), at(d)],
      [v, V] = [floor + low - 0.25, floor + y - 0.25]
    k.tri([a.l, v, a.z], [a.r, v, a.z], [b.r, V, b.z], black)
    k.tri([a.l, v, a.z], [b.r, V, b.z], [b.l, V, b.z], black)
    k.tri([a.r, v, a.z], [a.r, v, 0], [b.r, V, 0], black)
    k.tri([a.r, v, a.z], [b.r, V, 0], [b.r, V, b.z], black)
    k.tri([a.l, v, 0], [a.l, v, a.z], [b.l, V, b.z], black)
    k.tri([a.l, v, 0], [b.l, V, b.z], [b.l, V, 0], black)
  })
}

const model: BuildingDetail = {
  id: 'w171041244',
  name: 'The Ancient India and Iran Trust',
  view: [772, 1325, 771.6, 1306.9, 4],
  wall: brick,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 8) return false
    const base = foot(k)
    onSite(k, p[2], p[3], () => {
      const bays = [1.9, 4.45, 7.36, 10.3, 12.8]
      on(k, [0, 0], [wide, 0], (w) => {
        const row = [
          ...bays.filter((_, i) => i !== 2).map((x) => light(x, floor + 0.35, 1.2, 2.3)),
          ...bays.map((x) => light(x, 5.05, 1.15, 1.95)),
        ]
        wall(k, [0, w, base, eaves], brick, row)
        lintels(k, row)
        // Double door between panels, under a stone arch
        k.box(w / 2, floor + 1.3, 0.03, 1.9, 2.6, 0.06, white)
        k.box(w / 2, floor + 1.15, 0.07, 1.3, 2.3, 0.05, '#1d2123')
        for (const s of [-0.32, 0.32]) k.box(w / 2 + s, floor + 1.55, 0.1, 0.4, 0.8, 0.02, 'glass:#56626a')
        porch(k)
      })
      side(k, [wide, 0], [wide, deep], base, eaves, pair(2.4, 6.2, 9.9))
      side(k, [wide, deep], [7.9, deep], base, eaves, pair(1.8, 5))
      side(k, [0, deep], [0, 0], base, eaves, pair(2.4, 6.2, 9.9))
      side(k, [1.5, deep], [0, deep], base, eaves)
      const [low, end] = [7.2, -25.7]
      side(k, [7.9, deep], [7.9, end], base, low, pair(2.2, 5.4, 8.6, 11.6))
      side(k, [7.9, end], [1.45, end], base, low, pair(1.8, 4.6))
      side(k, [1.45, end], [1.45, deep], base, low, pair(2.2, 5.4, 8.6, 11.6))
      const look = { over: 0.55, trim: white, gutter: black }
      // Two hipped ranges with a valley between them, closed at both ends
      hipped(k, [0, -6.4, wide, 0], [eaves, 9.95], slate, look)
      hipped(k, [0, deep, wide, deep + 6.4], [eaves, 9.95], slate, look)
      hipped(k, [0, deep, 6.4, 0], [eaves, 9.95], slate, look)
      hipped(k, [wide - 6.4, deep, wide, 0], [eaves, 9.95], slate, look)
      deck(
        k,
        [
          [3.2, -3.2],
          [wide - 3.2, -3.2],
          [wide - 3.2, -9.1],
          [3.2, -9.1],
        ],
        8.7,
        'metal:#868b90'
      )
      hipped(k, [1.45, end, 7.9, deep + 1], [low, 8.35], slate, { ...look, over: 0.35, ends: [3, 0] })
      for (let i = 0; i < 26; i++) k.box((i + 0.5) * (wide / 26), eaves - 0.31, 0.2, 0.1, 0.18, 0.4, white)
      for (const [x, z] of [
        [0.45, -4.2],
        [wide - 0.45, -4.2],
        [4.6, -6.8],
        [10.2, -7.4],
      ])
        chimney(k, x, z, [6, 11.4], x < 1 || x > 14 ? [0.75, 1.5] : [1.6, 0.7], brick, x < 1 || x > 14 ? 2 : 4)
      chimney(k, 4.7, -18.5, [6, 9.6], [1.3, 0.65], brick, 3)
    })
    return true
  },
}
export default model
