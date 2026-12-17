import type { Kit } from '../kit'
import { glazing, oak, roundWindow, satin, soldierBand, stock } from '../regional/eddington'
import { forecourt, near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The west wing is reception and offices, the geometric windows belong
// to the four classrooms to the north and east. See MUMA's room key and
// the section through reception (2018), and the brickwork detail photos.
// https://www.gooood.cn/the-community-centre-and-nursery-of-university-of-cambridge-by-muma.htm
// https://www.brick.org.uk/brick-bulletin/storeys-field
// https://architecturetoday.co.uk/storeys-fields-forever/
function triangle(k: Kit, x: number) {
  k.tri([x - 1.124, 0.247, 0.031], [x + 1.124, 0.247, 0.031], [x, 2.485, 0.031], 'stock:#ceba99')
  k.tri([x - 0.867, 0.413, 0.072], [x + 0.867, 0.413, 0.072], [x, 2.124, 0.072], satin)
  k.tri([x - 0.688, 0.524, 0.102], [x + 0.688, 0.524, 0.102], [x, 1.879, 0.102], 'glass:#4c6366')
  for (const s of [-1, 1]) k.box(x + s * 0.426, 1.233, 0.098, 0.059, 1.92, 0.094, satin, 0, 0, s * 0.46)
  k.box(x, 0.394, 0.102, 1.752, 0.076, 0.179, satin)
}

// Each classroom has two asymmetrical, cedar-shingled rooflights sloping
// towards a shared valley. The high caps sit at the outer ends of the room.
function lantern(k: Kit, x: number, h: number, s: number) {
  const offset = x + 3 * s
  const cap = offset + s * 1.57
  const t = h + 2.16
  const rim = (a: number, y: number, u: number, d: number): [number, number, number][] => [
    [a - u, y, -4.78 + d],
    [a + u, y, -4.78 + d],
    [a + u, y, -4.78 - d],
    [a - u, y, -4.78 - d],
  ]
  const lower = rim(offset, h - 0.02, 2.957, 3.84)
  const upper = rim(cap, t, 1.347, 1.342)
  for (const [i, a] of lower.entries()) {
    const j = (i + 1) % 4
    k.tri(a, lower[j], upper[j], 'slate:#bb9377')
    k.tri(a, upper[j], upper[i], 'slate:#bb9377')
  }
  k.box(cap, t, -4.78, 2.744, 0.1, 2.728, satin)
  k.box(cap, t + 0.12, -4.78, 2.47, 0.18, 2.51, 'glass:#8fa29c', 0, 0, 0.052 * s)
}

function classroom(k: Kit, x: number, h: number, direction: number) {
  triangle(k, x - direction * 2.12)
  roundWindow(k, x, 1.246, 0.838)
  glazing(k, x + direction * 2.12, 1.246, 1.694, 1.694, 1)
  for (const s of [-1, 1]) lantern(k, x, h, s)
}

function avenue(k: Kit, w: number) {
  const left = -w / 2
  // Glazed lobby and its stepped brick return beside the pram store.
  const lobby = left + 6.57
  glazing(k, lobby, 1.714, 4.18, 3.47, 4)
  k.box(lobby, 2.588, 0.176, 4.103, 0.091, 0.062, satin)
  k.box(lobby, 3.569, 0.391, 4.62, 0.241, 0.857, stock)
  for (const s of [-1, 1]) {
    k.cyl(lobby + s * 0.103, 1.086, 0.221, 0.023, 0.023, 0.74, satin, 8)
    k.box(lobby + s * 0.524, 1.027, 0.178, 1.02, 0.05, 0.056, satin)
    for (let i = 0; i < 5; i++)
      k.box(lobby + s * (2.144 + i * 0.147), 1.735, 0.079 + i * 0.026, 0.167, 3.476, 0.209, stock)
  }
  // Staff rooms look west through a continuous screen.
  for (const [x, width, panes] of [
    [10.55, 2.6, 2],
    [13.32, 2.58, 2],
    [17.49, 5.321, 4],
    [23.07, 5.41, 4],
  ]) {
    glazing(k, left + x, 2.057, width, 2.721, panes)
    k.box(left + x, 2.742, 0.175, width, 0.068, 0.056, satin)
  }
  for (let i = 0; i <= 56; i++)
    k.box(left + 9.18 + i * 0.299, 2.082, 0.213, 0.079, 2.811, 0.142, 'stock:#dbc7aa', 0, -0.35)
  k.box(left + 17.53, 0.654, 0.14, 16.95, 0.087, 0.293, 'portland:#d0c8b8')
  roundWindow(k, left + 32.64, 1.87, 0.371)
  const door = left + 38.92
  k.box(door, 1.721, 0.024, 2.712, 3.472, 0.11, '#4e3429')
  for (let i = -8; i <= 8; i++) {
    k.box(door + 0.135 * i, 1.166, 0.091, 0.128, 2.37, 0.078, oak)
    k.box(door + 0.135 * i, 2.912, 0.1, 0.086, 1.078, 0.133, '#84583b')
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const height = 0.974 + 0.16 * i
      k.box(left + 32.64 + s * (1.62 + 0.27 * i), 3.443 - height / 2, 0.072, 0.145, height, 0.162, stock)
    }
    k.box(left + 32.64 + s * 2.314, 0.387, 0.137, 4.58, 0.198, 0.301, 'portland:#d4cabc')
  }
  forecourt(k, left, -left, 3.84)
}

const model: BuildingDetail = {
  id: 'w501347155',
  name: 'Eddington Nursery',
  view: [-1976, -1721, -1966, -1703.5, 2.6],
  wall: stock,
  roof: 'metal:#9b9689',
  roofRise: 0,
  eaves: 5.28,
  facade(k, { a, w, h }) {
    if (near(a, -1992.9, -1664.4) || near(a, -1951.5, -1657)) return true
    soldierBand(k, w, h)
    if (near(a, -1987.5, -1706.2)) avenue(k, w)
    else if (near(a, -1941.7, -1700.4)) {
      classroom(k, -9.03, h, -1)
      classroom(k, 9.03, h, 1)
      for (const s of [-1, 1]) triangle(k, s * 1.147)
      // The ochre path turns the corner from reception and runs between
      // the classroom windows and the planting on the school side.
      const y = -0.035,
        finish = 'aggregate:#cf996d'
      k.tri([-28.55, y, -0.04], [-28.55, y, 4.14], [31.6, y, 4.14], finish)
      k.tri([-28.55, y, -0.04], [31.6, y, 4.14], [31.6, y, -0.04], finish)
      for (const s of [-1, 1]) k.box(s * 14.18, 2.056, 0.056, 0.149, 4.18, 0.129, satin)
    } else if (near(a, -1938.1, -1666.8)) {
      classroom(k, 6.01, h, 1)
      // South classroom continues behind the projecting sleep room.
      for (const s of [-1, 1]) lantern(k, -12.04, h, s)
      triangle(k, -9.33)
      roundWindow(k, -5.98, 1.234, 0.53)
    } else if (near(a, -1932.9, -1659.1)) {
      for (let i = -3; i <= 3; i++)
        for (let j = 0; j < 3; j++) roundWindow(k, i * 0.882, 0.709 + 0.941 * j + (i % 2) * 0.235, 0.204)
    } else if (near(a, -1931.5, -1701.1) || near(a, -1932.7, -1691.1)) glazing(k, 0, 1.72, w - 1.09, 3.43, 6)
    else if (w > 28) {
      // Covered play cloister inside the courtyard. Keep the column line
      // on the surveyed boundary and the garden free of added obstacles.
      glazing(k, 0, 1.629, w - 1.226, 3.292, 15)
      k.box(0, 3.28, 0.393, w, 0.315, 0.966, satin)
      for (let i = 0; i <= 5; i++) k.cyl(w * (i / 5 - 0.5), 1.531, 0.218, 0.094, 0.094, 3.2, satin, 10)
    }
    return true
  },
}
export default model
