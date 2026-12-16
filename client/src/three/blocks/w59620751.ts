import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Trumpington Street elevation and the paired dials on the SW buttress.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4240779.html
// https://historicengland.org.uk/listing/the-list/list-entry/1331905
// https://www.geograph.org.uk/photo/2700369
// https://sundialsoc.org.uk/wp_bridol/pages/S2/S2133.html
// https://millroadcemetery.org.uk/st-botolphs/
const flint = 'flint:#eae1d4'
const ashlar = 'portland:#e1d7c3'
const coping = '#d4c9b3'
const shade = '#8e826f'
const iron = 'metal:#3c4040'
const gold = '!#dfb85e'
const halfPi = Math.PI / 2
const sides = [-1, 1]

// Two-centred arch with a splayed inner face. Place the glazing at the back
// of the splay and the hood mould proud of it, all facing local +Z.
type Point = [number, number, number]
function arch(
  k: Kit,
  x: number,
  y: number,
  radius: number,
  rise: number,
  z: number,
  band: number,
  fill?: string
) {
  const n = radius > 0.7 ? 7 : 3
  for (const side of sides) {
    const point = (step: number, offset: number, depth: number): Point => {
      const a = (step * Math.PI) / (3 * n)
      return [
        x + side * (radius + offset) * (2 * Math.cos(a) - 1),
        y + ((rise + offset) * Math.sin(a) * 2) / Math.sqrt(3),
        depth,
      ]
    }
    const back = z - band * 0.8
    let a = point(0, 0, back),
      b = point(0, band, z)
    for (let i = 1; i <= n; i++) {
      const c = point(i, 0, back),
        d = point(i, band, z)
      if (fill) k.tri([x, y, back], a, c, fill)
      k.tri(a, b, c, coping)
      k.tri(c, b, d, coping)
      if (band > 0.1) {
        k.box(
          (b[0] + d[0]) / 2,
          (b[1] + d[1]) / 2,
          z / 2,
          Math.hypot(d[0] - b[0], d[1] - b[1]) + 0.025,
          0.095,
          z + 0.052,
          ashlar,
          0,
          0,
          Math.atan2(d[1] - b[1], d[0] - b[0])
        )
      }
      a = c
      b = d
    }
  }
}

function tracery(k: Kit, x: number, sill: number, width: number, top: number, lights: number, belfry = false) {
  const r = width / 2,
    bay = width / lights,
    rise = width * 0.59
  const spring = top - rise,
    height = spring - sill
  const pane = belfry ? '#242327' : 'leaded:#536369'
  k.box(x, sill + height / 2, 0.028, width, height, 0.048, pane)
  arch(k, x, spring, r, rise, 0.18, 0.16, pane)
  for (const s of sides) {
    k.box(x + s * (r + 0.07), sill + height / 2, 0.069, 0.19, height, 0.21, ashlar)
    k.box(x + s * (r + 0.17), spring, 0.12, 0.27, 0.14, 0.27, coping)
  }
  k.box(x, sill - 0.067, 0.085, width + 0.46, 0.16, 0.39, ashlar)
  if (belfry) {
    for (let j = 0; j < 10; j++)
      k.box(x, sill + ((j + 0.5) * height) / 10, 0.079, width, height / 15, 0.092, '#534c42', -0.46)
  } else {
    for (let j = 0.58; j < height; j += 0.58) k.box(x, sill + j, 0.072, width, 0.032, 0.035, iron)
  }

  // The mullions continue up to the outer arch. Smaller arches fill the
  // spandrels between the pointed heads of the lower lights.
  const crown = (u: number) => spring + rise * Math.sqrt(Math.max(0, (4 - (1 + Math.abs(u) / r) ** 2) / 3))
  const shoulder = spring - bay * 0.24
  for (let i = 0; i < lights; i++) {
    const u = i * bay - r,
      centre = u + bay / 2
    arch(k, x + centre, shoulder, bay / 2 - 0.05, bay * 0.53, 0.146, 0.058)
    if (i) {
      const peak = crown(u)
      k.box(x + u, (sill + peak) / 2, 0.112, 0.106, peak - sill, 0.152, coping)
    }
    const y = shoulder + 0.56 * bay
    k.box(x + centre, (y + crown(centre)) / 2, 0.115, 0.052, crown(centre) - y, 0.08, coping)
    if (lights >= 3) {
      for (const s of sides) {
        const split = centre + s * bay * 0.25
        arch(k, x + split, y, bay * 0.25 - 0.022, Math.min(bay * 0.32, crown(split) - y), 0.143, 0.041)
      }
    }
  }
  if (height > 2.7) k.box(x, sill + height * 0.66, 0.119, width, 0.124, 0.17, ashlar)
}

function portal(k: Kit, r: number, spring: number) {
  const oak = '#443128',
    rise = r * 0.9
  k.box(0, spring / 2, 0.034, 2 * r, spring, 0.06, '#241d1a')
  arch(k, 0, spring, r, rise, 0.226, 0.2, oak)
  arch(k, 0, spring, r + 0.23, rise + 0.23, 0.33, 0.12)
  for (let i = -6; i < 6; i++) {
    const x = ((i + 0.5) * r) / 6
    const height = spring + rise * Math.sqrt((4 - (1 + (Math.abs(i + 0.5) + 0.5) / 6) ** 2) / 3)
    k.box(x, height / 2, 0.083, r / 6 - 0.014, height, 0.056, i % 2 ? oak : '#503a2d')
  }
  for (const s of sides) {
    k.box(s * (r + 0.095), spring / 2, 0.118, 0.21, spring, 0.24, ashlar)
    k.box(s * (r + 0.29), spring / 2, 0.149, 0.21, spring, 0.35, ashlar)
    k.box(s * (r + 0.23), spring, 0.194, 0.51, 0.16, 0.4, coping)
    k.box(s * (r + 0.22), 0.26, 0.18, 0.48, 0.52, 0.42, ashlar)
    for (const y of [0.48, 1.75]) {
      k.box(s * r * 0.64, y, 0.129, 0.68 * r, 0.062, 0.047, iron)
      k.box(s * r * 0.3, y, 0.133, 0.096, 0.096, 0.044, iron, 0, 0, Math.PI / 4)
    }
    k.ball(s * 0.11, 1.05, 0.147, 0.05, 0.07, 0.055, 'metal:#b79657')
  }
  k.box(0, 0.065, 0.21, 2 * r + 0.77, 0.13, 0.76, ashlar)
}

function clock(k: Kit) {
  const black = '#1e2020'
  const disc = (r: number, z: number, tint: string) => k.cyl(0, 0, z, r, r, 0.058, tint, 48, halfPi)
  disc(1.38, 0.026, black)
  disc(1.32, 0.08, gold)
  disc(1.27, 0.134, black)
  disc(0.827, 0.184, gold)
  disc(0.794, 0.232, black)
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30
    k.box(Math.sin(a) * 1.203, Math.cos(a) * 1.203, 0.173, 0.02, i % 5 ? 0.055 : 0.1, 0.018, gold, 0, 0, -a)
  }
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
  numerals.forEach((label, i) => {
    const a = (i * Math.PI) / 6
    const dx = Math.sin(a),
      dy = Math.cos(a)
    for (let j = 0; j < label.length; j++) {
      const c = label[j],
        u = (j - (label.length - 1) / 2) * 0.115
      for (const s of c === 'I' ? [0] : sides) {
        const x = u + (c === 'V' ? s * 0.028 : 0)
        k.box(
          dx + x * dy,
          dy - x * dx,
          0.174,
          0.027,
          0.258,
          0.018,
          gold,
          0,
          0,
          -a - s * (c === 'X' ? 0.35 : 0.22)
        )
      }
    }
  })
  for (const [angle, length] of [
    [-0.96, 0.65],
    [Math.PI / 3, 1.08],
  ]) {
    const dx = Math.sin(angle),
      dy = Math.cos(angle)
    k.box(dx * length * 0.39, dy * length * 0.39, 0.295, 0.059, length * 1.22, 0.048, gold, 0, 0, -angle)
    k.box(dx * length * 0.82, dy * length * 0.82, 0.3, 0.132, 0.132, 0.051, gold, 0, 0, Math.PI / 4 - angle)
  }
  disc(0.089, 0.32, gold)
}

function sundial(k: Kit, side: number) {
  k.box(0, 0, 0, 1.18, 1.42, 0.13, ashlar)
  k.box(0, 0, 0.068, 1.036, 1.279, 0.03, '#b9a679')
  const x = side * 0.209
  k.cyl(x, 0.38, 0.116, 0.123, 0.123, 0.05, gold, 12, halfPi)
  for (let i = -5; i <= 5; i++) {
    const angle = i * 0.234
    const dx = Math.sin(angle),
      dy = Math.cos(angle)
    const length = i === 0 ? 0.93 : Math.min(0.93 / dy, (0.46 - x * Math.sign(dx)) / Math.abs(dx))
    k.box(x + (dx * length) / 2, 0.38 - (dy * length) / 2, 0.094, 0.017, length, 0.015, '#554431', 0, 0, angle)
  }
  k.rod(x, 0.38, 0.16, 0, -0.29, 0.56, 0.02, iron)
  k.rod(0, -0.29, 0.56, 0, -0.29, 0.11, 0.02, iron)
}

function buttress(k: Kit, x: number, tall = false) {
  const steps = tall ? [0, 1.07, 4.26, 8.32, 12.84, 16.85] : [0, 1.07, 3.31, 5.94]
  for (let i = 1; i < steps.length; i++) {
    const y = steps[i],
      low = steps[i - 1]
    const width = tall ? 1.35 - i * 0.06 : 0.86 - i * 0.064
    const d = tall ? 1.67 - i * 0.19 : 0.97 - i * 0.18
    k.box(x, (low + y) / 2, d * 0.5 - 0.045, width, y - low, d + 0.09, ashlar)
    k.box(x, y + d * 0.134, d * 0.5, width + 0.065, 0.17, d + 0.124, coping, 0.28)
    k.box(x, y - 0.107, d - 0.01, width + 0.034, 0.069, 0.12, shade)
  }
}

function evangelist(k: Kit) {
  k.box(0, 0.153, 0, 0.69, 0.306, 0.69, ashlar)
  k.box(0, 0.35, 0, 0.8, 0.115, 0.8, coping)
  k.cyl(0, 0.887, 0, 0.201, 0.287, 0.96, ashlar, 8)
  k.ball(0, 1.485, 0.035, 0.156, 0.206, 0.162, ashlar)
  for (const s of sides) k.rod(0, 1.308, 0, s * 0.235, 1.017, 0.122, 0.107, ashlar)
  k.box(0, 1.14, 0.21, 0.329, 0.3, 0.111, coping, -0.36)
}

// The survey roof rolls off at the eaves, well below the bell chamber.
// Work from the mapped west door so the return walls follow the tower's
// own alignment, which differs slightly from the alignment of the nave.
function tower(k: Kit, w: number, h: number) {
  const depth = 6.97,
    parapet = 17.48
  k.box(0, (parapet + h) / 2, -depth / 2, w, parapet - h, depth, flint)
  for (let i = 0; i < 4; i++) {
    const yaw = i * halfPi,
      width = i % 2 ? depth : w,
      d = (i % 2 ? w : depth) / 2
    k.at(d * Math.sin(yaw), 0, d * Math.cos(yaw) - depth / 2, yaw, () => {
      for (const y of [8.69, 12.63, 17.27]) {
        k.box(0, y - 0.116, 0.044, width + 0.18, 0.105, 0.22, shade)
        k.box(0, y, 0.046, width + 0.27, 0.146, 0.306, ashlar)
      }
      tracery(k, 0, 13.26, 2.19, 16.57, 2, true)
      k.box(0, 17.636, -0.15, width, 0.47, 0.48, ashlar)
      k.box(0, 17.89, -0.15, width + 0.255, 0.137, 0.59, coping)
      const gap = (width - 0.91) / 4
      for (let j = -2; j <= 2; j++) {
        k.box(gap * j, 18.2, -0.15, 0.92, 0.602, 0.51, ashlar)
        k.box(gap * j, 18.548, -0.15, 1.005, 0.13, 0.585, coping)
      }
      k.at(width / 2 - 0.385, 18.575, -0.37, Math.PI / 4, () => evangelist(k))
      if (i === 0) {
        portal(k, 1.05, 2.19)
        tracery(k, 0, 3.84, 2.87, 8.045, 3)
        k.at(0, 10.74, 0.024, 0, () => clock(k))
        for (const s of sides) buttress(k, s * (w / 2 - 0.625), true)
        k.at(w / 2 - 0.625, 10.61, 0.935, 0, () => sundial(k, 1))
        k.at(w / 2 + 0.931, 10.61, -0.63, halfPi, () => sundial(k, -1))
        k.box(-1.887, 1.61, 0.044, 0.901, 0.401, 0.103, iron)
        k.sign(-1.887, 1.61, 0.11, 0.845, 0.345, 'St Botolph’s', '#213449', '#f3e2c2')
      } else if (i !== 2) {
        buttress(k, (i === 1 ? -1 : 1) * (width / 2 - 0.63), true)
        tracery(k, 0, 9.78, 0.74, 11.42, 1)
      }
    })
  }
}

function gable(k: Kit, w: number, h: number, rise: number, depth: number) {
  k.tri([-w / 2, h, 0], [w / 2, h, 0], [0, h + rise, 0], flint)
  k.tri([w / 2, h, -depth], [-w / 2, h, -depth], [0, h + rise, -depth], flint)
  for (const s of sides) {
    const angle = -s * Math.atan2(rise, w / 2)
    const slope = Math.hypot(w / 2, rise)
    k.box((s * w) / 4, h + rise / 2, -depth / 2, slope + 0.09, 0.105, depth, 'slate:#bab7b2', 0, 0, angle)
    k.box((s * w) / 4, h + rise / 2, 0, slope + 0.196, 0.18, 0.31, ashlar, 0, 0, angle)
  }
  k.box(0, h + rise + 0.34, 0, 0.115, 0.81, 0.128, coping)
  k.box(0, h + rise + 0.49, 0, 0.49, 0.116, 0.128, coping)
}

export default {
  id: 'w59620751',
  name: 'St Botolph’s',
  view: [5.9, 182.1, 32, 169, 8.35],
  wall: flint,
  facade(k, { w, h, x, z, yaw }) {
    if (x < 29) {
      tower(k, w, h)
      return true
    }
    // The two returns of the tower meet the aisle walls at around 5.7 m.
    if (x < 32 || z < 150) return true
    k.box(0, 0.391, 0.027, w, 0.782, 0.154, ashlar)
    k.box(0, 0.836, 0.073, w + 0.09, 0.15, 0.223, coping)
    if (x < 65) k.box(0, h - 0.13, 0.037, w + 0.094, 0.245, 0.298, ashlar)
    if (x > 65) {
      gable(k, w, h, 3.75, 12.33)
      tracery(k, 0, 1.64, 4.1, 8.74, 5)
      for (const s of sides) buttress(k, s * (w / 2 - 0.385))
    } else if (z > 176) {
      gable(k, w, h, 1.65, 2.53)
      k.at(0, 0, 0.165, 0, () => portal(k, 1.169, 2.375))
      tracery(k, 0, 4.517, 1.636, 6.226, 2)
      for (const s of sides) buttress(k, s * (w / 2 - 0.385))
    } else if (z < 157) {
      for (const u of [-0.3, 0, 0.3]) tracery(k, u * w, 1.79, 1.438, 4.53, 2)
    } else if (w > 3.4) {
      const bays = Math.abs(Math.cos(yaw)) > 0.9 ? Math.max(1, Math.round(w / 4.225)) : 1
      const pitch = w / bays
      for (let i = 0; i < bays; i++) {
        const u = (i + 0.5) * pitch - w / 2
        tracery(k, u, 1.518, Math.min(2.564, pitch * 0.579), 5.94, 3)
        if (i) buttress(k, u - pitch / 2)
      }
      if (w > 8) for (const s of sides) buttress(k, s * (w / 2 - 0.327))
    }
    return true
  },
} satisfies BuildingDetail
