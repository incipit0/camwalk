import type { Kit } from '../kit'
import { disc, fill } from '../regional/downingWest'
import { foot, grid, like, roof, side, slates } from '../regional/pantonNorthParts'
import { band, downpipe, fronted, leaf, pipe, sash, white } from '../regional/trumpingtonRowParts'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The gabled building of the senior school on the corner of Panton Street and
// Union Road, opposite Pemberton Terrace. School and address, December 2026:
// https://www.stephenperse.com/contact
// Seen: the west gable with its blue-grey oriel, geograph 6606649 of 17 September
// 2020, and the two round windows, roof lights and dark doors on the south side,
// 1581851 of 19 February 2009.
// Measured: ridge 13.2 m, from the Environment Agency 1 m height survey flown on
// 11 December 2019. The eaves are read from the first photograph.
// Estimated: the east end and the sides inside the school.
const brick = like('gault:#ad9a74'),
  dark = like('gault:#8f8266'),
  eaves = 10.1,
  ridge = 13.2,
  steel = 'metal:#7f8b97'
const look = { across: 4, up: 3, sill: 'stone:#d9cdb4' }

/** Box window in the gable, with a slanting foot. */
function oriel(k: Kit, x: number) {
  const [low, high, w, out] = [8.35, 10.25, 1.5, 0.55]
  k.box(x, (low + high) / 2, out / 2, w, high - low, out, steel)
  panel(k, x, (low + high) / 2, out + 0.01, w - 0.24, high - low - 0.24, 'glass:#8d9ba6')
  for (const y of [low + 0.12, (low + high) / 2, high - 0.12])
    k.box(x, y, out + 0.02, w - 0.2, 0.07, 0.05, white)
  for (const s of [-1, 0, 1])
    k.box(x + s * (w / 2 - 0.12), (low + high) / 2, out + 0.02, 0.07, high - low - 0.2, 0.05, white)
  for (const s of [-1, 1])
    k.at(x + (s * w) / 2, 0, out / 2, (s * Math.PI) / 2, () =>
      panel(k, 0, (low + high) / 2, 0.01, out - 0.16, high - low - 0.3, 'glass:#8d9ba6')
    )
  k.box(x, low - 0.14, out / 2 - 0.1, w - 0.3, 0.3, out - 0.2, steel)
  k.box(x, high + 0.05, out / 2, w + 0.14, 0.1, out + 0.12, steel)
}

const model: BuildingDetail = {
  id: 'w172029694',
  name: 'Stephen Perse Senior School, Panton Street',
  view: [473.5, 782.5, 489.4, 779.5, 6.2],
  wall: brick,
  roof: slates,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 9) return false
    fronted(k, site, 8, (ring) => {
      const [a, b, c, d, e, f, g, , o] = ring,
        w = a[0]
      side(
        k,
        o,
        a,
        [foot, eaves],
        brick,
        () =>
          grid([w * 0.24, w * 0.5, w * 0.76], 1.3, [
            [1.25, 2.95],
            [4.5, 6.55],
          ]),
        look,
        () => {
          for (const x of [w * 0.24, w * 0.5, w * 0.76])
            for (const y of [3.02, 6.62]) band(k, [x - 0.85, x + 0.85], [y, y + 0.2], 0.012, dark)
          oriel(k, w / 2)
        }
      )
      side(k, a, b, [foot, eaves], brick, undefined, undefined, (n) => {
        for (const y of [4.3, 7.6]) {
          fill(k, disc(1.5, y, 0.56, 16), 0.012, 'stone:#d9cdb4')
          fill(k, disc(1.5, y, 0.46, 16), 0.022, white)
          fill(k, disc(1.5, y, 0.38, 16), 0.032, 'glass:#3a4654')
          k.box(1.5, y, 0.036, 0.76, 0.03, 0.02, white)
          k.box(1.5, y, 0.036, 0.03, 0.76, 0.02, white)
        }
        k.box(1.55, 1.2, 0.02, 1.9, 2.5, 0.08, '#2b2426')
        for (const s of [-1, 1]) leaf(k, 1.55 + s * 0.44, 0.06, 0.06, 0.84, 2.2, '#4a2f2c', [0.4, 0.6], true)
        downpipe(k, n - 0.3, [0, eaves - 0.2])
      })
      side(k, b, c, [foot, eaves], brick)
      side(k, c, d, [foot, eaves], brick)
      side(k, d, e, [foot, eaves], brick)
      side(k, e, f, [foot, eaves], brick, (n) => grid([n * 0.2, n * 0.5, n * 0.8], 1.3, [[7.5, 9.4]]), look)
      side(k, f, g, [foot, eaves], brick, (n) => grid([n * 0.25, n * 0.5, n * 0.75], 1.3, [[7.7, 9.4]]), look)
      side(k, g, o, [foot, eaves], brick)
      const deep = (f[1] + g[1]) / 2
      roof(k, [0, w, deep, 0], [eaves, ridge], { across: true, wall: brick, trim: '#3b3d40', over: 0.45 })
      // Two rows of roof lights over Panton Street and two long dormers behind them
      const pitch = Math.atan2(ridge - eaves, w / 2)
      for (const [z, t] of [
        [-3, 0.32],
        [-3, 0.66],
        [-5.6, 0.32],
        [-5.6, 0.66],
      ])
        k.box(
          w - (t * w) / 2,
          eaves + t * (ridge - eaves) + 0.05,
          z,
          1.35,
          0.09,
          1,
          'glass:#8d9ba6',
          0,
          0,
          -pitch
        )
      for (const z of [-10.5, -15]) {
        k.box(w - 1.75, eaves + 1.25, z, 1.7, 1.5, 2.6, slates)
        k.at(w - 0.9, 0, z, Math.PI / 2, () =>
          sash(
            k,
            { x: 0, w: 2.1, sill: eaves + 0.85, head: eaves + 1.85, depth: -0.02 },
            { across: 4, up: 1, sill: '' }
          )
        )
        k.box(w - 1.7, eaves + 2.04, z, 2, 0.08, 2.8, pipe)
      }
    })
    return true
  },
}
export default model
