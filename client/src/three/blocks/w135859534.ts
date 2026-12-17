import type { Kit } from '../kit'
import { aluminium, charcoal, leisureSquare, vestibule, wayfinding } from '../regional/junction'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Looking east across the square. Distances along the wall are measured
// from the north corner. The first portal meets path w587712632 at 38.8 m.
// https://www.junction.co.uk/wp-content/uploads/2024/06/TAFF-Visual-Story-2024.pdf#page=2
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7646199.jpg
const chalk = 'plaster:#eeeae2',
  sage = 'metal:#80a18b'
const sandstone = 'stone:#d6ba8a'

function lobby(k: Kit) {
  const bay = 2.1
  // The glass wall runs behind both entrance drums. Thin secondary rails
  // and spider clamps sit in front of the larger mullions.
  for (let i = 0; i < 13; i++) {
    const x = 34 + i * bay
    k.box(x + bay / 2, 7.05, 0.045, bay, 14.16, 0.11, i % 3 === 1 ? 'glass:#62818b' : 'glass:#7596a0')
    for (let row = 1; row < 7; row++) {
      const y = row * 2.02
      k.box(x, y, 0.196, 0.204, 0.048, 0.067, charcoal)
      k.box(x, y, 0.194, 0.048, 0.204, 0.065, charcoal)
    }
    k.box(x, 7, 0.13, 0.068, 14.18, 0.12, aluminium)
  }
  for (let i = 1; i <= 7; i++) k.box(47.65, 2.02 * i, 0.13, 27.3, 0.063, 0.101, aluminium)
  k.box(47.65, 14.32, 0.17, 27.3, 0.34, 0.81, charcoal)
  for (const x of [38.8, 44.12, 56.65]) {
    k.box(x, 1.47, 0.167, 4.97, 2.98, 0.08, '#223333')
    vestibule(k, x, 4.12, 0.242, aluminium, 'plateGlass:#5b7678')
    for (const s of [-1, 1]) k.box(x + s * 2.39, 1.479, 0.66, 0.35, 3.033, 1.151, sage)
    k.box(x, 3.01, 0.66, 5.13, 0.34, 1.151, sage)
  }
  k.box(41.46, 3.66, 0.44, 10.9, 0.936, 0.64, '#151f24')
  for (let i = 0; i < 5; i++) k.box(41.46, 3.28 + i * 0.171, 0.78, 10.9, 0.051, 0.078, charcoal)
  k.sign(41.46, 3.67, 0.84, 8.24, 0.787, 'the light   IMAX', 'transparent', '#f2f3e8', 0, wayfinding)
}

function restaurants(k: Kit, from: number, to: number, count: number) {
  const pitch = (to - from) / count
  for (let i = 0; i < count; i++) {
    const x = from + (i + 0.5) * pitch
    const mullion = (pitch - 0.49) / 6
    k.cyl(x - pitch / 2 + 0.19, 2.62, 0.394, 0.268, 0.277, 5.32, 'portland:#dfdcd1')
    k.box(x, 2.48, 0.042, pitch, 5.04, 0.113, charcoal)
    k.box(x, 1.76, 0.106, pitch - 0.47, 3.56, 0.097, 'restaurantWindow:#d8c9bc')
    for (const n of [-2, -1, 1, 2]) k.box(x + n * mullion, 1.76, 0.19, 0.076, 3.58, 0.107, aluminium)
    k.box(x, 2.56, 0.188, pitch - 0.45, 0.093, 0.077, aluminium)
    vestibule(k, x, 2.3, 0.221, charcoal, 'plateGlass:#475556')
    k.box(x, 0.142, 0.177, pitch - 0.44, 0.309, 0.148, charcoal)
    k.box(x, 4.262, 0.234, pitch - 0.52, 1.209, 0.275, x < 34 ? '#b58159' : '#393739')
    if (x < 34) {
      const step = (pitch - 0.68) / 6
      for (let j = 0; j < 6; j++) {
        const left = x + (j - 3) * step
        k.rod(left, 3.69, 0.393, left + step, 4.82, 0.393, 0.043, '#613f2f')
        k.rod(left, 4.82, 0.397, left + step, 3.69, 0.397, 0.035, '#c96133')
      }
    }
  }
}

function southWing(k: Kit, w: number) {
  const span = w - 61.3,
    x = 61.3 + span / 2
  restaurants(k, 61.3, w, 5)
  k.box(x, 10.94, 0.21, span, 11.7, 0.46, chalk)
  k.box(x, 5.16, 0.341, span, 0.47, 0.82, chalk)
  k.box(71.9, 7.66, 0.463, 21.15, 4.43, 0.106, 'glass:#68828a')
  for (let i = 0; i <= 10; i++) k.box(61.38 + i * 2.11, 7.66, 0.54, 0.091, 4.49, 0.19, aluminium)
  k.box(71.9, 7.04, 0.56, 21.15, 0.071, 0.13, aluminium)
  for (const p of [97.44, 108.32]) {
    k.box(p, 7.78, 0.474, 4.62, 4.31, 0.109, 'glass:#67818a')
    k.box(p, 7.78, 0.57, 0.11, 4.32, 0.169, aluminium)
    k.box(p, 8.78, 0.57, 4.59, 0.11, 0.169, aluminium)
  }
  for (let i = 1; i < 10; i++) k.box(61.3 + (i * span) / 10, 13.32, 0.45, 0.023, 6.87, 0.023, '#c8c5bf')
  k.box(66.77, 4.27, 0.542, 10.58, 1.209, 0.38, '#a3292a')
  k.sign(66.77, 4.27, 0.744, 7.6, 1.08, 'FIVE GUYS', 'transparent', '#fffcf3', 0, {
    ...wayfinding,
    weight: 900,
    raised: true,
  })
}

const model: BuildingDetail = {
  id: 'w135859534',
  name: 'Cambridge Leisure Park',
  aliases: ['The Light Cambridge', 'Tenpin Cambridge', 'Cambridge Leisure'],
  view: [1295, 1522.4, 1324.2, 1508.6, 6.8],
  wall: sandstone,
  eaves: 16.72,
  roof: 'metal:#86827d',
  roofRise: 0,
  // Set the curtain wall back behind the original footprint so the
  // full depth of the green entrance boxes stays out of the walkway.
  shell(b) {
    return { ...b, points: [...b.points.slice(0, -2), [1326.62, 1469.84], [1322.82, 1585.74]] }
  },
  extra: leisureSquare,
  facade(k, { a, w, h }) {
    if (near(a, 1326.62, 1469.84)) {
      k.at(-w / 2, 0, 0, 0, () => {
        restaurants(k, 0, 34, 3)
        k.box(17, 9.68, 0.31, 34, 9.11, 0.75, chalk)
        k.box(17, 5.12, 0.33, 34, 0.133, 0.779, aluminium)
        k.sign(28.23, 4.262, 0.48, 5.65, 1.13, 'Nando’s', 'transparent', '#b82123', 0, {
          weight: 900,
          raised: true,
          height: 1.14,
        })
        k.sign(6.33, 15.48, 0.127, 7.8, 1.96, 'the light', 'transparent', '#faf8f1', 0, {
          ...wayfinding,
          weight: 400,
          raised: true,
        })
        k.sign(13.11, 15.25, 0.127, 5.73, 1.34, 'IMAX', 'transparent', '#2970ae', 0, {
          ...wayfinding,
          weight: 900,
          raised: true,
        })
        k.sign(28.1, 15.47, 0.127, 7.03, 1.953, 'tenpin', 'transparent', '#a6daca', 0, {
          ...wayfinding,
          weight: 400,
          raised: true,
        })
        lobby(k)
        southWing(k, w)
      })
    } else {
      k.box(0, 0.319, 0.047, w, 0.707, 0.168, 'stone:#aca79b')
      k.box(0, 5.16, 0.054, w, 0.19, 0.21, aluminium)
      if (w > 12) {
        const panels = Math.ceil(w / 5)
        for (let i = 0; i < panels; i++)
          k.box(((i + 0.5 - panels / 2) * w) / panels, 11.04, 0.047, 0.084, 11.54, 0.121, 'stone:#b89f7d')
        k.box(0, 1.53, 0.029, 3.23, 3.13, 0.116, charcoal)
        for (let i = 0; i < 12; i++) k.box(0, 0.17 + i * 0.245, 0.099, 3.18, 0.055, 0.059, aluminium)
      }
    }
    k.box(0, h, 0.066, w, 0.199, 0.439, aluminium)
    return true
  },
}
export default model
