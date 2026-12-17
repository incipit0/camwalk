import type { Kit } from '../kit'
import { aluminium, charcoal, wayfinding } from '../regional/junction'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// J2's larch has weathered considerably since the 2005 opening. The 2025
// venue guide shows the projecting box offices and three banks of top lights.
// https://www.cambridge2000.com/cambridge2000/html/2005/P31317292.html
// https://www.junction.co.uk/wp-content/uploads/2025/10/Snow-White-School-Pack-2025.pdf#page=5
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7646198.jpg
const steel = 'metal:#657580',
  pane = 'glass:#344854',
  dark = '#242b30'
const larch = ['#706259', '#605950', '#675c52', '#806959', '#70645a', '#554f4a', '#706056']

function boards(k: Kit, w: number, h: number) {
  const n = Math.round(w / 0.195)
  for (let i = 0; i < n; i++) {
    const colour = larch[(i * 5 + Math.floor(i / 3)) % larch.length]
    k.box(((i + 0.5 - n / 2) * w) / n, h / 2, 0.017, w / n - 0.018, h, 0.076, colour)
  }
  k.box(0, 0.224, 0.046, w, 0.497, 0.151, 'stone:#a99f93')
  for (const y of [4.21, h]) k.box(0, y, 0.062, w, 0.088, 0.167, aluminium)
}

function porch(k: Kit, x: number, w: number, depth: number) {
  // A glazed poster case on the end, doors in both returns. These two
  // low bays occupy the small spurs of the original collision polygon.
  k.at(x, 0, 0, 0, () => {
    k.box(0, 1.625, depth / 2, w, 3.28, depth, steel)
    k.box(0, 3.27, depth / 2, w + 0.16, 0.162, depth + 0.21, aluminium)
    k.box(0, 1.46, depth + 0.025, w - 0.167, 2.83, 0.097, pane)
    for (const y of [0.39, 2.24, 2.88]) k.box(0, y, depth + 0.09, w, 0.082, 0.113, steel)
    k.sign(0, 1.28, depth + 0.088, 1.38, 0.95, 'J2', 'transparent', '#e4e6db', 0, {
      ...wayfinding,
      weight: 900,
      height: 1.2,
    })
    k.sign(0, 2.55, depth + 0.088, 1.68, 0.322, 'BOX OFFICE', dark, '#fff8e1', 0, wayfinding)
    for (const s of [-1, 1])
      k.at((s * w) / 2, 0, depth / 2, (s * Math.PI) / 2, () => {
        k.box(0, 1.34, 0.04, depth - 0.12, 2.71, 0.099, charcoal)
        for (const j of [-1, 1]) {
          k.box(j * 0.461, 1.304, 0.093, 0.902, 2.618, 0.072, steel)
          k.box(j * 0.51, 1.56, 0.14, 0.149, 1.18, 0.041, pane)
          k.box(j * 0.107, 1.29, 0.159, 0.035, 1.96, 0.065, aluminium)
        }
        k.sign(-0.73, 1.48, 0.147, 1.88, 0.277, 'ENTRANCE', 'transparent', '#f6f2e5', 0, {
          ...wayfinding,
          vertical: true,
        })
      })
  })
}

function foyer(k: Kit) {
  k.box(0, 3.94, 0.076, 8.31, 7.865, 0.059, 'glass:#314958')
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.38
    k.box(x, 3.93, 0.174, i % 2 === 0 ? 0.221 : 0.087, 7.92, 0.283, steel)
    if (i === 3) continue
    k.box(x + 0.69, 7.16, 0.33, 1.265, 1.063, 0.117, steel, -0.29)
    k.box(x + 0.69, 7.16, 0.384, 1.166, 0.946, 0.118, pane, -0.29)
  }
  for (const y of [0.526, 1.91, 3.04, 4.19, 5.37, 6.57, 7.83]) k.box(0, y, 0.147, 8.32, 0.091, 0.18, steel)
  for (const x of [-2.76, 0, 2.76]) {
    k.sign(x, 2.68, 0.263, 2.39, 0.475, 'CAMBRIDGE', 'transparent', '#b2c5c8', 0, wayfinding)
    k.sign(x, 2.23, 0.263, 2.39, 0.475, 'JUNCTION', 'transparent', '#b2c5c8', 0, wayfinding)
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = side * (5.7 + j * 2.84)
      k.box(x, 5.79, 0.114, 1.103, 1.16, 0.122, '#a59988')
      k.box(x, 5.81, 0.169, 0.865, 0.943, 0.13, charcoal)
      k.box(x, 5.82, 0.22, 0.718, 0.647, 0.09, pane)
      k.box(x, 6.389, 0.189, 1.226, 0.082, 0.33, aluminium)
    }
    const mid = side * 9.441
    k.box(mid, 1.03, 0.117, 5.08, 0.823, 0.154, steel)
    k.box(mid, 1.03, 0.191, 4.88, 0.6, 0.091, pane)
    for (const i of [-1, 0, 1]) k.box(mid + i * 1.23, 1.02, 0.231, 0.049, 0.724, 0.11, charcoal)
    for (let j = 0; j < 4; j++) {
      const x = mid + (j - 1.5) * 1.202
      k.box(x, 2.322, 0.146, 0.987, 1.343, 0.119, aluminium)
      k.box(x, 2.322, 0.212, 0.881, 1.243, 0.034, j === 0 ? '#394361' : '#763f54')
      k.cyl(x, 2.431, 0.238, 0.322, 0.322, 0.014, '#d8baa8', 15, Math.PI / 2)
      for (const y of [1.91, 1.978]) k.box(x, y, 0.239, 0.66, 0.028, 0.027, '#f2e6d1')
    }
    k.ball(side * 11.998, 3.004, 0.19, 0.16, 0.16, 0.13, '!#e9e1cc')
  }
  porch(k, -4.955, 2.178, 2.335)
  porch(k, 5.337, 2.88, 2.193)
}

function theatre(k: Kit) {
  // Set the high dark auditorium back inside the two-storey foyer.
  k.at(1260.7, 7.79, 1475.94, -0.007, () => {
    k.box(0, 2.78, 0, 21.68, 5.63, 23.28, '#3d3935')
    for (let i = 0; i < 4; i++) {
      const w = i % 2 ? 23.28 : 21.68
      const depth = i % 2 ? 21.68 : 23.28
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        for (let j = 0; j < 31; j++)
          k.box(0, 0.092 + j * 0.181, depth / 2 + 0.025, w, 0.12, 0.139, j % 3 ? '#564d45' : '#4f4640')
        for (let j = -3; j <= 3; j++) k.box((j * w) / 6, 2.788, depth / 2 + 0.109, 0.071, 5.624, 0.093, steel)
        k.box(0, 5.633, depth / 2, w + 0.21, 0.083, 0.253, steel)
      })
    }
    k.sign(8.61, 2.74, 11.81, 4.67, 5.854, '2', 'transparent', '#cc673f', 0, {
      ...wayfinding,
      height: 1.32,
      weight: 900,
    })
    k.box(-6.88, 3.17, 11.824, 3.799, 2.12, 0.078, dark)
    for (const y of [2.11, 4.23])
      k.tri([-8.78, y, 11.867], [-5.0, y, 11.867], [-6.9, y + (y < 3 ? -0.895 : 0.895), 11.867], dark)
    k.sign(-6.88, 3.57, 11.883, 3.595, 0.671, 'CAMBRIDGE', 'transparent', '#f3f3ee', 0, wayfinding)
    k.sign(-6.88, 2.941, 11.883, 3.595, 0.674, 'JUNCTION', 'transparent', '#f3f3ee', 0, wayfinding)
  })
}

function musicHall(k: Kit, w: number) {
  // Recess the wall of the old music venue. The colonnade stays inside
  // the mapped front edge, clear of the through path from Clifton Way.
  k.box(0, 3.894, 0.031, w, 7.86, 0.11, 'plaster:#e0d9cb')
  k.box(0, 1.586, 0.082, w, 3.222, 0.123, dark)
  k.box(0, 5.586, 0.983, w, 0.195, 2.146, charcoal)
  for (let i = 0; i <= 8; i++) {
    const x = ((i - 4) * (w - 0.4)) / 8
    k.box(x, 2.765, 1.95, 0.239, 5.578, 0.281, steel)
    k.box(x, 5.469, 1.012, 0.178, 0.231, 2.168, steel)
    if (i === 8) continue
    const door = x + (w - 0.4) / 16
    k.box(door, 1.344, 0.169, 2.887, 2.72, 0.147, 'metal:#38424a')
    for (const s of [-1, 1]) {
      k.box(door + s * 0.665, 1.33, 0.255, 1.29, 2.674, 0.08, steel)
      k.box(door + s * 0.664, 1.56, 0.309, 0.34, 1.063, 0.042, pane)
      k.box(door + s * 0.121, 1.205, 0.352, 0.037, 0.881, 0.113, aluminium)
    }
    k.box(door, 4.56, 0.131, 1.032, 0.77, 0.128, charcoal)
  }
  k.box(0, 5.526, 2.084, w, 0.29, 0.173, steel)
  for (let j = 0; j < 11; j++) k.box(0, 5.744 + j * 0.199, 2.07 - j * 0.2, w, 0.099, 0.207, 'metal:#73645a')
  k.box(-w / 2 + 6.931, 3.91, 0.227, 12.7, 1.398, 0.207, '#262c32')
  k.sign(
    -w / 2 + 6.931,
    3.91,
    0.342,
    11.9,
    1.072,
    'CAMBRIDGE JUNCTION   J1',
    'transparent',
    '#f1ece2',
    0,
    wayfinding
  )
}

const model: BuildingDetail = {
  id: 'w28629451',
  name: 'Cambridge Junction',
  aliases: ['The Junction', 'Junction J1', 'Junction J2'],
  view: [1280, 1492.8, 1284.7, 1489.1, 2.6],
  eaves: 7.82,
  roofRise: 0,
  roof: 'metal:#6c6862',
  wall: 'metal:#787b7d',
  shell(b) {
    // The entrance boxes and silver studio have lower roofs. The narrow
    // link between venues is only 1.8 m deep at its western end.
    return {
      ...b,
      points: [
        [1247, 1491.34],
        [1273.4, 1491.6],
        [1273.4, 1488.9],
        [1284.4, 1489.1],
        [1284.48, 1487],
        [1318, 1487.6],
        ...b.points.slice(11, 17),
      ],
    }
  },
  facade(k, { a, w, h }) {
    if (near(a, 1247, 1491.34)) {
      boards(k, w, h)
      foyer(k)
    } else if (w > 30 && near(a, 1284.48, 1487)) musicHall(k, w)
    else if (near(a, 1273.4, 1488.9)) {
      k.box(0, 3.84, 0.032, w, 7.78, 0.117, 'plaster:#dedbd2')
      k.box(0, 1.68, 0.086, w, 3.44, 0.148, charcoal)
      for (const x of [-3.63, 0, 3.63]) {
        k.box(x, 1.423, 0.15, 3.169, 2.898, 0.154, pane)
        for (const s of [-1, 1]) {
          k.box(x + s * 1.546, 1.485, 0.236, 0.103, 2.965, 0.111, steel)
          k.box(x + s * 0.115, 1.251, 0.277, 0.046, 1.12, 0.078, aluminium)
        }
        k.box(x, 1.485, 0.236, 0.09, 2.965, 0.111, steel)
      }
      k.box(0, 3.54, 0.459, w, 0.219, 1.112, steel)
      k.sign(0, 3.114, 0.236, 9.34, 0.524, 'CAMBRIDGE JUNCTION', 'transparent', '#f8f5e9', 0, wayfinding)
    } else if (a[0] <= 1273.6 && w > 5) boards(k, w, h)
    else {
      k.box(0, 0.29, 0.043, w, 0.692, 0.153, 'stone:#8b847d')
      k.box(0, h, 0.063, w, 0.154, 0.209, aluminium)
      if (w > 12) for (const x of [-0.32, 0.32]) k.box(w * x, 1.24, 0.019, 2.575, 2.58, 0.117, charcoal)
    }
    return true
  },
  extra(k) {
    theatre(k)
    k.at(1240.43, 0, 1484.008, -0.021, () => {
      k.box(0, 2.724, 0, 13.18, 5.55, 14.667, 'metal:#969796')
      for (let i = -24; i <= 24; i++) k.box(i * 0.264, 2.739, 7.343, 0.044, 5.51, 0.052, 'metal:#a4a6a5')
      k.sign(-3.459, 2.829, 7.388, 5.143, 5.711, '4', 'transparent', '#83babe', 0, {
        ...wayfinding,
        height: 1.297,
        weight: 900,
      })
      k.box(5.098, 1.419, 7.361, 2.345, 2.885, 0.123, steel)
      k.box(5.098, 2.867, 7.444, 2.58, 0.16, 0.287, charcoal)
    })
  },
}
export default model
