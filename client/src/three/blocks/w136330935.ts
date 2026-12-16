import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// James Cubitt's former Emmanuel church. The liturgical west front faces
// geographically east, towards Trumpington Street. Dimensions in metres.
// https://historicengland.org.uk/listing/the-list/list-entry/1268350
// https://www.cambridge2000.com/cambridge2000/html/0006/P6171322.html
// https://www.geograph.org.uk/photo/8164969
const ashlar = 'rubble:#c6b99d'
const stone = 'portland:#d6c8ad'
const pale = 'portland:#ede2cc'
const shade = 'portland:#9e937f'
const glass = 'leaded:#45505a'
const iron = 'metal:#303234'
const slate = 'slate:#787784'
const recess = '#2c2929'
const sides = [-1, 1]
const pi = Math.PI
type Point = [number, number, number]

// Recessed openings with two-centred heads, a bevelled reveal and a hood.
function lancet(k: Kit, x: number, base: number, spring: number, r: number, rise: number, fill = glass) {
  const h = spring - base,
    y = base + h / 2
  const t = Math.min(0.15, r * 0.23)
  k.box(x, y, 0.025, 2 * r, h, 0.056, fill)
  k.box(x, base - 0.05, 0.09, 2 * r + 3 * t, 0.114, 0.26, stone, 0.18)
  if (fill === glass) {
    for (let v = base + 0.55; v < spring; v += 0.55) k.box(x, v, 0.066, r * 2, 0.028, 0.022, iron)
  }
  for (const s of sides) {
    k.box(x + s * (r + t / 2), y, 0.075, t, h, 0.187, shade)
    k.cyl(x + s * (r + t), y, 0.162, t * 0.5, t * 0.5, h, pale, 6)
    k.box(x + s * (r + t), spring, 0.116, 2.2 * t, t, 0.268, stone)
    const n = r > 0.9 ? 10 : 5
    const point = (i: number, d: number, z: number): Point => {
      const a = (i * pi) / (3 * n)
      return [
        x + s * (r + d) * (2 * Math.cos(a) - 1),
        spring + ((rise + d) * Math.sin(a)) / Math.sin(pi / 3),
        z,
      ]
    }
    for (let i = 0; i < n; i++) {
      const a = point(i, 0, 0.053),
        b = point(i + 1, 0, 0.053)
      const c = point(i, t, 0.167),
        d = point(i + 1, t, 0.167)
      k.tri([x, spring, 0.053], a, b, fill)
      k.tri(a, b, c, shade)
      k.tri(b, c, d, shade)
      k.rod(...c, ...d, t * 0.56, pale, 6)
    }
  }
}

function circle(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  trim: number,
  color: string,
  fill?: string
) {
  const n = r > 1 ? 40 : 12
  if (fill) k.cyl(x, y, z - 0.035, r, r, 0.063, fill, n, pi / 2)
  let a: Point = [x, y + r, z]
  for (let i = 1; i <= n; i++) {
    const angle = (2 * pi * i) / n
    const b: Point = [x + r * Math.sin(angle), y + r * Math.cos(angle), z]
    k.rod(...a, ...b, trim, color, 6)
    a = b
  }
}

function quatrefoil(k: Kit, x: number, y: number, z: number, r: number) {
  circle(k, x, y, z, r, 0.055, pale, shade)
  for (let i = 0; i < 4; i++) {
    const t = (i * pi) / 2
    k.cyl(
      x + r * 0.46 * Math.sin(t),
      y + r * 0.46 * Math.cos(t),
      z + 0.016,
      r * 0.37,
      r * 0.37,
      0.04,
      glass,
      10,
      pi / 2
    )
  }
}

function rose(k: Kit) {
  const y = 11.45
  circle(k, 0, y, 0.092, 2.449, 0.112, shade, recess)
  circle(k, 0, y, 0.202, 2.535, 0.078, pale)
  circle(k, 0, y, 0.123, 2.145, 0.105, stone, shade)
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4
    const x = Math.sin(a),
      v = Math.cos(a)
    circle(k, x * 1.372, y + v * 1.372, 0.146, 0.538, 0.054, stone, glass)
    k.tri(
      [0, y, 0.151],
      [x * 1.092 + 0.438 * v, y + v * 1.092 - 0.438 * x, 0.151],
      [x * 1.092 - 0.438 * v, y + v * 1.092 + 0.438 * x, 0.151],
      glass
    )
    for (const s of sides)
      k.rod(
        x * 0.592 + s * 0.245 * v,
        y + v * 0.592 - s * 0.245 * x,
        0.207,
        x * 1.092 + s * 0.438 * v,
        y + v * 1.092 - s * 0.438 * x,
        0.207,
        0.063,
        stone
      )
  }
  circle(k, 0, y, 0.24, 0.63, 0.078, stone, glass)
  quatrefoil(k, 0, y, 0.284, 0.389)
}

function gable(k: Kit, r: number, spring: number, rise: number) {
  k.tri([-r, spring, 0.027], [r, spring, 0.027], [0, spring + rise, 0.027], stone)
  for (const s of sides)
    k.box(
      (s * r) / 2,
      spring + rise / 2,
      0.202,
      Math.hypot(r, rise) + 0.175,
      0.168,
      0.55,
      pale,
      0,
      0,
      -s * Math.atan2(rise, r)
    )
  k.ball(0, spring + rise + 0.099, 0.219, 0.148, 0.219, 0.148, stone)
}

function portal(k: Kit) {
  for (const s of sides) lancet(k, s * 1.826, 6.225, 7.192, 0.152, 0.271)
  gable(k, 2.26, 4.337, 3.696)
  lancet(k, 0, 0.155, 3.205, 1.846, 2.88, recess)
  k.at(0, 0, 0.098, 0, () => {
    lancet(k, 0, 0.155, 3.205, 1.439, 2.454, shade)
    quatrefoil(k, 0, 4.317, 0.125, 0.619)
  })
  k.box(0, 1.735, 0.19, 2.517, 3.178, 0.146, recess)
  k.box(0, 0.083, 0.516, 3.87, 0.166, 1.035, shade)
  for (const s of sides) {
    k.box(s * 0.609, 1.707, 0.263, 1.185, 3.037, 0.073, '#4a3429')
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 8; j++)
        k.box(s * (0.274 + i * 0.329), 0.457 + j * 0.356, 0.314, 0.252, 0.281, 0.055, '#39291f')
    }
    k.rod(s * 0.113, 1.093, 0.382, s * 0.113, 1.673, 0.382, 0.037, 'metal:#b39b68')
    for (const r of [1.522, 1.938]) {
      const x = s * r
      k.box(x, 0.509, 0.207, 0.393, 0.749, 0.546, stone)
      k.cyl(x, 2.012, 0.313, 0.135, 0.135, 2.379, shade, 10)
      for (const y of [0.917, 1.99, 3.084]) k.cyl(x, y, 0.313, 0.193, 0.193, 0.112, pale, 10)
      k.cyl(x, 3.219, 0.313, 0.242, 0.146, 0.206, stone, 8)
    }
  }
}

// The four corners continue past the transition to the octagonal bell
// chamber as open tabernacles. Leave the sky visible between the shafts.
function pinnacle(k: Kit) {
  k.box(0, 25.93, 0, 1.108, 0.24, 1.108, pale)
  for (const s of sides)
    for (const v of sides) {
      k.cyl(s * 0.371, 27.035, v * 0.371, 0.109, 0.109, 2.012, pale, 8)
      for (const y of [26.212, 27.727]) k.box(s * 0.371, y, v * 0.371, 0.28, 0.201, 0.28, stone)
      k.rod(s * 0.365, 27.77, v * 0.365, 0, 28.192, v * 0.365, 0.118, stone)
      k.rod(s * 0.365, 27.77, v * 0.365, s * 0.365, 28.192, 0, 0.118, stone)
    }
  k.box(0, 28.248, 0, 1.072, 0.276, 1.072, pale)
  k.cyl(0, 29.038, 0, 0.06, 0.753, 1.343, shade, 4, 0, pi / 4)
  k.ball(0, 29.751, 0, 0.102, 0.173, 0.102, pale)
}

function tower(k: Kit) {
  const r = 3.525
  k.box(0, 13.98, 0, r * 2, 7.24, r * 2, ashlar)
  for (const [y, w, h] of [
    [8.49, 7.256, 0.147],
    [14.813, 7.267, 0.202],
    [17.541, 7.387, 0.283],
  ])
    k.box(0, y, 0, w, h, w, stone)
  const oct = (y: number, a: number, b: number, h: number, color: string) =>
    k.cyl(0, y, 0, a / Math.cos(pi / 8), b / Math.cos(pi / 8), h, color, 8, 0, pi / 8)
  oct(22.265, 3.475, 3.475, 9.32, ashlar)
  oct(26.774, 3.652, 3.484, 0.327, stone)
  oct(26.982, 3.69, 3.69, 0.142, pale)
  oct(30.67, 0.072, 3.587, 7.28, slate)
  k.cyl(0, 34.664, 0, 0.034, 0.058, 1.168, iron, 6)
  k.box(0, 34.945, 0, 0.54, 0.058, 0.064, iron)
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * pi) / 2, () => {
      k.at(0, 0, r, 0, () => {
        for (const x of [-1.38, 0, 1.38]) lancet(k, x, 15.125, 16.59, 0.32, 0.54, recess)
        for (const s of sides) quatrefoil(k, s * 0.693, 16.892, 0.078, 0.201)
        for (const s of sides) {
          const x = s * 3.008
          let base = i === 0 ? 0 : 10.974
          for (const [top, d] of [
            [0.922, 1.16],
            [8.398, 0.94],
            [14.01, 0.682],
            [17.208, 0.436],
          ]) {
            if (top <= base) continue
            k.box(x, (base + top) / 2, d / 2 - 0.084, 0.84, top - base, d + 0.12, ashlar)
            k.box(x, top, d / 2, 0.899, 0.145, d + 0.092, stone)
            k.box(x, top + 0.173, d - 0.176, 0.871, 0.136, 0.553, stone, 0.619)
            base = top
          }
        }
      })
      k.box(2.84, 21.72, 2.84, 1.084, 8.626, 1.084, ashlar)
      k.at(2.84, 0, 2.84, 0, () => pinnacle(k))
      k.at(0, 0, 3.475, 0, () => {
        lancet(k, 0, 18.902, 23.683, 1.099, 1.696, recess)
        for (let j = 0; j < 5; j++) k.box(0, 19.536 + 0.926 * j, 0.129, 2.077, 0.805, 0.113, slate, -0.278)
        for (const s of sides) {
          k.cyl(s * 1.292, 21.268, 0.222, 0.13, 0.13, 4.779, pale, 8)
          for (const y of [19.032, 20.567, 22.106, 23.617])
            k.cyl(s * 1.292, y, 0.222, 0.2, 0.2, 0.167, stone, 8)
        }
        for (let j = -4; j <= 4; j++) k.box(j * 0.317, 26.456, 0.054, 0.145, 0.277, 0.231, stone)
      })
      // Projecting lucarne partway up each cardinal slope.
      k.at(0, 0, 2.684, 0, () => {
        k.box(0, 29.41, -0.661, 1.13, 2.55, 1.322, stone)
        lancet(k, 0, 28.834, 30.001, 0.372, 0.525, recess)
        gable(k, 0.62, 30.573, 0.852)
      })
    })
}

// The low range in Little St Mary's Lane has a continuous stone course
// at sill height, small arched lights and an eaves band of dentils.
// https://www.greatercambridgeplanning.org/media/0dqpyc4b/little-st-mary-s-lane.pdf#page=3
function aisle(k: Kit, w: number) {
  const stock = 'stock:#e4d9c3',
    ironwork = 'metal:#343536'
  k.box(0, 1.948, -0.046, w, 3.915, 0.228, stock)
  k.box(0, 0.474, 0.055, w, 0.986, 0.036, 'stock:#c5b9a4')
  k.box(0, 1.022, 0.095, w, 0.113, 0.183, 'portland:#c2b7a0')
  const bay = w / 6
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * bay
    k.at(x, 0, 0.066, 0, () => {
      const r = 0.527,
        spring = 2.772
      k.box(0, 2.027, 0.019, r * 2, 1.501, 0.053, 'leaded:#4c565a')
      for (const s of sides) {
        k.box(s * 0.567, 2.027, 0.08, 0.145, 1.511, 0.191, shade)
        k.box(s * (r / 2 + bay / 4 + 0.065), spring, 0.077, bay / 2 - r - 0.113, 0.077, 0.162, stone)
      }
      k.box(0, 1.228, 0.105, 1.283, 0.185, 0.339, stone, 0.382)
      for (let i = 0; i < 14; i++) {
        const phi = ((i + 0.5) * pi) / 14
        k.box(
          (r + 0.027) * Math.cos(phi),
          spring + (r + 0.027) * Math.sin(phi),
          0.081,
          0.161,
          0.134,
          0.189,
          i % 3 === 0 ? stone : shade,
          0,
          0,
          phi
        )
        const a = (i + 0.5) / 14
        k.box(0, spring + r * a, 0.018, 2 * r * Math.sqrt(1 - a * a), r / 14 + 0.001, 0.049, 'leaded:#4c565a')
      }
      for (let i = -2; i <= 2; i++) {
        const u = i * 0.171,
          top = spring + Math.sqrt(r * r - u * u)
        k.box(u, (1.281 + top) / 2, 0.053, 0.016, top - 1.281, 0.022, ironwork)
      }
      for (let i = 0; i < 10; i++) {
        const y = 1.443 + 0.183 * i
        k.box(0, y, 0.053, 2 * Math.sqrt(r * r - Math.max(0, y - spring) ** 2), 0.015, 0.02, ironwork)
      }
    })
  }
  for (const x of [-2 * bay, bay, 3 * bay - 0.114]) {
    k.rod(x, 0, 0.289, x, 3.844, 0.289, 0.053, ironwork)
    for (const y of [0.426, 1.187, 2.787, 3.59]) k.cyl(x, y, 0.289, 0.073, 0.073, 0.066, ironwork)
  }
  for (let i = 0; i < 89; i++) k.box(w * ((i + 0.5) / 89 - 0.5), 3.669, 0.18, 0.097, 0.129, 0.181, stone)
  k.box(0, 3.795, 0.144, w, 0.128, 0.283, shade)
  k.rod(-w / 2, 3.875, 0.242, w / 2, 3.875, 0.242, 0.081, ironwork)
}

function nave(k: Kit, w: number, h: number, lane = false) {
  const bay = Math.min(w / 2, 9.19)
  for (const s of sides) {
    const centre = (s * bay) / 2
    for (const v of sides) {
      const outer = centre + v * 2.545
      lancet(k, centre + v * 0.852, 4.472, 8.29, 0.648, 1.145)
      lancet(k, outer, 4.472, 6.614, 0.59, 1.074)
      quatrefoil(k, outer, 8.698, 0.089, 0.697)
      if (!lane) for (const x of [0.89, 2.807]) lancet(k, centre + v * x, 1.033, 2.486, 0.421, 0.758)
    }
  }
  for (const x of [0, bay - 0.414, 0.414 - bay]) {
    const low = lane ? 4.022 : 0
    k.box(x, (h + low) / 2 - 0.423, 0.221, 0.667, h - 0.846 - low, 0.543, ashlar)
    k.box(x, h - 0.681, 0.237, 0.764, 0.157, 0.778, stone, 0.549)
    if (!lane) k.box(x, 1.932, 0.331, 0.792, 3.864, 0.741, stone)
    k.box(x, 4.012, 0.445, 0.849, 0.141, 0.689, pale, 0.53)
  }
  k.box(0, 3.852, 0.191, w, 0.174, 0.714, slate, 0.428)
  if (lane) aisle(k, w)
}

export default {
  id: 'w136330935',
  name: 'Pembroke College Auditorium',
  view: [79.72, 302.16, 58.1, 279.38, 13.65],
  wall: ashlar,
  roof: slate,
  facade(k, { x, z, w, h }) {
    if (x > 58 && w > 6) {
      k.at(0, 0, -3.525, 0, () => tower(k))
      portal(k)
      rose(k)
      // Polygonal stair on the Little St Mary's Lane side.
      k.at(-5.31, 0, -5.197, 0, () => {
        k.cyl(0, 10.67, 0, 1.918, 1.918, 3.884, ashlar, 8, 0, pi / 8)
        for (const y of [8.785, 12.011, 12.599]) k.cyl(0, y, 0, 2.002, 2.002, 0.157, stone, 8, 0, pi / 8)
        for (let i = 0; i >= -4; i--)
          k.at(0, 0, 0, (i * pi) / 4, () => {
            k.at(0, 0, 1.777, 0, () => lancet(k, 0, 9.028, 11.074, 0.443, 0.665))
            if (i === -1 || i === -2)
              k.at(0, 0, 1.806, 0, () =>
                lancet(k, 0, i === -1 ? 5.38 : 4.19, i === -1 ? 6.37 : 5.18, 0.207, 0.388)
              )
          })
      })
    } else {
      if (w > 17) nave(k, w, h, z > 289)
      else if (x < 34 && w > 4.6) {
        for (const s of sides) lancet(k, s * 0.94, 3.252, 8.154, 0.666, 1.252)
      } else if (x > 57 && z > 283 && w > 1.96) {
        lancet(k, 0, 0.09, 2.852, 0.711, 1.047, '#47362d')
        k.box(0, 2.676, 0.105, 1.386, 0.123, 0.14, shade)
      } else if (x > 55 && z > 286 && w > 1.95) {
        gable(k, 0.943, 2.746, 1.659)
        lancet(k, 0, 0.09, 2.473, 0.651, 1.048, recess)
      } else if (w > 4) lancet(k, 0, 2.164, 7.97, 0.852, 1.414)
      if (x < 54 && !(w > 17 && z > 289)) {
        k.box(0, 0.291, 0.058, w, 0.582, 0.234, shade)
        k.box(0, 0.627, 0.099, w, 0.149, 0.282, stone)
        k.box(0, h - 0.187, 0.091, w, 0.191, 0.349, stone)
      }
    }
    return true
  },
} satisfies BuildingDetail
