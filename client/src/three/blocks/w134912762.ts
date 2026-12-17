import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { near } from './regionalDetails'
import { attic, cream, iron, red, sash, slate } from '../regional/millNorth'
import { frontRoof } from '../regional/millMackenzie'

const wall = 'stock:#cebb98',
  white = '#f4eee3',
  green = '#208344'

// Frontage photo, September 2025 upload. The door is the first opening
// east of the deep central pier. Plain lettering replaces corporate art.
// https://woodgreen.org.uk/our-shops/cambridge-charity-shop/
function shop(k: Kit, w: number) {
  k.box(0, 1.839, 0.024, w, 3.713, 0.062, white)
  const garments = ['#789086', '#c29270', '#455874']
  for (const side of [-1, 1]) {
    const centre = (side * w) / 4
    k.box(centre, 3.214, 0.104, 4.755, 0.765, 0.123, green)
    k.sign(centre, 3.194, 0.175, 4.54, 0.735, 'woodgreen', 'transparent', white, 0, {
      font: 'Arial',
      weight: 800,
      height: 0.872,
    })
    for (let i = 0; i < 3; i++) {
      const x = centre + (i - 1) * 1.635,
        door = side === 1 && i === 0
      k.box(x, 1.385, 0.063, 1.493, 2.632, 0.066, '#564e41')
      k.box(x, 1.377, 0.095, 1.354, 2.497, 0.033, door ? 'glass:#43504e' : 'shopWindow:#cbc8ae')
      for (const s of [-1, 1]) k.box(x + s * 0.679, 1.39, 0.139, 0.072, 2.59, 0.114, white)
      if (door) {
        k.box(x, 0.201, 0.128, 1.399, 0.284, 0.088, white)
        k.box(x, 2.576, 0.128, 1.398, 0.147, 0.086, white)
        k.box(x - 0.294, 1.676, 0.14, 0.359, 0.511, 0.03, '#ebeddc')
        k.box(x - 0.294, 1.476, 0.159, 0.36, 0.117, 0.016, green)
        k.ball(x + 0.295, 1.632, 0.175, 0.121, 0.133, 0.016, green)
        k.rod(x + 0.502, 0.98, 0.238, x + 0.502, 1.67, 0.238, 0.027, 'metal:#dcd7bf')
        for (const y of [0.98, 1.67]) k.rod(x + 0.502, y, 0.16, x + 0.502, y, 0.238, 0.025, 'metal:#cec7b3')
      } else if (side < 0 && i < 2) {
        // The two western lights have a high plinth with a green back.
        k.box(x, 0.129, 0.132, 1.498, 0.096, 0.166, white)
        k.box(x, 0.652, 0.142, 1.307, 0.957, 0.071, '#dad5c9')
        k.box(x, 1.963, 0.143, 1.298, 1.229, 0.033, '#779744')
        k.box(x, 1.148, 0.151, 1.31, 0.071, 0.084, white)
      } else {
        k.box(x, 0.129, 0.132, 1.498, 0.096, 0.166, white)
        const shade = garments[side === 1 ? i : 0]
        k.box(x, 0.261, 0.134, 0.509, 0.059, 0.052, iron)
        k.rod(x, 0.27, 0.142, x, 1.933, 0.142, 0.023, 'metal:#cabc98')
        k.ball(x, 1.591, 0.15, 0.302, 0.388, 0.046, i === 1 ? white : shade)
        // A folded skirt sits entirely behind the reflective pane.
        for (const s of [-1, 1]) {
          if (side === 1 && i === 2) {
            k.box(x + s * 0.13, 0.916, 0.159, 0.234, 0.854, 0.056, shade, 0, 0, s * 0.042)
            continue
          }
          k.tri([x, 1.327, 0.183], [x + s * 0.214, 1.327, 0.158], [x + s * 0.381, 0.543, 0.151], shade)
          k.tri([x, 1.327, 0.183], [x + s * 0.381, 0.543, 0.151], [x, 0.543, 0.188], shade)
        }
        for (const s of [-1, 1])
          k.box(x + s * 0.308, 1.65, 0.147, 0.189, 0.476, 0.052, i === 1 ? white : shade, 0, 0, s * 0.321)
      }
      k.box(x, 1.428, 0.204, 1.322, 2.437, 0.012, 'plateGlass:#ced3cd')
    }
  }
  k.ball(0, 1.621, 0.077, 0.245, 0.319, 0.036, iron)
  k.sign(0, 1.63, 0.118, 0.387, 0.154, '41 – 43', 'transparent', white, 0, { font: 'Georgia' })
  k.box(0, 3.58, 0.49, 0.042, 0.048, 0.876, iron)
  k.box(0, 3.104, 0.574, 0.101, 0.747, 0.717, green)
  for (const s of [-1, 1]) {
    k.box(0, 3.544, 0.572 + s * 0.292, 0.041, 0.212, 0.041, iron)
    k.sign(s * 0.056, 3.105, 0.574, 0.68, 0.163, 'woodgreen', 'transparent', white, (s * Math.PI) / 2, {
      font: 'Arial',
    })
  }
}

const model: BuildingDetail = {
  id: 'w134912762',
  name: 'Woodgreen Charity Shop',
  aliases: ['Wood Green Charity Shop', 'Woodgreen Pets Charity', '41 Mill Road', '43 Mill Road', 'The Maples'],
  view: [1185.36, 339.71, 1196.4, 333.3, 4.2],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.79,
  extra(k, b, h) {
    // The survey tapers to the east. Keep both stacks inside the
    // shorter ridge, including the return facing the cemetery.
    frontRoof(k, b, h, wall, [1.052, 9.714])
  },
  facade(k, { a, w, h }) {
    if (near(a, 1191.6, 330.1)) {
      shop(k, w)
      k.box(0, h - 0.095, 0.058, w, 0.179, 0.177, iron)
      for (const side of [-1, 1]) {
        const x = (side * w) / 4
        for (const s of [-1, 1]) {
          sash(k, x + s * 0.614, 5.077, 1.019, 1.982, red)
          k.box(x + s * 0.614, 3.841, 0.037, 1.058, 0.204, 0.097, red)
        }
        k.box(x, 6.184, 0.117, 2.616, 0.231, 0.083, red)
        attic(k, x, h, cream, white, true)
        k.cyl(side * (w / 2 - 0.12), h / 2, 0.099, 0.063, 0.063, h, iron, 8)
      }
    } else if (near(a, 1201.2, 336.5) || near(a, 1197.3, 322.4)) {
      k.box(0, 1.839, 0.024, w, 3.713, 0.061, white)
      if (near(a, 1201.2, 336.5)) {
        // East side duct of planning application 11/0193/FUL.
        k.box(w / 2 - 0.879, 2.634, 0.091, 1.255, 0.65, 0.12, iron)
        for (let i = 0; i < 7; i++)
          k.box(w / 2 - 0.879, 2.371 + i * 0.087, 0.163, 1.176, 0.043, 0.047, 'metal:#bdbab1')
      } else k.sign(w / 2 - 1.584, 2.935, 0.098, 2, 0.237, 'MACKENZIE ROAD', white, '#302f2b')
    } else if (near(a, 1203, 325.9)) for (const x of [-1.65, 1.65]) sash(k, x, 5.02, 1.293, 1.846, red)
    return true
  },
}
export default model
