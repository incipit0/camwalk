import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel } from '../regional/hughesHall'
import {
  cap,
  deck,
  frame,
  from,
  frustum,
  glass,
  lead,
  metal,
  pipe,
  rect,
  ribbon,
  seen,
  shell,
  stone,
} from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// Lee Seng Tee Library, Wolfson College. Reading room under a low metal roof over an open
// brick ground storey, with a clock tower in the middle of the court side.
// Seen: court side in April 2010, December 2020 and September 2023, south end, roof and
// stair to the east in an air photograph of about 2018.
// https://www.cambridge-colleges.co.uk/wolfson-college/
// https://www.wolfson.cam.ac.uk/sites/default/files/2023-09/leelibray3_2.jpg
// https://commons.wikimedia.org/wiki/File:Lee_Seng_Tee_Library,_Wolfson_College,_Cambridge.jpg
// https://www.wolfson.cam.ac.uk/about/our-history
// Measured: eaves 7.2 m, ridge 8.6 m. Environment Agency lidar, December 2019. The tower was
// scaled from the photographs: stone to 8 m, lead to 9.6 m, vane at 13 m.
// Estimated: the garden side north of the stair, and the north end.
const buff = seen('gault:#a27a50'),
  floor = 'flags:#cfc6b4',
  gold = 'metal:#d3b45c',
  white = '#ece8df'
const [sill, head, h] = [3.5, 6.25, 7.15]

/** Stone frame with five bays of reading room windows over deep brick recesses. */
function side(k: Kit, w: number, n: number, dark: number[] = []) {
  const bay = w / n
  k.box(w / 2, 3.02, 0.02, w, 0.62, 0.36, stone)
  k.box(w / 2, 3.42, 0.1, w, 0.14, 0.42, lead)
  k.box(w / 2, 6.55, 0.02, w, 0.62, 0.36, stone)
  k.box(w / 2, h - 0.12, 0.12, w + 0.2, 0.5, 0.42, lead)
  panel(k, 0, w, sill, head, 0.03, glass)
  for (let i = 0; i < n; i++) {
    const x = i * bay
    for (let j = 0; j <= 4; j++) {
      const at = x + 0.24 + (j * (bay - 0.48)) / 4
      k.box(at, (sill + head) / 2, 0.02, j % 4 ? 0.17 : 0.48, head - sill, 0.34, stone)
    }
    k.box(x + bay / 2, sill + 0.85, 0.06, bay - 0.5, 0.05, 0.06, frame)
    // Ground storey
    k.box(x + 0.22, 1.35, -0.12, 0.5, 2.8, 0.62, stone)
    if (dark.includes(i)) ribbonBack(k, x + 0.5, x + bay)
    if (i) pipe(k, x + 0.02, h - 0.2, 0.26)
  }
  k.box(w - 0.24, 1.35, -0.12, 0.5, 2.8, 0.62, stone)
}
function ribbonBack(k: Kit, x: number, X: number) {
  k.at(0, 0, -1.08, 0, () => ribbon(k, x, X, 0.05, 2.7, 2))
}

/** Guardian on a plinth, white stone, about 1.9 m high. */
function guardian(k: Kit, x: number, z: number, hat: boolean) {
  k.box(x, 0.4, z, 0.85, 0.8, 0.8, stone)
  k.at(x, 0.8, z, 0, () => {
    k.cyl(0, 0.45, 0, 0.27, 0.36, 0.9, white, 10)
    k.cyl(0, 1.1, 0, 0.24, 0.3, 0.55, white, 10)
    for (const s of [-1, 1]) k.box(s * 0.3, 1.08, 0.06, 0.16, 0.5, 0.26, white, 0, 0, s * 0.16)
    k.box(0, 1.02, 0.26, 0.42, 0.16, 0.16, white)
    k.cyl(0, 1.52, 0.02, 0.13, 0.15, 0.3, white, 8)
    if (hat) k.cyl(0, 1.75, 0.02, 0.05, 0.19, 0.24, white, 8)
    else k.box(0, 1.72, 0, 0.36, 0.14, 0.24, white)
    k.box(0.36, 0.75, 0.2, 0.05, 1.3, 0.05, white)
  })
}

function clock(k: Kit, x: number, y: number, z: number) {
  k.box(x, y, z + 0.02, 1.62, 1.62, 0.06, frame)
  k.cyl(x, y, z + 0.06, 0.74, 0.74, 0.03, 'matte:#1d1c1b', 24, Math.PI / 2)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    k.box(x + Math.sin(a) * 0.62, y + Math.cos(a) * 0.62, z + 0.085, 0.045, 0.17, 0.015, gold, 0, 0, -a)
  }
  k.box(x - 0.1, y + 0.14, z + 0.1, 0.05, 0.42, 0.015, gold, 0, 0, 0.62)
  k.box(x + 0.13, y - 0.24, z + 0.1, 0.04, 0.6, 0.015, gold, 0, 0, 0.5)
}

const model: BuildingDetail = {
  id: 'w24620642',
  name: 'Lee Seng Tee Library',
  aliases: ['Lee Library, Wolfson College', 'Wolfson College Library'],
  view: [-1078.5, 621.5, -1063.6, 619.6, 4.5],
  wall: stone,
  roof: metal,
  eaves: h,
  roofRise: 0,
  mass(k: Kit, site) {
    if (site.points.length !== 12) return false
    // From the north end of the court side
    from(k, site.points[6], site.points[11], (w) => {
      const back = -11
      const ring = rect(0, w, back, -0.05)
      deck(k, rect(0, w, back, 0), 0.03, floor)
      shell(k, rect(0.4, w - 0.4, back + 1, -1.15), [-0.3, 2.75], buff)
      deck(k, ring, 2.72, stone, true)
      shell(k, ring, [2.72, h], stone, [
        () => {
          k.at(0, 0, 0, 0, () => side(k, 16.4, 5, [4]))
          k.at(18.85, 0, 0, 0, () => side(k, w - 18.85, 5, [0]))
        },
        // The south end is glass from side to side
        (d) => {
          ribbon(k, 0.5, d - 0.5, 0.1, 2.7, 5, stone, 0.3, 0.3)
          ribbon(k, 0.4, d - 0.4, sill, head, 5, frame, 0.09)
          for (const x of [0.25, d - 0.25]) k.box(x, h / 2 - 0.2, 0, 0.5, h, 0.4, stone)
          k.box(d / 2, 3.1, 0.05, d, 0.7, 0.36, stone)
          k.box(d / 2, h - 0.12, 0.12, d + 0.2, 0.5, 0.42, lead)
        },
        (d) => {
          side(k, 14.1, 4)
          k.at(20.5, 0, 0, 0, () => side(k, d - 20.5, 4))
        },
        (d) => {
          for (const x of [0.25, d - 0.25]) k.box(x, h / 2 - 0.2, 0, 0.5, h, 0.4, stone)
          ribbon(k, 2, d - 2, sill, head, 6, stone, 0.2, 0.2)
          k.box(d / 2, h - 0.12, 0.12, d + 0.2, 0.5, 0.42, lead)
        },
      ])
      cap(k, [0, w, back, 0], 'x', {
        eaves: h + 0.1,
        ridge: 8.65,
        finish: metal,
        wall: lead,
        hips: [4.5, 4.5],
        over: 0.3,
        trim: lead,
      })
      // Stair to the east
      shell(k, rect(14.2, 20.5, -14.2, back), [-0.35, 6], stone, [
        null,
        (d) => ribbon(k, 0.5, d - 0.5, 0.1, 5.4, 2),
        (d) => {
          ribbon(k, 0.6, d - 0.6, 0.1, 2.6, 4)
          ribbon(k, 0.6, d - 0.6, 3.4, 5.4, 6)
          k.box(d / 2, 2.95, 0.25, d + 0.2, 0.3, 0.6, lead)
        },
        (d) => ribbon(k, 0.5, d - 0.5, 0.1, 5.4, 2),
      ])
      k.box(17.35, 6.1, -12.6, 6.6, 0.3, 3.5, lead)
      // Clock tower
      const [l, r, out] = [16.35, 18.9, 2.7],
        x = (l + r) / 2
      for (const s of [l + 0.3, r - 0.3]) k.box(s, 3.85, out / 2, 0.6, 8.3, out, stone)
      k.box(x, 3.85, out / 2 - 0.12, r - l - 1.1, 8.3, out - 0.24, buff)
      clock(k, x, 5.5, out - 0.24)
      const top: Vec2[] = rect(l - 0.12, r + 0.12, -0.6, out + 0.12)
      shell(k, top, [7.95, 8.5], lead)
      deck(k, top, 8.5, lead)
      shell(k, rect(l + 0.3, r - 0.3, -0.2, out - 0.2), [8.5, 9.6], lead, [
        (d) => {
          for (let i = 0; i < 5; i++) k.box(d / 2, 8.68 + i * 0.17, 0.03, 1.2, 0.05, 0.1, 'metal:#5d636a', -0.5)
        },
      ])
      deck(k, rect(l + 0.3, r - 0.3, -0.2, out - 0.2), 9.6, lead)
      // Bell turret and vane
      const z = out / 2 - 0.1
      for (const a of [-1, 1])
        for (const b of [-1, 1]) k.box(x + a * 0.34, 10.15, z + b * 0.34, 0.12, 1.1, 0.12, lead)
      k.cyl(x, 10.1, z, 0.1, 0.24, 0.4, 'metal:#6d7a6e', 10)
      k.box(x, 10.74, z, 1.05, 0.1, 1.05, lead)
      frustum(k, [x - 0.5, x + 0.5, z - 0.5, z + 0.5], [10.78, 11.35], 0.42, lead)
      k.rod(x, 11.3, z, x, 13, z, 0.025, frame, 6)
      k.box(x, 12.2, z, 0.7, 0.03, 0.03, frame)
      k.box(x, 12.2, z, 0.03, 0.03, 0.7, frame)
      k.box(x + 0.1, 12.7, z, 0.75, 0.2, 0.02, gold)
      guardian(k, l + 0.25, out + 0.55, false)
      guardian(k, r - 0.25, out + 0.55, true)
    })
    return true
  },
}
export default model
