import {
  along,
  black,
  both,
  chimney,
  door,
  downpipe,
  flat,
  front,
  lead,
  paned,
  pitched,
  plain,
  plinth,
  reveal,
  setback,
  type Hole,
  type Section,
} from '../regional/castleEndTimber'
import type { BuildingDetail } from './types'

// The flat-fronted house with red joinery between Cory House and the cream
// cottages. It has two bays, a deep door recess and a tiled mansard. The list
// entries do not date it.
// https://www.geograph.org.uk/photo/6539411 (16 July 2020)
// https://www.geograph.org.uk/photo/5224681 (18 June 2016)
// https://cambridge2000.com/cambridge2000/html/2020/P51919032m.html (19 May 2020)
const render = '#e0d3cd',
  red = '#c5534a',
  tile = 'slate:#c3a48d',
  flank = 'stock:#f3e6c8',
  top = 5.72,
  deep = 5.62

const model: BuildingDetail = {
  id: 'w137983213',
  name: 'Red-framed house, Northampton Street',
  view: [-204.4, -742, -201.2, -727.6, 3.6],
  mass(k, site) {
    front(k, site, 2, 0.15, (f) => {
      const { w, base, grade } = f
      const windows: Hole[] = [
        { x: 2.42, y: 3.36, w: 1.1, h: 1.52 },
        { x: 6.24, y: 3.36, w: 1.1, h: 1.52 },
        { x: 2.42, y: 0.8, w: 1.1, h: 1.5 },
        { x: 6.24, y: 0.8, w: 1.1, h: 1.5 },
      ]
      const foot = grade(4.42) + 0.15,
        recess: Hole = { x: 4.42, y: foot, w: 1.26, h: 2.34 - foot }
      plain(k, 0, w, base, top, 0, render, [...windows, recess])
      for (const o of windows) {
        reveal(k, o, 0, 0.09, red)
        paned(k, o.x, o.y, o.w, o.h, {
          cols: 4,
          rows: 4,
          sash: true,
          set: 0.075,
          frame: red,
          f: 0.06,
          drape: o.y > 2 ? 0.2 : 'net',
        })
      }
      reveal(k, recess, 0, 0.62, '#d3c6c0')
      k.box(4.42, foot - 0.09, -0.12, 1.4, 0.18, 0.62, 'stone:#aaa294')
      door(k, 4.42, foot, 1.06, 2.24, '#b8443b', { z: -0.6, knob: 1 })
      plinth(k, f, 0, w, 0, 0.18, [[3.72, 5.12]])
      const roof: Section = [
        [0.07, top - 0.02],
        [-0.86, 7.52],
        [-2.85, 9.02],
        [-4.75, 7.5],
        [-5.72, 5.5],
      ]
      pitched(k, roof, {
        x0: 0,
        x1: w,
        tint: tile,
        sag: 0.04,
        left: { tint: flank, base: 5 },
        right: { tint: '#e2ddd6', base: 3 },
      })
      for (const x of [2.5, 6.32])
        flat(k, roof, {
          x,
          w: 1.12,
          sill: 6.02,
          head: 7.24,
          cheek: '#e6e2da',
          tint: tile,
          cover: lead,
          fall: 0.16,
          paint: (z) =>
            paned(k, x, 6.02, 1.1, 1.2, {
              z,
              lights: 2,
              cols: 1,
              rows: 3,
              frame: red,
              f: 0.08,
              drape: 'sides',
            }),
        })
      chimney(k, { x: 0.62, z: -2.7, w: 0.86, d: 0.72, foot: 7.6, top: 10.35, pots: [2, 1], pot: '#c08a5e' })
      downpipe(k, 0.16, top - 0.15, base, 0.01)
      k.box(w / 2, top + 0.005, 0.035, w, 0.05, 0.08, '#c8bbb5')
      // Stock-brick flank beside the open service way.
      along(k, [0, -deep], [0, 0], (v) => {
        plain(k, 0, v, base, 5.1, 0, flank)
        for (const [x, y] of [
          [3.95, 4.05],
          [4.05, 1.6],
        ])
          paned(k, x, y, 0.62, 0.72, { cols: 2, rows: 2, drape: 'net' })
        for (const s of both) k.box(4.7, 5.35, 0.03, 0.46, 0.07, 0.03, black, 0, 0, (s * Math.PI) / 4)
      })
      along(k, [w, -deep], [0, -deep], (v) => {
        plain(k, 0, v, base, 5.6, 0, flank)
        for (const x of [2.1, 6.6])
          for (const y of [0.9, 3.4]) paned(k, x, y, 1, 1.4, { cols: 3, rows: 4, sash: true })
        door(k, 4.4, grade(v - 4.4, -deep - 0.2), 0.84, 2.05, '#6c5b52', { kind: 'plank' })
      })
      setback(k, f, ['w3792618'], 0, w)
    })
    return true
  },
}
export default model
