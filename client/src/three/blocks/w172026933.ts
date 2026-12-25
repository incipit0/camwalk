import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { fins, foot, screen } from '../regional/botanicWestParts'
import { on } from '../regional/groveParts'
import { deck, flat, hipped } from '../regional/hillsVillas'
import { pitched } from '../regional/placeParts'
import { quad } from '../regional/stationTerrace'
import type { BuildingDetail } from './types'

// Sancton Wood School, 57 Bateman Street, the senior half of the school at St Paul's Road.
// Built as a language school in 1983 and 1984 by Cambridge Design.
//
// Measured: the wide eaves, the roof rising to the glazed hall in the middle and the
// low terrace at the back, Environment Agency 1 m height survey, 11 December 2019.
// Seen: the street front in November 2000, five bays of boxed windows with splayed
// sides and louvres between round columns, over a ground floor set back.
// https://www.cambridge2000.com/cambridge2000/html/0011/PB032781.html
// Address of the school in its handbook for 2025 and 2026: https://www.sanctonwood.co.uk/contact/
//
// Estimates: the other three sides, which repeat the bands of the front, the ends of
// the hall, the door and the lettering-free entrance.
const panelTint = '#b3aa98',
  joint = '#8d8575',
  column = '#a49a87',
  frame = '#7e7768',
  blind = '#e4e3dc',
  roof = 'slate:#5d5a55',
  dark = '#33332f'
const eaves = 12.35
/** Two bands of ribbed panels, below the first and the second floor windows. */
const bands: Vec2[] = [
  [4.25, 5.6],
  [8.05, 9.25],
]
const lights: Vec2[] = [
  [5.6, 7.7],
  [9.25, 11.4],
]

/** Window box with splayed ends, louvred at its sides. Its front stands at z = 0. */
function box(k: Kit, x: number, half: number, [y, Y]: Vec2) {
  const back = -0.85,
    splay = 0.62
  flat(k, x - half, x + half, y, Y, 0, 'glass:#4a5254')
  for (let i = 0; i <= 4; i++) {
    const u = x - half + (half * i) / 2
    flat(k, u - 0.035, u + 0.035, y, Y, 0.03, frame)
  }
  const rows = 6
  for (let i = 1; i < rows; i++) {
    const v = y + ((Y - y) * i) / rows
    flat(k, x - half, x + half, v - 0.03, v + 0.03, 0.02, i % 2 ? '#a9a596' : frame)
  }
  for (const s of [-1, 1]) {
    const a: Vec2 = s < 0 ? [x - half - splay, back] : [x + half, 0],
      b: Vec2 = s < 0 ? [x - half, 0] : [x + half + splay, back]
    on(k, a, b, (w) => {
      flat(k, 0, w, y, Y, 0, '#6d695e')
      for (let i = 0; i < 9; i++) {
        const v = y + 0.1 + ((Y - y - 0.1) * i) / 9
        flat(k, 0.08, w - 0.08, v, v + 0.1, 0.012, '#c0bba9')
      }
    })
  }
  // Rolled blind in its white box
  k.box(x, Y + 0.17, -0.2, 2 * half + 0.7, 0.34, 0.75, blind)
}
/** One side in the bands of the front: glass and louvres between the panels. */
function plainSide(k: Kit, w: number, base: number) {
  flat(k, 0, w, base, bands[0][0], 0, 'brick:#a08a6c')
  for (const [y, Y] of bands) flat(k, 0, w, y, Y, 0.02, panelTint)
  flat(k, 0, w, 11.4, eaves + 0.1, 0, panelTint)
  for (const [y, Y] of lights) {
    const n = Math.max(1, Math.round(w / 6.6))
    for (let i = 0; i < n; i++) {
      const [l, r] = [(w * i) / n, (w * (i + 1)) / n]
      flat(k, l, l + 0.5, y, Y, 0, panelTint)
      flat(k, r - 0.5, r, y, Y, 0, panelTint)
      if (r - l > 1.6) screen(k, [l + 0.5, r - 0.5], [y, Y], -0.08, { step: 1.35, rails: [Y - 0.6], frame })
    }
  }
  if (w < 9) return
  const m = Math.round(w / 5)
  for (let i = 0; i < m; i++)
    screen(k, [((i + 0.2) * w) / m, ((i + 0.8) * w) / m], [0.9, 2.9], 0.03, { step: 1.2, frame, rails: [2.3] })
}

const model: BuildingDetail = {
  id: 'w172026933',
  name: 'Sancton Wood School, Bateman Street',
  view: [790, 938.9, 793.5, 951.2, 5],
  wall: panelTint,
  roof,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 7) return false
    const base = foot(k)
    // Where the rear wall of the upper floors meets the east side
    const corner: Vec2 = [814.5, 979.9]
    on(k, p[5], p[6], (w) => {
      const n = 5,
        pitch = w / n
      // Ground floor set back behind the columns, open at its west end
      k.at(0, 0, -2.2, 0, () => {
        flat(k, 0, w - pitch, base, 0.9, 0, 'brick:#a08a6c')
        screen(k, [0, 2 * pitch], [0.9, 4.1], 0, { step: 1.1, rails: [3.1], frame })
        screen(k, [2 * pitch, 3 * pitch], [0.02, 4.1], 0.02, {
          step: 1.3,
          rails: [2.3],
          frame,
          glass: 'glass:#59656a',
        })
        screen(k, [3 * pitch, w - pitch], [3.3, 4.1], 0, { step: 1.3, frame })
        flat(k, 3 * pitch, w - pitch, 0.9, 3.3, 0, panelTint)
        // Way in for cars, below the last bay
        screen(k, [w - pitch, w], [base, 4.2], -3, {
          step: 1.65,
          rails: [1.1, 2.4],
          frame,
          glass: 'glass:#4a5254',
        })
        on(k, [w - pitch, 0], [w - pitch, -3], (deep) => flat(k, 0, deep, base, 4.2, 0, 'brick:#a08a6c'))
        on(k, [w - 0.02, -3], [w - 0.02, 0.9], (deep) => flat(k, 0, deep, base, 4.2, 0, panelTint))
      })
      deck(
        k,
        [
          [0, 0],
          [w, 0],
          [w, -5.2],
          [0, -5.2],
        ],
        4.25,
        '#8b8475',
        true
      )
      flat(k, 0, w, bands[0][0], eaves, -0.9, dark)
      for (const [y, Y] of bands) {
        k.box(w / 2, (y + Y) / 2, -0.42, w, Y - y, 0.95, panelTint)
        flat(k, 0, w, (y + Y) / 2 - 0.02, (y + Y) / 2 + 0.02, 0.058, joint)
        for (let i = 1; i < 3 * n; i++)
          flat(k, (w * i) / (3 * n) - 0.012, (w * i) / (3 * n) + 0.012, y, Y, 0.058, joint)
      }
      for (let i = 0; i < n; i++) for (const row of lights) box(k, (i + 0.5) * pitch, pitch / 2 - 1.15, row)
      for (let i = 0; i <= n; i++) {
        const x = Math.min(w - 0.3, Math.max(0.3, i * pitch))
        k.cyl(x, (base + eaves) / 2, -0.5, 0.26, 0.26, eaves - base, column, 10)
      }
      k.box(w / 2, 11.95, -0.5, w, 0.42, 0.7, panelTint)
      for (let i = 0; i < 22; i++) k.box(((i + 0.5) * w) / 22, 12.02, 0.45, 0.1, 0.2, 1.1, dark)
    })
    on(k, p[6], p[0], (w) => plainSide(k, w, base))
    on(k, p[0], p[1], (w) => plainSide(k, w, base))
    on(k, p[1], corner, (w) => {
      plainSide(k, w, 2)
    })
    on(k, corner, p[4], (w) => plainSide(k, w, base))
    on(k, p[4], p[5], (w) => plainSide(k, w, base))
    // Low rooms below a terrace at the back
    const low: Vec2[] = [p[1], p[2], p[3], corner]
    deck(k, low, 2.1, 'flags:#b7b1a3')
    for (const [a, b] of [
      [p[1], p[2]],
      [p[2], p[3]],
      [p[3], corner],
    ] as [Vec2, Vec2][])
      on(k, a, b, (w) => {
        flat(k, 0, w, base, 2.1, 0, 'brick:#a08a6c')
        k.box(w / 2, 3.05, -0.1, w, 0.06, 0.06, 'metal:#8f9391')
        fins(k, [0.1, w - 0.1], [2.1, 3.05], [-0.12, -0.08], {
          step: 0.5,
          thick: 0.03,
          finish: 'metal:#8f9391',
        })
      })
    hipped(k, [p[0], corner, p[5], p[6]], {
      eaves: eaves + 0.1,
      top: 14.35,
      run: 8,
      finish: roof,
      over: 0.95,
      trim: dark,
    })
    // Glazed hall with its ridge along the street
    k.at(796.6, 0, 966.7, 0.13, () => {
      const [l, d] = [10.4, 8.4]
      for (const s of [0, Math.PI])
        k.at(0, 0, 0, s, () => k.at(0, 0, d, 0, () => screen(k, [-l, l], [14.3, 14.9], 0, { step: 1.5 })))
      pitched(k, {
        w: l,
        d,
        eaves: 14.8,
        ridge: 18.1,
        finish: roof,
        wall: panelTint,
        over: 0.4,
        verge: 0.3,
        trim: dark,
      })
      for (const s of [-1, 1])
        k.at(s * (l + 0.03), 0, 0, (s * Math.PI) / 2, () => {
          quad(k, [-5.6, 14.9, 0], [5.6, 14.9, 0], [1.2, 17.1, 0], [-1.2, 17.1, 0], 'glass:#4f5c62')
          for (const x of [-3.6, -1.2, 1.2, 3.6])
            k.box(x, 14.9 + (x * x < 4 ? 1.1 : 0.5), 0.02, 0.07, x * x < 4 ? 2.2 : 1, 0.05, frame)
        })
      // Roof lights along both slopes
      for (const x of [-7, -3.5, 0, 3.5, 7])
        for (const s of [-1, 1]) {
          const y = (z: number) => 18.1 - (3.3 * z) / d + 0.05
          const [a, b] = [2, 4.6]
          if (s > 0)
            quad(
              k,
              [x - 0.8, y(b), b],
              [x + 0.8, y(b), b],
              [x + 0.8, y(a), a],
              [x - 0.8, y(a), a],
              'glass:#8fa3ad'
            )
          else
            quad(
              k,
              [x + 0.8, y(b), -b],
              [x - 0.8, y(b), -b],
              [x - 0.8, y(a), -a],
              [x + 0.8, y(a), -a],
              'glass:#8fa3ad'
            )
        }
    })
    return true
  },
}
export default model
