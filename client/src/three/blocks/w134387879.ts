import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel, slates, strip } from '../regional/millPanels'
import type { Point } from '../regional/millParadeRoof'
import type { BuildingDetail } from './types'

// South side, looking from the church. The dark café entrance and white
// surround to the upstairs door both sit below the same three sash bays.
// https://commons.wikimedia.org/wiki/File:1_St_Mary%27s_Passage,_Cambridge.jpg
// https://historicengland.org.uk/listing/the-list/list-entry/1126085
// https://cambsedition.co.uk/food-drink/restaurant-review-the-senate/
// https://www.geograph.org.uk/photo/6094985
const paint = '#eeeae1'
const blue = '#1f2631'
const shade = '#11171e'
const brass = 'metal:#d2a963'
const tile = 'slate:#c78362'

function upper(k: Kit, w: number, h: number) {
  // Hood moulds on the large lower sashes, divided lights above.
  for (const column of [-1, 0, 1]) {
    const x = column * w * 0.311
    for (const [y, width, height] of [
      [4.15, 1.01, 1.59],
      [6.53, 0.944, 1.268],
    ]) {
      const sill = y - height / 2
      k.box(x, y, 0.034, width + 0.202, height + 0.177, 0.082, blue)
      k.box(x, y, 0.077, width, height, 0.038, paint)
      k.box(x, y, 0.094, width - 0.087, height - 0.102, 0.016, column ? 'glass:#5e6060' : 'glass:#454644')
      k.box(x, y, 0.118, width, 0.053, 0.043, paint)
      k.box(x, sill - 0.066, 0.104, width + 0.267, 0.09, 0.255, blue)
      for (const s of [-1, 1]) {
        if (y > 6) {
          panel(k, x + (s * width) / 6, y, 0.107, 0.023, height, paint)
          panel(k, x, y + (s * height) / 4, 0.108, width, 0.026, paint)
        } else {
          k.box(x + s * 0.648, 4.916, 0.13, 0.107, 0.222, 0.179, shade)
          k.box(x + s * 0.64, 5.019, 0.131, 0.161, 0.096, 0.248, blue)
        }
      }
    }
    k.box(x, 5.107, 0.11, 1.462, 0.129, 0.253, shade)
    k.box(x, 5.21, 0.136, 1.561, 0.075, 0.322, blue)
  }
  for (const s of [-1, 1]) {
    const side = s * (w / 2 - 0.093)
    k.cyl(side, 4.56, 0.068, 0.043, 0.043, 2.98, '#d2cabb', 8)
    k.box(side, 6.05, 0.093, 0.198, 0.151, 0.191, paint)
  }
  k.box(0, h - 0.169, 0.063, w, 0.188, 0.169, '#c8bdae')
  for (let i = -16; i <= 16; i++) k.box(i * 0.194, h - 0.177, 0.164, 0.083, 0.119, 0.087, paint)
  k.box(0, h - 0.049, 0.125, w, 0.117, 0.306, paint)
  k.box(0, h + 0.05, 0.139, w, 0.084, 0.333, 'metal:#64625e')
}

function bistro(k: Kit) {
  // A continuous restaurant backdrop shifts behind the counter and lights.
  k.box(-1.255, 1.485, 0.034, 3.71, 2.15, 0.045, 'restaurantWindow:#986d4d')
  k.box(-1.255, 0.251, 0.137, 3.72, 0.488, 0.278, blue)
  k.box(-1.255, 0.495, 0.16, 3.78, 0.063, 0.336, '#343a43')
  k.box(-1.255, 0.891, 0.096, 3.7, 0.092, 0.084, 'wood:#a57a50')
  for (const x of [-2.715, -2.017, -1.057, -0.351, 0.237]) {
    for (const s of [-1, 1]) k.box(x + s * 0.178, 0.864, 0.183, 0.035, 0.681, 0.036, '#8e6b48')
    for (const y of [1.034, 1.11, 1.186]) k.box(x, y, 0.184, 0.35, 0.032, 0.031, '#bf9769')
  }
  for (const x of [-2.597, -1.047, 0.193]) {
    k.box(x, 2.23, 0.166, 0.015, 0.643, 0.015, shade)
    k.cyl(x, 1.93, 0.166, 0.044, 0.044, 0.081, brass, 8)
    k.ball(x, 1.841, 0.166, 0.043, 0.077, 0.043, '!#ffdfa5')
  }
  k.box(-1.255, 1.528, 0.282, 3.71, 2.023, 0.012, 'plateGlass:#adc0c5')
  k.box(-1.238, 1.528, 0.292, 0.029, 2.029, 0.045, blue)

  // The glazed door is recessed behind a return to the right of the window.
  k.box(1.262, 1.279, 0.03, 1.244, 2.468, 0.062, shade)
  k.box(1.262, 1.506, 0.071, 1.034, 1.697, 0.041, 'plateGlass:#637078')
  k.box(1.262, 0.054, 0.137, 1.257, 0.097, 0.321, 'stone:#b5ada2')
  k.box(1.63, 1.138, 0.139, 0.028, 0.318, 0.055, brass)
  for (const y of [0.999, 1.277]) k.box(1.63, y, 0.103, 0.026, 0.034, 0.089, brass)
  k.box(1.878, 2.071, 0.345, 0.094, 0.184, 0.07, brass)
  panel(k, 1.878, 2.071, 0.385, 0.066, 0.127, '#ffe5a1')
  for (const x of [-3.172, 0.671, 1.881]) k.box(x, 1.285, 0.151, 0.152, 2.55, 0.324, blue)
  k.box(-0.655, 2.804, 0.145, 5.194, 0.541, 0.327, blue)
  for (const y of [2.54, 2.983, 3.085]) k.box(-0.655, y, 0.183, 5.194, 0.062, 0.398, shade)
  k.sign(-2.1, 2.769, 0.318, 1.714, 0.24, 'THE SENATE', 'transparent', '#d6b472', 0, {
    font: 'Arial',
    weight: 400,
    tracking: 0.076,
    border: false,
  })
}

export default {
  id: 'w134387879',
  name: 'The Senate',
  aliases: ['1 St Mary’s Passage', 'Senate Bistro'],
  view: [37.77, -121.79, 37.99, -117.27, 2.3177],
  wall: 'plaster:#faf7f2',
  roof: 'slate:#a39b94',
  roofRise: 0,
  extra(k, { points: [a, b, c, d, , f] }, h) {
    // Run the tiled ridge parallel to the parapet, below both party walls.
    // Project the western plot joins C and D onto the straight eastern side.
    const depth = ([x, z]: Vec2) => (z - a[1]) * (a[0] - b[0]) - (x - a[0]) * (a[1] - b[1])
    const across = (p: Vec2, y: number): Point => {
      const t = depth(p) / depth(f)
      return [a[0] + (f[0] - a[0]) * t, y, a[1] + (f[1] - a[1]) * t]
    }
    const west: Point = [c[0], h + 2.98, c[1]]
    const east = across(c, west[1])
    slates(k, [b[0], h, b[1]], [a[0], h, a[1]], east, tile, west)
    // Sink the rear edge into the flat roof of the lower service rooms.
    const back = h - 0.012
    slates(k, [d[0], back, d[1]], across(d, back), east, tile, west)
    k.rod(...west, ...east, 0.055, '#874c37')
  },
  facade(k, { a, b, w, h }) {
    if (a[0] !== 41.25 || b[0] !== 34.73) return false
    upper(k, w, h)
    bistro(k)
    k.box(2.597, 1.244, 0.067, 1.053, 2.395, 0.119, shade)
    k.box(2.597, 0.043, 0.143, 1.051, 0.074, 0.302, 'stone:#afa799')
    for (const s of [-1, 1]) {
      const x = 2.597 + s * 0.584
      k.box(x, 1.516, 0.138, 0.139, 3.025, 0.286, paint)
      k.box(x, 2.671, 0.237, 0.151, 0.361, 0.318, paint)
      for (const y of [0.49, 1.62])
        panel(k, 2.597 + s * 0.219, y, 0.143, 0.368, y < 1 ? 0.667 : 1.276, '#2a2729')
    }
    k.box(2.597, 0.926, 0.163, 0.298, 0.068, 0.072, brass)
    k.box(2.597, 2.719, 0.128, 1.157, 0.345, 0.214, paint)
    // Paint the small numeral 1 with the joinery, without a separate texture.
    panel(k, 2.597, 1.94, 0.154, 0.014, 0.104, paint)
    strip(k, 2.597, 1.986, 2.574, 1.97, 0.154, 0.013, paint)
    panel(k, 2.597, 1.889, 0.154, 0.043, 0.011, paint)
    k.box(2.597, 2.482, 0.148, 1.264, 0.127, 0.32, paint)
    k.box(2.597, 3.021, 0.162, 1.284, 0.138, 0.355, paint)
    return true
  },
} satisfies BuildingDetail
