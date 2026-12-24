// Three red brick bays and the narrow left-hand entrance beside Giles & Co.
// The green door and two different sash patterns follow the 23 May 2026 view.
// https://commons.wikimedia.org/wiki/File:1331907_II_3,_TRINITY_STREET_Cambridge_20260523_0001.jpg
import type { Kit } from '../kit'
import { at, elevation, iron, masonry, mix, opening, panel, sash, sheet, type Opening } from './botolphMasonry'
import { chalk, dormer, threshold } from './pressWindows'
import { pitchedRoof } from './roofPitches'
import type { BuildingDetail } from './types'

const brick = 'brick:#bdb0a0',
  red = 'brick:#cba079',
  stone = 'stone:#b6a389'
const eaves = 9.879

function mintDoor(k: Kit, { x, w, sill, head }: Opening) {
  k.box(x, (sill + head) / 2, -0.213, w, head - sill, 0.053, '#80aa9b')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.047), 1.338, -0.131, 0.094, 2.726, 0.127, '#aaa188')
    for (const [y, h] of [
      [0.56, 0.878],
      [1.749, 1.311],
    ]) {
      panel(k, x + s * 0.193, sill + y, -0.176, 0.351, h, '#79a193')
      panel(k, x + s * 0.193, sill + y, -0.168, 0.309, h - 0.044, '#699386')
    }
  }
  k.box(x + 0.313, 1.141, -0.143, 0.056, 0.112, 0.085, 'metal:#886b38')
  threshold(k, x, sill, w, -0.062, 0.368, stone)
  k.box(x, head - 0.052, -0.091, w, 0.108, 0.191, '#c2b8a8')
  k.sign(x + 0.728, 1.273, 0.033, 0.198, 0.324, '3', chalk, '#25212a')
  k.box(x + 1.046, 1.676, 0.016, 0.224, 0.337, 0.045, iron)
  panel(k, x + 1.046, 1.676, 0.041, 0.211, 0.318, '#baa98b')
}

function sashPair(k: Kit, { x, w, sill, head, depth }: Opening, lower: boolean) {
  const h = head - sill,
    y = (sill + head) / 2,
    z = -depth
  panel(k, x, y, z, w, h, lower ? 'glass:#636660' : 'glass:#404449', 0.908, 0.52)
  if (lower) {
    panel(k, x, head - 0.397, z + 0.008, w, 0.801, '#878177', 0.88, 0.67)
    for (let i = 0; i < 13; i++) panel(k, x, head - 0.066 - 0.058 * i, z + 0.013, w, 0.023, '#b2b0a4')
  }
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.042), y, z + 0.037, 0.081, h, 0.092, chalk)
    panel(k, x, y + s * (h / 2 - 0.04), z + 0.035, w - 0.109, 0.081, chalk)
  }
  k.box(x, y, z + 0.067, w, 0.063, 0.078, chalk)
  if (!lower) panel(k, x, y, z + 0.051, 0.032, h, chalk)
  k.box(x, sill - 0.045, 0.031 - depth / 2, w + 0.112, 0.092, depth + 0.149, stone)
}

function west(k: Kit, w: number, base: number, g: (x: number) => number) {
  const bays = [-0.333, 0.015, 0.337].map((f) => f * w)
  const door = opening(bays[0], 1.035, g(bays[0]), 2.684, 0.264)
  const ground = bays.slice(1).map((x) => opening(x, 1.056, 0.534, 2.659, 0.189))
  const first = bays.map((x) => opening(x, 1.064, 4.014, 5.757, 0.171))
  const top = bays.map((x) => opening(x, 1.023, 6.924, 8.697, 0.167))
  masonry(k, w, base, 3.286, red, [door, ...ground], '#a66b48')
  masonry(k, w, 3.286, eaves, brick, [...first, ...top], '#9c6b51')
  mintDoor(k, door)
  for (const o of ground) sashPair(k, o, true)
  for (const o of first) sashPair(k, o, false)
  for (const o of top) sash(k, o, '#4c504b')
  for (const { x, w, head } of [door, ...ground, ...first, ...top]) {
    const u = x - w / 2,
      v = x + w / 2
    sheet(
      k,
      [u, head, 0.015],
      [v, head, 0.015],
      [v + 0.074, head + 0.261, 0.015],
      [u - 0.074, head + 0.261, 0.015],
      red
    )
    for (let j = -3; j <= 3; j++) panel(k, x + 0.14 * j, head + 0.134, 0.017, 0.011, 0.253, '#98705a')
  }
  const l = door.x - door.w / 2,
    r = door.x + door.w / 2
  for (const [a, b] of [
    [-w / 2, l],
    [r, w / 2],
  ])
    k.box((a + b) / 2, (base + 0.366) / 2, 0.017, b - a, 0.366 - base, 0.064, '#332d31')
  for (const o of ground) {
    panel(k, o.x, 0.193, 0.053, 0.353, 0.174, '#161716')
    for (let j = -2; j <= 2; j++) panel(k, o.x + j * 0.064, 0.193, 0.057, 0.018, 0.169, '#66584e')
  }
  k.sign(1.525, 3.44, 0.044, 1.542, 0.178, 'TRINITY STREET', '#46392c', chalk, 0, {
    border: true,
    height: 0.747,
    pixelsPerMetre: 350,
  })
  k.box(0, 3.216, 0.046, w, 0.16, 0.152, red)
  k.box(0, 6.332, 0.033, w, 0.142, 0.106, brick)
  k.box(0, 9.278, 0.071, w, 0.139, 0.199, chalk)
  k.box(0, 9.392, 0.097, w, 0.102, 0.226, '#e3ded4')
  for (const s of [-1, 1]) dormer(k, s * 1.188, eaves - 0.208, 1.214)
}

export default {
  id: 'w1099847938',
  name: '3 Trinity Street',
  view: [30, -189.6, 35.06, -190.02, 3.73],
  eaves,
  roofRise: 2.039,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4 || p[0][0] !== 35.54 || p[1][1] !== -187.68) return false
    elevation(k, site, p[0], p[1], (w, b, g) => west(k, w, b, g))
    for (let i = 1; i < 4; i++)
      elevation(k, site, p[i], p[(i + 1) % 4], (w, b) => masonry(k, w, b, eaves, brick))
    const [a, b, c, d] = p.map((q) => at(q, eaves))
    const l = at(mix(p[0], p[3], 0.073), 11.251),
      r = at(mix(p[1], p[2], 0.067), 11.251)
    const u = at(mix(p[0], p[3], 0.37), 11.924),
      v = at(mix(p[1], p[2], 0.361), 11.924)
    const m = at(mix(p[0], p[3], 0.887), 11.37),
      n = at(mix(p[1], p[2], 0.887), 11.37)
    pitchedRoof(k, site, [
      [a, b, r],
      [a, r, l],
      [l, r, v],
      [l, v, u],
      [u, v, n],
      [u, n, m],
      [m, n, c],
      [m, c, d],
    ])
    for (const [x, y, z] of [
      [a, l, u],
      [a, u, m],
      [a, m, d],
      [b, r, v],
      [b, v, n],
      [b, n, c],
    ])
      k.tri(x, y, z, brick)
    return true
  },
} satisfies BuildingDetail
