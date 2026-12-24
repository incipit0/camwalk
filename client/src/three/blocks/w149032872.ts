// Corpus Christi Hostel, historically Nos. 14–16. The shared wall
// steps uphill to the west. See docs/places/botolph-lane.md for the sources.
import type { Feature } from '../../geo'
import { foundationLevel, roofProfiles } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { frontDoor } from './botolphDoors'
import {
  at,
  chimneyPot,
  elevation,
  iron,
  masonry,
  mix,
  opening,
  panel,
  sash,
  sheet,
  trim,
} from './botolphMasonry'
import type { BuildingDetail } from './types'

const stock = 'stock:#b2a592',
  yellow = 'stock:#efcf9f',
  cornice = '#534b3e'
const blue = ['#1e4971', '#21517b', '#244b68']
const bays = [-2.76, 0.05, 2.88]

function lane(k: Kit, w: number, base: number, grade: (x: number) => number) {
  const doors = [-3.916, -0.572, 3.896].map((x) => opening(x, 1.06, grade(x) + 0.278, 3.032, 0.164))
  const glass = ['#464746', '#5f6058', '#4e4e49']
  const lower = [
    opening(-2.185, 1.601, 0.741, 2.938),
    opening(0.868, 1.154, 0.843, 2.931),
    opening(2.354, 1.141, 0.848, 2.942),
  ]
  const first = bays.map((x) => opening(x, 1.305, 3.836, 5.872))
  const second = bays.map((x) => opening(x, 1.258, 6.702, 8.278))
  masonry(k, w, base, 9.152, stock, [...doors, ...lower, ...first, ...second], '#b7a587')
  for (const [i, d] of doors.entries()) {
    frontDoor(k, d, String(16 - i), blue[i], grade(d.x))
    for (const o of [first[i], second[i]]) {
      sash(k, o, glass[(i + (o === first[i] ? 1 : 0)) % 3], o === second[i], o === first[2] ? 0.649 : 0)
      k.box(o.x, o.head + 0.119, 0.011, o.w + 0.203, 0.228, 0.047, 'stock:#c1b395')
    }
    const o = lower[i]
    if (i === 0) {
      // The broad Regency window stands proud of its neighbours, with
      // narrow timber returns and a deep lintel over the projecting box.
      k.at(0, 0, 0.143, 0, () => sash(k, o, glass[i], false, 0.474))
      for (const s of [-1, 1])
        k.box(o.x + s * (o.w / 2 + 0.047), (o.sill + o.head) / 2, 0.071, 0.146, o.head - o.sill, 0.198, trim)
      k.box(o.x, o.head + 0.107, 0.072, o.w + 0.303, 0.216, 0.296, '#e2dbca')
      k.box(o.x, o.head + 0.242, 0.091, o.w + 0.381, 0.073, 0.399, trim)
    } else {
      sash(k, o, glass[i])
      k.box(o.x, o.head + 0.125, 0.024, o.w + 0.123, 0.245, 0.079, 'stock:#bfaf91')
    }
    const foot = grade(o.x)
    panel(k, o.x, foot + 0.207, 0.011, o.w - 0.084, 0.363, '#292a28')
    for (let j = -4; j <= 4; j++)
      k.box(o.x + (j * (o.w - 0.128)) / 8, foot + 0.205, 0.039, 0.026, 0.4, 0.029, iron)
    k.box(o.x, foot + 0.397, 0.063, o.w, 0.037, 0.058, iron)
  }
  for (const u of [-w / 2 + 0.065, 1.61, w / 2 - 0.068]) {
    k.rod(u, base, 0.103, u, 8.86, 0.103, 0.052, iron)
    for (let i = 0; i < 4; i++) k.cyl(u, 0.406 + 2.299 * i, 0.103, 0.074, 0.074, 0.102, iron, 8)
  }
  k.box(0, 8.804, 0.049, w + 0.052, 0.192, 0.136, cornice)
  for (let i = -14; i <= 14; i++) k.box(i * 0.319, 8.94, 0.122, 0.154, 0.168, 0.253, '#766651')
  k.box(0, 9.075, 0.102, w + 0.129, 0.165, 0.362, cornice)
  k.box(0, 9.178, 0.174, w + 0.153, 0.067, 0.291, iron)
  for (const [i, x] of bays.entries()) {
    k.box(x, 10.724, -0.693, 1.55, 1.924, 1.048, '#9d9686')
    k.at(x, 0, -0.076, 0, () => sash(k, opening(0, 1.24, 9.862, 11.493, 0.067), glass[i], true))
    k.box(x, 11.638, -0.596, 1.676, 0.156, 1.326, trim)
    k.box(x, 11.741, -0.598, 1.754, 0.074, 1.38, 'metal:#747269')
  }
}

// The west end shows a steep mansard and two ridges. Set each break
// back from the front in metres, allowing for both skew party walls.
const pitches = [
  [0, 9.152],
  [1.033, 11.763],
  [2.276, 12.551],
  [3.569, 11.392],
  [4.641, 12.156],
  [5.789, 10.71],
]
const shed = 3.68
const roof = 'slate:#89878a'

function group(k: Kit, site: Feature) {
  const [b, a, d, c] = site.points
  if (site.points.length !== 4 || length(a, [115.92, 169.73]) > 0.1 || length(c, [111.96, 180.65]) > 0.1)
    return false
  const width = length(a, b),
    base = k.scope === 'district' ? -0.32 : 0
  const depth = (x: number, z: number) => ((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / width
  const section = (t: number) => [mix(a, d, t / depth(...d)), mix(b, c, t / depth(...c))]
  const [left, right] = section(pitches.at(-1)![0])
  elevation(k, site, a, b, (w, base, grade) => lane(k, w, base, grade))
  for (let i = 1; i < pitches.length; i++) {
    const [s, y] = pitches[i - 1],
      [t, h] = pitches[i]
    const [u, v] = section(s),
      [p, q] = section(t)
    const ul = at(u, y),
      ur = at(v, y),
      ll = at(p, h),
      lr = at(q, h)
    const run = Math.hypot(t - s, h - y)
    k.tri(ul, ur, lr, roof, [
      [0, 0],
      [width, 0],
      [width, run],
    ])
    k.tri(ul, lr, ll, roof, [
      [0, 0],
      [width, run],
      [0, run],
    ])
    sheet(k, at(v, base), at(q, base), lr, ur, yellow)
    sheet(k, at(p, base), at(u, base), ul, ll, stock)
    k.rod(...ur, ...lr, 0.068, '#c6b392', 8)
  }
  // Keep the additions behind the terrace low over Pembroke Street.
  elevation(k, site, right, left, (w, base) => {
    const lights = [-2.93, 0, 2.93].flatMap((x) => [
      opening(x, 1.209, 4.353, 6.109),
      opening(x, 1.199, 7.239, 8.715),
    ])
    masonry(k, w, base, 10.71, stock, lights)
    for (const [i, o] of lights.entries()) sash(k, o, i % 3 ? '#4d5151' : '#635d57', i % 2 === 1)
    k.box(0, 10.676, 0.065, w, 0.128, 0.239, iron)
  })
  sheet(k, at(left, shed), at(right, shed), at(c, shed), at(d, shed), '#737779')
  for (const [u, v] of [
    [c, d],
    [right, c],
    [d, left],
  ]) {
    elevation(k, site, u, v, (w, base) => masonry(k, w, base, shed, yellow))
  }
  const [x, z] = mix(a, b, 0.965)
  k.at(x, 0, z, yawOf(a, b), () => {
    for (const u of [-8.19, 0]) {
      k.box(u, 12.211, -3.064, 0.713, 1.912, 1.457, stock)
      k.box(u, 13.112, -3.064, 0.826, 0.195, 1.553, '#b39577')
      for (const v of [-3.526, -3.08, -2.645]) chimneyPot(k, u, 13.18, v)
    }
  })
  if (k.scope === 'district') {
    const level = foundationLevel(site)
    roofProfiles.set(site, (x, z) => {
      const t = depth(x, z)
      for (let i = 1; i < pitches.length; i++) {
        const [s, y] = pitches[i - 1],
          [d, h] = pitches[i]
        if (t <= d) return level + y + ((h - y) * (t - s)) / (d - s)
      }
      return level + shed
    })
  }
  return true
}

export default {
  id: 'w149032872',
  name: '14–16 Botolph Lane',
  aliases: ['Corpus Christi Hostel', '14 Botolph Lane', '15 Botolph Lane', '16 Botolph Lane'],
  view: [110.4, 166.8, 111.79, 171.895, 2.77],
  eaves: 9.152,
  roofRise: 3.399,
  mass: group,
} satisfies BuildingDetail
