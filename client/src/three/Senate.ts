import type { Kit } from './kit'

// James Gibbs' Senate House, OSM w5094870. The two main elevations have
// nine and three bays. The survey gives a 12.25 m cornice and 14.4 m ridge.
const ashlar = 'portland:#f3f0ea'
const carved = 'portland:#ffffff'
const photograph = 'senate:#ffffff'
const uv = (x: number, y: number): [number, number] => [x / 1600, 1 - y / 1060]
// Registration points on each pilaster from the George Rex south view.
// Subdivide at the capitals, shafts and plinths so each window stays plumb.
const axes = [246, 344, 446, 549, 664, 787, 921, 1063, 1211, 1373]
const toes = [250, 346, 446, 551, 666, 788, 920, 1064, 1215, 1376]
const datum = (x: number) => 779 + 0.015 * x
const crown = (x: number) => 403 - 0.0885 * x
type V = [number, number, number]
type U = [number, number]

function panel(k: Kit, a: V, b: V, c: V, d: V, p: U, q: U, r: U, s: U) {
  k.tri(a, b, c, photograph, [p, q, r])
  k.tri(a, c, d, photograph, [p, r, s])
}

function front(k: Kit, wide: boolean, entry: boolean) {
  const count = wide ? 9 : 3,
    bay = wide ? 3.28 : 3.43
  const end = wide ? 17.38 : 6.92
  const start = (-count * bay) / 2
  const sources = wide ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [3, 4, 5]
  for (let i = 0; i < count; i++) {
    const src = !entry && i === (count - 1) / 2 ? 6 : sources[i]
    const x = start + bay * i
    panel(
      k,
      [x, 0, 0.033],
      [x + bay, 0, 0.033],
      [x + bay, 12.25, 0.033],
      [x, 12.25, 0.033],
      uv(toes[src], datum(toes[src])),
      uv(toes[src + 1], datum(toes[src + 1])),
      uv(axes[src + 1], crown(axes[src + 1])),
      uv(axes[src], crown(axes[src]))
    )
    // Projecting sills and mouldings retain a shadow in oblique sunlight.
    const u = x + bay / 2
    for (const y of [1.75, 6.69]) {
      if (y < 3 && i === Math.floor(count / 2) && entry) continue
      k.box(u, y, 0.104, 1.96, 0.101, 0.23, ashlar)
    }
    if (entry && i === Math.floor(count / 2)) continue
    k.box(u, 5.02, 0.101, 1.9, 0.065, 0.171, ashlar)
  }
  for (const s of [-1, 1]) {
    const size = end + start
    const a = s < 0 ? -end : -start,
      b = a + size
    const xl = s < 0 ? 193 : 1373,
      xr = s < 0 ? 246 : 1476
    panel(
      k,
      [a, 0, 0.025],
      [b, 0, 0.025],
      [b, 12.25, 0.025],
      [a, 12.25, 0.025],
      uv(xl, datum(xl)),
      uv(xr, datum(xr)),
      uv(xr, crown(xr)),
      uv(xl, crown(xl))
    )
    k.box(s * (end - 0.44), 6, 0.116, 0.84, 11.94, 0.24, ashlar)
    k.box(s * (end - 0.44), 0.596, 0.16, 1.08, 1.18, 0.46, ashlar)
  }
  for (let i = 0; i <= count; i++) {
    const x = start + i * bay,
      center = Math.abs(x) < bay * 2
    const j = wide ? i : i + 3
    const u = axes[j],
      span = (axes[Math.min(j + 1, 9)] - axes[Math.max(j - 1, 0)]) * (j === 0 || j === 9 ? 0.213 : 0.106)
    const z = center ? 0.42 : 0.165
    if (center) {
      k.cyl(x, 5.57, 0.148, 0.424, 0.51, 8.72, carved, 24)
      for (let f = -5; f <= 5; f++) {
        const a = f * 0.267
        k.rod(
          x + 0.473 * Math.sin(a),
          1.38,
          0.148 + 0.473 * Math.cos(a),
          x + 0.402 * Math.sin(a),
          9.91,
          0.148 + 0.402 * Math.cos(a),
          0.036,
          ashlar,
          6
        )
      }
    } else k.box(x, 5.59, 0.115, 1.01, 8.81, 0.167, ashlar)
    k.box(x, 0.53, 0.15, 1.193, 1.06, z + 0.32, ashlar)
    k.box(x, 1.103, 0.144, 1.31, 0.144, z + 0.43, carved)
    k.box(x, 1.236, 0.136, 1.14, 0.132, z + 0.4, ashlar)
    k.box(x, 10.23, z * 0.63, 1.052, 1.05, z + 0.12, ashlar)
    const a = 1.281 * 0.5
    const top = 452 - u * 0.078
    panel(
      k,
      [x - a, 9.671, z + 0.147],
      [x + a, 9.671, z + 0.147],
      [x + a, 10.963, z + 0.147],
      [x - a, 10.963, z + 0.147],
      uv(u - span, top + 41),
      uv(u + span, top + 41),
      uv(u + span, top - 2),
      uv(u - span, top - 2)
    )
  }
  for (const [y, h, d] of [
    [11.017, 0.113, 0.452],
    [11.371, 0.081, 0.418],
    [11.824, 0.129, 0.541],
    [12.24, 0.183, 0.808],
    [12.407, 0.084, 0.958],
  ])
    k.box(0, y, 0.147, 2 * end + 0.155, h, d, carved)
  for (let x = -end + 0.18; x < end; x += 0.429) k.box(x, 12.029, 0.39, 0.19, 0.195, 0.31, ashlar)
  const ped = wide ? 6.05 : 6.35
  if (entry) {
    k.tri([-ped, 12.43, 0.55], [ped, 12.43, 0.55], [0, 15.36, 0.55], photograph, [
      uv(501, 335),
      uv(933, 289),
      uv(708, 217),
    ])
    for (const s of [-1, 1]) {
      k.box(
        s * ped * 0.5,
        13.944,
        0.421,
        Math.hypot(ped, 2.934) + 0.33,
        0.195,
        0.775,
        carved,
        0,
        0,
        Math.atan2(-s * 2.934, ped)
      )
      k.box(
        s * ped * 0.5,
        14.078,
        0.422,
        Math.hypot(ped, 2.934) + 0.458,
        0.089,
        0.864,
        ashlar,
        0,
        0,
        Math.atan2(-s * 2.934, ped)
      )
    }
    for (let t = 0; t < 6; t++)
      k.box(0, 0.079 + t * 0.159, 0.94 - t * 0.151, 10.85 - t * 0.12, 0.16, 1.92 - t * 0.292, ashlar)
  }
  for (const s of [-1, 1]) {
    const left = entry ? ped : 0,
      right = end - 0.22
    const span = right - left,
      sections = Math.ceil(span / 3.14)
    for (const y of [12.53, 13.632]) k.box(s * (left + right) * 0.5, y, -0.032, span, 0.167, 0.448, carved)
    for (let j = 0; j <= sections; j++) {
      const x = s * (left + (span * j) / sections)
      k.box(x, 13.072, -0.052, 0.512, 1.24, 0.418, ashlar)
      if (j === sections) break
      for (let m = 1; m <= 5; m++) {
        const u = x + (((s * span) / sections) * m) / 6
        k.cyl(u, 13.058, -0.021, 0.068, 0.093, 0.939, carved, 8)
        k.cyl(u, 12.924, -0.021, 0.142, 0.085, 0.35, ashlar, 8)
        k.cyl(u, 13.215, -0.021, 0.081, 0.146, 0.227, carved, 8)
      }
    }
  }
  if (entry)
    for (const [x, y] of [
      [0, 15.35],
      [-ped + 0.44, 13.57],
      [ped - 0.44, 13.57],
    ]) {
      k.box(x, y + 0.206, 0.161, 0.753, 0.435, 0.69, ashlar)
      k.cyl(x, y + 0.81, 0.161, 0.423, 0.161, 0.661, ashlar, 16)
      k.cyl(x, y + 1.257, 0.161, 0.176, 0.457, 0.251, carved, 16)
      k.ball(x, y + 1.455, 0.161, 0.128, 0.185, 0.128, carved)
    }
}

export function senateHouse(k: Kit) {
  k.at(-7.154, 0, -170.77, 0.069, () => {
    k.box(0, 6, -0.005, 34.735, 12.05, 13.8, ashlar)
    for (const s of [-1, 1]) {
      k.at(0, 0, s * 6.915, s > 0 ? 0 : Math.PI, () => front(k, true, s === 1))
      k.at(s * 17.372, 0, 0, (s * Math.PI) / 2, () => front(k, false, s === 1))
      k.box(0, 13.272, s * 3.296, 34.42, 0.159, 6.99, 'slate:#e1e1e0', s * 0.31)
    }
  })
}
