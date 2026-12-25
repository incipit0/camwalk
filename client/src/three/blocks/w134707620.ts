import type { Kit } from '../kit'
import {
  barge,
  casement,
  gableWall,
  iron,
  joinery,
  lintel,
  sash,
  white,
  type Part,
} from '../regional/mawsonJoinery'
import { pipe, plain, range, rooflight } from '../regional/mawsonTerraces'
import type { BuildingDetail } from './types'

// Gable-ended house on the north side of Felton Street. The May 2020 view
// shows white bargeboards, a long window with a black rail, an S-shaped
// tie plate on the flank and a white figure 1 at the corner. Its address
// and date are unknown. The mapped front is wider than the photograph.
// https://capturingcambridge.org/petersfield/felton-street/
const brick = 'stock:#c3bb9d',
  stone = 'stone:#d3c4a0'
const eaves = 5,
  rise = 2.75

function tie(k: Kit, x: number, y: number) {
  // Two opposing half loops make the iron S.
  const r = 0.125,
    turn = 1.4 * Math.PI
  const loop = (side: 1 | -1) =>
    Array.from({ length: 13 }, (_, i): [number, number] => {
      const t = side > 0 ? 0.1 * Math.PI + (i / 12) * turn : Math.PI / 2 - (i / 12) * turn
      return [x + r * Math.cos(t), y + side * r + r * Math.sin(t)]
    })
  const line = [...loop(1), ...loop(-1).slice(1)]
  for (const [i, [u, v]] of line.slice(1).entries())
    k.rod(line[i][0], line[i][1], 0.03, u, v, 0.03, 0.03, '#1d1e20', 6)
}

export default {
  id: 'w134707620',
  name: 'Gabled house, Felton Street',
  partOf: 'w134707622',
  view: [1233.4, 522.6, 1239.4, 521, 3.2],
  mass(k, site) {
    const [back, side, d, a] = site.points
    range(k, site, {
      plan: [a, back, side, d],
      eaves,
      rise,
      ridge: 'across',
      wall: brick,
      attic: 'front',
      verge: white,
      ridgeTile: '#4d4b4c',
      front(w, base, h) {
        const parts: Part[] = [
          casement(-0.05, 6.02, 0.98, 0.72, 2, 0, { depth: 0.08, sill: white }),
          casement(-0.38, 2.9, 1.16, 1.95, 2, 0, {
            head: lintel(0.13, 0.1, 0, '#8f8570'),
            depth: 0.14,
            sill: stone,
          }),
          sash(-0.12, 0.82, 1.42, 1.42, { bars: 2, sill: stone }),
        ]
        gableWall(k, w, base, h, rise, brick, parts, '#b9ae94')
        k.box(-0.12, 2.34, 0.006, 1.6, 0.2, 0.03, 'stock:#dccca4')
        k.box(-0.12, 1.53, -0.05, 0.1, 1.42, 0.08, joinery)
        // Shallow iron guard across the long first-floor window.
        const l = -1.18,
          r = 0.42
        for (const y of [2.72, 2.9, 3.86]) k.box((l + r) / 2, y, 0.17, r - l, 0.035, 0.035, iron)
        k.box((l + r) / 2, 2.8, 0.16, r - l, 0.16, 0.03, iron)
        for (let i = 0; i <= 15; i++) k.box(l + ((r - l) * i) / 15, 3.38, 0.17, 0.018, 0.96, 0.018, iron)
        for (const x of [l, r]) for (const y of [2.76, 3.84]) k.box(x, y, 0.09, 0.03, 0.03, 0.18, iron)
        barge(k, w, h, rise, white, 0.24, 0.1)
        pipe(k, 0.12 - w / 2, base, h)
        k.box(0.42 - w / 2, 1.42, 0.03, 0.075, 0.56, 0.05, white)
        k.box(0.36 - w / 2, 1.62, 0.03, 0.11, 0.06, 0.05, white, 0, 0, 0.7)
        k.box(0.42 - w / 2, 1.16, 0.03, 0.22, 0.06, 0.05, white)
      },
      left(w, base, h, grade) {
        plain(k, brick)(w, base, h, grade)
        k.box(0, h - 0.24, 0.03, w, 0.16, 0.05, white)
        tie(k, w / 2 - 1.25, 2.45)
        const pitch = Math.atan2(rise, 3.05)
        for (const x of [-0.75, 1.35]) rooflight(k, x, h + 1.42, -1.5, pitch, 0.95, 1.15)
      },
      right(w, base, h, grade) {
        plain(k, brick)(w, base, h, grade)
        const pitch = Math.atan2(rise, 3.05)
        for (const x of [-1.35, 0.75]) rooflight(k, x, h + 1.42, -1.5, pitch, 0.95, 1.15)
      },
      back: plain(k, brick, () => [sash(-1.2, 3, 1, 1.4), sash(1, 0.9, 1.6, 1.4)]),
    })
    return true
  },
} satisfies BuildingDetail
