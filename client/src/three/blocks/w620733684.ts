import type { Vec2 } from '../../geo'
import {
  bar,
  block,
  deck,
  framed,
  onPlot,
  opening,
  painted,
  pipe,
  pitch,
  rect,
  slope,
  wall,
} from '../regional/millRoadWork'
import { sheet } from '../regional/homeFinish'
import type { Kit } from '../kit'
import { displayCase } from './shopDisplays'
import type { BuildingDetail } from './types'

// 301 to 305 Mill Road, the shop between Vinery House and Mill Yard. White
// painted brick under dark dentils, five plain windows and one shopfront in
// two parts, red on the left and dark green on the right. The names on the
// boards have changed since 2015, so both boards are left blank.
// The map has a third name, which no photograph shows.
// Hugh Venables, 29 November 2015, https://www.geograph.org.uk/photo/4805797
// John Sutton, 21 August 2021, https://www.geograph.org.uk/photo/6938867
// John Sutton, 26 August 2021, https://www.geograph.org.uk/photo/6944679
const white = painted('#dedad0'),
  frame = '#eceae4',
  grey = '#646c78',
  scarlet = 'enamel:#a42a2c',
  green = 'enamel:#24443a',
  dark = '#2b2928',
  slates = 'slate:#6d6b68'
const wide = 12.64,
  deep = 10.9
const eaves = 6,
  ridge = 8.8,
  top = 3.95,
  bend = 7.4,
  waist = 6.15,
  low = 4.9
const front = (ridge - eaves) / top

const windows: [x: number, w: number][] = [
  [0.82, 0.86],
  [2.38, 0.88],
  [5.42, 0.95],
  [8.5, 0.62],
  [10.4, 0.7],
]

/** Blank coloured notice in a thin metal frame. */
function notice(k: Kit, x: number, y: number, w: number, h: number, z: number, tint: string) {
  k.box(x, y, z, w, h, 0.03, '#b9bab6')
  k.box(x, y, z + 0.012, w - 0.06, h - 0.06, 0.02, tint)
}

function shopfront(k: Kit, floor: (u: number) => number) {
  const base = Math.min(floor(1), floor(11.5)) - 0.12
  const pier = (a: number, b: number, z: number, tint: string, high = 2.95) =>
    k.box((a + b) / 2, (base + high) / 2, z - 0.1, b - a, high - base, 0.2 + z, tint)
  // Painted wall and piers. The bays between them are set back.
  pier(0, 0.24, 0.05, '#d5d3cc')
  pier(3.52, 3.7, 0.05, '#e4e2db')
  pier(3.7, 4.3, 0.02, grey)
  pier(6.95, 9.3, 0.02, grey)
  pier(11.95, 12.36, 0.02, grey)
  pier(12.36, wide, 0.05, '#dcd9d0')
  // Door bay: a red panel, the open leaf and the glazed one beside it.
  const step = Math.max(0, floor(2))
  k.box(1.88, 1.4, -0.75, 3.3, 3, 0.05, '#3b3734')
  for (const x of [0.25, 3.5]) k.box(x, 1.45, -0.4, 0.04, 2.9, 0.75, '#b8b5ad')
  k.box(1.88, step - 0.07, -0.35, 3.3, 0.16, 0.86, 'stone:#a7a097')
  deck(k, 0.24, 3.52, 0, 0.75, 2.9, '#cfccc4')
  k.box(0.72, step + 0.36, -0.1, 0.92, 0.72, 0.09, grey)
  notice(k, 0.72, step + 1.55, 0.86, 1.6, -0.08, '#a3242b')
  k.box(1.36, 1.4 + step / 2, -0.12, 0.34, 2.8 - step, 0.1, '#737b86')
  k.box(2.02, step + 1.15, -0.62, 0.98, 2.3, 0.03, '#26221f')
  for (let i = 0; i < 4; i++) {
    k.box(1.98, step + 0.45 + i * 0.44, -0.55, 0.7, 0.03, 0.16, '#cdbb86')
    for (let j = 0; j < 5; j++)
      k.box(
        1.72 + j * 0.13,
        step + 0.56 + i * 0.44,
        -0.53,
        0.1,
        0.19,
        0.1,
        ['#c9a13c', '#a63a2c', '#d8d2c0', '#5d7a4a'][(i + j) % 4]
      )
  }
  const leaf = opening(3.0, 0.98, step + 0.02, 2.5, 0.12)
  framed(k, leaf, {
    paint: frame,
    bars: [0.95],
    bar: 0.09,
    solid: [{ from: 0, to: 0.85, tint: frame }],
    seed: 2,
  })
  notice(k, 3.02, step + 1.75, 0.36, 0.5, -0.08, '#dfe2dc')
  k.box(2.3, 2.6, -0.1, 2.4, 0.2, 0.1, frame)
  // White shutter box over the door bay.
  k.box(1.86, 2.76, 0.13, 3.64, 0.36, 0.34, '#e6e4de')
  for (const y of [2.66, 2.76, 2.86]) k.box(1.86, y, 0.302, 3.6, 0.012, 0.01, '#bdbbb4')
  // Broad display window.
  k.at(5.62, Math.max(0, floor(5.6)), -0.33, 0, () => {
    displayCase(k, 2.62, 2.72, '#9aa0a8', 'shelves', 3)
    k.box(0, 1.55, 0.335, 0.05, 2.3, 0.05, frame)
  })
  for (const x of [4.3, 6.95]) k.box(x, 1.4, -0.16, 0.04, 2.9, 0.34, '#c9cbcd')
  k.box(5.62, 2.82, -0.05, 2.7, 0.24, 0.2, grey)
  // Framed notices and a vent on the painted wall.
  notice(k, 7.38, 1.66, 0.46, 0.66, 0.05, '#d8d9cf')
  notice(k, 7.98, 1.66, 0.46, 0.66, 0.05, '#6d7f63')
  notice(k, 7.38, 0.92, 0.46, 0.5, 0.05, '#c8c6bb')
  notice(k, 7.98, 0.92, 0.46, 0.5, 0.05, '#d6d3c6')
  k.box(8.66, 1.12, 0.03, 0.7, 2.05, 0.05, '#565e69')
  k.box(8.92, 1.06, 0.075, 0.04, 0.12, 0.05, 'metal:#b9b9b4')
  // Right-hand unit, white framed glazing over a red skirting.
  const side = Math.max(0, floor(10.6))
  framed(k, opening(10.62, 2.62, side + 0.1, 2.62, 0.14), {
    paint: frame,
    lights: [1, 1.05, 1],
    bars: [0.45, 1.9],
    bar: 0.075,
    seed: 6,
  })
  k.box(10.62, side + 0.13, -0.05, 2.62, 0.14, 0.12, '#8e2f30')
  k.box(10.62, 2.72, -0.06, 2.62, 0.22, 0.2, '#d8d6cf')
  k.box(10.62, 2.84, 0.06, 2.75, 0.2, 0.26, '#d5d4ce')
  // Blank boards. No trader is named because the signs keep changing.
  for (const [a, b, tint] of [
    [0.02, 8.32, scarlet],
    [8.36, 12.3, green],
  ] as const) {
    const w = b - a
    k.box((a + b) / 2, 3.35, 0.15, w, 0.78, 0.3, tint)
    for (const y of [2.98, 3.72]) k.box((a + b) / 2, y, 0.16, w + 0.02, 0.05, 0.33, '#b7b4ad')
    for (const x of [a, b]) k.box(x, 3.35, 0.16, 0.04, 0.78, 0.33, '#b7b4ad')
  }
}

const model: BuildingDetail = {
  id: 'w620733684',
  name: '301 to 305 Mill Road',
  tenantUnverified: true,
  view: [2324.8, 797.2, 2322.6, 786.1, 3.6],
  wall: '#dedad0',
  roof: 'slate:#6d6b68',
  eaves,
  mass(k, site) {
    const [e, , , , , a] = site.points
    onPlot(k, site, a, e, (plot) => {
      const { floor } = plot
      wall(plot, {
        p: [0, 0],
        q: [wide, 0],
        from: 2.9,
        tops: eaves,
        paint: white,
        holes: windows.map(([x, w]) => opening(x, w, 3.95, 5.52, 0.09)),
        dress: (w) => {
          windows.forEach(([x, wd], i) =>
            framed(k, opening(x, wd, 3.95, 5.52, 0.09), {
              paint: frame,
              bars: [0.78],
              bar: 0.075,
              seed: i * 2,
              sill: '#8a909a',
            })
          )
          // Two top lights stand open in the 2021 view.
          for (const x of [windows[1][0], windows[2][0]]) {
            k.box(x, 5.08, 0.06, 0.86, 0.045, 0.045, frame, 0)
            for (const s of [-1, 1]) k.box(x + s * 0.4, 5.27, -0.01, 0.045, 0.44, 0.045, frame, -0.34)
          }
          // Dentils under the gutter.
          const brown = 'brick:#63504a'
          k.box(w / 2, eaves - 0.09, 0.045, w, 0.1, 0.15, brown)
          k.box(w / 2, eaves - 0.32, 0.02, w, 0.08, 0.07, brown)
          k.box(w / 2, eaves - 0.21, 0.012, w, 0.16, 0.03, '#3f3632')
          for (let x = 0.09; x < w; x += 0.225) k.box(x, eaves - 0.21, 0.035, 0.11, 0.14, 0.1, brown)
          k.box(w / 2, eaves + 0.01, 0.15, w + 0.02, 0.09, 0.12, dark)
          pipe(k, w - 0.12, floor(w - 0.12), eaves - 0.05, dark, 0.045)
          pipe(k, 4.02, 3.75, eaves - 0.3, '#c9c4b8', 0.04)
          shopfront(k, floor)
          // Dishes on brackets between the upper windows.
          for (const [x, y, r] of [
            [7.35, 4.75, 0.46],
            [4.42, 4.62, 0.22],
          ]) {
            k.rod(x, y - 0.1, 0, x, y - 0.1, 0.34, 0.022, dark, 6)
            k.cyl(x, y, 0.42, r, r * 0.55, 0.09, '#85878a', 18, Math.PI / 2 - 0.3)
            k.rod(x, y - r * 0.7, 0.42, x, y, 0.42 + r * 0.95, 0.012, dark, 5)
            k.box(x, y, 0.42 + r, 0.07, 0.07, 0.1, '#55585b')
          }
        },
      })
      // Sides above the lower neighbours, the long rear slope and the store.
      const profile: Vec2[] = [
        [0, eaves],
        [top, ridge],
        [bend, waist],
        [deep, low],
      ]
      wall(plot, { p: [wide, 0], q: [wide, deep], tops: profile, paint: white })
      wall(plot, {
        p: [0, deep],
        q: [0, 0],
        tops: profile.map(([v, y]): Vec2 => [deep - v, y]).reverse(),
        paint: white,
      })
      wall(plot, {
        p: [wide, deep],
        q: [0, deep],
        tops: low,
        paint: white,
        holes: [opening(7.6, 1, 2.9, 4.1), opening(10, 1, 2.9, 4.1)],
        dress: () => {
          for (const x of [7.6, 10])
            framed(k, opening(x, 1, 2.9, 4.1), { paint: frame, lights: [1, 1], sill: '#8a909a' })
        },
      })
      slope(plot, rect(0, wide, -0.14, top), pitch(0, eaves, front), slates)
      slope(plot, rect(0, wide, top, bend), pitch(top, ridge, (waist - ridge) / (bend - top)), slates)
      slope(plot, rect(0, wide, bend, deep + 0.12), pitch(bend, waist, (low - waist) / (deep - bend)), slates)
      k.rod(0.1, ridge + 0.03, -top, wide - 0.02, ridge + 0.03, -top, 0.085, '#4b4341', 6)
      for (let u = 0.7; u < wide; u += 0.45) k.box(u, ridge + 0.1, -top, 0.1, 0.05, 0.05, '#4b4341')
      k.cyl(6.3, 8.55, -3.2, 0.06, 0.06, 0.8, dark, 8)
      block(k, [8.14, wide, deep, 13.62], -0.12, 5.2, painted('#c9b896'), 'metal:#74767a')
      bar(k, [[8.1, 13.66], 5.2], [[wide, 13.66], 5.2], 0.1, 0.12, dark)
      bar(k, [[8.1, deep], 5.2], [[8.1, 13.66], 5.2], 0.1, 0.12, dark)
      k.at(8.13, 0, -12.2, -Math.PI / 2, () => {
        k.box(0, 4.2, 0.02, 1.2, 1.1, 0.05, frame)
        for (const s of [-1, 1]) sheet(k, s * 0.29 - 0.24, s * 0.29 + 0.24, 3.75, 4.65, 0.05, 'glass:#3d4a57')
      })
    })
    return true
  },
}
export default model
