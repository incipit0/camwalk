// Two different streets share this outline. See docs/botolph-lane.md
// for the mapped corners, dated elevations and separate roof levels.
import type { Vec2 } from '../../geo'
import { foundationLevel, roofProfiles } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { archedHead, frontDoor } from './botolphDoors'
import {
  at,
  chimneyPot,
  elevation,
  iron,
  lime,
  masonry,
  mix,
  opening,
  panel,
  sash,
  sheet,
  slate,
  type Opening,
  type Point,
} from './botolphMasonry'
import { cafeRoof, pembrokeCafe } from './pembrokeCafe'
import type { BuildingDetail } from './types'

const white = '#ece9de',
  buff = '#d8d3c1'
const glass = ['#55524d', '#3c4244', '#686762', '#474745', '#555352']

function shutters(k: Kit, { x, sill, head, w }: Opening, closed: boolean) {
  const h = head - sill,
    leaf = w / 2 - 0.009
  for (const s of [-1, 1]) {
    // On the open pair, hinge the leaves just clear of the stone sill.
    const hinge = x + s * (w / 2 + 0.015)
    k.at(hinge, (sill + head) / 2, closed ? 0.041 : 0.014, closed ? 0 : -s * 0.09, () => {
      const u = (s * (closed ? -1 : 1) * leaf) / 2
      panel(k, u, 0, 0.016, leaf, h, '#787971')
      for (const side of [-1, 1]) k.box(u + side * (leaf / 2 - 0.037), 0, 0.043, 0.075, h, 0.058, white)
      for (const y of [0, -h / 2 + 0.056, h / 2 - 0.056]) k.box(u, y, 0.044, leaf - 0.12, 0.113, 0.06, white)
      const pitch = (h / 2 - 0.166) / 14
      for (const end of [-1, 1])
        for (let i = 0; i < 14; i++) {
          const y = end * (0.057 + pitch * (i + 0.5))
          const l = u - leaf / 2 + 0.073,
            r = u + leaf / 2 - 0.073
          sheet(
            k,
            [l, y - pitch * 0.5, 0.069],
            [r, y - pitch * 0.5, 0.069],
            [r, y + pitch * 0.5, 0.023],
            [l, y + pitch * 0.5, 0.023],
            white,
            0.94,
            0.49
          )
        }
      for (const y of [-0.34 * h, 0.34 * h]) k.box(0, y, 0.064, 0.084, 0.089, 0.059, iron)
    })
  }
}

function grille(k: Kit, x: number, floor: number, arched: boolean) {
  const w = arched ? 1.15 : 1.33,
    h = arched ? 0.52 : 0.71
  panel(k, x, floor + h / 2, 0.009, w, h, '#343635', 0.5, 0.83)
  if (arched)
    for (let i = 0; i < 14; i++) {
      const p = (j: number): [number, number, number] => [
        x + (w / 2) * Math.cos((j * Math.PI) / 14),
        floor + h + 0.36 * Math.sin((j * Math.PI) / 14),
        0.009,
      ]
      k.tri([x, floor + h, 0.009], p(i), p(i + 1), '#282a29')
    }
  for (let i = -6; i <= 6; i++) {
    const u = x + (i * w) / 12,
      top = floor + h + (arched ? 0.36 * Math.sqrt(1 - (i / 6) ** 2) : 0)
    k.box(u, (top + floor) / 2, 0.071, 0.03, top - floor, 0.031, iron)
  }
  for (const y of [floor + 0.056, floor + h - 0.08]) k.box(x, y, 0.085, w + 0.055, 0.044, 0.035, iron)
}

function house(k: Kit, w: number, base: number, grade: (x: number) => number, front: boolean) {
  const centres = front ? [-2.97, 1.24, 3.84] : [-1.96, 1.68]
  const ground = [centres[0], centres.at(-1)!].map((x) => opening(x, 1.48, 1.12, 3.414, 0.181))
  const upstairs = centres.flatMap((x, i) => {
    const drift = front ? i * 0.032 : 0
    return [
      opening(x, 1.473, 4.62 - drift, 6.98 - drift),
      opening(x, 1.465, 7.88 - drift, 10.03 - drift),
      opening(x, 1.421, 10.99 - drift, 12.353 - drift),
    ]
  })
  const holes = [...ground, ...upstairs]
  const doorX = 0.48
  if (front) {
    const foot = grade(doorX)
    const door = opening(doorX, 1.441, foot + 0.319, 3.391, 0.184)
    holes.push(door)
    frontDoor(k, door, '17', '#254e40', foot)
    // A small round house plaque to the left of the door, below the nameplate.
    k.cyl(-1.108, 1.82, 0.029, 0.208, 0.208, 0.054, '#323836', 24, Math.PI / 2)
    k.cyl(-1.108, 1.82, 0.062, 0.182, 0.182, 0.023, '#49514a', 24, Math.PI / 2)
    k.sign(-1.108, 1.852, 0.078, 0.329, 0.073, 'CHRIS ADAMS', 'transparent', '#f4e4bf', 0, {
      font: 'Georgia',
      border: false,
    })
    k.sign(-1.108, 1.767, 0.078, 0.229, 0.078, 'HOUSE', 'transparent', '#f4e4bf', 0, {
      font: 'Georgia',
      border: false,
    })
    k.box(-w / 2 + 1.059, 3.627, 0.012, 1.329, 0.235, 0.031, iron)
    k.sign(-w / 2 + 1.059, 3.627, 0.032, 1.318, 0.222, 'BOTOLPH LANE', '#e6e4d9', '#252b2a', 0, {
      border: true,
      height: 0.72,
      weight: 600,
    })
    grille(k, ground[1].x, grade(ground[1].x) + 0.061, false)
  } else {
    grille(k, -0.11, grade(-0.11) + 0.043, true)
    k.cyl(-0.11, 4.59, 0.029, 0.129, 0.129, 0.058, '#aba38e', 16, Math.PI / 2)
  }
  masonry(k, w, base, 13.5, lime, holes, '#e2dece')
  for (const [i, o] of ground.entries()) {
    sash(k, o, glass[i])
    shutters(k, o, front && i === 1)
  }
  for (const [i, o] of upstairs.entries())
    sash(k, o, glass[(i + 2) % glass.length], i % 3 === 2, i === 2 ? 0.31 : i === 3 ? 0.56 : i === 7 ? 0.91 : 0)

  // A slight fall along the front is visible in the string courses.
  const tilt = front ? -0.009 : 0
  const lift = front ? 0 : 0.051
  for (const y of [4.016, 12.794]) {
    k.box(0, y + lift, 0.034, w + 0.078, 0.163, 0.144, white, 0, 0, tilt)
    k.box(0, y + lift - 0.116, 0.026, w + 0.046, 0.064, 0.098, buff, 0, 0, tilt)
  }
  k.box(0, 13.508, 0.013, w + 0.098, 0.122, 0.194, 'stone:#b5b0a2')
  const pipe = front ? -w / 2 + 0.206 : -w / 2 + 0.18
  k.rod(pipe, base, 0.117, pipe, 12.578, 0.117, 0.052, iron)
  k.box(pipe, 12.401, 0.124, 0.249, 0.282, 0.225, iron)
  for (let i = 0; i < 5; i++) k.cyl(pipe, 0.64 + i * 2.65, 0.117, 0.068, 0.068, 0.091, iron, 8)
}

function back(k: Kit, w: number, base: number) {
  // The lower return pairs a sash with a blocked opening on each floor.
  const apertures = [1.247, 4.52, 7.79].flatMap((sill) =>
    [-1.17, 1.14].map((x) => opening(x, 1.27, sill, sill + 1.98, 0.134))
  )
  masonry(k, w, base, 11.283, 'paintedStock:#cec8bc', apertures)
  for (const [i, o] of apertures.entries()) {
    if (i === 0 || i === 3 || i === 4) {
      panel(k, o.x, (o.sill + o.head) / 2, -o.depth, o.w, o.head - o.sill, lime, 0.76, 0.59)
      k.box(o.x, o.sill - 0.045, 0.023, o.w + 0.1, 0.094, 0.217, buff)
    } else sash(k, o, glass[i % 5])
  }
  for (const y of [3.96, 10.5, 11.26]) k.box(0, y, 0.035, w + 0.06, 0.147, 0.163, buff)
}

function yard(k: Kit, w: number, base: number) {
  k.box(0, (base + 2.61) / 2, -0.07, w, 2.61 - base, 0.14, '#3f4844')
  for (let i = 0; i < 14; i++)
    panel(k, ((i + 0.5) / 14 - 0.5) * w, 1.091, 0.014, w / 14 - 0.007, 2.523, i % 3 ? '#525a53' : '#545c56')
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.071), 1.17, 0.04, 0.142, 2.84, 0.216, '#696c5e')
    for (const y of [0.44, 1.994]) k.box(s * (w / 2 - 0.373), y, 0.041, 0.615, 0.065, 0.037, iron)
  }
  k.box(0, 2.56, 0.04, w + 0.075, 0.103, 0.252, '#696c5e')
}

type Pitch = [Point, Point, Point]

// The catalogue's single roof height would conceal most of the sky over
// the café. Follow the actual slopes for sight lines through this outline.
function roofHeight(level: number, pitches: Pitch[]) {
  return (x: number, z: number) => {
    for (const [a, b, c] of pitches) {
      const dx = x - a[0],
        dz = z - a[2]
      const u = b[0] - a[0],
        v = b[2] - a[2],
        s = c[0] - a[0],
        t = c[2] - a[2]
      const det = u * t - v * s
      const f = (dx * t - dz * s) / det,
        g = (dz * u - dx * v) / det
      if (f >= -1e-6 && g >= -1e-6 && f + g <= 1.000001)
        return level + a[1] + f * (b[1] - a[1]) + g * (c[1] - a[1])
    }
    // Only the yard between the ranges has no roof.
    return level + 2.61
  }
}

export default {
  id: 'w149032864',
  name: 'Chris Adams House · 17 Botolph Lane',
  aliases: ['Botolph House'],
  view: [122.4, 154.8, 120.52, 166.425, 5.98],
  eaves: 13.5,
  roofRise: 1.7,
  mass(k, site) {
    const p = site.points
    if (p.length !== 10 || length(p[2], [125.56, 163.92]) > 0.1 || length(p[7], [114.29, 185.16]) > 0.1)
      return false

    // The high house ends at the party wall, before the lower eastern
    // range. Keep the gate, court and single-storey café below both.
    elevation(k, site, p[2], p[1], (w, b, g) => house(k, w, b, g, true))
    elevation(k, site, p[3], p[2], (w, b, g) => house(k, w, b, g, false))
    elevation(k, site, p[4], p[3], (w, b) => back(k, w, b))
    elevation(k, site, p[5], p[4], (w, b) => {
      const arch = opening(0, 1.534, 0.079, 2.863, 0.097)
      masonry(k, w, b, 11.283, 'paintedStock:#d9d6c5', [arch])
      archedHead(k, arch, 'paintedStock:#d9d6c5')
      panel(
        k,
        0,
        (arch.sill + arch.head) / 2,
        -arch.depth,
        arch.w,
        arch.head - arch.sill,
        'paintedStock:#bdb8aa',
        0.8,
        0.63
      )
      for (const y of [3.96, 10.5, 11.26]) k.box(0, y, 0.035, w + 0.06, 0.147, 0.163, buff)
    })
    elevation(k, site, p[6], p[5], (w, b) => yard(k, w, b))
    elevation(k, site, p[7], p[6], (w, b, g) => pembrokeCafe(k, w, b, g))
    function wall(a: Vec2, b: Vec2, upper: number, offset = 0) {
      elevation(k, site, a, b, (w, base) => k.at(0, 0, offset, 0, () => masonry(k, w, base, upper, lime)))
    }
    wall(p[1], p[0], 13.5)
    wall(p[0], p[9], 13.5, -0.018)
    wall(p[9], p[3], 13.5)
    wall(p[5], p[9], 11.283)
    wall(p[6], p[9], cafeRoof)
    wall(p[9], p[8], cafeRoof, -0.018)
    wall(p[8], p[7], cafeRoof)

    // Hipped slate above the parapet. The ridge runs parallel to the lane.
    const [a, b, c, d, e] = [p[2], p[1], p[0], p[9], p[3]].map((q) => at(q, 13.495))
    const west = mix(p[1], p[9], 0.47),
      east = mix(p[2], p[3], 0.47)
    const u = at(mix(east, west, 0.213), 15.2),
      v = at(mix(east, west, 0.786), 15.2)
    const corner = at(p[9], 12.239)
    const pitches: Pitch[] = [
      [a, b, v],
      [a, v, u],
      [b, c, v],
      [c, d, v],
      [d, e, u],
      [d, u, v],
      [e, a, u],
      [at(p[5], 11.28), at(p[4], 11.28), corner],
      [at(p[4], 11.28), at(p[3], 11.28), corner],
    ]
    for (const [l, m, n] of pitches) k.tri(l, m, n, slate)
    k.tri(at(p[5], 11.28), corner, at(p[9], 11.28), lime)
    const flat = [p[7], p[6], p[9], p[8]].map((q) => at(q, cafeRoof))
    sheet(k, flat[0], flat[1], flat[2], flat[3], '#7e807c')
    if (k.scope === 'district') {
      pitches.push([flat[0], flat[1], flat[2]], [flat[0], flat[2], flat[3]])
      roofProfiles.set(site, roofHeight(foundationLevel(site), pitches))
    }
    const [x, z] = mix(east, west, 0.936)
    k.at(x, 0, z, yawOf(p[2], p[1]), () => {
      k.box(0, 14.8, 0, 0.81, 2.03, 1.43, 'stock:#bfb19a')
      k.box(0, 15.82, 0, 0.958, 0.182, 1.567, '#a49380')
      for (const t of [-0.48, 0, 0.48]) chimneyPot(k, 0, 15.89, t)
    })
    return true
  },
} satisfies BuildingDetail
