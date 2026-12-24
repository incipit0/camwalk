// Trinity Street turns into St Mary's Street at the Press bookshop.
// The dated arcade, window furniture and roof evidence is in docs/places/press-corner.md.
import type { Kit } from '../kit'
import {
  at,
  elevation,
  iron,
  masonry,
  mix,
  opening,
  panel,
  stroke,
  type Opening,
  type Point,
} from './botolphMasonry'
import { bookcase, books, mahogany, plate, segment } from './pressDisplay'
import { basket, chalk, diamonds, dormer, gault, pressSash, threshold } from './pressWindows'
import { BookPrints } from './pressPrints'
import { pitchedRoof } from './roofPitches'
import type { BuildingDetail } from './types'

const eaves = 9.61
const plinth = '#292728'
const cornice = 'stock:#947c62'
const white = 'paintedStock:#eeeae0'

function upper(k: Kit, w: number, n: number) {
  const bays = Array.from({ length: n }, (_, i) => w * ((i + 0.5) / n - 0.5))
  const lower = bays.map((x) => opening(x, 1.074, 3.264, 5.568, 0.188))
  const higher = bays.map((x) => opening(x, 1.032, 6.53, 8.28, 0.174))
  masonry(k, w, 3.079, eaves, gault, [...lower, ...higher], chalk)
  lower.forEach((o, i) => {
    pressSash(k, o, i, true)
    basket(k, o, i)
  })
  higher.forEach((o, i) => {
    pressSash(k, o, i + 3)
    if (n === 7 && i % 2 === 0) diamonds(k, o)
  })
  k.box(0, 3.069, 0.062, w + 0.166, 0.125, 0.213, chalk)
  k.box(0, 8.822, 0.047, w + 0.159, 0.088, 0.205, cornice)
  k.box(0, 8.918, 0.084, w + 0.228, 0.11, 0.288, gault)
  k.box(0, eaves - 0.059, 0.018, w + 0.101, 0.108, 0.276, cornice)
}

function arcade(k: Kit, w: number, base: number) {
  // The jamb of the Trinity Street entrance passes behind the first
  // display, 74 cm from this wall at its closest point.
  const bays = Array.from({ length: 7 }, (_, i) =>
    opening(((i - 3) * w) / 7, 1.329, 0.359, 2.91, i === 0 ? 0.667 : 0.783)
  )
  masonry(k, w, base, 3.079, white, bays, chalk)
  const prints = new BookPrints()
  for (const [i, o] of bays.entries()) {
    const x = o.x
    books(k, prints, o, i)
    segment(k, o, 2.298, 0.467, 0.137, white)
    k.box(x, 2.348, -0.038, o.w, 0.147, 0.19, chalk)
    k.box(x, 2.241, -0.047, o.w, 0.044, 0.134, '#d8d2c8')
    k.box(x, 0.34, -0.046, o.w + 0.123, 0.083, 0.243, chalk)
    panel(k, x, 0.213, 0.003, o.w, 0.119, '#e1ded6')
    prints.panel(x, 1.829, -0.052, 1.087, 0.274)
    k.box(x, 2.604, -0.143, o.w, 0.428, 0.022, 'glass:#352e2b')
  }
  prints.hang(k)
  // The black foot and horizontal string stop at each aperture.
  for (let i = 0; i <= 7; i++) {
    const l = i ? bays[i - 1].x + bays[0].w / 2 : -w / 2
    const r = i === 7 ? w / 2 : bays[i].x - bays[0].w / 2
    k.box((l + r) / 2, (0.263 + base) / 2, 0.014, r - l, 0.263 - base, 0.051, plinth)
    k.box((l + r) / 2, 2.287, 0.035, r - l, 0.111, 0.094, chalk)
  }
  const x = -w / 2 + 0.246
  k.sign(x, 3.804, 0.033, 0.48, 0.119, 'ST MARY’S', chalk, '#26282b', 0, { border: true, pixelsPerMetre: 470 })
  k.sign(x, 3.679, 0.034, 0.442, 0.122, 'STREET', chalk, '#26282b', 0, { border: true, pixelsPerMetre: 470 })
  for (let i = -3; i <= 3; i += 2) dormer(k, (i * w) / 7, eaves)
}

// Broad segmental arch with a recessed glazed pair of doors. Keep the
// public approach outside the mapped wall even when the doors look open.
function doors(k: Kit, w: number, base: number, floor: number) {
  const arch: Opening = opening(0, 2.561, floor, 2.992, 1.681)
  masonry(k, w, base, 3.079, chalk, [arch], '#cfc5ae')
  segment(k, arch, 2.316, 0.488, 0.338, chalk, false)
  // The cabinets are visible through the sidelights. A narrow aisle
  // behind the central pair of glass doors leads to the back of the shop.
  panel(k, 0, 1.494, -arch.depth, arch.w, 3.18, '#654b35', 0.37, 0.22)
  k.box(0, floor + 0.012, -0.844, arch.w, 0.059, 1.683, '#917354')
  for (const s of [-1, 1]) k.box(s * 0.35, 2.149, -1.117, 0.188, 0.03, 0.271, '!#f4cc79')
  bookcase(k, opening(0, 0.884, 0.137, 2.053, arch.depth - 0.019), 2, 4)
  k.box(0, 1.11, -0.134, 2.394, 2.294, 0.012, plate)
  k.box(0, 0.096, -0.133, 1.125, 0.145, 0.089, mahogany)
  for (const s of [-1, 1])
    k.at(0.737 * s, 0, -0.971, -s * 0.741, () => {
      bookcase(k, opening(0, 0.857, 0.024, 2.515, 0.158), 3 + s, 5)
      for (const u of [-0.42, 0.42]) k.box(u, 1.269, -0.127, 0.059, 2.508, 0.089, '#8f603c')
    })
  const posters = new BookPrints()
  const rise = 0.49
  for (const s of [-1, 1]) {
    const x = (s * (w + arch.w)) / 4,
      width = (w - arch.w) / 2
    k.box(x, (0.217 + base) / 2, 0.014, width, 0.217 - base, 0.049, plinth)
    for (let i = 0; i < 6; i++) panel(k, x, 0.295 + i * 0.39, 0.012, width, 0.023, '#a8a295')
    k.box(x, 2.291, 0.033, width, 0.144, 0.093, chalk)
    for (const j of [0.117, 0.368, 0.691, 1]) {
      stroke(k, s * 1.289 * j, 2.316 + rise * (1 - j * j), s * 1.599 * j, 3.012, 0.019, 0.019, '#b3b0a7')
    }
    for (const u of [0.593, 1.224]) k.box(s * u, 1.159, -0.094, 0.113, 2.379, 0.259, mahogany)
    k.box(s * 0.931, 0.182, -0.093, 0.627, 0.408, 0.138, mahogany)
    panel(k, s * 0.926, 0.183, -0.017, 0.495, 0.304, '#5f483a')
    panel(k, s * 0.926, 0.183, -0.014, 0.446, 0.252, mahogany)
    k.box(s * 0.031, 1.11, -0.085, 0.059, 2.25, 0.071, mahogany)
    k.box(s * 0.124, 1.034, -0.038, 0.038, 0.359, 0.051, 'metal:#dfb865')
    for (const high of [0.868, 1.191]) k.box(s * 0.124, high, -0.081, 0.031, 0.034, 0.105, 'metal:#b78a42')
    k.box(s * 0.943, 1.429, -0.052, 0.465, 0.811, 0.021, '#d3c4a4')
    posters.panel(s * 0.943, 1.061, -0.031, 0.407, 0.733, s > 0 ? 2 : 17)
  }
  posters.hang(k)
  k.box(0, 2.427, -0.109, arch.w, 0.414, 0.163, mahogany)
  k.box(0, 2.752, -0.162, arch.w, 0.337, 0.092, mahogany)
  k.sign(0, 2.417, -0.019, 1.257, 0.207, 'BOOKSHOP', mahogany, chalk, 0, {
    weight: 500,
    tracking: 0.119,
    pixelsPerMetre: 437,
  })
  threshold(k, 0, floor, arch.w, -0.187, 0.588, 'stone:#aa9f8b')
}

function trinity(k: Kit, w: number, base: number, floor: number) {
  upper(k, w, 2)
  doors(k, w, base, floor)
  dormer(k, 0, eaves)
  const x = -w / 2 + 0.294
  k.cyl(x, 4.601, 0.282, 0.122, 0.122, 1.416, '!#f5dfac', 12)
  for (const y of [3.874, 5.328]) {
    k.cyl(x, y, 0.282, 0.143, 0.143, 0.091, iron, 12)
    k.box(x, y, 0.155, 0.076, 0.076, 0.31, iron)
  }
  // Oval enamel tablet between the two first-floor windows.
  k.ball(0, 4.362, 0.028, 0.311, 0.431, 0.048, '#3a4149')
  k.sign(0, 4.468, 0.079, 0.435, 0.076, 'BOOKS SINCE 1581', 'transparent', '#e8d7b7', 0, {
    pixelsPerMetre: 520,
  })
  for (let j = 0; j < 6; j++)
    panel(k, 0, 4.117 + j * 0.055, 0.078, 0.294 + 0.162 * Math.sin((Math.PI * j) / 5), 0.012, '#ccc1a4')
}

export default {
  id: 'w1099847939',
  name: 'Cambridge University Press Bookshop',
  aliases: ['university press', 'bookshop', 'cambridge university press', '1 trinity street'],
  view: [29.7, -164.1, 37.4, -175.5, 4.383],
  eaves,
  roofRise: 3.09,
  mass(k, site) {
    const p = site.points
    if (p.length !== 8 || p[6][0] !== 34.79 || p[7][1] !== -174.43) return false
    elevation(k, site, p[4], p[6], (w, b, g) => trinity(k, w, b, g(0)))
    elevation(k, site, p[6], p[7], (w, b) => {
      upper(k, w, 7)
      arcade(k, w, b)
    })
    for (const i of [7, 0, 1, 2, 3])
      elevation(k, site, p[i], p[(i + 1) % p.length], (w, base) => masonry(k, w, base, eaves, gault))

    // Hip the west end. The rear range drops behind the roof towards
    // the small yard between the Press and the bend at No. 2.
    const [a, b, c, d, e, , , f] = p.map((pt) => at(pt, eaves))
    const g = at(p[6], eaves)
    const left = at(mix(p[4], p[3], 0.132), 11.831)
    const corner: Point = [35.522, 11.831, -173.97]
    const right = at(mix(p[7], p[0], 0.096), 11.831)
    const west: Point = [36.804, 12.686, -175.778]
    const east = at(mix(p[7], p[0], 0.321), 12.7)
    pitchedRoof(k, site, [
      // A shallow break in the footprint runs under the projecting cornice.
      [e, at(p[5], eaves), g],
      [e, g, corner],
      [e, corner, left],
      [g, f, right],
      [g, right, corner],
      [left, corner, west],
      [corner, right, east],
      [corner, east, west],
      [left, west, d],
      [d, west, east],
      [east, a, d],
      [c, d, a],
      [c, a, b],
    ])
    k.tri(e, left, d, gault)
    k.tri(f, right, east, gault)
    k.tri(f, east, a, gault)
    return true
  },
} satisfies BuildingDetail
