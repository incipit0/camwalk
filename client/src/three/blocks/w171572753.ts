import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { casement } from './kingStreet'
import { glazedEntrance } from './shopDisplays'
import { shopUnit } from '../regional/parade'
import { houseDoor, pitched, threshold, walls } from '../regional/placeParts'

// Thornton Way shops, Girton. Keith Edkins, 10 August 2009, identifies
// the shops, flats and a post box at TL4308 6083.
// https://www.geograph.org.uk/photo/1436625
// The 2019 East West Rail consultation list gives 2, 4, 6 and 8 and
// identifies the cycle shop, salon and furnishing shop. Bicycle trade
// also shown on the Cambridge cycle map, 2023. No present tenants assumed.
// https://assets.eastwestrail.co.uk/public/MediaObjectFiles/d34371e0a7/Postcode-informaiton-2019-public-consultation.pdf#page=84
// https://www.homerton.cam.ac.uk/sites/default/files/2023-08/cambridge-cycle-map-2023.pdf#page=1
// No. 4 is an alterations studio, and a dental practice was registered at
// No. 8 on 12 September 2024. No business names on the shop fronts.
// https://www.thebridalpixie.co.uk/contact
// https://www.cqc.org.uk/location/1-19885403525
// The EA 2022 regional composite gives 8.6 m and 10.5 m. The return,
// offset rear corner and long shop wall follow OSM. Materials, shop widths,
// hipped roof, stair lights, windows and stock are estimates.
const brick = 'brick:#e4b795'
const baseBrick = 'brick:#c08d74'
const coping = 'stone:#d5cbb7'
const white = '#ecebe5'
const iron = 'metal:#3c3b38'
const tiles = 'slate:#a9978b'
const eaves = 8.6
const ridge = 10.5
const fascia = 3.42

// Shallow display cycle. The frame is clear of both the back sheet and
// the glass, and the hubs are set forward of the two chain stays.
function cycle(k: Kit, paint: string) {
  const tyre = '#252627',
    rim = 'metal:#bec2bf'
  const line = (a: number, b: number, c: number, d: number, material: string, r = 0.016, z = 0.167) =>
    k.rod(a, b, z, c, d, z, r, material, 5)
  for (const x of [-0.535, 0.535]) {
    const part = (2 * Math.PI) / 16
    for (let j = 0; j < 16; j++) {
      const p = j * part,
        q = p + part
      const u = x + 0.337 * Math.cos(p),
        v = 0.35 + 0.337 * Math.sin(p)
      line(u, v, x + 0.337 * Math.cos(q), 0.35 + 0.337 * Math.sin(q), tyre, 0.021, 0.145)
      if (j % 2 === 0) line(x, 0.35, u, v, rim, 0.005, 0.145)
    }
    k.cyl(x, 0.35, 0.155, 0.03, 0.03, 0.055, rim, 6, Math.PI / 2)
  }
  line(-0.535, 0.35, -0.19, 0.81, paint)
  line(-0.535, 0.35, -0.076, 0.34, paint)
  line(-0.076, 0.34, -0.19, 0.81, paint, 0.023)
  line(-0.19, 0.81, 0.371, 0.825, paint, 0.019)
  line(-0.076, 0.34, 0.399, 0.735, paint, 0.023)
  line(0.535, 0.35, 0.369, 0.831, paint)
  line(0.369, 0.83, 0.318, 0.98, rim)
  line(0.318, 0.98, 0.451, 1.026, tyre, 0.023)
  line(-0.19, 0.81, -0.217, 0.922, rim)
  k.box(-0.223, 0.924, 0.172, 0.225, 0.057, 0.074, tyre)
  k.cyl(-0.076, 0.34, 0.203, 0.089, 0.089, 0.023, rim, 12, Math.PI / 2)
  line(-0.076, 0.34, 0.021, 0.247, tyre, 0.012, 0.222)
}

// The clinic and cycle shop have single doors to the right. The salon
// has a door to the left. Keep the displays just behind the glass.
function display(k: Kit, w: number, use: 'clinic' | 'salon' | 'cycles', step: number, paint: string) {
  const side = use === 'salon' ? -1 : 1
  const top = fascia - 0.655 - step
  const door = side * (w / 2 - 0.875),
    room = w - 1.96
  k.box(0, fascia - 0.338, 0.143, w - 0.015, 0.639, 0.294, paint)
  for (const y of [fascia - 0.642, fascia - 0.045]) k.box(0, y, 0.169, w, 0.071, 0.374, iron)
  k.at(0, step, 0, 0, () => {
    k.at(door, 0, 0, 0, () => glazedEntrance(k, 1.27, top, paint, false))
    for (const x of [-w / 2 + 0.115, w / 2 - 0.115, door - 0.702 * side])
      k.box(x, top / 2 - 0.068, 0.132, 0.169, top + 0.14, 0.296, paint)
    k.at(-0.755 * side, 0, 0, 0, () => {
      k.box(0, top / 2, 0.024, room, top, 0.061, '#554b45')
      k.box(0, 0.144, 0.136, room, 0.462, 0.316, paint)
      k.box(0, 0.388, 0.159, room, 0.041, 0.35, coping)
      k.box(0, top - 0.101, 0.153, room - 0.19, 0.037, 0.055, 'light:#ffedcc')
      for (const s of [-1, 1]) {
        const u = s * room * 0.245
        if (use === 'clinic') {
          const width = room / 2 - 0.037
          k.box(u, 1.146, 0.273, width, 1.48, 0.018, '#b9c9c7')
          for (const y of [1.932, 1.997]) k.box(u, y, 0.274, width, 0.033, 0.019, '#d5dedb')
        } else if (use === 'cycles') {
          k.at(u, 0.416, 0, 0, () => cycle(k, s < 0 ? '#d7a453' : '#83abbd'))
          k.box(u, 1.58, 0.16, room * 0.408, 0.044, 0.222, '#937960')
          for (let j = 0; j < 4; j++) {
            const x = u + (j - 1.5) * 0.323
            k.box(x, 1.741, 0.144, 0.27, 0.281, 0.158, j % 2 ? '#b5b4a7' : '#b76743')
            k.box(x, 1.76, 0.229, 0.145, 0.043, 0.013, white)
          }
        } else {
          // Pair of lit mirrors with a shelf of bottles and chair backs.
          k.box(u, 1.646, 0.08, 1.1, 1.44, 0.054, '#d4bb91')
          k.box(u, 1.646, 0.113, 0.97, 1.32, 0.036, 'glass:#8b9296')
          k.box(u, 1.052, 0.168, 1.46, 0.052, 0.245, '#ecdccd')
          for (let j = 0; j < 4; j++) {
            const x = u + (j - 1.5) * 0.15
            k.cyl(x, 1.185, 0.182, 0.052, 0.055, 0.207, j % 2 ? '#d6baa7' : '#b0c5b8', 7)
            k.cyl(x, 1.307, 0.182, 0.023, 0.023, 0.041, iron, 6)
          }
          k.cyl(u, 0.613, 0.206, 0.038, 0.038, 0.408, 'metal:#c2c2bd', 7)
          k.box(u, 0.873, 0.236, 0.68, 0.474, 0.083, '#2e292d')
        }
        k.box(u, top / 2 + 0.19, 0.296, room / 2 - 0.027, top - 0.4, 0.012, 'plateGlass:#a1b7be')
      }
      k.box(0, top / 2 + 0.19, 0.309, 0.067, top - 0.38, 0.092, paint)
      k.box(0, top - 0.407, 0.309, room, 0.063, 0.092, paint)
    })
  })
}

function flats(k: Kit, x: number, front: boolean) {
  for (const y of [4.79, 7.292]) {
    const large = front ? 2.51 : 1.87
    casement(k, x - 1.19, y, large, 1.38, white, 3)
    casement(k, x + 1.74, y, 1.396, 1.38, white, 2)
    k.box(x - 1.19, y + 0.791, 0.054, large + 0.29, 0.149, 0.148, baseBrick)
    k.box(x + 1.74, y + 0.791, 0.054, 1.67, 0.149, 0.148, baseBrick)
  }
}
const model: BuildingDetail = {
  id: 'w171572753',
  name: 'Thornton Way shops',
  aliases: ['2–8 Thornton Way'],
  view: [-1652.97, -2585.04, -1636.85, -2569.2, 4.23],
  eaves,
  roofRise: ridge - eaves,
  wall: brick,
  roof: tiles,
  mass(k, site) {
    walls(k, site, eaves, (face, foot, i) => {
      const { w, h } = face
      const ground = (x: number) => threshold(k, site, face, x)
      k.box(0, (foot + h) / 2, -0.098, w + 0.024, h - foot, 0.196, brick)
      k.box(0, 0.116 + foot / 2, 0.021, w, 0.232 - foot, 0.069, baseBrick)
      k.box(0, 3.557, 0.041, w, 0.168, 0.139, coping)
      if (i === 6) {
        // The little detached square w171572743 leaves only a narrow slot
        // against the north end. Start the displays beyond its return.
        const blank = 2.84,
          span = (w - blank) / 4
        for (let j = 0; j < 4; j++) {
          const x = blank / 2 + (j - 1.5) * span
          const unit = span - 0.16
          k.at(x, 0, 0, 0, () => {
            if (j === 0) display(k, unit, 'clinic', ground(x + unit / 2 - 0.875), '#d8e3de')
            else if (j === 1) display(k, unit, 'salon', ground(x - unit / 2 + 0.875), '#6a374d')
            else if (j === 3) display(k, unit, 'cycles', ground(x + unit / 2 - 0.875), '#315267')
            else shopUnit(k, unit, 'slate', 4, (u) => ground(x + u))
            k.sign(
              0,
              3.077,
              0.325,
              0.55,
              0.315,
              String(8 - 2 * j),
              'transparent',
              j === 0 ? '#4b453d' : '#eee9dc',
              0,
              { weight: 600 }
            )
          })
          flats(k, x, true)
          k.box(x - span / 2, 1.663, 0.082, 0.186, 3.65, 0.238, baseBrick)
        }
        k.box(0, 3.536, 0.24, w, 0.185, 0.529, coping)
        k.box(0, 3.642, 0.231, w, 0.047, 0.59, iron)
        for (const y of [4.46, 5.61, 6.76, 7.91]) casement(k, -w / 2 + 1.35, y, 0.95, 0.804, white, 2)
        for (const x of [-w / 2 + 0.218, blank / 2, w / 2 - 0.246])
          k.cyl(x, 5.976, 0.112, 0.056, 0.056, 4.8, iron, 7)
        // The hip spans the long block. The stair enclosure at the left
        // continues under a flat cap outside its eaves.
        k.at(0, 0, -4.39, 0, () =>
          pitched(k, { w: w / 2, d: 4.39, eaves, ridge, finish: tiles, wall: brick, hips: [3.76, 3.76] })
        )
        k.box(0.2 - w / 2, 8.474, -4.033, 3.48, 0.138, 6.944, 'metal:#77736e')
        k.box(0.854 - w / 2, 8.465, -8.044, 2.22, 0.127, 1.53, brick)
      } else if (i === 0) {
        // Four yard doors under the flats, with a small kitchen window
        // and transom on each back wall.
        const span = w / 4
        for (let j = 0; j < 4; j++) {
          const x = (j - 1.5) * span,
            door = x - 1.53,
            step = ground(door)
          houseDoor(k, door, step, '#4e5655', white, false)
          k.box(door, step + 2.36, 0.306, 1.561, 0.095, 0.758, iron)
          casement(k, x + 1.33, step + 1.65, 1.84, 1.24, white, 3)
          flats(k, x, false)
          k.cyl(x + span / 2 - 0.12, (8.42 + foot) / 2, 0.123, 0.06, 0.06, 8.42 - foot, iron, 7)
        }
      } else if (i === 7 || i === 3) {
        const x = i === 7 ? 0.92 : 0.21
        for (const y of [4.8, 7.27]) casement(k, x, y, 1.404, 1.28, white, 2)
        if (i === 7) {
          casement(k, -1.42, 1.66, 2.04, 1.21, white, 3)
          k.box(-1.42, 2.385, 0.062, 2.33, 0.18, 0.17, baseBrick)
        }
      } else if (i === 2) {
        houseDoor(k, 0, ground(0), '#496066')
        k.box(0, 2.43, 0.328, 1.8, 0.128, 0.818, coping)
        for (const y of [3.02, 4.62, 6.08, 7.68]) casement(k, 0, y, 1.26, 0.82, white, 2)
      }
    })
    return true
  },
}
export default model
