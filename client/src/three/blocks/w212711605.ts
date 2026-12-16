import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Radcliffe Court, Market Hill / Market Street. West to east along the glass:
// Costa Coffee, Five Guys, Tortilla. White balcony grid and the two blade signs
// https://www.geograph.org.uk/photo/7393550 (Hugh Venables)
// https://www.geograph.org.uk/photo/7247233 (John Sutton)
// https://cdn.uk-restaurants.com/tortilla-cambridge/1545-albums-1.jpg
const render = 'plaster:#f4f2ed'
const frame = '#f5f3ea'
const gasket = '#555452'
const steel = 'metal:#bdbdb7'
const sides = [-1, 1]
const boards = { costa: '#771532', five: '#cd1627', tortilla: '#821e2a' }
const print = { font: 'Arial, sans-serif', weight: 900, height: 0.81, border: false, tracking: 0.025 }
type Shop = keyof typeof boards

// Letter centrelines on a 6 x 8 grid. The projecting signs carry the same
// lettering on both faces, readable from either end of Market Street.
const alphabet: Record<string, number[][]> = {
  A: [
    [0, 0, 3, 8, 6, 0],
    [1, 2.5, 5, 2.5],
  ],
  C: [[6, 6.5, 4.6, 8, 1.5, 8, 0, 6.3, 0, 1.7, 1.5, 0, 4.6, 0, 6, 1.5]],
  E: [
    [6, 8, 0, 8, 0, 0, 6, 0],
    [0, 4, 5, 4],
  ],
  F: [
    [6, 8, 0, 8, 0, 0],
    [0, 4, 5, 4],
  ],
  G: [[6, 6.5, 4.6, 8, 1.5, 8, 0, 6.3, 0, 1.7, 1.5, 0, 5, 0, 6, 1, 6, 4, 3.3, 4]],
  I: [[0, 8, 0, 0]],
  L: [[0, 8, 0, 0, 6, 0]],
  O: [[1.6, 0, 0, 1.6, 0, 6.4, 1.6, 8, 4.4, 8, 6, 6.4, 6, 1.6, 4.4, 0, 1.6, 0]],
  R: [
    [0, 0, 0, 8, 4.7, 8, 6, 6.7, 6, 5.2, 4.7, 4, 0, 4],
    [3, 4, 6, 0],
  ],
  S: [[6, 6.5, 4.8, 8, 1.3, 8, 0, 6.8, 0, 5.4, 1.2, 4.5, 5, 3.5, 6, 2.5, 6, 1.2, 4.7, 0, 1.2, 0, 0, 1.5]],
  T: [
    [0, 8, 6, 8],
    [3, 8, 3, 0],
  ],
  U: [[0, 8, 0, 1.5, 1.5, 0, 4.5, 0, 6, 1.5, 6, 8]],
  V: [[0, 8, 3, 0, 6, 8]],
  Y: [
    [0, 8, 3, 4, 6, 8],
    [3, 4, 3, 0],
  ],
}

function letters(k: Kit, word: string, w: number, h: number, y: number, z: number, weight: number) {
  const advance = (ch: string) => (ch === 'I' ? 3.8 : ch === ' ' ? 4 : 9.6)
  const unit = w / ([...word].reduce((n, ch) => n + advance(ch), 0) - 3.6)
  let x = -w / 2
  const stroke = h * weight
  for (const ch of word) {
    for (const path of alphabet[ch] ?? []) {
      for (let i = 2; i < path.length; i += 2) {
        const dx = (path[i] - path[i - 2]) * unit
        const dy = ((path[i + 1] - path[i - 1]) * h) / 8
        k.box(
          x + path[i - 2] * unit + dx / 2,
          y + (path[i - 1] / 8 - 0.5) * h + dy / 2,
          z,
          Math.hypot(dx, dy) + stroke * 0.72,
          stroke,
          stroke * 0.75,
          '!#fff8e7',
          0,
          0,
          Math.atan2(dy, dx)
        )
      }
    }
    x += advance(ch) * unit
  }
}

function fascia(k: Kit, shop: Shop, w: number) {
  const width = shop === 'costa' ? 4.82 : shop === 'five' ? 3.07 : 3.69
  k.box(0, 3.37, 0.091, w, 0.94, 0.216, '#c8c3b8')
  for (const y of [3.02, 3.749]) k.box(0, y, 0.28, w, 0.197, 0.61, render)
  k.box(0, 3.38, 0.399, width, 0.687, 0.395, boards[shop])
  if (shop === 'costa') letters(k, 'COSTA COFFEE', 4.48, 0.402, 3.375, 0.623, 0.187)
  if (shop === 'five') letters(k, 'FIVE GUYS', 2.76, 0.352, 3.374, 0.625, 0.244)
  if (shop === 'tortilla') {
    letters(k, 'TORTILLA', 2.13, 0.308, 3.472, 0.616, 0.182)
    k.sign(
      0,
      3.173,
      0.601,
      2.91,
      0.173,
      'REAL CALIFORNIA BURRITOS & TACOS',
      boards.tortilla,
      '#fff8ea',
      0,
      print
    )
  }
  if (shop === 'costa') return
  const five = shop === 'five'
  const x = w / 2 - 0.208
  const y = five ? 2.54 : 3.376
  const span = five ? 0.72 : 0.91
  for (const dy of [-0.186, 0.186]) k.box(x, y + dy, 0.438, 0.058, 0.054, 0.584, steel)
  k.box(x, y, 0.728 + span / 2, 0.148, 0.625, span, boards[shop])
  for (const side of sides)
    k.at(x + side * 0.077, y, 0.728 + span / 2, (side * Math.PI) / 2, () => {
      if (five) {
        letters(k, 'FIVE', 0.478, 0.151, 0.116, 0.009, 0.248)
        letters(k, 'GUYS', 0.561, 0.151, -0.116, 0.009, 0.248)
      } else {
        letters(k, 'TORTILLA', 0.732, 0.115, 0.128, 0.004, 0.171)
        k.sign(0, -0.092, 0.004, 0.808, 0.223, 'BURRITOS', boards.tortilla, '#ffc54d', 0, print)
        for (const dy of [-0.219, 0.025]) k.box(0, dy, 0.004, 0.767, 0.009, 0.007, '!#f5ae34')
      }
    })
}

// Shallow counters behind the fixed lights. The cups, pendants and bar
// stools sit within the reveals so their silhouettes move against the room.
function counter(k: Kit, shop: Shop, x: number, w: number) {
  const coffee = shop === 'costa'
  const seat = coffee ? '#553331' : shop === 'five' ? '#b52a24' : '#d48935'
  const top = coffee ? 0.754 : 1.003
  k.box(x, top, 0.135, w - 0.08, 0.062, 0.109, coffee ? '#824d31' : '#b97946')
  for (const side of sides) {
    const u = x + side * w * 0.221
    k.box(u, top - 0.258, 0.174, 0.392, 0.072, 0.096, seat)
    for (const dx of [-0.146, 0.146])
      k.box(u + dx, top / 2, 0.18, 0.029, top - 0.44, 0.042, gasket, 0, 0, dx * 0.65)
    k.box(u, 1.984, 0.124, 0.012, 0.396, 0.013, '#3b3029')
    k.cyl(u, 1.783, 0.13, 0.042, 0.091, 0.108, coffee ? '#9f6b4f' : '#434442')
    k.ball(u, 1.718, 0.132, 0.056, 0.036, 0.046, '!#ffcd88')
  }
  const cupX = x + w * 0.108
  k.cyl(cupX, top + 0.114, 0.155, 0.054, 0.042, 0.167, coffee ? boards.costa : frame)
  k.cyl(cupX, top + 0.2, 0.155, 0.056, 0.056, 0.014, coffee ? frame : seat)
  if (!coffee) k.box(cupX, top + 0.25, 0.155, 0.009, 0.096, 0.009, frame, 0, 0, -0.11)
}

function restaurant(k: Kit, shop: Shop, w: number) {
  fascia(k, shop, w)
  const half = w / 2
  const door = 0.957
  k.box(0, 1.46, 0.049, w, 2.934, 0.068, shop === 'costa' ? 'cafeWindow:#b1a597' : 'restaurantWindow:#d3c3b5')
  k.box(0, 2.568, 0.102, w, 0.728, 0.033, 'glass:#495353')
  k.box(0, 0.048, 0.138, w, 0.096, 0.333, 'stone:#777672')
  k.box(0, 0.118, 0.188, w, 0.08, 0.211, steel)
  k.box(0, 2.219, 0.19, w, 0.168, 0.228, frame)
  k.box(0, 2.91, 0.165, w, 0.085, 0.217, frame)
  for (const side of sides) {
    const lightWidth = half - door
    const x = (side * (half + door)) / 2
    counter(k, shop, x, lightWidth)
    k.box(x, 0.21, 0.194, lightWidth, 0.171, 0.21, frame)
    for (const dx of [door, half - 0.056]) {
      k.box(side * dx, 1.47, 0.178, 0.124, 2.888, 0.16, gasket)
      k.box(side * dx, 1.47, 0.231, 0.101, 2.887, 0.124, frame)
    }
    for (const dx of [0.045, door - 0.106]) k.box(side * dx, 1.124, 0.216, 0.07, 2.123, 0.104, frame)
    for (const y of [0.18, 2.095]) k.box((side * door) / 2, y, 0.213, door, 0.095, 0.122, frame)
    for (const y of [0.863, 1.481]) k.box(side * 0.162, y, 0.316, 0.037, 0.037, 0.168, steel)
    k.rod(side * 0.162, 0.803, 0.389, side * 0.162, 1.54, 0.389, 0.02, steel)
    if (shop === 'five') {
      k.box(x, 0.431, 0.216, lightWidth, 0.15, 0.012, frame)
      for (let i = 0; i < 18; i++)
        k.box(
          x + ((i - 8.5) * lightWidth) / 18,
          0.394 + (i % 2) * 0.075,
          0.235,
          lightWidth / 18,
          0.075,
          0.015,
          '#d52b2a'
        )
    }
  }
  // Trading hours on the hinged leaf.
  k.box(0.636, 1.381, 0.225, 0.311, 0.406, 0.022, boards[shop])
  for (let j = 0; j < 7; j++)
    k.box(0.632, 1.514 - j * 0.046, 0.239, j % 3 ? 0.231 : 0.143, j ? 0.012 : 0.029, 0.009, frame)
}

function upper(k: Kit, w: number, h: number, bays: number, five: boolean) {
  const step = w / bays
  k.box(0, 5.187, 0.04, w, 2.71, 0.123, 'glass:#7f8a98')
  k.box(0, 6.402, 0.112, w, 0.24, 0.052, gasket)
  for (let i = 0; i < 6; i++) k.box(0, 6.302 + i * 0.036, 0.15, w, 0.021, 0.046, steel)
  for (const y of [3.92, 6.613, 9.632, h - 0.172]) {
    const depth = y < 4 ? 0.54 : 1.324
    k.box(0, y, depth / 2 - 0.056, w, y < 4 ? 0.147 : 0.32, depth, render)
  }
  k.box(0, h, 0.621, w, 0.054, 1.356, 'metal:#a0a09d')
  for (let i = 0; i <= bays; i++) {
    const x = (i - bays / 2) * step
    const post = x + (i === 0 ? 0.082 : i === bays ? -0.082 : 0)
    k.box(post, 5.18, 0.184, 0.165, 2.575, 0.291, frame)
    k.box(post, (6.59 + h) / 2, 0.612, 0.165, h - 6.59, 1.282, render)
    if (i === bays) continue
    const u = x + step / 2
    for (const side of sides) k.box(u + side * step * 0.358, 5.127, 0.136, 0.068, 2.324, 0.089, frame)
    for (const y of [8.101, 11.143]) {
      k.box(u, y, 0.086, step - 0.2, 2.83, 0.167, 'glass:#53636b')
      k.box(u, y, 0.204, 0.083, 2.83, 0.087, frame)
      const solid = five && y > 10 && i < 3
      const rail = y - (solid ? 0.512 : 1.064)
      k.box(u, rail, 1.155, step - 0.155, solid ? 1.961 : 0.774, 0.138, solid ? render : 'glass:#96a9a7')
      k.box(u, solid ? y + 0.526 : y - 0.682, 1.15, step - 0.134, 0.144, 0.224, render)
      if (!solid) k.box(u, rail, 1.181, 0.119, 0.757, 0.16, frame)
    }
  }
  if (five) {
    // First-floor burger poster facing the square, behind the frame.
    const x = w / 2 - step / 2
    k.box(x, 5.201, 0.142, 1.342, 1.795, 0.029, '#942532')
    k.sign(x, 5.852, 0.162, 1.294, 0.321, 'FIVE GUYS', '#942532', '#fff8ea', 0, print)
    k.ball(x, 5.371, 0.182, 0.46, 0.17, 0.048, '#e5a74d')
    for (const [j, color] of ['#72a044', '#bc4727', '#f1b638', '#60392b', '#c88643'].entries())
      k.box(x, 5.218 - j * 0.085, 0.193, j === 0 ? 0.986 : 0.893, 0.089, 0.065, color)
    k.box(x, 4.592, 0.162, 0.645, 0.065, 0.024, '#f4e3ca')
  }
}

export default {
  id: 'w212711605',
  name: 'Radcliffe Court, Market Street',
  view: [134.57, -204.98, 125.03, -206.13, 3.38],
  wall: render,
  roof: 'slate:#a4a6a3',
  eaves: 12.95,
  shell: (building) => ({ ...building, tags: { ...building.tags, 'roof:shape': 'flat' } }),
  facade(k, { x, z, w, h, yaw }) {
    // Retain the short setback between the two frontages in the OSM plan.
    if (Math.cos(yaw) < 0.85 || z < -209 || z > -199) return false
    if (x < 125 && w > 12) {
      upper(k, w, h, 4, true)
      k.at(-w / 4, 0, 0, 0, () => restaurant(k, 'costa', w / 2))
      k.at(w / 4, 0, 0, 0, () => restaurant(k, 'five', w / 2))
      return true
    }
    if (x > 125 && w > 6 && w < 7) {
      upper(k, w, h, 2, false)
      restaurant(k, 'tortilla', w)
      return true
    }
    return false
  },
} satisfies BuildingDetail
