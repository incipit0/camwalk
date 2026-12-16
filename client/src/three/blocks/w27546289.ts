import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Blore's Pitt Press. Reference elevations, used for proportions only.
// https://historicengland.org.uk/listing/the-list/list-entry/1126282
// https://commons.wikimedia.org/wiki/File:Cambridge_Pitt_Building.jpg
// https://commons.wikimedia.org/wiki/File:The_Pitt_Building,_Cambridge,_England_-_IMG_0691.JPG
// https://commons.wikimedia.org/wiki/File:View_of_the_Pitt_Building_from_Trumpington_Street_-_geograph.org.uk_-_7017859.jpg
// https://commons.wikimedia.org/wiki/File:1126282_II_CAMBRIDGE_UNIVERSITY_PRESS_(PITT_PRESS)_UNIVERSITY_PRESS_Trumpington_Street_Cambridge_20260523_0001.jpg
const ashlar = 'portland:#e2ceb1'
const dressed = 'portland:#f6e4c6'
const weathered = 'portland:#a9967d'
const coping = 'portland:#827868'
const reveal = '#514538'
const iron = 'metal:#383731'
const sides = [-1, 1]
type Point = [number, number, number]

function pinnacle(k: Kit, x: number, y: number, z: number, size: number) {
  const base = y + 1.81 * size
  k.cyl(x, y + 0.9 * size, z, 0.32 * size, 0.32 * size, 1.81 * size, ashlar, 8)
  k.cyl(x, base, z, 0.389 * size, 0.389 * size, 0.15 * size, weathered, 8)
  k.cyl(x, base + 1.09 * size, z, 0.04 * size, 0.37 * size, 2.25 * size, weathered, 8)
  // The ridges of the spire carry pairs of projecting crockets.
  for (let j = 0; j <= 6; j++) {
    const width = size * (0.94 - j * 0.107)
    for (const angle of [0, Math.PI / 2])
      k.box(x, base + size * (0.19 + j * 0.338), z, width, 0.115 * size, 0.137 * size, coping, 0, angle)
  }
  for (const s of sides) {
    k.box(
      x + s * 0.21 * size,
      y + 0.905 * size,
      z + 0.223 * size,
      0.073 * size,
      1.81 * size,
      0.09 * size,
      dressed
    )
    k.rod(
      x + s * 0.36 * size,
      base - 0.09 * size,
      z + 0.23 * size,
      x,
      base + 0.56 * size,
      z + 0.23 * size,
      size * 0.053,
      dressed
    )
  }
}

function casement(k: Kit, x: number, sill: number, height: number, width: number, lights: number) {
  const y = sill + height / 2
  k.box(x, y, 0.039, width + 0.152, height + 0.145, 0.1, reveal)
  k.box(x, y, 0.096, width, height, 0.036, 'glass:#85919b')
  for (const s of sides) {
    k.box(x + s * (width / 2 + 0.08), y, 0.079, 0.093, height + 0.181, 0.159, ashlar)
    k.box(x, y + s * height * 0.5, 0.148, width, 0.057, 0.061, weathered)
  }
  const bar = '#d0c6b1'
  for (let i = 0; i < lights; i++) {
    const u = x + (i / lights - 0.5) * width
    if (i) k.box(u, y, 0.148, lights === 6 && i === 3 ? 0.231 : 0.115, height, 0.129, ashlar)
    k.box(u + width / lights / 2, y, 0.129, 0.022, height, 0.023, bar)
  }
  for (let j = 1; j < 4; j++) k.box(x, sill + (j * height) / 4, 0.125, width, 0.027, 0.018, bar)
}

function courses(k: Kit, w: number, h: number) {
  k.box(0, 0.431, 0.046, w, 0.88, 0.25, weathered)
  for (const y of [0.244, 0.883, 4.61, 8.484, h - 0.185]) {
    k.box(0, y, 0.096, w + 0.04, 0.141, 0.279, y < 1 ? weathered : ashlar)
    k.box(0, y + 0.082, 0.119, w + 0.06, 0.064, 0.316, coping)
  }
}

function buttress(k: Kit, x: number, h: number) {
  let bottom = 0
  for (const [top, width] of [
    [0.87, 1.02],
    [4.58, 0.91],
    [8.5, 0.815],
    [h, 0.684],
  ]) {
    k.box(x, (top + bottom) / 2, 0.112, width, top - bottom, width * 0.929, bottom ? ashlar : weathered)
    k.box(x, top, 0.131, width + 0.081, 0.119, width + 0.056, weathered)
    k.box(x, top + 0.21, width * 0.53, width, 0.461, 0.091, coping, -0.545)
    bottom = top
  }
  pinnacle(k, x, h, 0.187, 1.16)
}

function wing(k: Kit, w: number, h: number, north: boolean) {
  courses(k, w, h)
  // Each side starts at the tower with a half bay, then two six-light bays.
  // The surveyed northern range is longer than the Mill Lane range.
  const direction = north ? 1 : -1
  const end = (u: number) => direction * (u * (w - 0.25) - w / 2)
  const stops = [0, 0.213, 0.608, 1]
  for (let i = 1; i < stops.length; i++) {
    const a = end(stops[i - 1]),
      b = end(stops[i])
    const x = (a + b) / 2,
      span = Math.abs(b - a)
    for (const s of i === 1 ? [0] : sides)
      casement(k, x + s * span * 0.223, 1.122, 2.338, i === 1 ? 1.064 : 0.63, i === 1 ? 2 : 1)
    for (const [sill, height] of [
      [4.867, 2.648],
      [8.741, 2.007],
    ])
      casement(k, x, sill, height, span * (i === 1 ? 0.449 : 0.602), i === 1 ? 3 : 6)
    buttress(k, b, h)
  }
  k.box(0, h + 0.344, -0.096, w, 0.749, 0.355, ashlar)
  k.box(0, h + 0.738, -0.099, w, 0.124, 0.401, coping)
  const n = Math.round(w / 1.365)
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    k.box(x, h + 1.018, -0.094, (0.67 * w) / n, 0.599, 0.353, ashlar)
    k.box(x, h + 1.343, -0.094, (0.67 * w) / n + 0.088, 0.127, 0.433, coping)
  }
}

function gable(k: Kit, w: number, h: number, north: boolean) {
  courses(k, w, h)
  const back = (north ? 1 : -1) * (w / 2 - 0.283)
  buttress(k, back, h)
  for (const s of sides) {
    for (const [sill, height] of [
      [1.122, 2.338],
      [4.867, 2.648],
      [8.741, 2.007],
    ]) {
      const triple = north && sill > 4
      casement(k, s * w * 0.216, sill, height, triple ? 1.651 : 0.595, triple ? 3 : 1)
    }
    const rise = 1.777
    k.box(
      (s * w) / 4,
      h + rise / 2,
      -0.11,
      Math.hypot(w / 2, rise),
      0.161,
      0.39,
      coping,
      0,
      0,
      -s * Math.atan2(rise, w / 2)
    )
  }
  k.tri([-w / 2, h - 0.024, 0.036], [0, h + 1.775, 0.036], [w / 2, h - 0.024, 0.036], ashlar)
  k.cyl(0, h + 2.06, -0.067, 0.099, 0.159, 0.937, dressed, 8)
  k.cyl(0, h + 2.563, -0.067, 0.184, 0.184, 0.17, weathered, 8)
}

// Moulded arch ribs with a steeper curve at the springers. A fan closes
// the aperture above the rectangular part of each door or window. At the
// portal the outer arch also carries the stone spandrels below the oriel.
function arch(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  rise: number,
  depth: number,
  stone: string,
  fill?: string,
  spandrel?: number
) {
  for (const s of sides) {
    let prev: Point = [x + s * r, y, z]
    for (let i = 1; i <= 6; i++) {
      const t = i / 6
      const next: Point = [x + s * r * (1 - t * t), y + rise * t, z]
      if (fill) k.tri([x, y, z], prev, next, fill)
      if (spandrel) {
        const a: Point = [prev[0], prev[1], z - 0.046]
        const b: Point = [next[0], next[1], z - 0.046]
        const c: Point = [a[0], spandrel, a[2]]
        const d: Point = [b[0], spandrel, b[2]]
        k.tri(a, b, c, ashlar)
        k.tri(b, d, c, ashlar)
      }
      k.rod(...prev, ...next, depth, stone)
      prev = next
    }
  }
}

function entrance(k: Kit) {
  for (let i = 0; i < 3; i++)
    k.box(0, 0.072 + i * 0.137, 0.747 - i * 0.201, 3.833 - i * 0.176, 0.152, 1.527 - i * 0.385, weathered)
  // The door is set back from the raised masonry of the tower front.
  k.box(0, 1.62, 0.071, 3.485, 3.223, 0.109, '#211d1a')
  for (const s of sides) {
    k.box(s * 2.989, 2.884, 0.192, 2.645, 5.767, 0.381, ashlar)
    k.box(s * 2.954, 0.66, 0.259, 2.751, 1.32, 0.353, weathered)
    for (const y of [0.287, 0.947, 1.344]) k.box(s * 2.953, y, 0.302, 2.764, 0.126, 0.406, dressed)
    for (let j = 0; j < 3; j++) {
      const x = s * (0.223 + j * 0.432)
      k.box(x, 1.792, 0.143, 0.421, 2.76, 0.07, '#4e3221')
      for (const [y, height] of [
        [0.907, 0.702],
        [2.213, 1.558],
      ]) {
        k.box(x, y, 0.183, 0.321, height, 0.021, '#302118')
        k.box(x, y, 0.198, 0.266, height - 0.069, 0.024, '#68452c')
      }
    }
    k.rod(s * 0.161, 1.289, 0.258, s * 0.161, 1.648, 0.258, 0.032, 'metal:#b89551')
    for (const y of [1.289, 1.648]) k.box(s * 0.161, y, 0.225, 0.059, 0.066, 0.11, iron)
  }
  for (let j = 0; j < 4; j++) {
    const r = 1.314 + j * 0.119,
      z = 0.216 + j * 0.071
    const tint = [reveal, weathered, ashlar, dressed][j]
    arch(
      k,
      0,
      3.166,
      z,
      r,
      1.147 + j * 0.12,
      0.088,
      tint,
      j ? undefined : '#462f22',
      j === 3 ? 5.767 : undefined
    )
    for (const s of sides) k.cyl(s * r, 1.773, z, 0.088, 0.088, 2.797, tint, 8)
  }
}

function oriel(k: Kit) {
  // Two angled faces meet on the centre mullion over the arched entrance.
  const front = 1.525,
    half = 1.777
  const width = Math.hypot(half, front)
  for (const s of sides) {
    k.at((s * half) / 2, 0, front / 2 + 0.084, s * Math.atan2(front, half), () => {
      k.box(0, 9.655, -0.11, width, 7.96, 0.235, ashlar)
      k.box(0, 9.501, 0.034, width - 0.25, 5.152, 0.092, reveal)
      k.box(0, 9.475, 0.092, width - 0.379, 5.026, 0.054, 'leaded:#728da0')
      arch(k, 0, 11.954, 0.122, 1.042, 0.904, 0.082, weathered, reveal)
      for (const side of sides) {
        arch(k, side * 0.485, 11.935, 0.143, 0.456, 0.492, 0.048, ashlar, 'leaded:#738896')
        k.box(side * 1.037, 9.397, 0.131, 0.151, 5.263, 0.179, dressed)
      }
      k.box(0, 9.739, 0.156, 0.127, 5.532, 0.144, ashlar)
      for (const y of [6.907, 8.682, 10.385]) k.box(0, y, 0.177, width - 0.166, 0.125, 0.19, weathered)
      for (const y of [5.768, 5.952, 13.132, 13.537]) k.box(0, y, 0.053, width + 0.032, 0.099, 0.242, dressed)
      for (let j = 0; j < 5; j++) k.box((j - 2) * 0.393, 13.33, 0.046, 0.228, 0.247, 0.085, coping)
      pinnacle(k, 0, 13.533, 0, 0.35)
    })
    // Close the underside at each step so there is no open shell in the
    // view from right beneath the bay.
    for (let j = 0; j < 5; j++) {
      const scale = 0.214 + j * 0.185
      const y = 4.943 + j * 0.163
      if (s > 0) k.tri([-half * scale, y, 0], [0, y, front * scale + 0.053], [half * scale, y, 0], coping)
      k.box(
        (s * half * scale) / 2,
        y,
        (front * scale) / 2 + 0.053,
        width * scale,
        0.176,
        0.303,
        j % 2 ? coping : weathered,
        0,
        s * Math.atan2(front, half)
      )
    }
  }
  for (const x of [-half, 0, half]) {
    const z = x ? 0.222 : front + 0.246
    k.cyl(x, 9.367, z, 0.126, 0.126, 7.813, dressed, 8)
    pinnacle(k, x, 13.215, z, 0.464)
  }
  k.tri([-half, 13.634, 0], [0, 13.634, front + 0.122], [half, 13.634, 0], coping)
}

function battlements(k: Kit, w: number) {
  // Two tiers of pierced stonework. Only alternate pairs of openings
  // continue into the merlons, leaving daylight through both tiers.
  for (const y of [18.695, 18.988, 19.638]) k.box(0, y, 0.026, w, 0.147, 0.396, y < 19 ? weathered : ashlar)
  const n = w < 9 ? 20 : 24
  const step = (w - 0.384) / n
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * step
    const tall = i % 4 !== 3 && i < n
    k.box(x, tall ? 19.647 : 19.348, 0, 0.129, tall ? 1.257 : 0.583, 0.215, ashlar)
    k.box(x, 19.533, 0, 0.217, 0.128, 0.228, dressed)
    if (i % 4 === 1) k.box(x, 20.294, 0, step * 2 + 0.19, 0.162, 0.296, weathered)
    if (i % 2 === 0) k.box(x, 18.546, 0.06, 0.185, 0.179, 0.268, dressed)
  }
}

function tower(k: Kit, w: number, h: number) {
  const depth = 10.275
  k.box(0, (h + 18.904) / 2, -depth / 2, w, 18.904 - h, depth, ashlar)
  k.box(0, 14.694, 0, w + 0.189, 0.111, 0.203, weathered)
  entrance(k)
  oriel(k)
  battlements(k, w)
  for (const s of sides) {
    const x = s * (w / 2 - 0.198)
    for (const z of [-depth + 0.201, 0.055]) {
      const bottom = z < 0 ? h : 0
      k.box(x, (bottom + 18.737) / 2, z, 0.745, 18.737 - bottom, 0.771, ashlar)
      for (const y of [1.263, 7.119, 12.816, 15.404, 17.019, 18.668])
        if (y > bottom) k.box(x, y, z, 0.907, 0.163, 0.921, weathered)
      pinnacle(k, x, 18.734, z, 1.326)
    }
    k.box(s * 3.486, 3.756, 0.387, 0.977, 7.499, 0.973, ashlar)
    k.box(s * 3.486, 7.649, 0.386, 1.026, 0.275, 1.029, weathered)
    k.box(s * 3.486, 10.347, 0.331, 0.659, 5.193, 0.625, ashlar)
    k.box(s * 3.486, 12.912, 0.337, 0.753, 0.113, 0.723, coping)
    pinnacle(k, s * 3.486, 12.953, 0.337, 0.531)
    k.box(s * 2.105, 16.492, 0.057, 0.386, 1.836, 0.133, reveal)
    k.box(s * 2.105, 16.492, 0.126, 0.241, 1.677, 0.052, 'leaded:#5d7077')
    k.at((s * w) / 2, 0, -depth / 2, (s * Math.PI) / 2, () => {
      battlements(k, depth)
      k.box(0, 14.694, 0.041, depth, 0.114, 0.19, weathered)
      k.box(0, 16.625, 0.145, 1.379, 8.387, 0.498, ashlar)
      for (const y of [18.77, 19.627, 20.655, 20.939]) k.box(0, y, 0.161, 1.536, 0.152, 0.648, weathered)
      for (const u of [-2.023, 2.023]) {
        for (const y of [13.682, 16.815]) {
          k.box(u, y, 0.049, 0.634, 1.359, 0.11, reveal)
          k.box(u, y, 0.107, 0.481, 1.201, 0.047, 'leaded:#73838a')
          k.box(u, y + 0.727, 0.108, 0.889, 0.098, 0.227, dressed)
        }
      }
      k.cyl(-s * 3.537, 15.441, 0.127, 0.079, 0.079, 6.218, iron, 8)
    })
  }
  // Empty canopied niche over the oriel.
  k.box(0, 16.071, 0.054, 0.93, 2.221, 0.135, weathered)
  arch(k, 0, 17.142, 0.126, 0.498, 0.616, 0.073, dressed, weathered)
  for (const s of sides) k.cyl(s * 0.485, 16.123, 0.17, 0.092, 0.092, 2.362, dressed, 8)
  k.box(0, 14.937, 0.203, 1.21, 0.143, 0.575, coping)
  k.at(0, 0, -depth, Math.PI, () => {
    battlements(k, w)
    for (const u of [-2.4, 0, 2.4]) casement(k, u, 15.429, 1.91, 1.146, 2)
  })
  k.cyl(0, 21.378, -depth / 2, 0.043, 0.043, 5.064, '#d3cebd', 8)
  const blue = '#244875'
  k.tri([0, 23.865, -5.14], [0, 22.867, -5.14], [-1.823, 22.572, -4.728], blue)
  k.tri([0, 23.865, -5.14], [-1.823, 22.572, -4.728], [-1.823, 23.539, -4.728], blue)
}

export default {
  id: 'w27546289',
  name: 'Pitt Building',
  view: [44.3, 231.1, 21.22, 211.515, 11.3],
  wall: ashlar,
  facade(k, { w, h, yaw, z }) {
    if (Math.sin(yaw) > 0.85) {
      if (w > 12) wing(k, w, h, z < 211)
      else tower(k, w, h)
    } else if (Math.abs(Math.cos(yaw)) > 0.85) {
      if (w > 5) gable(k, w, h, z < 211)
      else courses(k, w, h)
    } else return false
    return true
  },
} satisfies BuildingDetail
