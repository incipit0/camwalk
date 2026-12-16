import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import type { Vec2 } from '../../geo'

// Whewell's Court, east range. OSM gives both corner points and the entrance.
// The tower looks across the bend of Bridge Street towards Jesus Lane.
// https://historicengland.org.uk/listing/the-list/list-entry/1331806
// https://www.cambridge2000.com/cambridge2000/html/0008/P8292230.html
// https://www.geograph.org.uk/photo/4033240
const oak = '#554239',
  iron = 'metal:#343432',
  dark = 'metal:#292828'
const ashlar = 'stone:#dfc8a4',
  pale = 'stone:#ecd8b8',
  sill = 'stone:#baaa90'
const start: Vec2 = [136.59, -393.39],
  end: Vec2 = [114.61, -425.13]
const width = length(start, end)
const entrance = length(start, [123.41, -412.19])

function lights(k: Kit, x: number, y: number, n: number, h: number, step = 0.614, hood = true) {
  const w = step * n,
    spring = y + h * 0.5 - 0.253
  k.box(x, y, 0.06, w + 0.126, h + 0.159, 0.126, ashlar)
  for (let i = 0; i < n; i++) {
    const u = x + step * (i - (n - 1) / 2)
    k.box(u, y - 0.133, 0.145, step - 0.085, h - 0.252, 0.071, 'glass:#414744')
    k.tri(
      [u - step * 0.432, spring - 0.015, 0.181],
      [u + step * 0.432, spring - 0.015, 0.181],
      [u, spring + 0.223, 0.181],
      'glass:#454948'
    )
    for (const s of [-1, 1]) {
      if (i === 0 || s === 1) k.box(u + (s * step) / 2, y - 0.115, 0.196, 0.087, h - 0.23, 0.182, pale)
      k.rod(u + s * step * 0.455, spring - 0.043, 0.191, u, spring + 0.231, 0.191, 0.043, pale, 6)
    }
    for (const d of [-0.13, 0.182]) k.box(u, y + d * h, 0.194, step - 0.076, 0.018, 0.037, iron)
  }
  k.box(x, y - h / 2 - 0.084, 0.186, w + 0.259, 0.134, 0.23, sill)
  if (hood) {
    k.box(x, y + h / 2 + 0.123, 0.174, w + 0.448, 0.091, 0.281, pale)
    for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.163), y + h / 2 - 0.012, 0.206, 0.111, 0.266, 0.166, pale)
  }
}

// Pointed timber leaf, recessed orders of stonework and two curling straps.
function door(k: Kit) {
  k.box(0, 1.038, 0.178, 2.378, 2.073, 0.146, '#2f2621')
  for (let i = -8; i <= 8; i++) {
    const x = i * 0.132
    const h =
      2.016 + 1.134 * Math.sqrt(Math.max(0, 1 - ((Math.abs(x) + 0.351) / 1.522) ** 2)) - 0.139 * Math.abs(x)
    k.box(x, h / 2, 0.258, 0.127, h, 0.134, i % 3 ? oak : '#644d3d')
    if (i % 2 === 0) for (const y of [0.381, 1.331, 2.118]) k.ball(x, y, 0.337, 0.022, 0.021, 0.012, iron)
  }
  for (const s of [-1, 1]) {
    for (const [r, z, size] of [
      [1.159, 0.34, 0.087],
      [1.293, 0.381, 0.068],
      [1.433, 0.417, 0.093],
    ]) {
      k.box(s * r, 0.998, z, size * 1.95, 2.016, size * 2.256, pale)
      const arc = (t: number): [number, number, number] => [
        s * r * (1 - t * t),
        2.006 + r * (1.388 * t - 0.46 * t * t),
        z,
      ]
      for (let i = 0; i < 13; i++) k.rod(...arc(i / 13), ...arc((i + 1) / 13), size, pale, 7)
    }
    k.box(s * 1.317, 0.238, 0.388, 0.446, 0.496, 0.446, sill)
    k.box(s * 1.35, 2.01, 0.404, 0.449, 0.163, 0.379, ashlar)
  }
  for (const y of [0.763, 1.714]) {
    k.box(0.452, y, 0.354, 1.327, 0.072, 0.073, dark)
    for (const s of [-1, 1]) {
      let a: Vec2 = [0.457, y]
      for (let i = 1; i <= 17; i++) {
        const t = i / 17,
          r = 0.272 * (1 - 0.822 * t),
          angle = 5.341 * t
        const b: Vec2 = [0.74 - Math.cos(angle) * r, y + s * (0.185 * t + Math.sin(angle) * r)]
        k.rod(a[0], a[1], 0.369, b[0], b[1], 0.369, 0.021, dark, 5)
        a = b
      }
      k.box(0.994, y + s * 0.11, 0.366, 0.067, 0.191, 0.051, iron)
    }
  }
  k.box(-0.669, 1.119, 0.366, 0.114, 0.278, 0.061, dark)
  k.ball(-0.69, 1.168, 0.411, 0.055, 0.055, 0.055, 'metal:#a58652')
  k.box(0, 0.078, 0.36, 2.218, 0.163, 0.83, sill)
}

function tower(k: Kit) {
  k.box(1.978, 7.439, -0.15, 8.409, 14.898, 0.594, ashlar)
  k.box(0, 15.414, -0.142, 4.436, 1.057, 0.578, pale)
  k.box(5.072, 15.26, -0.174, 2.177, 0.757, 0.597, pale)
  for (const [x, y, w] of [
    [0, 15.992, 4.514],
    [3.109, 14.96, 1.869],
    [5.071, 15.68, 2.266],
    [1.958, 13.749, 8.54],
  ])
    k.box(x, y, 0.084, w, 0.143, 0.696, sill)
  k.at(0, 0, 0.075, 0, () => door(k))
  k.at(0, 0, 0.176, 0, () => {
    lights(k, 4.018, 2.354, 3, 2.123)
    lights(k, 4.018, 5.539, 2, 1.947, 0.601, false)
    lights(k, 4.018, 9.102, 2, 2.033)
    lights(k, 4.018, 12.31, 2, 1.305, 0.581, false)
    lights(k, 0, 12.31, 3, 1.332, 0.601, false)
  })
  for (const y of [3.912, 7.334, 10.934]) {
    k.box(0, y - 0.096, 0.329, 3.118, 0.213, 0.669, sill)
    for (const s of [-1, 1]) k.box(s * 0.829, y, 0.619, 1.8, 0.165, 0.821, pale, 0, s * 0.274)
  }
  k.box(0, 7.391, 0.323, 3.053, 6.922, 0.647, ashlar)
  for (const s of [-1, 1])
    k.at(s * 0.772, 0, 0.886, s * 0.268, () => {
      k.box(0, 7.418, -0.251, 1.627, 6.933, 0.552, ashlar)
      lights(k, 0, 5.621, 2, 2.373, 0.633, false)
      lights(k, 0, 9.134, 2, 2.368, 0.635, false)
      k.box(0, 10.956, 0.173, 1.738, 0.136, 0.378, pale)
    })
  k.box(0, 14.768, 0.23, 0.958, 1.685, 0.228, sill)
  k.box(0, 14.79, 0.369, 0.627, 1.276, 0.174, '#645842')
  k.cyl(0, 15.819, 0.257, 0.053, 0.707, 0.784, sill, 4)
}

export default {
  id: 'r2214089',
  name: 'Trinity College · Whewell’s Court, east range',
  view: [128.32, -416.11, 123.41, -412.19, 3.882],
  extra(k) {
    k.at(start[0], 0, start[1], yawOf(start, end), () => {
      // Retain the photographed upper bays and oriel towards Sidney Street.
      k.box(width / 2, 2.108, 0.031, width, 4.222, 0.094, 'portland:#dbc7ac')
      const half = width / 2
      k.box(half * 1.5, 7.978, 0.023, half, 7.851, 0.082, ashlar)
      for (const y of [0.318, 0.613, 7.165, 11.856])
        k.box(width / 2, y, 0.109, width, 0.157, 0.237, y > 7 ? sill : pale)
      for (const x of [3.412, 9.419, 15.712]) lights(k, x, 2.304, 3, 2.154, 0.683)
      for (const x of [3.146, 9.614, 16.088, 32.094, 36.85]) {
        if (x > 20) {
          lights(k, x, 2.397, 2, 2.163, 0.616)
          lights(k, x, 5.535, 2, 1.976, 0.607, false)
          lights(k, x, 9.119, 2, 2.131, 0.612)
        }
        const top = x < 20 ? 11.861 : 10.828,
          span = x > 35 ? 1.71 : 2.413
        k.tri([x - span, top, 0.075], [x + span, top, 0.075], [x, top + 2.891, 0.075], pale)
        for (const s of [-1, 1]) k.rod(x + s * span, top, 0.129, x, top + 2.903, 0.126, 0.066, sill, 6)
      }
      for (const y of [2.41, 5.49]) lights(k, 34.057, y, 1, 1.981, 0.55, false)
      for (const x of [0.998, 6.397, 12.611, 19.769, 29.245, 35.254, 38.412]) {
        k.rod(x, 0.063, 0.291, x, 11.844, 0.291, 0.064, iron)
        for (let y = 0.975; y < 11.51; y += 2.314) k.cyl(x, y, 0.291, 0.092, 0.098, 0.073, iron, 8)
      }
      k.at(entrance, 0, 0, 0, () => tower(k))
    })
  },
} satisfies BuildingDetail
