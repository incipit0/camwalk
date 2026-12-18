import type { Kit } from '../kit'
import { bevel, consoleBracket, handle, oval, panel, smallPrint, strip } from '../regional/millGuestJoinery'
import { millOrielShop } from '../regional/millOrielParade'
import type { BuildingDetail } from './types'

// March 2015, 2021 and April 2026. The two picture panels, brushed metal
// entrance and bilingual boards survive the changes of trim and lighting.
// https://millroadtraders.wordpress.com/2015/03/08/noodles-plus/
// https://www.cbtravelguide.co.uk/dumplings-from-shanghai-in-mill-road/
// https://www.google.com/maps/@?api=1&map_action=pano&pano=OBjSZhYRyE54BJqLavhoOg&heading=247&pitch=6&fov=70
const green = '#245546',
  silver = 'metal:#d1d1ca',
  gold = '#ffdda1',
  lime = '#9cc340',
  charcoal = '#2b302a'
const lettering = { height: 1.07, weight: 600, tracking: 0.027 }

function fascia(k: Kit, x: number, w: number) {
  k.box(x, 3.08, 0.129, w - 0.024, 0.762, 0.217, green)
  k.box(x, 3.294, 0.231, w - 0.036, 0.323, 0.048, 'enamel:#175349')
  k.box(x, 2.915, 0.231, w - 0.036, 0.427, 0.048, 'enamel:#2d6e57')
  k.sign(x, 3.294, 0.26, 1.674, 0.291, '八 方 小 厨', 'transparent', gold, 0, {
    font: 'sans-serif',
    weight: 600,
    height: 0.873,
  })
  k.sign(x, 2.921, 0.26, 3.473, 0.392, 'Noodles Plus +', 'transparent', gold, 0, lettering)
  for (const y of [2.695, 3.131, 3.449]) k.box(x, y, 0.251, w - 0.012, 0.026, 0.052, '#bca467')
  k.box(x, 3.497, 0.153, w, 0.083, 0.398, '#40443c')
  for (const dx of [-0.894, 0.894]) k.box(x + dx, 3.464, 0.372, 0.039, 0.04, 0.247, charcoal)
  k.box(x, 3.437, 0.495, 2.309, 0.065, 0.079, '#b9b9a6')
  panel(k, x, 3.435, 0.541, 2.053, 0.048, '!#fff7c5')
  const blade = x - w / 2 + 0.32
  k.box(blade, 3.067, 0.7, 0.095, 0.68, 0.748, '#194438')
  for (const s of [-1, 1]) {
    k.box(blade, 3.065 + s * 0.327, 0.564, 0.122, 0.027, 1.081, '#ba9a57')
    k.at(blade + s * 0.053, 3.064, 0.704, (s * Math.PI) / 2, () => {
      smallPrint(k, 0, 0, 0, 0.676, 0.095, 'NOODLES PLUS +', gold)
    })
  }
}

// Miniatures in the two printed panels. The dishes are original colour
// shapes. No photographic material is loaded on the shop glass.
function menu(k: Kit, x: number, flip: boolean) {
  panel(k, x, 0.778, 0.212, 1.055, 0.722, '#6fa17e')
  panel(k, x, 0.778, 0.216, 0.984, 0.658, '#f4efcf')
  for (let i = 0; i < 4; i++) {
    const u = x + ((i % 2) - 0.5) * 0.479,
      v = 0.778 + (Math.floor(i / 2) - 0.5) * 0.321,
      dish = (i + (flip ? 2 : 0)) % 4
    panel(k, u, v, 0.221, 0.466, 0.307, dish === 2 ? '#282423' : dish === 1 ? '#976043' : '#70503a')
    oval(k, u, v, 0.224, 0.207, 0.139, dish === 2 ? '#37342a' : '#e7e1cd')
    if (dish === 2) {
      for (let j = 0; j < 6; j++) {
        const a = (Math.PI * j) / 3
        const dx = u + 0.127 * Math.cos(a),
          dy = v + 0.087 * Math.sin(a)
        oval(k, dx, dy, 0.228, 0.054, 0.042, '#edc587', 7)
        strip(k, dx - 0.027, dy + 0.013, dx + 0.008, dy + 0.024, 0.232, 0.015, '#fff0be')
        strip(k, dx + 0.011, dy - 0.024, dx + 0.034, dy - 0.006, 0.232, 0.014, '#b88645')
      }
    } else {
      oval(k, u, v, 0.228, 0.168, 0.102, ['#718941', '#c78f55', '#473323', '#993922'][dish], 11)
      for (let j = 0; j < 5; j++) {
        const a = 1.257 * j + dish * 0.51
        oval(
          k,
          u + 0.113 * Math.cos(a),
          v + 0.057 * Math.sin(a),
          0.233,
          0.043,
          0.03,
          j % 2 ? '#f3cd85' : dish === 3 ? '#712419' : '#c4b76a',
          6
        )
      }
      for (let j = -2; j <= 2; j++) {
        const t = j * 0.024
        strip(
          k,
          u + t - 0.064,
          v - 0.032 + t,
          u + t + 0.028,
          v + 0.041 + t,
          0.235,
          0.015,
          dish === 1 ? '#c2522c' : dish === 3 ? '#b83e24' : '#f7e9c7'
        )
        strip(
          k,
          u + t + 0.027,
          v + 0.041 + t,
          u + t + 0.078,
          v + 0.009 + t,
          0.238,
          0.012,
          dish === 3 ? '#71912e' : '#edce83'
        )
      }
    }
  }
}

// Thin interior layers are kept behind the same plate. A reflected view
// through the frosted film gives way to a clear band above the menu.
function kitchen(k: Kit, x: number, w: number) {
  k.box(x, 1.35, 0.039, w, 2.462, 0.055, 'restaurantWindow:#899477')
  panel(k, x, 2.295, 0.072, w, 0.458, '#769c38')
  panel(k, x, 2.027, 0.076, w, 0.111, '#43552f')
  panel(k, x + 0.184, 1.823, 0.078, 2.42, 0.29, '#677a39')
  panel(k, x + 0.192, 1.873, 0.084, 1.369, 0.12, '#302925')
  for (const dx of [-1.417, 1.394]) {
    panel(k, x + dx, 2.102, 0.088, 0.169, 0.828, '#769430')
    panel(k, x + dx, 2.373, 0.09, 0.268, 0.249, '#882c1c')
    oval(k, x + dx, 2.373, 0.093, 0.097, 0.081, '#d9b679')
  }
  for (const dx of [-0.732, 0.719]) panel(k, x + dx, 2.361, 0.097, 1.038, 0.043, '!#f5e5bb')
  for (let i = 0; i < 4; i++) {
    const u = x - 1.465 + i * 0.343
    for (let j = 0; j < 3 - (i % 2); j++) {
      const v = 1.505 + j * 0.093
      panel(k, u, v, 0.119, 0.314, 0.087, j % 2 ? '#a46539' : '#c08c5c')
      panel(k, u, v + 0.027, 0.125, 0.317, 0.014, '#e1bc82')
      for (const side of [-1, 1]) panel(k, u + side * 0.139, v, 0.126, 0.022, 0.087, '#84502e')
    }
  }
  k.box(x, 1.417, 0.105, w, 0.069, 0.147, silver)
  panel(k, x, 0.768, 0.186, w, 1.19, '#a9c8be')
  panel(k, x, 0.767, 0.204, 1.294, 0.806, '#7ac19e')
  panel(k, x, 0.767, 0.209, 1.203, 0.723, '#e5e8c8')
  k.sign(x, 0.87, 0.214, 1.132, 0.199, 'Noodles Plus +', '#e5e8c8', green, 0, {
    height: 0.943,
    weight: 700,
  })
  k.sign(x, 0.611, 0.214, 1.084, 0.163, 'Freshly Cooked Food', '#e5e8c8', '#654831', 0, {
    height: 0.806,
    weight: 600,
  })
  for (const s of [-1, 1]) menu(k, x + s * w * 0.315, s === 1)
  k.box(x, 1.346, 0.239, w - 0.049, 2.34, 0.014, 'plateGlass:#b7cdc5')
  // Paper menus, hours and a small hanging OPEN sign by the handle.
  const notice = x + w / 2 - 0.958
  panel(k, notice, 1.534, 0.174, 1.353, 0.319, '#efe8d3')
  for (const dx of [-0.44, -0.026, 0.407]) {
    panel(k, notice + dx, 1.622, 0.182, 0.324, 0.034, '#817d61')
    if (dx < 0) {
      oval(k, notice + dx - 0.11, 1.505, 0.193, 0.068, 0.066, '#daa879')
      oval(k, notice + dx - 0.114, 1.499, 0.196, 0.053, 0.04, '#926445')
    }
    for (const dy of [-0.062, -0.002, 0.059]) panel(k, notice + dx, 1.501 + dy, 0.184, 0.244, 0.011, '#68685e')
  }
  const open = x + w / 2 - 0.24
  for (const s of [-1, 1]) strip(k, open, 2.014, open + s * 0.144, 1.836, 0.18, 0.007, '#cdcaca')
  panel(k, open, 1.805, 0.182, 0.348, 0.112, '#eaeada')
  panel(k, open, 1.805, 0.185, 0.341, 0.105, charcoal)
  smallPrint(k, open, 1.805, 0.188, 0.25, 0.072, 'OPEN', '#eaeada')
}

function noodles(k: Kit, w: number) {
  const left = 0.617 - w / 2,
    right = w / 2 - 0.21,
    door = w / 2 - 0.831,
    edge = door - 0.621,
    pane = edge - left,
    x = left + pane / 2
  k.box(0, 1.737, 0.025, w - 0.015, 3.514, 0.049, green)
  // The little recessed return and console are separate from the opening.
  panel(k, -w / 2 + 0.226, 1.673, 0.067, 0.415, 3.369, charcoal)
  consoleBracket(k, -w / 2 + 0.161, 0.264, '#e5dfd2', '#bdb9a9')
  for (const u of [left - 0.098, right + 0.098]) {
    k.box(u, 1.354, 0.119, 0.198, 2.759, 0.219, lime)
    bevel(k, u, 1.294, 0.252, 0.163, 2.466, 0.024, lime, '#69883b')
    k.box(u, 0.221, 0.143, 0.209, 0.491, 0.249, green)
  }
  kitchen(k, x, pane)
  k.box(x, 0.065, 0.144, pane, 0.198, 0.236, green)
  k.box(x, 0.172, 0.191, pane, 0.058, 0.166, silver)
  k.box(door, 1.264, 0.068, 1.242, 2.616, 0.053, charcoal)
  k.box(door, 1.135, 0.108, 1.068, 2.217, 0.042, 'restaurantWindow:#83937d')
  k.box(door, 1.129, 0.167, 1.038, 2.141, 0.012, 'plateGlass:#afbfb7')
  for (const s of [-1, 1]) k.box(door + s * 0.559, 1.147, 0.148, 0.079, 2.288, 0.112, silver)
  for (const y of [0.056, 1.096, 2.246]) k.box(door, y, 0.161, 1.136, 0.112, 0.117, silver)
  panel(k, door + 0.216, 1.09, 0.224, 0.285, 0.048, charcoal)
  handle(k, door - 0.478, 1.089, 0.2, 0.473, silver)
  for (const u of [left + 0.033, edge - 0.029, right - 0.034])
    k.box(u, 1.311, 0.169, 0.071, 2.61, 0.188, silver)
  panel(k, (left + right) / 2, 2.579, 0.211, right - left, 0.238, '#b2afa6')
  for (let i = 0; i < 6; i++)
    panel(k, (left + right) / 2, 2.476 + 0.039 * i, 0.218, right - left, 0.011, '#72716b')
  fascia(k, (left + right) / 2, right - left + 0.402)
}
const model: BuildingDetail = {
  id: 'w135037208',
  name: 'Noodles Plus +',
  aliases: ['24 Mill Road', '24A Mill Road'],
  view: [1122.35, 290.01, 1115.85, 299.85, 3.97],
  ...millOrielShop(24, [1118.9, 301.9], noodles),
}
export default model
