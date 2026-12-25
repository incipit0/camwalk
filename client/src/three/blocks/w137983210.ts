import {
  along,
  chimney,
  door,
  downpipe,
  front,
  gutter,
  hood,
  paned,
  pitched,
  plain,
  plinth,
  setback,
  type Section,
} from '../regional/castleEndTimber'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Two cream cottages under one roof, plaster on the left and painted brick on
// the right. The long lower tiles break to a shallower slope under a strip of
// lead. There are no dormers.
// https://cambridge2000.com/cambridge2000/html/2020/P51919032m.html (19 May 2020)
// https://www.geograph.org.uk/photo/6828559 (2 May 2021)
// https://www.geograph.org.uk/photo/6438269 (10 April 2020)
const cream = '#e6dcc0',
  brick = 'paintedStock:#e9dfc4',
  teal = '#668b93',
  tile = 'slate:#b79a85',
  split = 4.27,
  deep = 5.64

// Segmental brick head over the ground-floor window of the right cottage.
function arch(k: Kit, x: number, y: number, w: number) {
  const n = 9
  for (let i = 0; i < n; i++) {
    const t = ((i - (n - 1) / 2) / n) * 0.72
    k.box(
      x + Math.sin(t) * w * 1.42,
      y + (Math.cos(t) - 1) * w * 1.42 + 0.11,
      0.008,
      w / n + 0.02,
      0.24,
      0.03,
      i % 2 ? brick : 'paintedStock:#e2d7bb',
      0,
      0,
      -t
    )
  }
}

const model: BuildingDetail = {
  id: 'w137983210',
  name: 'Cream cottages, Northampton Street',
  view: [-210.4, -738.6, -209.9, -725.1, 3.4],
  mass(k, site) {
    front(k, site, 2, 0.17, (f) => {
      const { w, base, grade } = f,
        eaves = 4.45
      plain(k, 0, split, base, eaves, 0, cream)
      plain(k, split, w, base, eaves, 0, brick)
      plinth(k, f, 0, w, 0, 0.26, [[7.66, 8.54]])
      paned(k, 2.45, 2.62, 0.94, 1.5, { cols: 3, rows: 4, sash: true, frame: teal, drape: 0.25 })
      paned(k, 2.52, 0.64, 1.2, 1.28, { lights: 2, cols: 2, rows: 3, frame: teal, stile: teal })
      paned(k, 6.5, 3, 1.02, 1.14, {
        lights: 2,
        cols: 2,
        rows: 3,
        frame: '#b9b4a4',
        sill: teal,
        drape: 'sides',
      })
      paned(k, 6.2, 0.72, 1.32, 1.38, { lights: 2, cols: 2, rows: 3, frame: teal, stile: teal })
      arch(k, 6.2, 2.08, 1.4)
      door(k, 8.1, grade(8.1), 0.8, 1.98, teal, { kind: 'plank', knob: -1 })
      hood(k, 8.1, 2.34, 1.36, 0.4, '#5b6468')
      downpipe(k, split, eaves - 0.2, base, 0.01, 0.24)
      const roof: Section = [
        [0.22, eaves - 0.12],
        [-0.96, 6.72],
        [-2.85, 8.72],
        [-4.75, 6.9],
        [-5.76, 4.5],
      ]
      pitched(k, roof, {
        x0: 0,
        x1: w,
        tint: tile,
        sag: 0.05,
        left: { tint: cream, base: 4 },
        right: { tint: '#a3927f', base: 4 },
        flash: '#c3c5c4',
      })
      gutter(k, 0, w, eaves - 0.17, 0.27)
      chimney(k, {
        x: 4.35,
        z: -2.62,
        w: 1.12,
        d: 0.82,
        foot: 7.4,
        top: 10.2,
        pots: [3, 1],
        pot: '#a9553c',
        tall: 0.5,
      })
      // The boiler flue seen on this roof in 2021 stands by the west verge.
      k.cyl(8.3, 8.6, -2.2, 0.07, 0.07, 0.95, 'metal:#a7a9a8', 8)
      along(k, [w, -deep], [0, -deep], (v) => {
        plain(k, 0, v, base, 4.6, 0, cream)
        for (const x of [1.9, 6.7])
          for (const y of [0.85, 2.95]) paned(k, x, y, 1.05, 1.15, { lights: 2, cols: 2, rows: 3 })
        door(k, 4.3, grade(v - 4.3, -deep - 0.2), 0.82, 1.98, teal, { kind: 'plank' })
      })
      setback(k, f, ['w3792618'], 0, w)
    })
    return true
  },
}
export default model
