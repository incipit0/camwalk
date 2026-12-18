import { Suspense, useMemo } from 'react'
import { usePhoto, useProjectionCleanup } from './usePhoto'
import * as T from 'three'
import type { Vec2 } from '../geo'
import { length, yawOf } from './streetPlan'
import { Panels } from './MarketPhoto'
import { nightGlow } from './materials'
import { Model } from './Model'
import type { Kit } from './kit'

// West-facing edges from the local OSM extract, north to south.
type Wall = [Vec2, Vec2]
type Crop = Parameters<Panels['patch']>[5]
type Photo = {
  no: number
  wall: Wall
  crop: Crop
  base: number
  top: number
  width?: number
  height?: number
  glass?: Crop
  aperture?: [number, number]
  shopTop?: number
  exposure?: number
}
const innerspace: Vec2 = [15.36, -26.66],
  bend: Vec2 = [10.33, -16.1],
  copper: Vec2 = [9.51, -7.5]
const news: Vec2 = [17.75, -50.81],
  lane: Vec2 = [19.23, -61.04]
const between = ([x, z]: Vec2, [u, v]: Vec2, t: number): Vec2 => [x + (u - x) * t, z + (v - z) * t]
const elbow = between(innerspace, bend, 0.665)
const split = between(lane, news, 0.59)
const wine: Vec2 = [9.17, -0.5],
  chopHouse: Vec2 = [8.82, 6.61],
  sweets: Vec2 = [16, -34.93],
  gallery: Vec2 = [16.61, -41.32]
const door = between(news, gallery, 0.424)
const photoBuildings = new Set([
  'w134519864',
  'w134519859',
  'w134519868',
  'w134519870',
  'w134519861',
  'w134519860',
  'w134519862',
  'w134519873',
])
export function hasParadePhoto(id: string) {
  return photoBuildings.has(id)
}

// Pixel coordinates in reference previews at 499 x 750, except No. 5.
// Where the storefront projects forward of the brickwork, survey the
// two planes separately to keep the windows and fascia aligned.
export const paradePhotos: Photo[] = [
  {
    no: 4,
    wall: [bend, copper],
    base: 0.53,
    top: 12.5,
    crop: [68, 82, 421, 89, 464, 620, 41, 620],
    exposure: 0.85,
  },
  {
    no: 5,
    wall: [elbow, bend],
    base: 0.49,
    top: 10.4,
    width: 960,
    height: 1276,
    crop: [197, 310, 318, 259, 304, 771, 143, 788],
    glass: [128, 792, 305, 774, 293, 998, 118, 1000],
    aperture: [0.04, 0.96],
    shopTop: 3.54,
    exposure: 0.74,
  },
  {
    no: 6,
    wall: [innerspace, elbow],
    base: 0,
    top: 10.4,
    crop: [98, 109, 397, 104, 447, 713, 64, 711],
    exposure: 0.84,
  },
  {
    no: 12,
    wall: [lane, split],
    base: 0,
    top: 10.8,
    crop: [71, 181, 449, 192, 472, 676, 50, 683],
    exposure: 0.74,
  },
  {
    no: 13,
    wall: [split, news],
    base: 0,
    top: 10.8,
    crop: [116, 199, 401, 190, 421, 725, 115, 722],
    exposure: 0.74,
  },
  {
    no: 3,
    wall: [copper, wine],
    base: 3.76,
    top: 12.1,
    crop: [105, 60, 407, 61, 434, 469, 77, 469],
    glass: [80, 469, 435, 469, 457, 686, 61, 691],
    shopTop: 3.76,
    exposure: 0.675,
  },
  {
    no: 2,
    wall: [wine, chopHouse],
    base: 3.77,
    top: 9.6,
    crop: [47, 89, 456, 96, 473, 460, 31, 457],
    glass: [30, 457, 473, 460, 488, 707, 20, 710],
    shopTop: 3.77,
    exposure: 0.632,
  },
  {
    no: 7,
    wall: [sweets, innerspace],
    base: 3.91,
    top: 11,
    crop: [1, 96, 375, 93, 408, 468, 1, 470],
    glass: [1, 471, 416, 469, 430, 724, 1, 724],
    shopTop: 3.91,
    exposure: 0.9,
  },
  {
    no: 9,
    wall: [gallery, sweets],
    base: 3.46,
    top: 8.9,
    crop: [83, 43, 446, 43, 465, 439, 61, 438],
    glass: [62, 439, 465, 439, 485, 707, 45, 707],
    shopTop: 3.46,
    exposure: 0.84,
  },
  {
    // The northern view of 10–11 shows Fudge Kitchen at No. 11.
    no: 10,
    wall: [news, door],
    base: 3.61,
    top: 10.5,
    crop: [106, 70, 498, 71, 498, 457, 88, 457],
    glass: [88, 457, 376, 458, 388, 712, 80, 716],
    shopTop: 3.61,
    exposure: 0.82,
  },
  {
    no: 11,
    wall: [door, gallery],
    base: 3.61,
    top: 10.5,
    crop: [1, 71, 411, 68, 442, 457, 1, 457],
    glass: [65, 457, 444, 455, 464, 722, 57, 720],
    shopTop: 3.61,
    exposure: 0.84,
  },
]

const pale = '#d6cabc',
  metal = 'metal:#383535'
function balcony(k: Kit, x: number, y: number, w: number) {
  k.box(x, y - 0.042, 0.22, w + 0.06, 0.085, 0.48, pale)
  for (const t of [0.06, 0.58, 0.72]) k.box(x, y + t, 0.444, w, 0.027, 0.031, metal)
  for (let i = 0; i <= 12; i++) {
    const u = x + (i / 12 - 0.5) * w
    k.cyl(u, y + 0.36, 0.44, 0.014, 0.014, 0.72, metal, 6)
    if (i % 2 === 0) k.ball(u, y + 0.475, 0.44, 0.035, 0.075, 0.035, metal)
  }
  for (const s of [-1, 1]) k.box(x + (s * w) / 2, y + 0.72, 0.235, 0.025, 0.03, 0.43, metal)
}
// Architectural depth is measured relative to the OSM wall. Window and
// door photography sits behind projecting sills, painted pillars and rails.
function copperAwning(k: Kit, left: number, right: number, y: number) {
  const span = right - left
  const count = Math.ceil(span / 0.216)
  const blue = '#445369'
  k.box((left + right) / 2, y, 0.246, span, 0.048, 0.49, blue, 0.29)
  for (let j = 0; j < count; j++) {
    const x = left + ((j + 0.5) * span) / count
    k.box(x, y - 0.085, 0.466, 0.017, 0.177, 0.027, pale)
    k.box(x, y, 0.246, 0.017, 0.056, 0.49, pale, 0.29)
    k.ball(x, y - 0.134, 0.464, (span / count) * 0.55, 0.094, 0.027, blue)
  }
  k.rod(left, y - 0.092, 0.46, right, y - 0.092, 0.46, 0.027, blue)
}
function blade(k: Kit, x: number, y: number, text: string, tint: string, letter: string) {
  k.rod(x, y, 0, x, y, 1.06, 0.019, metal)
  k.rod(x, y + 0.31, 0.03, x, y, 0.84, 0.017, metal)
  for (const z of [0.281, 0.928]) k.rod(x, y, z, x, y - 0.21, z, 0.016, metal)
  k.at(x, y - 0.65, 0.601, Math.PI / 2, () => {
    k.box(0, 0, 0, 0.776, 0.944, 0.052, tint)
    for (const s of [-1, 1]) k.sign(0, 0, s * 0.029, 0.732, 0.88, text, tint, letter, s === 1 ? 0 : Math.PI)
  })
}
function masonry(k: Kit, no: number, w: number, top: number, base: number) {
  const ivory = '#e4dfd1'
  function band(y: number, h: number, tint: string, d = 0.26) {
    k.box(w / 2, y, d / 2 - 0.004, w, h, d, tint)
  }
  function posts(xs: number[], tint: string, width: number) {
    for (const x of xs) {
      k.box(x * w, base * 0.5, 0.132, width, base, 0.188, tint)
      k.box(x * w, 0.163, 0.147, width + 0.043, 0.326, 0.241, tint)
      k.box(x * w, base - 0.172, 0.142, width + 0.071, 0.116, 0.25, tint)
    }
  }
  function drain(u: number) {
    k.cyl(u, top / 2, 0.146, 0.048, 0.052, top, metal, 10)
    for (let y = 0.23; y < top; y += 2.46) k.cyl(u, y, 0.146, 0.074, 0.074, 0.102, metal, 10)
  }
  function sill(u: number, y: number, width: number, tint = ivory) {
    k.box(w * u, y, 0.115, width, 0.066, 0.245, tint)
  }
  function stack(u: number) {
    const x = w * u
    k.box(x, top + 1.24, -2.72, 1.02, 3, 0.92, 'brick:#a0866b')
    k.box(x, top + 2.72, -2.72, 1.13, 0.182, 1.02, 'brick:#ad9373')
    for (const dx of [-0.246, 0.228]) {
      k.cyl(x + dx, top + 3.024, -2.72, 0.126, 0.198, 0.53, '#a55c45', 9)
      k.cyl(x + dx, top + 3.217, -2.72, 0.175, 0.18, 0.096, '#a8664d', 9)
    }
  }
  const ashlar = 'stone:#b8a999'
  band(top, 0.118, no === 2 || no === 3 ? ivory : ashlar, 0.28)
  band(top - 0.137, 0.099, no === 2 || no === 3 ? '#d1c6b5' : '#94795b', 0.178)
  if (no === 2) {
    // No. 2, shallow shutters on the six sashes and a fanlight pediment.
    drain(w - 0.104)
    stack(0.85)
    for (const x of [0.195, 0.49, 0.785]) {
      for (const [y, h] of [
        [3.882, 2.214],
        [7.134, 1.68],
      ]) {
        sill(x, y, 1.19)
        for (const s of [-1, 1]) {
          const u = x * w + s * 0.822
          k.box(u, y + h / 2, 0.092, 0.477, h, 0.058, '#9baf89')
          for (let i = 1; i < 20; i++) k.box(u, y + (h * i) / 20, 0.121, 0.429, 0.018, 0.018, '#778969')
          for (const side of [-1, 1]) k.box(u + side * 0.221, y + h / 2, 0.129, 0.03, h, 0.03, '#afbf9e')
        }
      }
    }
    // A stone plinth under the sill and a narrow pier between the bays.
    k.box(0.655 * w, 0.287, 0.093, 0.67 * w, 0.575, 0.134, '#d7cbc0')
    k.box(0.621 * w, 0.538, 0.079, 0.114 * w, 1.093, 0.086, '#d9cdbf')
    for (const x of [0.078, 0.325]) {
      k.box(x * w, 1.373, 0.151, 0.187, 2.705, 0.21, ivory)
      k.box(x * w, 2.712, 0.162, 0.263, 0.106, 0.292, ivory)
    }
    const centre = w * 0.2
    k.box(centre, 2.657, 0.18, 2.146, 0.074, 0.307, '#b9ae9e')
    for (const side of [-1, 1]) {
      k.box(centre + side * 0.505, 2.926, 0.171, 1.195, 0.12, 0.321, ivory, 0, 0, -side * 0.49)
      k.box(centre + side * 0.505, 3.009, 0.189, 1.222, 0.037, 0.389, metal, 0, 0, -side * 0.49)
      k.ball(centre + side * 0.13, 1.286, 0.151, 0.039, 0.039, 0.051, 'metal:#a99161')
    }
    for (const x of [0.477, 0.765]) sill(x, 0.741, 1.28)
  } else if (no === 3) {
    // Three levels of ironwork, including the continuous high parapet.
    const dark = '#172024'
    band(9.737, 0.183, ivory, 0.334)
    band(9.55, 0.113, ivory, 0.266)
    for (let u = 0.183; u < w; u += 0.318) k.box(u, 9.624, 0.192, 0.086, 0.124, 0.147, '#d4c7b0')
    for (const u of [0.202, 0.505, 0.802]) {
      balcony(k, u * w, base + 0.032, 1.43)
      balcony(k, u * w, 6.618, 1.37)
      for (const s of [-1, 1])
        k.box(u * w + s * 0.425, 6.024, 0.093, 1.004, 0.118, 0.261, ivory, 0, 0, -s * 0.393)
      k.box(u * w, 5.839, 0.096, 1.862, 0.129, 0.284, ivory)
    }
    for (const h of [9.952, 10.124]) k.box(w / 2, h, 0.267, w, 0.024, 0.02, metal)
    for (let u = 0.082; u < w; u += 0.106) k.box(u, 9.956, 0.267, 0.013, 0.336, 0.015, metal)
    posts([0.028, 0.222, 0.826, 0.976], dark, 0.115)
    band(3.756, 0.112, dark, 0.366)
    k.box(0.519 * w, 0.222, 0.17, 0.564 * w, 0.461, 0.183, dark)
    k.box(0.905 * w, 0.268, 0.132, 0.114 * w, 0.573, 0.088, '#0e6555')
    copperAwning(k, 0.051, w * 0.836, 3.805)
    drain(0.063)
  } else if (no === 7) {
    const black = '#242021'
    band(0.217, 0.425, black)
    posts([0.018, 0.407, 0.962], black, 0.173)
    band(3.905, 0.11, black, 0.329)
    band(3.579, 0.543, black, 0.239)
    k.sign(0.234 * w, 3.606, 0.257, w * 0.391, 0.317, 'INDELIBLY CAMBRIDGE', black, '#ead5a4')
    for (const u of [0.018, 0.407, 0.962]) {
      for (const y of [3.297, 3.386, 3.472]) k.box(u * w, y, 0.206, 0.146, 0.027, 0.083, 'metal:#b29861')
    }
    for (const u of [0.265, 0.713]) for (const y of [6.745, 9.222]) sill(u, y, 1.306, '#97836e')
    blade(k, 0.478 * w, 6.206, 'IC', black, '#e2bd83')
  } else if (no === 9) {
    const green = '#283c37'
    stack(0.22)
    band(0.183, 0.361, green)
    for (const x of [0.314, 0.704]) {
      balcony(k, x * w, 3.523, 1.09)
      sill(x, 6.436, 1.187)
    }
    // No. 9A has its own narrow door beside the bow windows.
    posts([0.017, 0.357, 0.533, 0.817], green, 0.143)
    k.box(w * 0.416, 3.466, 0.153, w * 0.83, 0.116, 0.317, green)
    k.box(0.436 * w, 3.141, 0.207, w * 0.458, 0.394, 0.119, green)
    k.sign(0.436 * w, 3.14, 0.269, w * 0.44, 0.316, 'WILFREDS of Cambridge', green, '#efcc94')
    for (const u of [0.229, 0.718]) k.box(w * u, 0.167, 0.18, 1.14, 0.282, 0.158, metal)
    blade(k, 0.896 * w, 3.827, 'ITTOU', '#7d1d2b', '#f4ede2')
    drain(0.048)
  } else {
    const fudge = no === 10,
      tint = fudge ? '#33202d' : '#136474'
    if (fudge) {
      posts([0.024, 0.472, 0.71, 0.968], tint, 0.086)
      band(0.14, 0.279, '#33242a')
      k.box(w / 2, 3.447, 0.166, w, 0.142, 0.176, '#523055')
      k.box(w / 2, 3.079, 0.236, w * 0.926, 0.647, 0.13, '#d8c3c7', 0.253)
      k.sign(w / 2, 3.035, 0.411, w * 0.864, 0.374, 'FUDGE KITCHEN', '#d8c3c7', '#382c36')
      stack(0.18)
    } else {
      posts([0.03, 0.216, 0.744, 0.955], tint, 0.069)
      k.box(0.501 * w, 0.328, 0.126, w * 0.555, 0.618, 0.182, '#6fa8ac')
      k.box(0.58 * w, 0.36, 0.235, 1.22, 0.546, 0.12, metal)

      for (const s of [-0.16, 0.04, 0.231]) k.box(0.58 * w, 0.37 + s, 0.287, 1.3, 0.031, 0.09, '#51494c')
      drain(w - 0.061)
      stack(0.894)
    }
    band(base, 0.126, tint, 0.266)
    for (const u of fudge ? [0.526] : [0.14, 0.635]) {
      balcony(k, u * w, base + 0.074, fudge ? 2.08 : u < 0.2 ? 1.14 : 1.917)
      if (fudge || u < 0.2) balcony(k, u * w, 6.979, fudge ? 1.96 : 1.02)
    }
    if (!fudge) sill(0.639, 7.486, 1.246)
  }
}

function details(k: Kit) {
  for (const {
    no,
    wall: [a, b],
    top,
    base,
  } of paradePhotos) {
    const w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const small = no === 4 || no === 5 || no === 6 || no === 12 || no === 13
      if (!small) return masonry(k, no, w, top, base)
      {
        k.box(w / 2, top, 0.04, w + 0.02, 0.118, 0.29, 'stone:#a2998b')
        k.box(w / 2, top - 0.135, 0.016, w, 0.115, 0.17, metal)
        const u = no === 6 ? w - 0.35 : 0.055
        k.cyl(u, top / 2, 0.122, 0.047, 0.053, top, metal, 9)
        for (let y = 0.3; y < top; y += 2.72) k.cyl(u, y, 0.122, 0.069, 0.069, 0.093, metal)
      }
      if (no === 4) {
        for (const v of [0.16, 0.395, 0.749])
          for (const y of [4.04, 7.48, 10.67]) k.box(w * v, y, 0.079, 1.23, 0.084, 0.23, pale)
        k.box(w - 0.08, top / 2, 0.049, 0.16, top, 0.17, metal)
        k.box(w / 2, 10.53, 0.079, w, 0.115, 0.235, metal)
        k.box(w / 2, 0.27, 0.08, w, 0.53, 0.241, '#26313d')
        k.box(w / 2, 0.565, 0.12, w, 0.104, 0.34, '#d9d2bf')
        k.box(w / 2, 3.96, 0.116, w, 0.112, 0.339, metal)
        for (const x of [0.025, 0.38, 0.976]) k.box(w * x, 2.24, 0.087, 0.13, 3.42, 0.24, '#dfd6c9')
        // Folded awnings, a gilt fascia and a hanging blade on an iron bracket.
        k.box(w * 0.676, 3.245, 0.083, w * 0.575, 0.433, 0.122, '#17202d')
        k.sign(w * 0.676, 3.245, 0.149, w * 0.53, 0.322, 'THE COPPER KETTLE', '#17202d', '#f8d59d')
        const post = w * 0.39
        k.rod(post, 4.63, 0.03, post, 4.63, 1.17, 0.024, metal)
        k.rod(post, 5.1, 0.03, post, 4.63, 0.9, 0.021, metal)
        for (const d of [0.48, 1.026]) k.rod(post, 4.64, d, post, 4.38, d, 0.019, metal)
        k.at(post, 4.044, 0.752, Math.PI / 2, () => {
          k.box(0, 0, 0, 0.793, 0.702, 0.064, metal)
          for (const s of [-1, 1])
            k.sign(0, 0, s * 0.035, 0.762, 0.628, 'TEA', '#152130', '#f8d59d', s === 1 ? 0 : Math.PI)
        })
      }
      if (no === 5) {
        for (const x of [0.017, 0.983]) k.box(w * x, 1.775, 0.115, 0.149, 3.55, 0.18, '#19243b')
        k.box(w / 2, 0.252, 0.03, w, 0.5, 0.164, '#182337')
        k.box(w / 2, 3.56, 0.141, w, 0.108, 0.34, '#273457')
        k.sign(w / 2, 3.282, 0.18, w * 0.87, 0.32, 'NOMADS', '#19243b', '#e5c293')
      }
      if (no === 6) {
        for (const v of [0.294, 0.686]) balcony(k, v * w, 4.06, 1.49)
        k.box(w / 2, 3.94, 0.088, w, 0.094, 0.255, '#b99c63')
        for (const x of [0.031, 0.246, 0.733, 0.964]) k.box(w * x, 1.89, 0.067, 0.132, 3.68, 0.166, '#d7ba73')
        k.box(w / 2, 0.135, 0.113, w, 0.243, 0.28, '#bc9b60')
      }
      if (no === 12 || no === 13) {
        k.box(w / 2, 3.726, 0.107, w, 0.115, 0.262, no === 12 ? '#6e1021' : '#25262a')
        k.box(w / 2, 0.115, 0.095, w, 0.21, 0.22, no === 12 ? '#821023' : '#32312e')
        for (const u of no === 12 ? [0.195, 0.652] : [0.562]) k.box(u * w, 8.13, 0.08, 1.25, 0.071, 0.196, pale)
      }
    })
  }
}

export function paradeGeometry(photo: Photo) {
  const { wall, base, top, crop, width = 499, height = 750, glass, aperture, shopTop } = photo
  const p = new Panels(width, height)
  const fringe = photo.no === 7 ? 0.165 : 0
  // The first-floor sash spans the join. Align the left and right
  // photographs at its centre bar, independently of the two doorways.
  if (photo.no === 10) p.patch([news, gallery], 0, 0.5, base, top, crop, 0.045)
  else if (photo.no === 11) p.patch([news, gallery], 0.5, 1, base, top, crop, 0.045)
  else p.patch(wall, fringe, 1, photo.no === 5 ? 3.55 : base, top, crop, 0.045)
  if (glass && shopTop) {
    const [left, right] = aperture ?? [fringe, 1]
    p.patch(wall, left, right, photo.no === 5 ? 0.46 : 0, shopTop, glass, 0.064)
    if (photo.no === 7) {
      // The left margin is outside the source frame. Carry the same
      // brick courses and displays around to the adjoining party wall.
      p.patch(wall, 0, fringe, base, top, [310, 94, 374, 94, 407, 469, 330, 470], 0.045)
      p.patch(wall, 0, fringe, 0, base, [289, 471, 369, 470, 384, 724, 298, 724], 0.064)
    }
  }
  return p.geometry()
}

function Facade({ photo }: { photo: Photo }) {
  const map = usePhoto('/parade-photo/' + photo.no + '.jpg')
  const geom = useMemo(() => paradeGeometry(photo), [photo])
  const material = useMemo(() => {
    const mat = new T.MeshStandardMaterial({
      map,
      roughness: 0.77,
      color: new T.Color().setScalar((photo.exposure ?? 0.9) * 1.16),
    })
    mat.onBeforeCompile = (s) => {
      s.uniforms.nightGlow = nightGlow
      s.vertexShader =
        'varying float shopLevel;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nshopLevel=position.y;')
      s.fragmentShader =
        'varying float shopLevel; uniform float nightGlow;\n' +
        s.fragmentShader
          .replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
        float glassBand = (1.0-smoothstep(2.8,3.2,shopLevel))*smoothstep(.5,.9,shopLevel);
        roughnessFactor=mix(roughnessFactor,.25,glassBand*(1.-smoothstep(.065,.28,diffuseColor.g)));
        `
          )
          .replace(
            '#include <emissivemap_fragment>',
            `
 #include <emissivemap_fragment>
 float shop=(1.-smoothstep(3.4,4.,shopLevel))*smoothstep(.15,.62,shopLevel);
 totalEmissiveRadiance+=nightGlow*shop*(diffuseColor.rgb+.048)*vec3(.88,.581,.34);
 `
          )
    }
    return mat
  }, [map, photo])
  useProjectionCleanup(geom, material)
  if (!map.image) return null
  return <mesh geometry={geom} material={material} receiveShadow />
}

export function ParadePhoto() {
  return (
    <>
      <Model paint={details} />
      {paradePhotos.map((photo) => (
        <Suspense key={photo.no} fallback={null}>
          <Facade photo={photo} />
        </Suspense>
      ))}
    </>
  )
}
