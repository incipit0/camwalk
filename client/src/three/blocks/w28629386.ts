import type { Kit } from '../kit'
import { aluminium, charcoal, wayfinding } from '../regional/junction'
import { disc, jamb, panel, sheet, shelf, sliders } from '../regional/leisureFacades'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Proctor & Matthews' plan, front elevation and as-built photographs.
// The square has vertical light boxes. Hills Road has horizontal timber
// and metal bands with blue fins. A vertical stair light splits each end.
// https://proctorandmatthews.com/project/hotel-cambridge
// https://www.cambridge2000.com/cambridge2000/html/2004/P71915823.html
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7163967.jpg
const blues = ['#2347a9', '#7bb3da', '#313e87', '#2f5cb2', '#97b6cf', '#2753ae', '#47688e']
const timber = ['#6e4130', '#965636', '#784234', '#945e41']
const frost = ['glass:#798998', 'glass:#405661', 'glass:#a8afb4', 'glass:#62707a']
const steel = 'metal:#65717c'
const base = 4.08,
  storey = 2.82
const roof = base + 4 * storey

function piazza(k: Kit, w: number) {
  const count = 86,
    pitch = w / count
  // Fifteen windows in a typical room row. The architect's 78 light
  // boxes have a narrow perforated edge, staggered between the windows.
  // Positions estimated from the photograph, not the competition artwork.
  const windows = new Set([8, 13, 18, 24, 28, 33, 39, 44, 49, 54, 59, 64, 69, 74, 78])
  // The opaque sill rails separate the rooms. Carry the narrow glazing
  // and returns continuously behind the rails to avoid hidden end faces.
  for (const j of windows) {
    const x = (j + 0.5 - count / 2) * pitch
    const mid = (roof + base) / 2
    k.box(x, mid, 0.026, pitch - 0.104, roof - base, 0.012, frost[(j * 3) % 4])
    for (const s of [-1, 1]) jamb(k, x + s * (pitch / 2 - 0.008), mid, roof - base, 0.015, 0.198, steel)
    panel(k, x - 0.21, mid, 0.05, 0.061, roof - base, '#9eaaa9')
  }
  for (let row = 0; row < 4; row++) {
    const y = base + (row + 0.5) * storey
    const lights = 19 + (row % 2)
    let solid = 0
    for (let j = 0; j < count; j++) {
      if (windows.has(j)) continue
      const x = (j + 0.5 - count / 2) * pitch
      const index = solid++ * lights + row * 13
      const lit = index % (count - windows.size) < lights
      const colour = lit ? '#468bc9' : blues[(j * 3 + row * 2 + Math.floor(j / 3)) % blues.length]
      panel(k, x, y, 0.185, pitch - 0.014, storey - 0.23, colour)
      if (lit) panel(k, x + pitch * 0.397, y, 0.198, pitch * 0.17, storey - 0.26, '!#cec8c0')
    }
    const sill = base + row * storey
    k.box(0, sill, 0.115, w + 0.21, 0.254, 0.301, steel)
    for (const dy of [-0.1, 0.114]) k.box(0, sill + dy, 0.195, w + 0.35, 0.048, 0.268, aluminium)
  }
  for (const s of [-1, 1]) jamb(k, (s * w) / 2, (roof + base) / 2, roof - base, 0, 0.183, steel)
}

function hillsRoad(k: Kit, w: number) {
  // One fin on the north jamb only. The lift core interrupts the run of
  // room windows. Blue faces read in perspective from the bridge.
  const courses = storey / 3,
    pitch = w / 16
  for (let level = 0; level < 12; level++) {
    const y = base + (level + 0.5) * courses
    let timberBays = 0
    for (let i = 0; i < 16; i++) {
      const x = (i - 7.5) * pitch
      const seed = i * 5 + level * 3 + Math.floor(i / 3) + Math.floor(level / 5)
      const wood = seed % 5 < 2
      panel(
        k,
        x,
        y,
        0.108,
        pitch - 0.021,
        courses,
        wood ? timber[(seed + level) % 4] : ['#755044', '#b9b6af', '#9d9391', '#542f33'][(seed + 2 * i) % 4]
      )
      // Adjacent timber panels share five continuous horizontal joints.
      if (wood && level % 3 !== 1) timberBays++
      if (timberBays && (!wood || i === 15)) {
        const centre = x + (((wood ? 1 : -1) - timberBays) * pitch) / 2
        for (let j = -2; j <= 2; j++)
          panel(k, centre, y + j * 0.16, 0.12, pitch * timberBays - 0.022, 0.014, '#4f352b')
        timberBays = 0
      }
      if (level % 3 !== 1 || i === 6) continue
      const centre = x + (((i * 7 + level * 3) % 5) - 2) * 0.28
      panel(k, centre, y, 0.14, 2.259, 0.94, '#192329')
      k.box(centre + 0.026, y, 0.15, 2.065, 0.816, 0.012, frost[(i + level) % 4])
      const left = centre - 1.12
      k.box(left, y, 0.592, 0.066, 0.937, 0.904, blues[(i + level) % blues.length])
      jamb(k, centre + 1.081, y, 0.915, 0.138, 0.31, steel)
    }
  }
  for (let j = 0; j <= 12; j++) {
    const y = base + j * courses
    shelf(k, 0, y, w, 0.014, 0.333, steel)
    panel(k, 0, y, 0.333, w, 0.089, aluminium)
  }
  for (const s of [-1, 1]) jamb(k, (s * w) / 2, (roof + base) / 2, roof - base, 0.001, 0.108, steel)
}

// Pale stone-filled gabion baskets at the base. The stone scan is
// scaled down for the smaller fill. Mesh joints break at the returns.
// https://commons.wikimedia.org/wiki/File:Bicycle_Parking,_Cambridge_Leisure_-_geograph.org.uk_-_631624.jpg
function gabions(k: Kit, x: number, w: number) {
  const l = x - w / 2,
    r = x + w / 2,
    h = 3.109
  const tint = 'flint:#fff7e9'
  k.tri([l, -0.057, 0.074], [r, -0.057, 0.074], [r, h, 0.074], tint, [
    [l * 2, 0],
    [r * 2, 0],
    [r * 2, h * 2],
  ])
  k.tri([l, -0.057, 0.074], [r, h, 0.074], [l, h, 0.074], tint, [
    [l * 2, 0],
    [r * 2, h * 2],
    [l * 2, h * 2],
  ])
  const n = Math.ceil(w / 2.15)
  for (let i = 0; i <= n; i++) panel(k, l + (i * w) / n, h / 2, 0.09, 0.025, h, charcoal)
  for (let i = 1; i < 4; i++) panel(k, x, (i * h) / 4, 0.095, w, 0.02, charcoal)
  for (const end of [l, r]) jamb(k, end, h / 2, h, 0, 0.074, steel)
}

// The grocery fascia wraps the stone corner. The two signs and glazed
// bays are visible from the square. Aisles and displays are estimates.
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7163961.jpg
function grocer(k: Kit, bay: number) {
  const width = 7 * bay,
    shop = -width / 2
  // The rear run of low shelves is broken by dark cross aisles. Keep
  // the stock behind the window displays and the hanging offer boards.
  panel(k, shop, 1.47, 0.021, width, 3.033, '#303739')
  panel(k, shop, 1.604, 0.034, width, 1.265, '#675847')
  panel(k, shop, 2.161, 0.046, width, 0.184, '#b36334')
  panel(k, shop, 2.048, 0.054, width, 0.044, '!#ddbb8d')
  for (let i = 0; i < 7; i++) {
    const x = (i - 6.5) * bay
    const rack = x + (i % 2 ? 0.411 : -0.447)
    panel(k, rack, 1.219, 0.061, 2.621, 1.491, '#363430')
    for (let j = 0; j < 2; j++) {
      const y = 1.314 + j * 0.302
      for (let n = 0; n < 3; n++) {
        const seed = i * 3 + j + n * 2
        const tint = ['#966c4f', '#929573', '#956356', '#747d77', '#b99d6d'][seed % 5]
        panel(k, rack + (n - 1) * 0.829, y + 0.112, 0.074, 0.793, 0.204, tint)
      }
      panel(k, rack, y, 0.087, 2.595, 0.054, '#b0a38a')
    }
    panel(k, rack, 1.926, 0.079, 2.267, 0.036, '!#e8d7ad')
    panel(k, x, 2.413, 0.137, bay - 0.74, 0.061, '!#fff5d7')
    if (i % 3 !== 1) {
      const p = x + (i % 2 ? -0.89 : 1.07)
      panel(k, p, 1.476, 0.178, 0.739, 1.127, '#b6b2a4')
      panel(k, p, 1.564, 0.185, 0.675, 0.855, i % 2 ? '#365674' : '#b86239')
      for (const offset of [-0.153, 0.172, 0.231]) panel(k, p, 1.55 + offset, 0.19, 0.5, 0.031, '#eddfc1')
    }
  }
  // The two lower shelves run the full length of the windows. Alternate
  // bays have a third course below the hanging cards.
  const display = (x: number, y: number, span: number) => {
    shelf(k, x, y, span - 0.33, 0.112, 0.167, steel)
    panel(k, x, y, 0.167, span - 0.33, 0.048, '#b5b6aa')
  }
  const packs = ['#8d7355', '#af8938', '#7d453f', '#878b71', '#3b5251', '#bdb089']
  for (let j = 0; j < 3; j++) {
    const y = 0.344 + j * 0.346
    if (j < 2) display(shop, y, width)
    for (let i = 0; i < 7; i += j === 2 ? 2 : 1) {
      const x = (i - 6.5) * bay
      if (j === 2) display(x, y, bay)
      for (let n = 0; n < 4; n++) {
        const seed = n * 5 + i * 3 + j
        const u = x + (n - 1.5) * 0.89
        const h = 0.197 + (seed % 3) * 0.035
        panel(k, u, y + h / 2, 0.132, 0.869, h, packs[seed % packs.length])
        if (seed % 2) panel(k, u, y + 0.059, 0.175, 0.217, 0.086, '#e6d9b6')
      }
    }
  }
  k.box(shop, 1.435, 0.191, width, 2.85, 0.029, 'plateGlass:#738b95')
}

function arcade(k: Kit, w: number) {
  const half = w / 2,
    bay = w / 16,
    entrance = 4.5 * bay
  gabions(k, -half + bay / 2, bay)
  gabions(k, half - bay / 2, bay)
  const shop = -3.5 * bay
  grocer(k, bay)
  // Square-facing lobby remains on its original bay.
  for (let i = 8; i < 15; i++) {
    const x = (i - 7.5) * bay
    if (i === 12) {
      panel(k, x, 1.281, 0.018, bay, 2.633, '#29323b')
      panel(k, x, 1.104, 0.041, 1.841, 2.224, '#433f3a')
      for (const s of [-1, 1]) {
        panel(k, x + s * 1.102, 1.19, 0.053, 0.343, 2.392, '#78858d')
        panel(k, x + s * 0.587, 2.17, 0.055, 0.295, 0.044, '!#f9dcae')
      }
      continue
    }
    k.box(x, 1.501, 0.054, bay - 0.01, 3.05, 0.095, 'cafeWindow:#899ba4')
    k.box(x, 1.515, 0.147, 0.064, 3.059, 0.131, steel)
    panel(k, x, 1.374, 0.135, bay - 0.084, 0.091, '#b3bcb9')
  }
  for (let i = 1; i <= 15; i++) {
    const x = (i - 8) * bay
    k.box(x, 1.535, 0.149, 0.106, 3.142, 0.227, steel)
    if (i < 8) k.box(x + bay / 2, 1.421, 0.197, 0.079, 2.858, 0.142, aluminium)
  }
  k.box(shop, 0.132, 0.206, bay * 7, 0.288, 0.123, charcoal)
  k.box(shop, 2.242, 0.196, bay * 7, 0.059, 0.104, aluminium)
  k.box(entrance, 2.85, 0.259, bay, 0.711, 0.484, '#245391')
  for (const s of [-1, 1]) k.box(entrance + s * 1.884, 1.28, 0.247, 0.19, 2.645, 0.462, '#285a9a')
  sliders(k, entrance, 0.152, 3.52)
  k.box(entrance, 2.538, 0.698, 4.194, 0.129, 1.385, steel)
  k.sign(entrance, 2.896, 0.517, 3.283, 0.559, 'Travelodge', 'transparent', '#f8f8f3', 0, wayfinding)
  k.box(-w / 4, 3.354, 0.155, half + 0.441, 0.994, 0.322, '#272c31')
  // Two wordmarks on the same beam. Share one strip per colour, using
  // the Arial word and space widths to centre both over their shop bays.
  const mid = -4.1 * bay,
    spacing = 4.16 * bay
  const style = { ...wayfinding, pixelsPerMetre: 96 }
  k.sign(
    mid - 0.706,
    3.364,
    0.332,
    spacing + 4.233,
    0.754,
    'Sainsbury’s' + ' '.repeat(75) + 'Sainsbury’s',
    'transparent',
    '#ff842e',
    0,
    style
  )
  k.sign(
    mid + 2.498,
    3.364,
    0.339,
    spacing + 2.184,
    0.738,
    'Local' + ' '.repeat(90) + 'Local',
    'transparent',
    '#f6f2e9',
    0,
    style
  )
}

function end(k: Kit, w: number, south: boolean) {
  gabions(k, 0, w)
  const dir = south ? 1 : -1
  panel(k, dir * w * 0.27, (roof + base) / 2, 0.143, w * 0.457, roof - base, '#879299')
  k.box(0, (roof + base) / 2, 0.035, 1.36, roof - base, 0.012, 'glass:#7393a1')
  for (let j = 0; j < 12; j++) {
    const y = base + ((j + 0.5) * storey) / 3
    const wood = [0, 2, 5, 7, 8, 10].includes(j)
    panel(k, -dir * w * 0.27, y, 0.142, w * 0.457, storey / 3, wood ? timber[j % 4] : '#949ba0')
    for (const side of [-1, 1]) {
      const l = side * w * 0.272
      shelf(k, l, y - 0.47, w * 0.455, 0.112, 0.31, steel)
      panel(k, l, y - 0.47, 0.31, w * 0.455, 0.092, aluminium)
    }
    panel(k, 0, y - 0.47, 0.125, 1.36, 0.057, steel)
  }
  for (const s of [-1, 1]) {
    k.box(s * 0.676, (base + roof) / 2, 0.15, 0.122, roof - base, 0.369, steel)
    jamb(k, (s * w) / 2, (base + roof) / 2, roof - base, 0, 0.153, steel)
  }
  // Three blue panel widths turn the corner beyond the stair.
  for (let i = 0; i < 3; i++)
    panel(k, dir * (w / 2 - (i + 0.5) * 0.787), (base + roof) / 2, 0.351, 0.778, roof - base, blues[i])
  for (let j = 0; j < 4; j++) k.box(dir * (w / 2 - 1.18), base + j * storey, 0.231, 2.431, 0.243, 0.33, steel)
  jamb(k, (dir * w) / 2, (base + roof) / 2, roof - base, 0.145, 0.354, steel)
  jamb(k, dir * (w / 2 - 2.366), (base + roof) / 2, roof - base, 0.145, 0.354, steel)
  if (south) {
    k.box(3.12, 10.227, 0.379, 1.761, 9.424, 0.275, '#193c70')
    disc(k, 3.12, 14.117, 0.533, 0.706, '#dfdfd7', 0.53)
    disc(k, 3.12, 14.117, 0.545, 0.641, '#215c93', 0.468)
    const crest = [14.194, 14.332, 14.376, 14.37, 14.325, 14.207]
    const fold = [14.194, 14.147, 14.041, 13.981, 14.033, 14.207]
    for (let i = 0; i < 5; i++) {
      const x = 2.55 + i * 0.228
      const a: [number, number, number] = [x, crest[i], 0.558],
        b: [number, number, number] = [x + 0.228, fold[i + 1], 0.558]
      if (i) k.tri(a, [x, fold[i], 0.558], b, '#cb3841')
      if (i < 4) k.tri(a, b, [x + 0.228, crest[i + 1], 0.558], '#cb3841')
    }
    k.sign(3.12, 9.553, 0.535, 7.905, 1.479, 'Travelodge', 'transparent', '#f9f9f4', 0, {
      ...wayfinding,
      vertical: true,
    })
    k.box(4.112, 3.353, 0.156, 8.201, 0.991, 0.337, '#272c31')
    k.sign(4.112, 3.354, 0.345, 7.014, 0.813, 'Sainsbury’s Local', 'transparent', '#f1a05d', 0, wayfinding)
  }
}

const model: BuildingDetail = {
  id: 'w28629386',
  name: 'Travelodge Cambridge Central',
  aliases: ['Cambridge Central Travelodge'],
  view: [1306, 1519, 1281, 1533, 6.9],
  eaves: roof,
  roofRise: 0,
  roof: 'metal:#71797b',
  wall: '#404b53',
  facade(k, { a, w }) {
    k.box(0, 3.559, 0.049, w, 0.913, 0.17, steel)
    for (const y of [3.122, 3.965]) k.box(0, y, 0.117, w + 0.145, 0.08, 0.234, aluminium)
    k.box(0, roof + 0.203, 0.029, w + 0.344, 0.629, 0.42, 'metal:#879199')
    k.box(0, roof + 0.536, 0.067, w + 0.39, 0.072, 0.478, aluminium)
    const n = Math.round(w / 3.85)
    for (let j = 1; j < n; j++) panel(k, (j / n - 0.5) * w, 3.545, 0.152, 0.067, 0.824, charcoal)
    if (near(a, 1279.3, 1577.7)) {
      piazza(k, w)
      arcade(k, w)
    } else if (near(a, 1265.4, 1512.7)) {
      hillsRoad(k, w)
      gabions(k, 0, w)
      for (const x of [-21, 4, 24]) {
        k.box(x, 1.261, 0.097, 2.221, 2.604, 0.117, charcoal)
        for (const s of [-1, 1]) panel(k, x + s * 0.509, 1.236, 0.172, 0.972, 2.47, steel)
        k.box(x, 2.641, 0.145, 2.35, 0.108, 0.361, aluminium)
      }
    } else end(k, w, near(a, 1263.2, 1577.5))
    return true
  },
  extra(k) {
    // The end frames have an inclined screen in elevation, with deep
    // ties visible against the sky above each stair.
    for (const [x, z] of [
      [1271.4, 1574.8],
      [1273.2, 1515.7],
    ]) {
      k.at(x, roof, z, -0.031, () => {
        k.box(0, 0.793, 0, 7.86, 1.53, 3.497, steel)
        for (const s of [-1, 1]) {
          const d = s * 2.176
          sheet(k, [-6.757, 0.342, d], [1.421, 0.342, d], [1.421, 2.657, d], [-6.757, 0.616, d], '#939a9e')
          for (const u of [1.483, 3.038]) k.box(u, 1.333, d, 0.116, 2.667, 0.128, steel)
          k.box(4.893, 1.523, d, 4.403, 0.114, 0.136, steel, 0, 0, -0.543)
        }
        for (let i = 0; i < 9; i++) k.box(-6.702 + i, 0.634 + i * 0.249, 0, 0.117, 0.102, 4.847, steel)
        for (const y of [0.91, 1.742, 2.658]) k.box(2.234, y, 0, 1.637, 0.099, 4.478, aluminium)
      })
    }
  },
}
export default model
