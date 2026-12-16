import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// St Mary the Less. East tracery, Barnack dressings and the sequence of
// openings along the churchyard, including the blocked fourth bay.
// https://historicengland.org.uk/listing/the-list/list-entry/1051677
// https://gilbertscott.org/buildings/st-mary-the-less-trumpington-street-cambridge
// https://www.greatercambridgeplanning.org/media/0dqpyc4b/little-st-mary-s-lane.pdf
// https://www.cowpergriffith.co.uk/little-st-marys/
const stone = 'portland:#d9ceb7'
const trim = 'portland:#eee1c6'
const worn = 'portland:#a99f8d'
const rubble = 'rubble:#c4b9a7'
const dark = '#554d43'
const glass = 'leaded:#56676c'
const slate = 'slate:#baafa1'
const iron = 'metal:#393d3d'
const sides = [-1, 1]
type Point = [number, number, number]

// A pair of circular arcs, with an optional fan closing the glazed head.
function arch(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  rise: number,
  mould: number,
  color: string,
  fill?: string
) {
  const n = r > 1 ? 10 : 4
  for (const s of sides) {
    let a: Point = [x + s * r, y, z]
    for (let i = 1; i <= n; i++) {
      const t = (Math.PI * i) / (3 * n)
      const b: Point = [x + s * r * (2 * Math.cos(t) - 1), y + (rise * Math.sin(t) * 2) / Math.sqrt(3), z]
      if (fill) k.tri([x, y, z], a, b, fill)
      k.rod(...a, ...b, mould, color, 6)
      a = b
    }
  }
}

// Sculpted cusps on the inside of each curvilinear opening.
function foil(k: Kit, x: number, y: number, rx: number, ry: number, lobes: number) {
  const point = (i: number, inset: number, z: number): Point => {
    const t = (Math.PI * 2 * i) / (lobes * 6)
    const r = 0.76 + 0.24 * Math.abs(Math.sin((t * lobes) / 2))
    return [x + (rx * r - inset) * Math.sin(t), y + (ry * r - inset) * Math.cos(t), z]
  }
  for (let i = 0; i < lobes * 6; i++) {
    const a = point(i, 0, 0.108),
      b = point(i + 1, 0, 0.108)
    const c = point(i, 0.062, 0.165),
      d = point(i + 1, 0.062, 0.165)
    k.tri(a, b, c, trim)
    k.tri(c, b, d, trim)
    k.tri(c, d, point(i, 0.075, 0.071), worn)
    k.tri(d, point(i + 1, 0.075, 0.071), point(i, 0.075, 0.071), worn)
  }
}

function windowBay(
  k: Kit,
  x: number,
  sill: number,
  width: number,
  top: number,
  lights: number,
  blocked = false
) {
  const r = width / 2,
    pitch = width / lights,
    rise = width * (lights === 6 ? 0.695 : 0.603)
  const y = top - rise,
    span = y - sill
  const panel = blocked ? rubble : glass
  k.box(x, sill + span / 2, 0.019, width, span, 0.066, panel)
  arch(k, x, y, 0.052, r, rise, 0.115, worn, panel)
  arch(k, x, y, 0.154, r + 0.115, rise + 0.117, 0.098, stone)
  arch(k, x, y, 0.227, r + 0.223, rise + 0.229, 0.055, trim)
  for (const s of sides) {
    k.box(x + s * (r + 0.093), sill + span / 2, 0.086, 0.239, span + 0.08, 0.227, worn)
    k.cyl(x + s * (r + 0.139), sill + span / 2, 0.193, 0.067, 0.067, span, trim, 8)
    k.box(x + s * (r + 0.237), y, 0.164, 0.241, 0.119, 0.305, trim)
    k.ball(x + s * (r + 0.261), y - 0.106, 0.183, 0.103, 0.121, 0.104, stone)
  }
  k.box(x, sill - 0.094, 0.143, width + 0.53, 0.192, 0.378, stone)
  k.box(x, sill + 0.006, 0.169, width + 0.502, 0.074, 0.378, worn, 0.217)
  if (!blocked) for (let v = sill + 0.56; v < y; v += 0.56) k.box(x, v, 0.072, width, 0.033, 0.031, iron)
  for (let i = 0; i < lights; i++) {
    const u = x + (i + 0.5 - lights / 2) * pitch
    if (i) {
      const thick = i === lights / 2 ? 0.157 : 0.12
      k.box(u - pitch / 2, sill + span / 2, 0.106, thick, span, 0.149, stone)
      k.cyl(u - pitch / 2, sill + span / 2, 0.187, 0.032, 0.032, span, trim, 6)
    }
    arch(k, u, y, 0.139, pitch / 2, pitch * 0.782, 0.056, stone)
    for (const s of sides) {
      const v = u + s * pitch * 0.313
      k.rod(u + s * pitch * 0.47, y + pitch * 0.139, 0.144, v, y + pitch * 0.311, 0.144, 0.032, trim, 6)
      k.rod(v, y + pitch * 0.311, 0.144, u + s * pitch * 0.343, y + pitch * 0.453, 0.144, 0.032, trim, 6)
    }
  }
  // Two principal subarches spring from the deeper centre mullion.
  if (lights >= 4) {
    for (const s of sides) {
      arch(k, x + s * r * 0.5, y, 0.159, r * 0.5, rise * 0.651, 0.064, trim)
      const n = lights / 2
      for (let i = 1; i < n; i++) {
        foil(k, x + s * i * pitch, y + pitch * 0.829, pitch * 0.374, pitch * 0.477, 4)
      }
      if (lights === 6) foil(k, x + s * 1.5 * pitch, y + 1.809 * pitch, 0.516 * pitch, 0.667 * pitch, 5)
    }
    foil(k, x, y + rise * 0.681, r * 0.285, rise * 0.269, 6)
    if (lights === 6) {
      foil(k, x, y + 1.228 * pitch, pitch * 0.462, pitch * 0.631, 4)
      for (const s of sides) foil(k, x + s * 0.895 * pitch, y + rise * 0.628, pitch * 0.264, pitch * 0.381, 4)
    }
  } else if (lights === 3) {
    for (const s of sides) {
      k.box(x + s * pitch * 0.5, y + rise * 0.391, 0.123, 0.094, rise * 0.782, 0.112, stone)
    }
    foil(k, x, y + rise * 0.685, pitch * 0.37, pitch * 0.411, 4)
  }
}

function buttress(k: Kit, x: number, h: number) {
  let base = 0
  for (const [top, w, d] of [
    [0.74, 1.076, 1.465],
    [3.18, 0.924, 1.303],
    [6.48, 0.823, 1.046],
    [h - 0.49, 0.731, 0.783],
  ]) {
    k.box(x, (base + top) / 2, d / 2 - 0.083, w, top - base, d, base ? stone : worn)
    k.box(x, top, d / 2 - 0.063, w + 0.057, 0.131, d + 0.086, worn)
    const run = top > 7 ? d : 0.354
    k.box(x, top + run * 0.299, d - run / 2 - 0.051, w + 0.044, 0.144, run * 1.244, stone, 0.546)
    base = top
  }
}

function niche(k: Kit, x: number, y: number) {
  k.box(x, y + 0.536, 0.093, 0.629, 1.072, 0.134, dark)
  arch(k, x, y + 1.059, 0.162, 0.341, 0.448, 0.068, trim, dark)
  for (const s of sides) {
    k.cyl(x + s * 0.337, y + 0.532, 0.222, 0.072, 0.072, 1.107, stone, 8)
    k.cyl(x + s * 0.371, y + 1.375, 0.291, 0.013, 0.116, 0.632, trim, 6)
  }
  k.cyl(x, y - 0.156, 0.223, 0.441, 0.138, 0.338, stone, 8)
  k.cyl(x, y + 1.552, 0.139, 0.054, 0.493, 0.588, stone, 8)
  k.box(x, y + 1.849, 0.153, 0.232, 0.139, 0.301, trim)
}

function gable(k: Kit, x: number, w: number, h: number) {
  const rise = 5.71
  k.tri([x - w / 2, h - 0.032, 0.023], [x, h + rise, 0.023], [x + w / 2, h - 0.032, 0.023], stone)
  for (const s of sides) {
    // The survey mesh drops to the wall plate at every boundary. Return
    // the pitches from the raised verge into the offset ridge behind it.
    const eave: Point = [x + (s * w) / 2, h, 0]
    const peak: Point = [x, h + rise, 0]
    const ridge: Point = [0.024, h + 4.639, -4.387]
    const foot: Point = [s > 0 ? 6.665 : -4.736, h - 0.049, -4.387]
    k.tri(peak, eave, ridge, slate, [
      [0, rise],
      [0, 0],
      [4.387, 4.639],
    ])
    k.tri(eave, foot, ridge, slate, [
      [0, 0],
      [4.387, 0],
      [4.387, 4.639],
    ])
    k.box(
      x + (s * w) / 4,
      h + rise / 2,
      -0.132,
      Math.hypot(w / 2, rise) + 0.226,
      0.199,
      0.587,
      worn,
      0,
      0,
      -s * Math.atan2(rise, w / 2)
    )
  }
  k.box(x, h + rise + 0.104, 0, 0.546, 0.267, 0.483, stone)
  k.box(x, h + rise + 0.716, 0, 0.151, 1.177, 0.22, trim)
  k.box(x, h + rise + 0.922, 0, 0.791, 0.157, 0.205, trim)
}

function east(k: Kit, w: number, h: number) {
  // The SE vestry shares one continuous east wall with the taller chancel.
  const nave = 9.85,
    x = (w - nave) / 2,
    vestry = -nave / 2
  gable(k, x, nave, h)
  windowBay(k, x, 3.298, 6.019, 12.312, 6)
  for (const s of sides) {
    buttress(k, x + s * (nave / 2 - 0.385), h)
    niche(k, x + s * 3.649, 4.725)
    const u = vestry + s * 0.675
    k.box(u, 0.852, 0.113, 0.575, 0.453, 0.194, worn)
    k.box(u, 0.86, 0.221, 0.383, 0.273, 0.037, dark)
    for (const a of sides) k.box(u + a * 0.081, 0.86, 0.248, 0.024, 0.273, 0.029, iron)
  }
  k.cyl(x, 0.554, 0.209, 0.131, 0.171, 1.092, stone, 8)
  niche(k, x, 1.266)
  for (const y of [1.477, 5.354]) windowBay(k, vestry, y, 1.711, y + 2.988, 2)
  k.box(vestry, h - 0.19, 0.097, w - nave, 0.221, 0.372, worn)
}

function door(k: Kit, x: number) {
  k.box(x, 0.078, 0.365, 2.551, 0.169, 0.823, worn)
  k.box(x, 1.187, 0.063, 1.953, 2.131, 0.109, dark)
  for (let i = 0; i < 12; i++)
    k.box(x + (i - 5.5) * 0.157, 1.187, 0.127, 0.147, 2.119, 0.057, i % 3 ? '#5f412b' : '#694832')
  for (let j = 0; j < 3; j++) {
    const r = 0.96 + j * 0.137,
      z = 0.166 + j * 0.072
    const colour = [dark, worn, trim][j]
    arch(k, x, 2.233, z, r, 1.127 + j * 0.143, 0.102, colour, j ? undefined : '#4b3322')
    for (const s of sides) k.cyl(x + s * r, 1.188, z, 0.102, 0.102, 2.13, colour, 8)
  }
  for (const s of sides) {
    for (const y of [0.564, 1.882]) k.box(x + s * 0.547, y, 0.169, 0.757, 0.072, 0.031, iron)
    k.ball(x + s * 0.152, 1.211, 0.205, 0.063, 0.063, 0.064, 'metal:#b59861')
  }
}

function churchyard(k: Kit, w: number, h: number) {
  const stops = [0.395, 5.811, 11.206, 16.584, 21.872, 26.147, w - 0.399]
  for (let i = 0; i < stops.length; i++) {
    buttress(k, stops[i] - w / 2, h)
    if (!i) continue
    const x = (stops[i] + stops[i - 1] - w) / 2
    if (i !== 5) windowBay(k, x, 2.358, i === 6 ? 2.844 : 3.723, 9.432, 4, i === 4)
  }
  for (const x of [-9.016, 5.681]) {
    k.cyl(x, h / 2, 0.249, 0.068, 0.068, h, iron, 8)
    k.cyl(x, h - 0.498, 0.249, 0.195, 0.079, 0.312, iron, 8)
  }
}

export default {
  id: 'w104421677',
  name: "Little St Mary's Church",
  view: [75.2, 288.7, 60.6, 304.7, 7.25],
  wall: stone,
  roof: slate,
  facade(k, { x, w, h, yaw }) {
    const plinth = (a: number, b: number) => {
      k.box((a + b) / 2, 0.313, 0.044, b - a, 0.626, 0.248, worn)
      k.box((a + b) / 2, 0.689, 0.078, b - a, 0.147, 0.298, stone)
    }
    const doorway = w > 24 ? 24.0095 - w / 2 : w > 8 && w < 10 && x < 31 ? -1.742 : undefined
    if (doorway !== undefined) {
      plinth(-w / 2, doorway - 1.2)
      plinth(doorway + 1.2, w / 2)
      door(k, doorway)
    } else plinth(-w / 2, w / 2)
    if (w > 24) churchyard(k, w, h)
    else if (w > 12 && Math.sin(yaw) > 0.8) {
      east(k, w, h)
      return true
    } else if (w > 12) {
      for (const s of sides) windowBay(k, s * 3.219, 2.358, 3.824, 9.433, 4)
      buttress(k, 0, h)
    } else if (w > 10) {
      windowBay(k, 0, 4.157, 3.557, 9.265, 3)
      for (const s of sides) windowBay(k, s * 2.766, 1.131, 2.161, 3.826, 2)
    } else if (w > 8) {
      for (const s of x < 31 ? [1] : sides) windowBay(k, s * 1.996, 2.141, 2.366, 7.269, 3)
    } else if (w > 3.5) windowBay(k, 0, 2.353, 1.827, 6.284, 2)
    k.box(0, h - 0.299, 0.068, w, 0.193, 0.305, stone)
    k.box(0, h - 0.124, 0.148, w, 0.145, 0.337, worn)
    return true
  },
} satisfies BuildingDetail
