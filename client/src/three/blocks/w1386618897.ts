import { surround, pointedHead, windowBay, dormer } from './cathsWindows'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// North range of Main Court. Sherlock Library stands above the old hall.
// https://historicengland.org.uk/listing/the-list/list-entry/1125480
// https://d3sux4fmh2nu8u.cloudfront.net/Pictures/2000x2000fit/6/6/8/1866668_03maincourt_stcatharinescollege_cambridge_970487.jpg
// https://i0.wp.com/darkhearttravel.com/wp-content/uploads/2015/08/dsc_0057.jpg
const stone = 'portland:#e3c396'
const light = 'portland:#f4ddb3'
const base = 'portland:#a99279'
const tile = 'slate:#bd8365'
const sides = [-1, 1]

function entrance(k: Kit) {
  surround(k, 2.08, 0.81, 4.45, false)
  for (let i = 0; i < 5; i++)
    k.box(0, 0.082 + i * 0.161, 0.962 - i * 0.15, 3.95 - i * 0.31, 0.17, 1.946 - i * 0.3, base)
  k.box(0, 2.55, 0.106, 1.967, 3.48, 0.062, '#231913')
  k.at(0, 3.677, 0.088, 0, () => pointedHead(k, 0.877, 0.627, 0.1, 0.768))
  for (const s of sides) {
    k.box(s * 0.944, 2.232, 0.18, 0.202, 2.881, 0.261, stone)
    k.box(s * 0.88, 2.23, 0.26, 0.095, 2.897, 0.156, light)
    k.box(s * 0.428, 2.25, 0.149, 0.814, 2.954, 0.054, '#513122')
    for (const y of [1.523, 2.948]) {
      k.box(s * 0.431, y, 0.181, 0.651, 1.263, 0.04, '#311e17')
      k.box(s * 0.431, y, 0.204, 0.547, 1.153, 0.035, '#73432c')
    }
    k.ball(s * 0.127, 1.975, 0.271, 0.046, 0.046, 0.058, 'metal:#e3b661')
    const x = s * 1.734
    const iron = 'metal:#373331'
    k.rod(x, 3.652, 0, x, 3.923, 0.574, 0.037, iron)
    k.cyl(x, 4.244, 0.574, 0.257, 0.146, 0.562, 'glass:#ffdc99', 4)
    for (const y of [3.946, 4.544]) k.cyl(x, y, 0.574, 0.273, 0.184, 0.088, iron, 4)
    k.cyl(x, 4.66, 0.574, 0.042, 0.322, 0.205, iron, 4)
    k.ball(x, 4.797, 0.574, 0.053, 0.1, 0.053, iron)
    for (const v of sides) {
      k.rod(x + v * 0.141, 3.947, 0.574, x + v * 0.262, 4.537, 0.574, 0.019, iron)
      k.rod(x, 3.947, 0.574 + v * 0.141, x, 4.537, 0.574 + v * 0.262, 0.019, iron)
    }
  }
}

export default {
  id: 'w1386618897',
  name: 'Sherlock Library',
  view: [-59.9, 124.4, -65.88, 104.3, 7.26],
  wall: 'brick:#e6b198',
  roof: tile,
  facade(k, { w, h, yaw }) {
    if (Math.cos(yaw) < 0.9) return true
    k.box(0, 0.421, 0.014, w, 0.842, 0.11, 'brick:#ab8978')
    // The lower string courses stop at the west doorway.
    const door = -0.375 * w
    for (const [a, b] of [
      [-w / 2, door - 1.21],
      [door + 1.21, w / 2],
    ]) {
      k.box((a + b) / 2, 0.86, 0.066, b - a, 0.13, 0.233, stone)
      k.box((a + b) / 2, 3.5, 0.046, b - a, 0.095, 0.206, light)
    }
    // Cellar grille below the centre of the old hall.
    k.box(0, 0.382, 0.095, 1.336, 0.762, 0.115, base)
    for (const s of sides) {
      k.box(s * 0.304, 0.352, 0.156, 0.498, 0.584, 0.039, '#483c34')
      for (let j = 0; j < 5; j++)
        k.box(s * 0.304, 0.129 + j * 0.106, 0.174, 0.497, 0.022, 0.036, 'metal:#827468')
    }
    k.box(0, h - 0.482, 0.063, w, 0.132, 0.234, stone)
    const teeth = Math.round(w / 0.393)
    for (let i = 0; i < teeth; i++)
      k.box(w * ((i + 0.5) / teeth - 0.5), h - 0.332, 0.175, 0.148, 0.204, 0.366, stone)
    k.box(0, h - 0.177, 0.104, w, 0.169, 0.637, light)
    k.box(0, h - 0.048, 0.111, w, 0.109, 0.788, 'metal:#857c6c')

    // Four flat bays. The projecting fifth bay is part of CATHS015.
    for (let i = 0; i < 4; i++) {
      const x = ((i - 1.5) * w) / 4
      k.at(x, 0, 0, 0, () => {
        if (i === 0) entrance(k)
        else windowBay(k, 3, 1.498, 4.454, false)
        windowBay(k, i === 1 ? 2 : 3, 5.42, 8.42, true)
        windowBay(k, 2, 9.75, 12.25, true)
      })
      dormer(k, x, h, i % 2 === 1)
    }
    return true
  },
} satisfies BuildingDetail
