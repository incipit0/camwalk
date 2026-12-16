import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Wilkins' New Court screen and Blomfield's raised roof and sanctuary.
// West and north elevations used for proportions and tracery patterns.
// https://www.cambridge2000.com/cambridge2000/html/0009/P9042337.html
// https://www.cambridge2000.com/cambridge2000/html/0009/P9122513.html
// https://historicengland.org.uk/listing/the-list/list-entry/1125553
// https://www.corpus.cam.ac.uk/sites/default/files/The_Letter_97.pdf#page=37
const side = [-1, 1]
const stone = 'portland:#e7d6b8'
const carved = 'portland:#f6e9cd'
const worn = 'portland:#b5a58a'
const shadow = '#605449'
const lead = 'leaded:#526072'
const gold = 'metal:#e7bd6d'
type Point = [number, number, number]

function arch(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  rise: number,
  size: number,
  tint: string,
  fill?: string
) {
  const steps = r > 0.6 ? 8 : 4
  for (const s of side) {
    let a: Point = [x + s * r, y, z]
    for (let j = 1; j <= steps; j++) {
      const t = j / steps
      const b: Point = [x + s * r * (1 - t * t), y + rise * t * (1.35 - 0.35 * t), z]
      if (fill) k.tri([x, y, z], a, b, fill)
      k.rod(...a, ...b, size, tint, 6)
      a = b
    }
  }
}

function dial(k: Kit) {
  const y = 11.23
  for (const [i, tint] of [worn, carved, '#552f27'].entries()) {
    const r = 0.59 - i * 0.06
    k.cyl(0, y, 0.23 + i * 0.055, r, r, 0.086, tint, 32, Math.PI / 2)
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6
    k.box(0.39 * Math.sin(a), y + 0.39 * Math.cos(a), 0.395, 0.045, 0.101, 0.027, gold, 0, 0, -a)
  }
  k.rod(0, y, 0.421, -0.226, y + 0.139, 0.421, 0.035, gold)
  k.rod(0, y, 0.431, 0.31, y + 0.184, 0.431, 0.023, gold)
  k.ball(0, y, 0.455, 0.061, 0.061, 0.049, gold)
}

function windowBay(k: Kit, kind: 'west' | 'east' | 'choir' | 'sanctuary') {
  const west = kind === 'west',
    rose = kind === 'sanctuary'
  const lights = west || kind === 'east' ? 5 : 3
  const r = west ? 1.62 : kind === 'east' ? 2.18 : 1.275
  const sill = west ? 5.76 : 3.03
  const spring = west ? 8.64 : 7.63
  const rise = west ? 1.47 : kind === 'east' ? 2.24 : 1.6
  const pitch = (2 * r) / lights
  const y = (spring + sill) / 2
  k.box(0, y, 0.031, r * 2 + 0.21, spring - sill, 0.084, shadow)
  k.box(0, y, 0.083, r * 2, spring - sill, 0.049, lead)
  arch(k, 0, spring, 0.108, r, rise, 0.09, worn, lead)
  arch(k, 0, spring, 0.183, r + 0.136, rise + 0.146, 0.084, carved)
  k.box(0, sill - 0.072, 0.109, 2 * r + 0.46, 0.152, 0.322, worn)
  for (const s of side) {
    k.box(s * (r + 0.076), y, 0.105, 0.211, spring - sill, 0.207, stone)
    k.box(s * (r + 0.152), spring, 0.168, 0.342, 0.111, 0.237, carved)
  }
  for (let j = 1; j <= 7; j++) k.box(0, sill + ((spring - sill) * j) / 8, 0.12, 2 * r, 0.026, 0.027, '#423d37')
  for (let j = 0; j < lights; j++) {
    const x = (j - (lights - 1) / 2) * pitch
    const outer = Math.abs(x) > 0.67 * r
    const start = spring + (rose ? -0.35 : outer ? -0.161 : 0)
    if (j) k.box(x - pitch / 2, (start + sill) / 2, 0.17, 0.102, start - sill + 0.16, 0.151, stone)
    arch(k, x, start, 0.163, pitch / 2, rose ? 0.427 : 0.52, 0.046, stone)
    if (!rose) {
      const top = spring + rise * (1 - Math.abs(x / r) * 0.79) - 0.105
      for (const s of side) {
        k.rod(
          x + (s * pitch) / 2,
          start + 0.041,
          0.175,
          x + s * pitch * 0.226,
          start + 0.22,
          0.175,
          0.032,
          carved,
          6
        )
        k.rod(
          x + s * pitch * 0.226,
          start + 0.22,
          0.175,
          x + s * pitch * 0.226,
          top - 0.24,
          0.175,
          0.037,
          stone,
          6
        )
      }
      arch(k, x, top - 0.24, 0.174, pitch * 0.226, 0.24, 0.036, stone)
    }
    // The five outward-facing west lights carry coloured figures.
    if (west) {
      const tint = ['#77413c', '#966240', '#404e86', '#834237', '#84573c'][j]
      k.cyl(x, 6.66, 0.132, 0.127, 0.224, 1.31, tint, 8)
      k.cyl(x, 7.416, 0.139, 0.153, 0.153, 0.04, '#c19956', 12, Math.PI / 2)
      k.ball(x, 7.391, 0.168, 0.085, 0.112, 0.052, '#e2c59e')
      for (const s of side) k.rod(x + s * 0.061, 7.26, 0.214, x + s * 0.155, 6.315, 0.301, 0.024, '#bd9555')
    }
  }
  if (rose) {
    const cy = spring + 0.628
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8,
        b = ((j + 1) * Math.PI) / 8
      k.rod(
        0.757 * Math.cos(a),
        cy + 0.757 * Math.sin(a),
        0.188,
        0.757 * Math.cos(b),
        cy + 0.757 * Math.sin(b),
        0.188,
        0.05,
        stone,
        6
      )
      if (j % 2 === 0)
        k.rod(
          0.72 * Math.cos(a),
          cy + 0.72 * Math.sin(a),
          0.18,
          0.323 * Math.cos(a),
          cy + 0.323 * Math.sin(a),
          0.18,
          0.042,
          stone,
          6
        )
    }
  }
}

function portal(k: Kit) {
  k.box(0, 0.075, 0.521, 2.99, 0.152, 1.11, worn)
  k.box(0, 1.592, 0.049, 2.35, 2.901, 0.118, '#291e1a')
  for (let i = 0; i < 4; i++) {
    const r = 1.096 + i * 0.124,
      z = 0.167 + i * 0.082
    const tint = [shadow, worn, stone, carved][i]
    arch(k, 0, 3.02, z, r, 0.659 + i * 0.127, 0.096, tint, i ? undefined : '#4a2c1e')
    for (const s of side) k.cyl(s * r, 1.59, z, 0.097, 0.097, 2.915, tint, 8)
  }
  for (const s of side) {
    for (let j = 0; j < 5; j++) {
      const x = s * (0.109 + j * 0.211)
      const h = 3.443 - 0.474 * Math.pow(Math.abs(x), 2)
      k.box(x, 0.152 + h / 2, 0.141, 0.205, h, 0.081, j % 2 ? '#663e28' : '#5a3625')
    }
    k.box(s * 0.539, 0.272, 0.189, 1.052, 0.169, 0.048, '#473128')
    k.box(s * 0.52, 1.661, 0.189, 1.051, 0.084, 0.057, '#39271f')
    k.ball(s * 0.124, 1.608, 0.244, 0.043, 0.052, 0.074, gold)
    k.box(s * 2.426, 2.429, 0.133, 1.773, 4.87, 0.294, stone)
    k.box(s * 2.426, 0.428, 0.177, 1.813, 0.872, 0.365, worn)
    for (let i = 0; i < 3; i++) k.box(s * (1.659 + i * 0.426), 2.601, 0.303, 0.072, 3.454, 0.11, carved)
  }
  k.box(0, 4.468, 0.16, 3.213, 0.568, 0.331, stone)
  k.box(0, 4.359, 0.312, 3.463, 0.112, 0.317, carved)
  // Open diamond balustrade over the porch.
  for (const y of [4.891, 5.016, 5.606]) k.box(0, y, 0.333, 6.591, 0.102, 0.409, y < 5 ? worn : carved)
  for (let i = -5; i <= 5; i++)
    for (const s of side) k.box(i * 0.572, 5.315, 0.402, 0.837, 0.085, 0.146, stone, 0, 0, (s * Math.PI) / 4)
}

function turret(k: Kit, x: number) {
  k.box(x, 3.331, 0.345, 1.467, 6.662, 1.012, stone)
  for (const y of [0.188, 0.728, 2.683, 6.62]) k.box(x, y, 0.343, 1.57, 0.152, 1.109, y < 1 ? worn : carved)
  // Recessed statue on a corbel below a cusped canopy.
  k.box(x, 3.845, 0.875, 0.871, 2.452, 0.113, shadow)
  arch(k, x, 5.046, 0.939, 0.445, 0.671, 0.062, carved, shadow)
  k.cyl(x, 2.827, 1.014, 0.385, 0.385, 0.194, carved, 8)
  k.cyl(x, 3.68, 1.061, 0.163, 0.321, 1.547, stone, 8)
  k.ball(x, 4.424, 1.085, 0.285, 0.337, 0.207, stone)
  k.ball(x, 4.813, 1.098, 0.161, 0.214, 0.161, carved)
  for (const s of side) {
    k.rod(x + 0.242 * s, 4.481, 1.065, x + 0.284 * s, 4.093, 1.139, 0.096, stone)
    k.rod(x + 0.284 * s, 4.093, 1.139, x, 4.343, 1.297, 0.083, carved)
    k.cyl(x + 0.551 * s, 4.456, 0.911, 0.091, 0.091, 3.92, carved, 8)
    k.rod(x + 0.513 * s, 5.456, 0.96, x, 6.342, 0.96, 0.079, carved)
    k.cyl(x + 0.551 * s, 6.52, 0.91, 0.016, 0.135, 0.641, stone, 8)
  }
  // Octagonal shafts, interrupted by the projecting capital at gallery level.
  const z = 0.438
  for (const [bottom, top, r] of [
    [6.699, 10.914, 0.714],
    [10.983, 14.962, 0.625],
  ]) {
    k.cyl(x, (bottom + top) / 2, z, r, r, top - bottom, worn, 8)
    for (let i = 0; i < 8; i++) {
      k.at(x, 0, z, (i * Math.PI) / 4, () => {
        k.cyl(0, (bottom + top) / 2, r, 0.073, 0.073, top - bottom, carved, 8)
        for (const y of [bottom + 1.754, top - 0.435])
          k.rod(0, y, r, r * 0.36, y + 0.409, r * 0.881, 0.058, stone, 6)
      })
    }
    k.cyl(x, top, z, r + 0.141, r + 0.141, 0.17, stone, 8)
    k.cyl(x, top + 0.127, z, r + 0.166, r + 0.166, 0.109, worn, 8)
  }
  k.cyl(x, 16.714, z, 0.038, 0.648, 3.205, stone, 8)
  for (let i = 0; i < 8; i++) {
    k.at(x, 0, z, (i * Math.PI) / 4, () => {
      k.cyl(0, 15.79, 0.571, 0, 0.109, 1.39, carved, 8)
      k.rod(0, 15.181, 0.624, 0, 18.227, 0.049, 0.038, carved, 6)
    })
  }
  k.cyl(x, 18.448, z, 0.078, 0.078, 0.562, worn, 8)
  k.box(x, 18.486, z, 0.456, 0.119, 0.136, stone)
}

function gable(k: Kit, w: number, h: number, west: boolean) {
  const start = west ? 11.07 : h - 0.04
  const rise = 13.96 - start
  const z = west ? -0.269 : 0.041
  if (west) k.box(0, (start + h) / 2, -0.486, w, start - h + 0.075, 0.422, stone)
  k.tri([-w / 2, start - 0.02, z], [w / 2, start - 0.02, z], [0, start + rise, z], stone)
  for (const s of side)
    k.box(
      (s * w) / 4,
      start + rise / 2,
      z,
      (w / 2) * Math.hypot(1, (rise * 2) / w),
      0.152,
      0.389,
      worn,
      0,
      0,
      -s * Math.atan2(rise, w / 2)
    )
  k.box(0, 14.236, z, 0.114, 0.931, 0.121, stone)
  k.box(0, 14.36, z, 0.478, 0.113, 0.126, stone)
}

function westFront(k: Kit, w: number, h: number) {
  gable(k, w, h, true)
  k.box(0, 5.49, -0.09, w, 10.98, 0.237, stone)
  k.tri([-w / 2, 10.98, 0.0285], [w / 2, 10.98, 0.0285], [0, 12.296, 0.0285], stone)
  for (const s of side) {
    for (const y of [11.6, 12.775]) k.box(s * 1.775, y, 0.115, 3.789, 0.129, 0.344, stone, 0, 0, -s * 0.338)
    for (let j = 0; j < 8; j++) {
      const x = s * (j + 0.5) * 0.437,
        y = 12.245 - Math.abs(x) * 0.35
      k.box(x, y + 0.401, 0.123, 0.084, 0.934, 0.172, stone)
      arch(k, x - s * 0.217, y + 0.807, 0.128, 0.219, 0.291, 0.044, carved)
    }
    turret(k, s * (w / 2 - 0.435))
  }
  dial(k)
  portal(k)
  windowBay(k, 'west')
}

function flank(k: Kit, w: number, h: number, north: boolean) {
  const span = (w - (north ? 13.37 : 10.99) - 0.41) / 5
  const direction = north ? 1 : -1
  // OSM includes the section buried in the adjoining ranges. Count five
  // exposed bays back from the east end, two stone and three stock brick.
  const end = (u: number) => direction * (0.41 - w / 2 + u * span)
  k.box(end(1), h / 2, 0.012, 2 * span, h, 0.062, 'portland:#c7b79e')
  k.box(end(2.5), 0.437, 0.063, 5 * span, 0.894, 0.196, worn)
  k.box(end(2.5), h - 0.129, 0.091, 5 * span, 0.184, 0.278, worn)
  for (let j = 0; j < 5; j++) {
    k.at(end(j + 0.5), 0, j < 2 ? 0.05 : 0, 0, () => windowBay(k, j < 2 ? 'sanctuary' : 'choir'))
    const x = end(j)
    k.box(x, 4.878, 0.259, 0.665, 9.756, 0.672, j > 2 ? 'stock:#b9b0a1' : stone)
    for (const y of [0.926, 2.792, 5.419, 7.912, 9.621]) {
      k.box(x, y, 0.271, 0.786, 0.157, 0.768, worn)
      k.box(x, y + 0.152, 0.538, 0.726, 0.344, 0.1, stone, -0.658)
    }
    if (j <= 2)
      for (const s of side) k.box(x + s * 0.172, 9.967, 0.252, 0.122, 0.711, 0.782, carved, 0, 0, s * 0.569)
  }
}

export default {
  id: 'w148880405',
  name: 'Corpus Christi College Chapel',
  view: [48.8, 117.55, 68.585, 113.785, 8.63],
  wall: 'stock:#b4aa9d',
  roof: 'slate:#adb0b5',
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) < -0.9) westFront(k, w, h)
    else if (Math.sin(yaw) > 0.9) {
      gable(k, w, h, false)
      windowBay(k, 'east')
      k.box(0, 0.437, 0.06, w, 0.894, 0.194, worn)
    } else flank(k, w, h, Math.cos(yaw) < 0)
    return true
  },
} satisfies BuildingDetail
