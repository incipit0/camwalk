import type { Kit } from '../kit'
import { iron, leaf, sash, wall, type Part } from '../regional/mawsonJoinery'
import { feltonStreet } from '../regional/mawsonLanes'
import { feltonWalls } from '../regional/mawsonPlan'
import { clean, pipe, plain, range } from '../regional/mawsonTerraces'
import { elevation, mix, opening } from './botolphMasonry'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// David Joy Architects on Felton Street. The 2020 view shows a gault
// gable, red pantiles, a tall shuttered opening and an enamel starch sign
// on the flank. The photograph suggests a slightly taller front than the
// coarse 2022 surface. The rear and the depth of the red roof are estimates.
// https://capturingcambridge.org/petersfield/felton-street/
const pantile = 'slate:#d98468',
  teal = '#33677c'

function shutters(x: number): Part {
  const w = 0.62,
    sill = 2.3,
    head = 3.95
  return {
    hole: opening(x, w, sill, head, 0.14),
    draw(k: Kit) {
      k.box(x, (sill + head) / 2, -0.12, w, head - sill, 0.04, '#d8d2c2')
      k.box(x, 3.4, -0.09, w - 0.1, 0.96, 0.02, 'glass:#354153')
      k.box(x, 2.56, -0.09, w - 0.1, 0.44, 0.02, '#c9c2b1')
      for (const s of [-1, 1]) {
        k.box(x + s * (w / 2 + 0.17), 3.48, 0.04, 0.34, 0.92, 0.05, '#d9d8d0')
        for (let i = 0; i < 6; i++)
          k.box(x + s * (w / 2 + 0.17), 3.12 + i * 0.145, 0.068, 0.27, 0.085, 0.012, '#c6c6be')
      }
      k.box(x, sill - 0.04, 0, w + 0.12, 0.08, 0.2, 'stone:#d5c8aa')
    },
  }
}

export default {
  id: 'w134707622',
  name: 'David Joy Architects',
  view: [1234.4, 521, 1241.6, 530.6, 2.8],
  mass(k, site) {
    const [back, a, b, end] = site.points
    const split = 0.52,
      l = mix(a, back, split),
      r = mix(b, end, split)
    range(k, site, {
      plan: [a, b, r, l],
      eaves: 4.3,
      rise: 1.95,
      ridge: 'across',
      wall: clean,
      roof: pantile,
      ridgeTile: '#a5563f',
      verge: '#b98b74',
      front(w, base, h) {
        wall(k, w, base, h, clean, [shutters(-0.1)], '#cbbd97')
        k.box(-1.15, 2.42, 0.04, 0.09, 0.16, 0.08, iron)
      },
      right(w, base, h) {
        wall(k, w, base, h, clean, [sash(1.7, 0.95, 1.1, 1.3)], '#cbbd97')
        // Black letters on white enamel, with a worn iron edge.
        k.at(-w / 2 + 1.12, 3.56, 0.03, 0, () => {
          k.box(0, 0, 0, 1.3, 1.02, 0.03, '#77716a')
          k.box(0, 0, 0.006, 1.26, 0.98, 0.03, 'enamel:#f1efe6')
          for (const [y, text, v] of [
            [0.225, 'COLMAN’S', 1.14],
            [-0.215, 'STARCH', 0.98],
          ] as const)
            k.sign(0, y, 0.024, v, 0.34, text, 'transparent', '#17181a', 0, {
              font: '"Arial Black","Franklin Gothic Heavy",Arial,sans-serif',
              weight: 900,
              height: 0.9,
              border: false,
              pixelsPerMetre: 460,
            })
        })
        pipe(k, 0.1 - w / 2, base, h)
      },
    })
    range(k, site, {
      plan: [l, r, end, back],
      eaves: 3.4,
      rise: 1.5,
      ridge: 'across',
      wall: clean,
      roof: 'slate:#c58f74',
      ridgeTile: '#a5563f',
      front: false,
      back(w, base, h, grade) {
        plain(k, clean)(w, base, h, grade)
        plainSash(k, 0, 1.6, 0.004, 1.6, 1.3)
      },
      right: plain(k, clean, () => [sash(0, 0.95, 1.2, 1.2)]),
      left: plain(k, clean),
    })
    // Yard wall along the pavement, with the teal gate against the flank.
    // The trellis covers the newer brickwork next to the office.
    if (k.scope !== 'building')
      elevation(k, site, ...feltonWalls.office.ends, (w, base, grade) => {
        const x = -w / 2,
          { core, top } = feltonWalls.office,
          pale = 'stock:#ecdcb4'
        const run = (u: number, v: number, h: number, tint: string) => {
          k.box(x + (u + v) / 2, (h + base) / 2, core, v - u, h - base, 0.23, tint)
          k.box(x + (u + v) / 2, h + 0.03, core, v - u + 0.02, 0.08, 0.27, 'stock:#b3a486')
        }
        run(0, 0.95, top, pale)
        const gate = x + 1.4,
          floor = grade(gate) + 0.03
        leaf(k, gate, floor, -0.06, 0.84, top - floor, teal, 'board')
        k.box(gate, top + 0.03, -0.12, 0.92, 0.08, 0.27, 'stock:#b3a486')
        run(1.85, 3.9, top, pale)
        run(3.9, w - 1.6, top, 'stock:#a99e88')
        run(w - 1.6, w, 2.35, 'stock:#d8ca9f')
        const grey = '#8b9094'
        for (let i = 0; i <= 4; i++) k.box(x + 0.1 + i * 1.45, 2.33, -0.12, 0.05, 0.62, 0.05, grey)
        for (let i = 0; i < 40; i++) k.box(x + 0.1 + i * 0.148, 2.34, -0.11, 0.022, 0.54, 0.014, grey)
        for (let i = 0; i < 5; i++) k.box(x + 3, 2.1 + i * 0.125, -0.1, 5.8, 0.022, 0.014, grey)
      })
    feltonStreet(k, site)
    return true
  },
} satisfies BuildingDetail
