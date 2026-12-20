import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
import { leaded } from './garretWindows'
import { battlements, brick, dress, pointed, shade } from './queensLane'
import type { BuildingDetail, Elevation } from './types'

// Queens' College Old Court, east range of 1448, facing the Master's Lodge garden.
// Webb's Court is a different gate, at the far north of the lane.
// https://www.greatercambridgeplanning.org/media/hovnqyd5/queen-s-land-and-king-s-lane.pdf#page=1
// https://commons.wikimedia.org/wiki/File:Queen%27s_College%2C_Cambridge_%28South_Face_-_03%29.jpg
const id = 'w148215563'
const sides = [-1, 1]
const iron = '#2f302c'

function turret(k: Kit, x: number, z: number, top: number, court: boolean) {
  // The two octagons on the court side are wider. Existing footprint
  // walls already carry all four stair towers up to the main eaves.
  const r = court ? 1.62 : 1.276
  const start = court ? 8.85 : 0
  const turn = Math.PI / 8
  k.cyl(x, (start + top) / 2, z, r, r, top - start, brick, 8, 0, turn)
  for (const y of [4.98, 9.18, 12.46, top - 0.17])
    if (y > start) k.cyl(x, y, z, r + 0.086, r + 0.086, 0.142, dress, 8, 0, turn)
  for (let i = 0; i < 8; i++) {
    const yaw = (i * Math.PI) / 4
    k.at(x, 0, z, yaw, () => {
      k.box(0, top + 0.192, r * 0.82, r * 0.483, 0.426, r * 0.232, dress)
      if (!court && (i === 0 || i === (x < 0 ? 7 : 1)))
        for (const y of [6.72, 10.04, 13.38]) {
          k.box(0, y, 1.155, 0.337, 0.718, 0.082, dress)
          k.box(0, y, 1.18, 0.19, 0.548, 0.069, 'leaded:#58565a')
        }
    })
    // Dressed external angles with alternating headers on the street.
    k.at(x, 0, z, yaw + turn, () => {
      const foot = court || i === 3 || i === 4 ? 12 : i === 2 || i === 5 ? 8.74 : 0
      k.box(0, (foot + top) / 2, r - 0.038, 0.216, top - foot, 0.129, dress)
      if (!court && foot < 9)
        for (let y = foot + 0.81; y < top - 0.21; y += 1.126)
          k.box(0, y, r - 0.055, 0.426, 0.412, 0.144, 'stone:#cbb695')
    })
  }
}

function gate(k: Kit, face: Elevation) {
  // Local datum is fixed to the south range. Only the sill and the lower
  // ends of the leaves follow the higher lane between the stair turrets.
  const foot = streetThreshold(k, id, face, 0, 0.295)
  const sill = foot + 0.066
  const spring = 3.66
  const panel = '#543829'
  k.box(0, foot - 0.027, 0.121, 3.036, 0.186, 0.393, shade)
  k.box(0, (sill + spring) / 2, 0.055, 2.844, spring - sill, 0.105, panel)
  // Two-centred arch with a dark timber lining and a recessed head.
  for (let i = -6; i < 6; i++) {
    const u = i / 6,
      v = (i + 1) / 6
    const a = u * (2 - Math.abs(u)) * 1.42,
      b = v * (2 - Math.abs(v)) * 1.42
    const y = spring + 1.356 * (1 - Math.abs(u)),
      h = spring + 1.356 * (1 - Math.abs(v))
    const span = Math.hypot(b - a, h - y),
      angle = Math.atan2(h - y, b - a)
    k.tri([0, spring, 0.107], [b, h, 0.107], [a, y, 0.107], panel)
    k.box((a + b) / 2, (y + h) / 2 + 0.111, 0.119, span + 0.086, 0.369, 0.285, dress, 0, 0, angle)
    k.box((a + b) / 2, (y + h) / 2 - 0.035, 0.143, span + 0.041, 0.094, 0.134, shade, 0, 0, angle)
  }
  const height = spring - sill
  for (let i = 1; i <= 8; i++) {
    const u = i * 0.158
    const board = height + 1.356 * Math.sqrt(1 - u / 1.42) - 0.095
    for (const s of sides) k.box(s * u, sill + board / 2, 0.112, 0.018, board, 0.022, '#362922')
  }
  k.box(0, (sill + 4.91) / 2, 0.136, 0.11, 4.91 - sill, 0.082, panel)
  for (const s of sides) {
    k.box(s * 1.568, (foot + spring) / 2 + 0.056, 0.084, 0.396, spring - foot + 0.21, 0.324, dress)
    k.box(s * 1.4, sill + height / 2, 0.166, 0.098, height, 0.136, shade)
    for (const y of [sill + 0.325, 3.32]) k.box(s * 0.726, y, 0.134, 1.28, 0.101, 0.035, iron)
    k.box(s * 0.147, sill + 1.16, 0.153, 0.143, 0.27, 0.056, iron)
    // Lanterns sit within the recess between the towers.
    k.box(s * 1.756, 4.015, 0.412, 0.063, 0.098, 0.748, iron)
    k.box(s * 1.756, 4.213, 0.773, 0.241, 0.381, 0.227, 'leaded:#cbb898')
    for (const y of [4.018, 4.424]) k.box(s * 1.756, y, 0.773, 0.33, 0.061, 0.316, iron)
  }

  // Four first-return peaks flank the much lower central parapet in the
  // 2022 Environment Agency 1 m survey. Keep the party walls behind them.
  k.box(0, 11.721, -4.294, 6.07, 6.222, 8.61, brick)
  for (const s of sides) {
    turret(k, s * 3.141, 0.35, s < 0 ? 17.68 : 17.93, false)
    turret(k, s * 3.542, -8.547, 17.83, true)
    k.at(s * 2.971, 0, -3.992, (s * Math.PI) / 2, () => battlements(k, 0, 6.458, 14.943, 0))
  }
  for (const y of [5.362, 9.157, 12.465, 14.842]) k.box(0, y, 0.079, 4.81, 0.132, 0.231, dress)
  for (const y of [5.99, 10.031]) {
    pointed(k, 0, y, 2.472, 2.481, 3)
    k.box(0, y + 1.552, 0.127, 2.465, 0.092, 0.133, dress)
  }
  battlements(k, 0, 4.262, 15.1, -0.044)
}

export default {
  id,
  name: 'Queens’ College Old Gate',
  view: [-72.13, 185.73, -80.165, 178.405, 7.85],
  facade(k, face) {
    const { x, z, w, h, yaw } = face
    if (Math.sin(yaw) < 0.94 || x < -84) return false
    if (z > 176 && z < 181) {
      gate(k, face)
      return true
    }
    // Silver Street is covered by its existing photograph and returns.
    const south = z > 181
    const n = south ? 4 : 3
    const inset = south ? 1.79 : 0
    const step = (w - inset) / n
    k.box(0, 1.43, 0.046, w - 0.106, 0.113, 0.128, shade)
    k.box(0, h - 0.095, 0.054, w, 0.164, 0.153, iron)
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * step + inset / 2
      leaded(k, u, 2.727, 1.432, 1.586, 2, dress)
      pointed(k, u, 5.666, 1.56, 2.333, 2)
    }
    if (south) {
      // Keep the corner stair in front of the last Silver Street dormer
      // and behind the south photo plane, both in QueensPhoto.
      const start = -w / 2 + 0.922
      k.box(start, 6.144, -0.228, 1.494, 12.288, 0.99, brick)
      for (const y of [4.872, 9.14, 12.268]) k.box(start, y, -0.227, 1.611, 0.124, 1.114, shade)
      for (const s of sides) k.box(start + s * 0.643, 6.131, 0.27, 0.158, 12.262, 0.067, dress)
      battlements(k, start, 1.494, 12.313, 0.103)
      // A single narrower stack rises above the lane eaves.
      k.box(0.42, 10.768, -0.397, 0.692, 4.108, 0.835, brick)
      k.box(0.42, 12.86, -0.397, 0.859, 0.194, 0.968, shade)
    }
    return true
  },
} satisfies BuildingDetail
