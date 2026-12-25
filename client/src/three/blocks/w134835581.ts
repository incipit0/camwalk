import type { Kit } from '../kit'
import { iron, joinery, leaf, sash, sashes, slate, type Part } from '../regional/mawsonJoinery'
import { pipe, plain, range, stack } from '../regional/mawsonTerraces'
import { masonry, mix, opening, sheet, type Point } from './botolphMasonry'
import { plainSash } from './sashWindow'
import type { BuildingDetail } from './types'

// 9 Mawson Road, set back beside the white end wall of No. 7. A white frame
// holds a pair of large sashes and two brick panels. Below are an open lobby
// and a wide white window under one lean-to roof, with rough panels on the
// piers. The view of 9 April 2026 shows all but the right-hand edge.
// https://www.geograph.org.uk/photo/8292934
// The end beside No. 11, the door leaf and the back are estimates.
const brick = 'stock:#cbc3a4',
  frame = '#efebe1'
const both = [-1, 1]

/** Worm-cast plaster in a shallow panel, as small raised pieces. */
function rough(k: Kit, x: number, y: number, w: number, h: number, z: number) {
  k.box(x, y, z, w, h, 0.012, '#d2cdc1')
  const n = Math.round(w / 0.06),
    m = Math.round(h / 0.07)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const t = (i * 7 + j * 11) % 5
      k.box(
        x + ((i + 0.5) / n - 0.5) * w,
        y + ((j + 0.5) / m - 0.5) * h,
        z + 0.012,
        0.034 + t * 0.004,
        0.03,
        0.02,
        frame,
        0,
        0,
        (t - 2) * 0.6
      )
    }
}

/** Open lobby with plastered sides. The dark door stands at the back. */
function lobby(x: number, w: number, head: number, floor: number, base: number): Part {
  const deep = 0.95
  return {
    hole: opening(x, w, base, head, 0.12),
    draw(k) {
      const l = x - w / 2,
        r = x + w / 2,
        step = floor + 0.1,
        plaster = '#dcd8cd'
      sheet(k, [l, head, -0.1], [l, base, -0.1], [l, base, -deep], [l, head, -deep], plaster, 0.9, 0.6)
      sheet(k, [r, base, -0.1], [r, head, -0.1], [r, head, -deep], [r, base, -deep], plaster, 0.9, 0.6)
      sheet(k, [r, head, -0.1], [l, head, -0.1], [l, head, -deep], [r, head, -deep], plaster, 0.7, 0.5)
      sheet(k, [l, step, 0.02], [r, step, 0.02], [r, step, -deep], [l, step, -deep], '#77604f', 0.95, 0.6)
      sheet(k, [l, base, 0.02], [r, base, 0.02], [r, step, 0.02], [l, step, 0.02], 'stone:#a79b8b')
      leaf(k, x, step, -deep + 0.05, w - 0.12, head - step - 0.05, '#20293a')
      for (const s of both)
        k.box(x + s * (w / 2 - 0.03), (head + step) / 2, -deep + 0.06, 0.06, head - step, 0.08, joinery)
      k.box(x, head - 0.03, -deep + 0.06, w, 0.06, 0.08, joinery)
    },
  }
}

/** Projecting window with two broad sashes under a hipped lean-to. */
function shop(k: Kit, l: number, r: number, base: number) {
  const out = 0.3,
    top = 2.62,
    w = r - l,
    mid = (l + r) / 2
  const lights = [-0.56, 0.56].map((u) => opening(u + 0.05, 0.98, 0.6, 2.2, 0.1))
  k.at(mid, 0, out, 0, () => {
    masonry(k, w, base, top, frame, lights, '#e4e0d5')
    for (const o of lights) {
      sashes(k, o, 1, joinery, 0.78)
      k.box(o.x, o.sill - 0.04, 0.02, o.w + 0.1, 0.08, 0.14, frame)
    }
    for (const s of both)
      for (const [y, h] of [
        [1.86, 0.7],
        [0.98, 0.72],
      ])
        rough(k, s * (w / 2 - 0.26) + (s < 0 ? 0.02 : 0), y, 0.24, h, 0.006)
  })
  for (const [x, s] of [
    [l, -1],
    [r, 1],
  ])
    k.box(x - s * 0.02, (top + base) / 2, out / 2, 0.04, top - base, out, frame)
  const lip = out + 0.16,
    y = top + 0.05,
    high = 3.16
  const A: Point = [l - 0.12, y, lip],
    B: Point = [r + 0.06, y, lip],
    C: Point = [r + 0.06, high, 0.01],
    D: Point = [l + 0.42, high, 0.01],
    E: Point = [l - 0.12, y, 0.01]
  k.tri(A, B, C, slate)
  k.tri(A, C, D, slate)
  k.tri(E, A, D, slate)
  k.box((A[0] + B[0]) / 2, y - 0.03, lip - 0.02, B[0] - A[0] + 0.04, 0.1, 0.1, iron)
  k.box((A[0] + B[0]) / 2, y - 0.05, lip / 2, B[0] - A[0], 0.05, lip, '#3a3835')
  k.rod(...D, ...C, 0.03, 'metal:#8f969d', 6)
}

export default {
  id: 'w134835581',
  name: '9 Mawson Road',
  view: [1249.2, 439.4, 1252.6, 442.6, 2.9],
  mass(k, site) {
    const p = site.points
    const inner = mix(p[4], p[3], 0.735)
    range(k, site, {
      plan: [p[4], p[5], p[0], inner],
      eaves: 5.6,
      rise: 2.5,
      wall: brick,
      ridgeTile: '#5c5654',
      front(w, base, h, grade) {
        const l = -w / 2,
          door = l + 0.63
        plain(
          k,
          brick,
          () => [
            sash(-0.49, 3.5, 0.78, 1.55, { bars: 1, sill: frame }),
            sash(0.49, 3.5, 0.78, 1.55, { bars: 1, sill: frame }),
            lobby(door, 0.84, 2.12, grade(door), base),
          ],
          '#e6e2d6'
        )(w, base, h, grade)
        // Broad flat bands round the windows and the panels.
        const band = (x: number, y: number, a: number, b: number) => k.box(x, y, 0.012, a, b, 0.05, frame)
        band(0, 5.4, w, 0.4)
        band(0, 5.13, 1.98, 0.16)
        band(0, 3.34, w, 0.24)
        for (const s of both) {
          band(s * 0.99, 4.32, 0.22, 1.76)
          band(s * (w / 2 - 0.1), 4.32, 0.2, 1.76)
        }
        band(0, 4.28, 0.2, 1.56)
        band(l + 0.1, (3.22 + base) / 2, 0.2, 3.22 - base)
        band(l + 1.12, (2.4 + base) / 2, 0.14, 2.4 - base)
        band(door, 2.26, 0.84, 0.28)
        rough(k, door, 2.27, 0.76, 0.17, 0.04)
        for (const y of [1.6, 0.7]) rough(k, l + 0.11, y, 0.1, 0.74, 0.04)
        shop(k, l + 1.2, w / 2 - 0.06, base)
        stack(k, w / 2 - 0.02, -4.1, h + 1.7, h + 3.4, brick, 4)
        pipe(k, w / 2 - 0.04, base, h)
      },
    })
    range(k, site, {
      plan: [p[2], p[3], inner, p[1]],
      eaves: 3.6,
      rise: 1.1,
      ridge: 'across',
      wall: brick,
      back: false,
      front: plain(k, brick, () => [sash(0, 0.9, 1.3, 1.3)]),
      left(w, base, h, grade) {
        plain(k, brick)(w, base, h, grade)
        plainSash(k, 0, 1.6, 0.004, 1, 1.2)
      },
    })
    return true
  },
} satisfies BuildingDetail
