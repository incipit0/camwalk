import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// 16 Market Street between Radcliffe Court and the former WHSmith.
// https://ratings.food.gov.uk/business/1720685
// https://www.greatercambridgeplanning.org/media/uezg0gez/st-mary-s-street-market-street.pdf#page=5
// The former Chopstix frontage shows the painted brick, two sash windows
// and paired recessed panels. Upper sash heights estimated from the survey.
// https://www.geograph.org.uk/photo/7393550 (Hugh Venables)
const brick = 'stock:#fffaf1'
const paint = '#f6f0e6'
const cream = '#ffebad'
const pink = '#efb9ce'
const oak = '#bd854d'
const black = '#25232a'
const gold = '#9c682c'
const sides = [-1, 1]
const print = { font: 'Arial, sans-serif', border: false, height: 0.91 }

function upper(k: Kit, w: number, h: number) {
  for (const side of sides) {
    const x = side * w * 0.224
    for (const [base, height] of [
      [4.4, 2.08],
      [7.53, 1.87],
      [10.43, 1.56],
    ]) {
      const y = base + height / 2
      k.box(x, y, 0.022, 1.37, height + 0.09, 0.065, '#6a6055')
      k.box(x, y, 0.071, 1.24, height, 0.047, 'glass:#76848a')
      for (const edge of sides) {
        k.box(x + edge * 0.617, y, 0.119, 0.073, height, 0.082, paint)
        k.box(x, y + edge * (height / 2 - 0.036), 0.117, 1.24, 0.078, 0.073, paint)
      }
      k.box(x, y, 0.117, 0.032, height, 0.042, paint)
      k.box(x, y, 0.139, 1.26, 0.084, 0.081, paint)
      k.box(x, base - 0.09, 0.102, 1.58, 0.104, 0.254, '#d5ccba')
      k.box(x, base + height + 0.137, 0.028, 1.51, 0.192, 0.119, brick)
    }
  }
  k.box(0, h - 0.56, 0.044, w, 0.116, 0.23, paint)
  k.box(0, h, -0.029, w, 0.153, 0.393, '#c0b7a5')
  const pipe = -w / 2 + 0.081
  k.cyl(pipe, (h + 3.76) / 2, 0.076, 0.054, 0.054, h - 3.76, '#48484a')
  for (const y of [4.22, 7.28, 10.33, h - 0.55]) k.box(pipe, y, 0.075, 0.149, 0.074, 0.167, '#514c48')
}

// The Cambridge entrance photo cuts off above the fanlights. Approximate
// the fascia with Héfaure's gold wordmark and circular emblem at Wood Green.
// https://hefaure.uk/wood-green/
function fascia(k: Kit, w: number) {
  const face = '#fff2ea'
  k.box(0, 3.241, 0.18, w, 0.97, 0.38, pink)
  k.box(0, 3.25, 0.373, w - 0.21, 0.852, 0.086, face)
  k.box(0, 3.76, 0.214, w, 0.089, 0.473, '#796e67')
  k.sign(0, 3.32, 0.424, 2.242, 0.616, 'Héfaure', face, gold, 0, print)
  k.sign(1.903, 2.995, 0.424, 1.528, 0.19, 'Soufflé & Bubble Tea', face, gold, 0, { ...print, weight: 500 })
  k.cyl(-1.933, 3.25, 0.433, 0.309, 0.309, 0.036, gold, 32, Math.PI / 2)
  k.cyl(-1.933, 3.25, 0.453, 0.281, 0.281, 0.019, face, 32, Math.PI / 2)
  for (const [x, y, length] of [
    [-0.133, 0.13, 0.255],
    [-0.021, 0.049, 0.251],
    [0.08, -0.098, 0.18],
  ]) {
    const u = x - 1.933
    const v = y + 3.25
    k.box(u, v, 0.471, 0.033, length, 0.022, gold, 0, 0, -0.62)
    k.ball(u + 0.058, v + length * 0.417, 0.47, 0.067, 0.048, 0.017, gold)
    k.ball(u + 0.058, v + length * 0.417 - 0.013, 0.481, 0.038, 0.029, 0.012, face)
  }
}

// Cambridge entrance and counter, January 2026. Compress the room into
// the depth of the window recess, keeping the stools left of the entrance.
// https://desktop.sociability.app/venuedetails/hefaure-cambridge-market-passage-cambridge
function interior(k: Kit, w: number) {
  k.box(0, 1.213, 0.031, w, 2.426, 0.087, 'cafeWindow:#efe0c9')
  k.box(-1.664, 1.019, 0.159, 2.045, 0.066, 0.158, oak)
  for (const x of [-2.244, -1.57, -0.889]) {
    k.box(x, 0.746, 0.173, 0.354, 0.061, 0.131, oak)
    k.box(x, 0.944, 0.219, 0.342, 0.072, 0.041, oak)
    for (const side of sides) k.box(x + side * 0.166, 0.491, 0.21, 0.035, 0.963, 0.041, oak, 0, 0, side * 0.043)
  }
  for (let i = 0; i < 18; i++) {
    const x = -2.574 + i * 0.108
    const y = 1.668 + Math.sin(i * 0.493) * 0.132
    k.ball(x, y, 0.139, 0.107, 0.171, 0.055, i % 2 ? '#35643a' : '#487d38')
    k.ball(x, y + 0.161, 0.135, 0.041, 0.019, 0.015, '!#77ebed')
  }
  k.box(1.53, 0.528, 0.124, 2.262, 0.936, 0.088, '#e8cda2')
  k.box(1.53, 1.023, 0.154, 2.29, 0.058, 0.154, oak)
  k.box(1.53, 0.082, 0.175, 2.247, 0.039, 0.051, '!#ffdc9d')
  k.box(1.53, 1.378, 0.157, 2.285, 0.024, 0.166, 'metal:#c8c5b7')
  for (const x of [0.406, 1.552, 2.654]) k.box(x, 1.21, 0.226, 0.026, 0.32, 0.024, 'metal:#c8c5b7')
  for (let i = 0; i < 8; i++) {
    const x = 0.564 + i * 0.273
    const topping = ['#71422a', '#c34748', '#92b050', '#dda037'][i % 4]
    k.box(x, 1.071, 0.147, 0.219, 0.036, 0.116, paint)
    k.ball(x, 1.138, 0.164, 0.098, 0.076, 0.063, '#ffe2a0')
    k.ball(x, 1.184, 0.17, 0.084, 0.042, 0.062, topping)
  }
  for (const x of [0.614, 1.506, 2.398]) {
    k.box(x, 1.946, 0.108, 0.774, 0.426, 0.063, black)
    k.box(x, 1.946, 0.146, 0.719, 0.374, 0.022, '#ffefd9')
    for (let i = 0; i < 6; i++)
      k.box(x - 0.08, 2.075 - i * 0.05, 0.166, i % 2 ? 0.398 : 0.463, 0.016, 0.011, i ? oak : '#9e323e')
    k.ball(x + 0.227, 1.918, 0.171, 0.099, 0.097, 0.023, '#e5b56b')
    k.ball(x + 0.24, 1.986, 0.182, 0.065, 0.046, 0.02, '#c44952')
  }
  k.box(1.461, 1.685, 0.146, 2.477, 0.029, 0.089, '!#ffe3ba')
}

function shop(k: Kit, w: number) {
  interior(k, w)
  fascia(k, w)
  k.box(0, 2.537, 0.109, w, 0.396, 0.136, 'glass:#786a6a')
  for (const y of [2.318, 2.714]) k.box(0, y, 0.182, w, 0.091, 0.332, cream)
  k.box(0, 2.52, 0.205, 0.083, 0.354, 0.136, cream)
  k.box(0, 2.334, 0.367, 0.304, 0.093, 0.075, black)
  k.box(0, 0.038, 0.181, 2.119, 0.071, 0.417, 'metal:#acaca8')
  for (const side of sides) {
    const span = w / 2 - 1.242
    const x = side * (1.083 + span / 2)
    k.box(side * (w / 2 - 0.085), 1.383, 0.165, 0.17, 2.766, 0.36, pink)
    k.box(side * 1.058, 1.378, 0.19, 0.101, 2.756, 0.336, cream)
    k.box(x, 0.254, 0.168, span, 0.504, 0.353, pink)
    for (const dx of sides) {
      const u = x + (dx * span) / 4
      k.box(u, 0.289, 0.356, span / 2 - 0.082, 0.288, 0.054, '#d49ab0')
      k.box(u, 0.289, 0.384, span / 2 - 0.136, 0.231, 0.032, pink)
    }
    for (const y of [0.077, 0.504]) k.box(x, y, 0.215, span, 0.069, 0.421, pink)
    for (const dx of [0.049, 0.965]) k.box(side * dx, 1.166, 0.281, 0.092, 2.212, 0.067, cream)
    for (const y of [0.155, 2.206]) k.box(side * 0.506, y, 0.275, 1.012, y < 1 ? 0.186 : 0.124, 0.07, cream)
    k.box(side * 0.17, 1.283, 0.273, 0.138, 0.139, 0.018, '#e1e7eb')
    k.rod(-0.259, 1.854, 0.309, -0.259 + side * 0.127, 1.668, 0.309, 0.004, black)
  }
  k.sign(-0.259, 1.582, 0.32, 0.291, 0.189, 'OPEN', '#f8d02f', black, 0, { ...print, height: 0.62 })
}

export default {
  id: 'w1288730356',
  name: 'Héfaure · 16 Market Street',
  view: [135.73, -206.41, 132.86, -212.135, 3.18],
  wall: brick,
  roof: 'slate:#88878b',
  facade(k, { yaw, w, h }) {
    // Three party walls. The shop faces south-east across Market Street.
    if (Math.cos(yaw) > 0.85) {
      upper(k, w, h)
      shop(k, w)
    }
    return true
  },
} satisfies BuildingDetail
