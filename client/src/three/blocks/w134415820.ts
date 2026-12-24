import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { pitchedCap } from '../regional/housing'
import { shopPaving } from '../regional/shopPaving'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { ironLight, wheelLight } from './ironLights'
import type { BuildingDetail, Elevation } from './types'

// Dale’s Brewery, Gwydir Street. The tall, flat section and lower gable
// share a single footprint. The 2022 surface falls away to the rear
// after the first eight metres. Keep the paired workshops behind it low.
// https://www.geograph.org.uk/photo/664222
// https://www.geograph.org.uk/photo/4454144
// https://www.geograph.org.uk/photo/5884967
const brick = 'brick:#cf8877',
  blue = '#4e4955',
  coping = 'stone:#655f61'
const iron = 'metal:#292731',
  rail = 'metal:#335051',
  slate = 'slate:#a59ea1'
const high = 11.11,
  low = 6.46
const both = [-1, 1]

function roofRail(k: Kit, w: number, side: boolean) {
  for (const s of both) {
    const x = s * (w / 2 - 0.083)
    k.box(x, high + 0.611, 0, 0.044, 1.204, 0.044, rail)
    k.cyl(x, high + 1.24, 0, 0.04, 0.04, 0.084, rail, 8)
    k.box(x - s * 0.147, high + 0.549, 0, 0.024, 0.931, 0.024, rail)
    for (const d of [0.294, 0.888, 1.052]) k.box(x - s * 0.075, high + d, 0, 0.243, 0.026, 0.034, rail)
  }
  for (const d of [0.212, 1.009]) k.box(0, high + d, 0, w - 0.109, 0.034, 0.036, rail)
  k.sign(
    0,
    high + 0.608,
    0.01,
    w - 0.53,
    1.035,
    side ? 'DALE’S BREWERY' : 'DALE’S',
    'transparent',
    '#294c4e',
    0,
    {
      font: 'Georgia,serif',
      height: 0.991,
      weight: 500,
      tracking: 0.114,
      border: false,
      pixelsPerMetre: 240,
    }
  )
}

// The suspended clock faces along the street. Two dials share a case.
// The hands are static, like the other architectural ornament.
function clock(k: Kit) {
  const y = 4.08,
    z = 0.887
  k.box(0, 5.159, 0.083, 0.205, 1.158, 0.131, iron)
  for (const d of [4.701, 5.256]) k.box(0, d, 0.742, 0.093, 0.061, 1.342, iron)
  for (const [u, v, r] of [
    [0.43, 4.981, 0.253],
    [0.902, 5.005, 0.216],
    [1.249, 4.881, 0.144],
  ]) {
    for (let i = 0; i < 12; i++) {
      const t = ((i + 0.5) * Math.PI) / 6
      k.box(0, v + r * Math.cos(t), u + r * Math.sin(t), 0.046, 0.034, 0.55 * r, iron, t)
    }
  }
  for (const d of [0.377, 0.665, 0.887, 1.106, 1.37]) k.box(0, 4.626, d, 0.048, 0.198, 0.039, iron)
  k.cyl(0, y, z, 0.536, 0.536, 0.23, iron, 24, 0, 0, Math.PI / 2)
  for (const s of both)
    k.at(s * 0.116, y, z, (s * Math.PI) / 2, () => {
      k.cyl(0, 0, 0.004, 0.475, 0.475, 0.022, '#ebdfbb', 24, Math.PI / 2)
      k.cyl(0, 0, 0.018, 0.304, 0.304, 0.018, iron, 24, Math.PI / 2)
      k.cyl(0, 0, 0.028, 0.278, 0.278, 0.016, '#f2e5ce', 24, Math.PI / 2)
      const hand = (a: number, r: number, l: number, d: number, w: number) =>
        k.box(-Math.sin(a) * r, Math.cos(a) * r, d, w, l, 0.015, iron, 0, 0, a)
      // Fixed Roman dial painted on the face. Two triangles per
      // stroke keep the lettering readable without twelve sign maps.
      const hours = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
      hours.forEach((label, i) => {
        const a = (-i * Math.PI) / 6,
          c = Math.cos(a),
          s = Math.sin(a)
        const point = (x: number, y: number): [number, number, number] => [x * c - y * s, x * s + y * c, 0.021]
        const stroke = (x: number, slant = 0) => {
          const left = point(x - slant - 0.009, 0.326)
          const right = point(x - slant + 0.009, 0.326)
          const top = point(x + slant + 0.009, 0.445)
          k.tri(left, right, top, iron)
          k.tri(left, top, point(x + slant - 0.009, 0.445), iron)
        }
        const spacing = (l: string) => (l === 'I' ? 0.033 : 0.069)
        let u = -[...label].reduce((total, l) => total + spacing(l), 0) / 2
        for (const l of label) {
          const x = u + spacing(l) / 2
          if (l === 'I') stroke(x)
          else
            for (const side of both) {
              const d = side * (l === 'V' ? 0.011 : 0)
              stroke(x + d, side * 0.022 - d)
            }
          u += spacing(l)
        }
      })
      hand(1.172, 0.093, 0.268, 0.045, 0.041)
      hand(-Math.PI / 3, 0.139, 0.361, 0.059, 0.024)
      k.cyl(0, 0, 0.071, 0.049, 0.049, 0.027, iron, 8, Math.PI / 2)
    })
}

function doors(k: Kit, x: number, floor: number, w: number) {
  ironLight(k, x, floor, 2.512, w, 0.418, true)
  k.box(x, floor + 0.047, 0.105, w + 0.072, 0.132, 0.42, 'stone:#a29b90')
  const h = 2.204 - floor
  for (const s of both) {
    const u = x + s * w * 0.221
    k.box(u, floor + h / 2 + 0.095, 0.046, w * 0.439, h, 0.044, '#613033')
    k.box(u, floor + h / 2 + 0.187, 0.073, w * 0.349, h - 0.358, 0.032, 'glass:#2d2e36')
    k.box(x + s * 0.102, 1.081, 0.114, 0.03, 0.435, 0.063, '#be986a')
  }
}

function front(k: Kit, w: number, tower: boolean, floor: number) {
  for (const s of both) {
    const x = s * w * 0.244
    ironLight(k, x, 3.926, 5.46, 1.461, 0.709)
    if (tower) {
      ironLight(k, x, 7.07, 8.872, 1.583, 0.761)
      // Blind relieving arches below the tower's brick parapet.
      for (let i = -4; i <= 4; i++) {
        const t = i * 0.218
        k.box(x + 1.217 * Math.sin(t), 9.04 + 1.178 * Math.cos(t), 0.047, 0.279, 0.211, 0.133, blue, 0, 0, -t)
      }
    }
  }
  ironLight(k, -w * 0.244, 0.793, 2.488, 2.113, 0.422)
  doors(k, w * 0.244, floor, 1.918)
  if (!tower) {
    wheelLight(k, 0, 7.086, 0.405)
    const angle = Math.atan2(2.26, w / 2)
    for (const s of both)
      k.box(
        (s * w) / 4,
        low + 1.13,
        0.021,
        Math.hypot(w / 2, 2.26) + 0.1,
        0.114,
        0.214,
        coping,
        0,
        0,
        -s * angle
      )
  }
}

function face(a: Vec2, b: Vec2, h: number): Elevation {
  return { a, b, h, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: length(a, b), yaw: yawOf(a, b) }
}

function between(a: Vec2, b: Vec2, t: number): Vec2 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

const model: BuildingDetail = {
  id: 'w134415820',
  name: 'Dale’s Brewery',
  view: [1447.45, 424.32, 1434.95, 434.8, 5.47],
  wall: brick,
  roof: slate,
  eaves: high,
  roofRise: 0,
  mass(k, site) {
    const [a, b, c, d] = site.points
    const split = 0.49
    const e = between(a, b, split),
      f = between(d, c, split)
    const p = between(a, d, 0.34),
      q = between(b, c, 0.34),
      r = between(p, q, split)
    const tower = [a, e, r, p]
    // Both ranges at the back keep their own pitches. Use the same
    // eave height so the valley meets the foot of the taller gable.
    for (const [points, rise] of [
      [[e, b, q, r], 2.26],
      [[r, q, c, f], 1.62],
      [[p, r, f, d], 1.62],
    ] as const) {
      pitchedCap(k, { ...site, points: [...points] }, 1, low, rise, brick, slate, true)
    }
    const [A, B, C, D] = tower.map(([x, z]): [number, number, number] => [x, high, z])
    k.tri(A, B, C, 'metal:#817a77')
    k.tri(A, C, D, 'metal:#817a77')
    const level = foundationLevel(site)
    function wall(
      s: Vec2,
      t: Vec2,
      h: number,
      decorate?: (w: number, floor: (u: number) => number) => void,
      inside = false
    ) {
      const { x, z, w, yaw } = face(s, t, h)
      const bottom = inside ? low - 0.03 : k.scope === 'building' ? -0.12 : wallProfile(s, t, level, -0.12).base
      const floor = (u: number) =>
        k.scope === 'building'
          ? 0
          : walkHeight(
              x + u * Math.cos(yaw) + 0.22 * Math.sin(yaw),
              z - u * Math.sin(yaw) + 0.22 * Math.cos(yaw)
            ) - level
      k.at(x, 0, z, yaw, () => {
        k.box(0, (h + bottom) / 2, -0.091, w + 0.012, h - bottom, 0.182, brick)
        if (!inside) {
          k.box(0, (0.243 + bottom) / 2, 0.007, w, 0.243 - bottom, 0.038, 'brick:#544f57')
          k.box(0, 3.476, 0.019, w, 0.071, 0.074, 'brick:#955c50')
        }
        if (h === high) {
          k.box(0, high - 1.04, 0.004, w, 0.147, 0.047, 'brick:#5d5462')
          k.box(0, high - 0.017, -0.055, w + 0.096, 0.118, 0.244, coping)
        }
        decorate?.(w, floor)
      })
    }
    wall(a, e, high, (w, floor) => {
      front(k, w, true, floor(w * 0.244))
      roofRail(k, w, false)
      k.box(w / 2, 3.321, 0.062, 0.098, 6.628, 0.114, iron)
      k.at(w / 2, 0, 0, 0, () => clock(k))
    })
    wall(e, b, low, (w, floor) => front(k, w, false, floor(w * 0.244)))
    wall(p, a, high, (w) => {
      wheelLight(k, w / 2 - 1.279, 9.308, 0.471)
      roofRail(k, w, true)
    })
    wall(
      e,
      r,
      high,
      (w) => {
        wheelLight(k, -w / 2 + 1.301, 9.308, 0.471)
        roofRail(k, w, true)
      },
      true
    )
    wall(r, p, high, undefined, true)
    wall(d, p, low)
    wall(c, d, low)
    // The north service lane climbs past a row of blocked windows.
    // Keep their shallow heads and sills under a stepped coping.
    wall(b, c, low, (w, floor) => {
      k.at(-w / 2, 0, 0, 0, () => {
        wheelLight(k, 1.028, 5.084, 0.444)
        k.box(1.692, 3.312, 0.077, 0.134, 6.59, 0.154, iron)
        for (const [u, v, y] of [
          [0, 2.071, 6.673],
          [2.071, 9.232, 7.008],
          [9.232, 16.344, 7.417],
          [16.344, w, 7.795],
        ]) {
          k.box((u + v) / 2, (low + y) / 2, -0.085, v - u, y - low, 0.17, brick)
          k.box((u + v) / 2, y, -0.075, v - u, 0.079, 0.216, coping)
        }
        for (const x of [5.99, 10.178, 14.432, 18.624, 22.581]) {
          k.box(x, 4.798, 0.02, 1.049, 1.767, 0.051, 'brick:#b47062')
          k.box(x, 3.896, 0.021, 1.141, 0.081, 0.089, blue)
          k.box(x, 5.698, 0.019, 1.125, 0.105, 0.097, 'brick:#995f54')
        }
        for (const x of [10.725, 12.138, 15.442]) {
          const y = floor(x - w / 2)
          k.box(x, 1.253 + y, 0.014, 1.207, 2.556, 0.073, iron)
          k.box(x, 1.184 + y, 0.059, 1.094, 2.37, 0.044, '#69342f')
          k.box(x + 0.38, 1.098 + y, 0.096, 0.103, 0.037, 0.053, '#d5b081')
        }
        k.sign(8.94, 2.804, 0.079, 2.194, 0.218, 'DALE’S BREWERY', 'transparent', '#382829', 0, {
          height: 0.847,
          raised: true,
        })
        if (k.scope !== 'building')
          terrain(k, () => {
            // Carry the narrow margin around the corner to the public
            // flags. Tuck both ends below the service road and apron.
            k.tri([-1.41, -0.043, -0.049], [-1.41, -0.043, 0.643], [w, -0.043, 0.321], 'flags:#b2ada4')
            k.tri([-1.41, -0.043, -0.049], [w, -0.043, 0.321], [w, -0.043, 0], 'flags:#b2ada4')
          })
      })
    })
    if (k.scope !== 'building') {
      const street = face(a, b, low)
      k.at(street.x, 0, street.z, street.yaw, () => terrain(k, () => shopPaving(k, site.id, street)))
    }
    return true
  },
}
export default model
