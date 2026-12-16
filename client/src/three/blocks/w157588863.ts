import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { drain, iron } from './garretWindows'

// St Catharine’s Principal Court from Queen’s Lane, council appraisal p.2.
// https://greatercambridgeplanning.org/media/1535/historic-core-appraisal-2016-queens-lane-and-kings-lane.pdf#page=2
// The two short surveyed segments on either side of the West Gate meet
// at z=124.86. The west face is straight through the gate, facing Dokett.
const buff = 'portland:#e6d9bf'
const light = 'portland:#faecd4'
const weathered = 'stone:#a99780'

function pair(k: Kit, x: number, y: number, h: number, barred = false) {
  k.box(x, y, 0.054, 1.748, h + 0.212, 0.122, buff)
  k.box(x, y, 0.128, 1.503, h, 0.044, '#342f2a')
  for (const s of [-1, 1]) {
    k.box(x + s * 0.38, y, 0.153, 0.659, h - 0.083, 0.033, 'leaded:#8c8c89')
    k.box(x + s * 0.764, y, 0.128, 0.112, h + 0.072, 0.129, light)
  }
  k.box(x, y, 0.163, 0.086, h, 0.109, buff)
  if (h > 1.84) k.box(x, y + h * 0.218, 0.168, 1.483, 0.08, 0.101, buff)
  k.box(x, y - h * 0.5 - 0.069, 0.128, 1.809, 0.134, 0.282, light)
  k.box(x, y + h * 0.5 + 0.085, 0.083, 1.841, 0.174, 0.216, buff)
  if (h > 1.84) k.box(x, y + h * 0.5 + 0.184, 0.128, 1.922, 0.078, 0.284, light)
  if (barred) {
    for (let j = -4; j <= 4; j++) k.box(x + j * 0.156, y, 0.225, 0.016, h, 0.021, iron)
    for (const s of [-1, 1]) k.box(x, y + s * 0.342, 0.234, 1.51, 0.021, 0.023, iron)
  }
}

function westGate(k: Kit) {
  // Rusticated stone surround, arched dark doors and the raised classical
  // frontispiece above them. The entrance is closed to the public.
  k.box(0, 1.437, 0.161, 2.316, 2.884, 0.169, 'wood:#292220')
  for (let i = -6; i <= 6; i++) k.box(0.172 * i, 1.396, 0.254, 0.159, 2.796, 0.033, 'wood:#41322c')
  for (const s of [-1, 1]) {
    k.box(s * 0.499, 1.129, 0.277, 0.998, 0.057, 0.043, iron)
    k.box(s * 1.626, 1.786, 0.213, 1.118, 3.567, 0.43, weathered)
    for (let i = 0; i < 9; i++)
      k.box(s * 1.627, 0.193 + i * 0.398, 0.294, 1.063, 0.355, 0.531, i % 3 ? buff : light)
    k.box(s * 1.648, 0.15, 0.311, 1.193, 0.311, 0.608, weathered)
  }
  k.cyl(0, 1.952, 0.196, 1.084, 1.084, 0.187, 'wood:#302625', 24, Math.PI / 2)
  for (let i = 0; i <= 12; i++) {
    const t = ((i + 0.5) * Math.PI) / 13
    k.box(
      1.351 * Math.cos(t),
      1.95 + 1.351 * Math.sin(t),
      0.338,
      0.338,
      0.612,
      0.454,
      i === 6 ? light : buff,
      0,
      0,
      t - Math.PI / 2
    )
  }
  k.box(0, 7.432, 0.165, 4.148, 7.838, 0.38, buff)
  for (const s of [-1, 1]) {
    k.box(s * 1.641, 7.438, 0.389, 0.512, 7.312, 0.36, light)
    for (const y of [3.978, 10.808, 11.019]) k.box(s * 1.641, y, 0.425, 0.792, 0.172, 0.489, buff)
  }
  k.at(0, 0, 0.349, 0, () => {
    pair(k, 0, 5.579, 2.121)
    pair(k, 0, 9.205, 1.596)
  })
  for (const y of [3.59, 3.813, 11.202, 11.396]) k.box(0, y, 0.334, 4.604, 0.189, 0.791, y > 11 ? light : buff)
  for (const s of [-1, 1]) {
    k.box(s * 1.141, 11.912, 0.291, 2.527, 0.217, 0.871, light, 0, 0, -s * 0.391)
    k.box(s * 0.526, 7.338, 0.473, 1.194, 0.127, 0.493, buff, 0, 0, -s * 0.365)
  }
  k.tri([-2.21, 11.429, 0.479], [2.21, 11.429, 0.479], [0, 12.354, 0.479], buff)
}

export default {
  id: 'w157588863',
  name: 'St Catharine’s College · Principal Court West Range',
  view: [-89.56, 124.13, -80.77, 124.86, 4.626],
  wall: 'brick:#c69686',
  roof: 'slate:#a68271',
  eaves: 11.32,
  facade(k, { w, h, yaw, z, x }) {
    if (Math.sin(yaw) > -0.988 || x > -77) return false
    const mid = (124.86 - z) / -Math.sin(yaw)
    k.box(0, 0.21, 0.041, w, 0.437, 0.097, 'brick:#966e62')
    for (const y of [0.463, 3.551, 7.381, h - 0.232]) {
      k.box(0, y, 0.055, w, y === 3.551 ? 0.224 : 0.149, 0.158, buff)
      k.box(0, y + 0.098, 0.083, w, 0.048, 0.218, light)
    }
    for (let i = 0; i < Math.floor(w / 0.333); i++)
      k.box(-w / 2 + 0.175 + i * 0.333, h - 0.356, 0.144, 0.121, 0.226, 0.199, buff)
    k.box(0, h - 0.065, 0.152, w + 0.067, 0.157, 0.363, light)
    for (const s of [-1, 1]) {
      const width = w / 2 - mid * s
      const count = s < 0 ? 4 : 6
      const bay = (width - 2.539) / count
      for (let i = 0; i < count; i++) {
        const u = mid + s * (2.539 + (i + 0.5) * bay)
        pair(k, u, 1.807, 1.679, s > 0)
        pair(k, u, 5.431, 2.118)
        pair(k, u, 9.076, 1.596)
        if (i === 1 || i === 4) drain(k, u + (s * bay) / 2, h)
        if (i % 2 === 0) {
          k.box(u, h + 0.77, -0.521, 1.617, 1.779, 1.029, buff)
          k.box(u, h + 0.81, 0.038, 1.233, 1.273, 0.115, 'leaded:#696f74')
          for (const j of [-1, 1])
            k.box(u + j * 0.473, h + 1.853, -0.402, 1.107, 0.127, 1.181, light, 0, 0, -j * 0.352)
        }
      }
      for (let j = 0; j < 32; j++) {
        const width = j % 2 ? 0.453 : 0.693
        k.box(s * (w - width) * 0.5, 0.182 + j * 0.344, 0.079, width, 0.328, 0.168, buff)
      }
    }
    k.at(mid, 0, 0, 0, () => westGate(k))
    return true
  },
} satisfies BuildingDetail
