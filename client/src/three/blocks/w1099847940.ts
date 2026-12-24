// 27–28 Market Hill face St Mary's Street. See docs/places/press-corner.md.
import type { Kit } from '../kit'
import { at, elevation, iron, masonry, mix, opening, panel, sash, type Opening } from './botolphMasonry'
import { books, hangingBooks, segment } from './pressDisplay'
import { chalk, dormer, gault, pressSash, threshold } from './pressWindows'
import { BookPrints } from './pressPrints'
import { pitchedRoof } from './roofPitches'
import type { BuildingDetail } from './types'

const amber = 'plaster:#efce99'
const eaves = 10.59
const enamel = '#772f29'

function landing(k: Kit, { x, w, sill, head, depth }: Opening) {
  const back = -depth
  panel(k, x, (sill + head) / 2, back, w, head - sill, '#372f25', 0.48, 0.79)
  for (let i = 0; i < 3; i++) {
    const z = -0.158 - i * 0.294
    k.box(x, sill + 0.061 + i * 0.122, z, w, 0.122, 0.299, 'stone:#b2a48f')
    k.box(x, sill + 0.113 + i * 0.122, z + 0.131, w, 0.025, 0.056, '#e3d6b7')
  }
  k.box(x, sill + 0.33, back + 0.255, w, 0.072, 0.522, 'stone:#caba9e')
  threshold(k, x, sill, w, 0.042, 0.119, 'stone:#cabda2')
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 - 0.197)
    for (const i of [0, 2]) k.box(u, sill + 0.571 + i * 0.122, -0.145 - i * 0.294, 0.044, 0.991, 0.046, iron)
    k.rod(u, sill + 1.043, -0.123, u, sill + 1.371, -0.957, 0.028, iron)
    k.box(x + s * 0.439, sill + 1.381, back + 0.04, 0.741, 1.992, 0.037, 'glass:#504b3b')
    for (const v of [0.034, 0.853]) k.box(x + s * v, sill + 1.421, back + 0.095, 0.069, 2.092, 0.147, chalk)
    k.box(x + s * 0.13, sill + 1.317, back + 0.195, 0.025, 0.415, 0.046, iron)
    panel(k, x + s * 0.44, sill + 0.601, back + 0.073, 0.756, 0.491, '#dad9cc')
  }
  k.box(x, 2.462, back + 0.107, w, 0.142, 0.236, chalk)
  for (const s of [-1, 1]) {
    const u = x + s * 0.468
    panel(k, u, 2.711, back + 0.029, 0.873, 0.31, 'glass:#54554d')
  }
  k.box(x, 2.706, back + 0.068, 0.066, 0.455, 0.145, chalk)
}

function sideDoor(k: Kit, { x, w, sill }: Opening) {
  const red = '#9c4434'
  k.box(x, sill + 1.212, -0.227, w, 2.417, 0.052, enamel)
  for (const s of [-1, 1])
    for (const [y, h] of [
      [0.61, 1.042],
      [1.696, 0.928],
    ]) {
      panel(k, x + (s * w) / 4, sill + y, -0.193, w * 0.36, h, red)
      panel(k, x + (s * w) / 4, sill + y, -0.19, w * 0.306, h - 0.077, enamel)
    }
  threshold(k, x, sill, w, -0.052, 0.398, 'stone:#b09573')
  k.box(x + 0.326, sill + 1.032, -0.156, 0.048, 0.15, 0.091, 'metal:#c89f68')
  k.box(x, 2.464, -0.124, w, 0.099, 0.138, chalk)
  panel(k, x, 2.693, -0.218, w, 0.366, 'glass:#514639')
  k.sign(x, 3.202, 0.04, 0.38, 0.264, '28', 'transparent', '#403025', 0, { height: 0.63, pixelsPerMetre: 478 })
}

function south(k: Kit, w: number, base: number, grade: (x: number) => number) {
  const centre = 0.396
  const red = opening(-4.223, 0.92, grade(-4.223), 2.906, 0.264)
  const door = opening(centre, 1.904, grade(centre), 2.906, 1.393)
  const windows = [
    opening(-2.229, 2.524, 0.41, 2.906, 0.813),
    opening(2.892, 2.499, 0.409, 2.906, 0.813),
    opening(4.709, 0.714, 0.413, 2.906, 0.693),
  ]
  masonry(k, w, base, 3.524, amber, [red, door, ...windows], '#c5a873')
  sideDoor(k, red)
  landing(k, door)
  const prints = new BookPrints()
  windows.forEach((o, i) => {
    const panes = i === 2 ? 1 : 2
    for (let j = 0; j < panes; j++) {
      const bay = { ...o, x: o.x + ((j - (panes - 1) / 2) * o.w) / panes, w: o.w / panes }
      books(k, prints, bay, 8 + 2 * i + j, 3)
      segment(k, bay, 2.457, 0.366, 0.089)
    }
    for (const y of [o.sill, 2.391]) k.box(o.x, y, -0.044, o.w, 0.075, 0.132, chalk)
    for (let j = 1; j < panes; j++) k.box(o.x, 1.652, -0.092, 0.063, 2.492, 0.167, chalk)
  })
  prints.hang(k)
  k.box(0, 2.939, 0.04, w + 0.054, 0.072, 0.123, '#dbb881')
  k.box(0, 3.487, 0.031, w + 0.113, 0.085, 0.219, 'metal:#787466')
  k.box(0, 3.411, 0.02, w + 0.05, 0.067, 0.126, '#e8ca97')
  hangingBooks(k, w / 2 - 0.157, 3.117)
  const bays = [-0.369, -0.132, 0.143, 0.373].map((f) => f * w)
  const lower = bays.map((x) => opening(x, 1.179, 3.631, 5.991, 0.191))
  const upper = bays.map((x) => opening(x, 1.147, 6.933, 9.083, 0.191))
  masonry(k, w, 3.524, eaves, 'stock:#b6a993', [...lower, ...upper], chalk)
  ;[...lower, ...upper].forEach((o, i) => pressSash(k, o, i + 2, true))
  k.box(0, eaves - 0.819, 0.041, w + 0.087, 0.19, 0.151, chalk)
  k.box(0, eaves - 0.043, 0.014, w + 0.071, 0.112, 0.196, 'stone:#9b8e79')
  for (const x of bays) dormer(k, x, eaves, 1.429)
  for (const x of [-w / 2 + 0.017, 0.111]) {
    k.cyl(x, 6.613, 0.107, 0.066, 0.066, 6.466, chalk, 8)
    for (const y of [4.17, 6.382, 8.282, 9.716]) k.cyl(x, y, 0.107, 0.087, 0.087, 0.072, '#d7d2c5', 8)
  }
}

export default {
  id: 'w1099847940',
  name: '27–28 Market Hill',
  aliases: ['27 Market Hill', '28 Market Hill', '27 St Mary’s Street', '28 St Mary’s Street'],
  view: [54.65, -166.81, 54.83, -174.95, 4.515],
  eaves,
  roofRise: 3.51,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6 || p[0][0] !== 49.66 || p[5][1] !== -175.3) return false
    elevation(k, site, p[0], p[5], (w, b, g) => south(k, w, b, g))
    // Preserve the service entrance and the change of line into the
    // gated court. Its joinery is less certain than the public frontage.
    for (let i = 0; i < 5; i++)
      elevation(k, site, p[i + 1], p[i], (w, b, g) => {
        const windows =
          i === 4
            ? [-1.467, 1.285].flatMap((x) => [opening(x, 1.05, 3.998, 5.871), opening(x, 1.05, 7.082, 8.906)])
            : []
        if (i === 4) windows.push(opening(-1.467, 1.079, 0.644, 2.342))
        const door = opening(1.285, 1.063, g(1.285), 2.35)
        masonry(k, w, b, eaves, gault, i === 4 ? [door, ...windows] : windows)
        if (i !== 4) return
        for (const o of windows) {
          sash(k, o, '#52514b')
          k.box(o.x, o.head + 0.105, 0.027, o.w + 0.19, 0.203, 0.067, 'stock:#a68a6c')
        }
        for (const s of [-1, 1]) k.box(door.x + s * 0.511, 1.13, -0.109, 0.082, 2.466, 0.197, chalk)
        k.box(door.x, door.head, -0.046, door.w + 0.126, 0.106, 0.261, chalk)
        k.box(door.x + 0.334, 1.009, -0.126, 0.057, 0.12, 0.081, 'metal:#b29955')
        panel(k, door.x, (door.sill + door.head) / 2, -door.depth, door.w, door.head - door.sill, '#674036')
        threshold(k, door.x, door.sill, door.w, -0.041, 0.309, 'stone:#9d9078')
        k.cyl(-w / 2 + 0.179, eaves / 2 - 0.12, 0.09, 0.061, 0.061, eaves + 0.286, iron, 8)
      })
    const [a, b, c, d, e, f] = p.map((pt) => at(pt, eaves))
    const l = at(mix(p[0], p[1], 0.11), 12.451),
      r = at(mix(p[5], p[4], 0.13), 12.451)
    const left = at(mix(p[0], p[1], 0.383), 12.68)
    const centre = mix(p[0], p[5], 0.429)
    const valley = at(mix([l[0], l[2]], [r[0], r[2]], 0.429), 12.451)
    const mid = at(mix(centre, p[2], 0.41), 11.762)
    const high = at(mix(p[5], p[4], 0.755), 14.1)
    const hip = at(mix(p[2], p[3], 0.284), 13.356)
    pitchedRoof(k, site, [
      [a, f, r],
      [a, r, valley],
      [a, valley, l],
      [l, valley, mid],
      [l, mid, left],
      [left, mid, c],
      [left, c, b],
      [valley, r, high],
      [valley, high, mid],
      [mid, high, hip],
      [mid, hip, c],
      [hip, high, e],
      [hip, e, d],
    ])
    for (const [u, v, t] of [
      [a, l, left],
      [a, left, b],
      [f, r, high],
      [f, high, e],
      [c, hip, d],
    ])
      k.tri(u, v, t, gault)
    return true
  },
} satisfies BuildingDetail
