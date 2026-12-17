import type { BuildingDetail } from './types'
import { door, jamb, pane, pipe, sans, sash, shop, stone, upper, white } from '../GreenNorth'

// The alley door of Marvin's is cut across the corner. The OSM frontage
// ends in a right angle, so clip only that corner of the visible shell.
// https://www.marvins.place/location
// https://www.visitcambridge.org/app/uploads/2023/06/Cambridge-1024x0-c-default.jpg
const red = '#b52821'
export default {
  id: 'w1288644221',
  name: "Marvin's Sandwiches",
  aliases: ['Marvins', '12 Green Street'],
  view: [113.06, -295.17, 110.47, -299.38, 2.51],
  shell(b) {
    return { ...b, points: [...b.points.slice(0, -1), [107.953, -299.359], [109.715, -298.918]] }
  },
  facade(k, { x, z, w, h }) {
    if (x > 108 && x < 109.5 && z > -300 && w < 2) {
      shop(k, w, red, 'cafeWindow:#d1ab85')
      door(k, 0, 1.154, red, 0.12)
      k.sign(0, 3.195, 0.283, 1.284, 0.368, 'MARVIN’S', 'transparent', white, 0, { ...sans, tracking: 0.001 })
      k.sign(0, 2.685, 0.183, 0.365, 0.208, '12', 'transparent', '#ecc68b', 0, sans)
      k.box(0, (h + 3.54) / 2, 0.058, w, h - 3.54, 0.158, 'stock:#c9a584')
      for (const y of [5.283, 8.632]) {
        for (let i = -1; i <= 1; i++)
          k.at(i * 0.511, 0, 0.228 - i * i * 0.13, i * 0.482, () => sash(k, 0, y, 0.499, 2.051, false, false))
        k.box(0, y - 1.181, 0.164, 1.842, 0.188, 0.61, stone)
      }
      return true
    }
    const front = x > 113 && x < 116 && w > 10 && z > -304
    const side = x < 107.8 && z > -302.5 && z < -300 && w > 4
    if (!front && !side) return false
    const span = front ? 4.167 : w
    k.at(front ? (span - w) / 2 : 0, 0, 0, 0, () => {
      upper(k, span, h, 'stock:#c2a884', front ? 1 : 2, true, false)
      shop(k, span - 0.015, red, 'restaurantWindow:#f3c592')
      pane(k, 0, span - 0.551, white, 0.512, 4)
      k.box(0, 0.219, 0.289, span - 0.489, 0.444, 0.043, '#2e2e2d')
      k.sign(0, 3.195, 0.282, 1.282, 0.351, 'MARVIN’S', 'transparent', white, 0, { ...sans, tracking: 0.001 })
      for (const s of [-1, 1]) {
        k.sign(1.232 * s, 3.195, 0.283, 0.879, 0.127, 'SANDWICHES', 'transparent', white, 0, sans)
        k.cyl(1.1 * s, 2.61, 0.152, 0.014, 0.014, 0.651, 'metal:#332517', 8)
        k.ball(1.1 * s, 2.275, 0.163, 0.085, 0.099, 0.084, '!#efcd7a')
        for (const y of [2.566, 2.828]) {
          k.cyl((span / 2 - 0.174) * s, y, 0.354, 0.131, 0.131, 0.138, red, 12, 0, 0, Math.PI / 2)
        }
      }
    })
    if (!front) return true
    k.at(span * 0.5, 0, 0, 0, () => {
      const len = w - span,
        black = '#201f20'
      upper(k, len, h, 'stock:#b9a58a', 3, true)
      // Keep the parallax room subdued. The product lettering and equipment
      // live in the physical window rather than a mirrored shop panorama.
      shop(k, len - 0.013, black, 'shopWindow:#72675b')
      door(k, 0, 1.328, black, 0.169)
      k.sign(0, 3.191, 0.28, 1.274, 0.406, 'wex', '#f4f3f0', '#161523', 0, { ...sans, height: 0.79 })
      for (const s of [-1, 1]) {
        const dx = s * (len / 4 + 0.286)
        jamb(k, s * 0.765, black)
        pane(k, dx, len / 2 - 1.123, black, 0.683, 1)
        k.sign(
          dx,
          2.761,
          0.284,
          len / 2 - 1.288,
          0.281,
          s < 0 ? 'LUMIX   SIGMA   Olympus' : 'Canon   FUJIFILM   Nikon   SONY',
          black,
          white,
          0,
          { ...sans, height: 0.492 }
        )
        const bay = len / 2 - 1.196
        k.box(dx, 2.59, 0.207, bay, 0.024, 0.052, '!#fff2c2')
        for (const end of [-1, 1]) k.box(dx + end * 0.305, 2.647, 0.157, 0.009, 0.165, 0.009, 'metal:#747674')
        k.box(dx, 2.221, 0.157, 0.739, 0.755, 0.03, s === 1 ? '#c47028' : '#efe7cc')
        k.sign(dx, 2.471, 0.179, 0.58, 0.152, 'wex', 'transparent', s === 1 ? white : black, 0, sans)
        k.box(dx, 2.198, 0.187, 0.439, 0.223, 0.022, black)
        k.cyl(dx, 2.19, 0.206, 0.098, 0.098, 0.035, 'metal:#777779', 12, Math.PI / 2)
        k.cyl(dx, 2.19, 0.229, 0.077, 0.077, 0.017, 'glass:#263542', 12, Math.PI / 2)
        for (let j = 0; j < 3; j++)
          k.box(dx, 2.004 - j * 0.043, 0.182, 0.426 - j * 0.044, 0.012, 0.006, s === 1 ? white : black)
        // Stepped camera and zoom-lens displays fit between the room backing
        // at 86 mm and the inside face of the plate glass at 249 mm.
        k.box(dx, 0.993, 0.117, bay, 0.558, 0.05, '#343437')
        k.box(dx, 1.273, 0.167, bay, 0.042, 0.15, 'metal:#69686a')
        k.box(dx, 1.245, 0.225, bay - 0.048, 0.021, 0.022, '!#ffedd1')
        for (let i = -2; i <= 2; i++) {
          const u = dx + i * 0.368
          const body = i === s ? 'metal:#999a93' : black
          k.box(u, 0.883, 0.173, 0.245, 0.155, 0.052, body)
          k.box(u, 0.976, 0.164, 0.079, 0.045, 0.046, body)
          k.box(u - 0.094, 0.889, 0.195, 0.051, 0.153, 0.039, black)
          k.cyl(u, 0.874, 0.216, 0.066, 0.069, 0.046, 'metal:#38363b', 12, Math.PI / 2)
          k.cyl(u, 0.874, 0.241, 0.048, 0.048, 0.009, 'glass:#273340', 12, Math.PI / 2)
          k.box(u, 0.759, 0.185, 0.192, 0.088, 0.039, '#ded9c8')
          const height = 0.152 + (((i + 2 + s) % 3) + 1) * 0.057
          const barrel = i === s * 2 ? '#ddd9c7' : 'metal:#29292c'
          k.cyl(u, 1.292 + height / 2, 0.168, 0.069, 0.059, height, barrel, 12)
          k.cyl(u, 1.281 + height, 0.168, 0.071, 0.071, 0.027, black, 12)
          k.cyl(u, 1.245 + height, 0.168, 0.07, 0.07, 0.012, s > 0 ? '#a34937' : '#c7a255', 12)
        }
      }
    })
    pipe(k, -w * 0.5 + span, h)
    return true
  },
} satisfies BuildingDetail
