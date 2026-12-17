import type { Kit } from '../kit'
import { aluminium, charcoal, vestibule, wayfinding } from '../regional/junction'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Proctor and Matthews' coloured rainscreen. The long elevation across
// the square is blue, the Hills Road elevation uses warm oxide panels.
// https://www.cambridge2000.com/cambridge2000/html/2004/P71915823.html
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7163967.jpg
const east = ['#22479b', '#658ab8', '#29488c', '#5092c5', '#83acc7', '#2049a5', '#375b99', '#97afbe']
const west = ['#7b4b39', '#a37b5d', '#6e4635', '#a77656', '#af8a74', '#794c3b', '#97654a', '#bea18b']
const base = 4.48,
  storey = 2.94
const roof = base + 4 * storey

function rooms(k: Kit, w: number, colours: string[]) {
  const pitch = w / 17
  for (let bay = 0; bay < 17; bay++) {
    const x = (bay - 8) * pitch
    // Unequal panel widths repeat vertically across each floor. The slender
    // side light sits flush with the skin, between two folded metal reveals.
    let edge = x - pitch / 2
    for (const [i, width] of [0.64, 0.36, 0.72, 0.49, 0.61, pitch - 2.82].entries()) {
      const tint = colours[(bay * 5 + i * 3 + (bay % 3)) % colours.length]
      if (i === 4) {
        k.box(edge + width / 2, (roof + base) / 2, 0.037, width, roof - base, 0.06, 'glass:#889ca7')
        for (const s of [0, width])
          k.box(edge + s, (roof + base) / 2, 0.115, 0.064, roof - base, 0.24, aluminium)
      } else {
        k.box(edge + width / 2, (roof + base) / 2, 0.069, width - 0.013, roof - base, 0.145, tint)
      }
      edge += width
    }
  }
  for (let i = 0; i <= 4; i++) {
    const y = base + i * storey
    k.box(0, y - 0.065, 0.15, w, 0.145, 0.235, charcoal)
    k.box(0, y + 0.029, 0.22, w, 0.06, 0.165, aluminium)
  }
}

function arcade(k: Kit, w: number) {
  k.box(0, 1.82, 0.044, w, 3.72, 0.12, 'stock:#c6bca6')
  const bay = w / 16
  for (let i = 1; i < 16; i++) {
    const x = (i - 7.5) * bay
    if (i === 12) vestibule(k, x, 3.67, 0.175, aluminium, 'plateGlass:#526f7c')
    else {
      k.box(x, 1.41, 0.116, bay - 0.18, 2.76, 0.09, i < 8 ? 'retailWindow:#cfced0' : 'cafeWindow:#cac8c1')
      k.box(x, 1.44, 0.185, 0.063, 2.78, 0.101, charcoal)
    }
    k.box(x - bay / 2, 1.83, 0.157, 0.205, 3.74, 0.285, charcoal)
    k.box(x, 0.13, 0.172, bay - 0.2, 0.27, 0.15, charcoal)
    k.box(x, 2.32, 0.18, bay - 0.13, 0.084, 0.12, aluminium)
  }
  k.box(0, 3.23, 0.173, w, 0.936, 0.17, '#242931')
  k.box(0, 3.72, 0.21, w, 0.083, 0.37, aluminium)
  // Shops at the south end. The lobby is closer to the theatre end.
  k.sign(-4.65 * bay, 3.24, 0.27, 6.7, 0.8, 'Sainsbury’s', 'transparent', '#ff923b', 0, wayfinding)
  k.sign(-3.49 * bay, 3.24, 0.27, 2.29, 0.77, 'Local', 'transparent', '#fbfaf1', 0, wayfinding)
  k.box(4.5 * bay, 2.7, 0.69, 5.92, 0.17, 1.36, charcoal)
  k.sign(4.5 * bay, 3.23, 0.27, 5.74, 0.86, 'Travelodge', '#183f75', '#faf9ef', 0, wayfinding)
}

function end(k: Kit, w: number, sign: boolean) {
  k.box(0, 1.85, 0.034, w, 3.79, 0.097, 'stock:#c8bda7')
  k.box(-w * 0.2, 10.35, 0.058, w * 0.55, 11.67, 0.13, '#6d4c46')
  for (let i = 0; i < 16; i++) k.box(0, base + (i * storey) / 4, 0.16, w, 0.104, 0.38, charcoal)
  k.box(0, 10.4, 0.21, 1.24, 11.79, 0.13, 'glass:#98adb3')
  for (const side of [-1, 1]) k.box(side * 0.64, 10.37, 0.3, 0.083, 11.9, 0.21, aluminium)
  if (!sign) return
  k.box(w * 0.303, 10.77, 0.392, 1.68, 9.46, 0.28, '#15386b')
  k.sign(w * 0.303, 10.77, 0.542, 9.1, 1.46, 'Travelodge', 'transparent', '#f9f9f4', 0, {
    ...wayfinding,
    vertical: true,
  })
}

const model: BuildingDetail = {
  id: 'w28629386',
  name: 'Travelodge Cambridge Central',
  aliases: ['Cambridge Central Travelodge'],
  view: [1306, 1519, 1281, 1533, 6.9],
  eaves: roof,
  roofRise: 0,
  roof: 'metal:#71797b',
  wall: '#505d68',
  facade(k, { a, w }) {
    k.box(0, 4.06, 0.052, w, 0.745, 0.168, charcoal)
    k.box(0, roof + 0.12, 0.024, w + 0.23, 0.305, 0.37, aluminium)
    if (near(a, 1279.3, 1577.7)) {
      rooms(k, w, east)
      arcade(k, w)
    } else if (near(a, 1265.4, 1512.7)) {
      rooms(k, w, west)
      k.box(0, 1.84, 0.045, w, 3.77, 0.14, 'stock:#b4a790')
      for (const x of [-21, 4, 24]) {
        k.box(x, 1.23, 0.137, 2, 2.51, 0.1, charcoal)
        k.box(x, 1.25, 0.2, 0.044, 2.5, 0.046, aluminium)
      }
    } else end(k, w, near(a, 1263.2, 1577.5))
    return true
  },
  extra(k) {
    // Sloping plant screen visible from the south across the grass.
    k.at(1271.6, roof, 1573.9, -0.031, () => {
      k.box(0, 0.87, 0, 9.8, 1.74, 4.2, 'metal:#778085')
      for (let i = -4; i <= 4; i++) k.rod(i * 1.17, 0, 3.1, i * 1.17, 2.32, -1.62, 0.068, charcoal)
      k.box(0, 2.28, -1.62, 9.93, 0.152, 0.182, charcoal)
    })
  },
}
export default model
