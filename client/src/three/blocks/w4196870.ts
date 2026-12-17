import type { Kit } from '../kit'
import { aluminium, charcoal, vestibule, wayfinding } from '../regional/junction'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Caunton's four-storey steel frame, with an open roof deck. The access
// runs w1337816023/4 both terminate on the short face east of the lift.
// https://www.caunton.co.uk/Project.aspx?id=100
// https://commons.wikimedia.org/wiki/File:Car_park,_Cambridge_Leisure_Park_-_geograph.org.uk_-_5570671.jpg
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7646198.jpg
const sage = '#82998b',
  deck = 2.82
const web = 'metal:#667177',
  beam = 'metal:#859196'

function frame(k: Kit, w: number, entrance: boolean) {
  const bays = Math.max(2, Math.round(w / 5.85)),
    span = w / bays
  for (let floor = 0; floor <= 4; floor++) {
    const y = floor * deck
    if (!entrance || floor > 0) {
      k.box(0, y + 0.39, 0.089, w, 0.772, 0.231, web)
      k.box(0, y + 0.95, 0.226, w, 0.082, 0.118, aluminium)
      k.box(0, y + 0.71, 0.216, w, 0.087, 0.105, beam)
    }
    k.box(0, y - 0.092, 0.209, w, 0.189, 0.375, beam)
    if (floor === 4) break
    k.box(0, y + 2.41, 0.041, w, 0.113, 0.116, web)
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5 - bays / 2) * span
      k.box(x, y + 2.158, 0.035, 1.55, 0.033, 0.048, '!#ffedcd')
      k.box(x + span * 0.28, y + 1.63, 0.049, 0.101, 1.59, 0.105, charcoal)
    }
  }
  // Approximate the galvanised mesh with recessed vertical wires between
  // the external H-section columns. Leave the two entry lanes unscreened.
  const bottom = entrance ? deck : 0
  const height = 4 * deck + 1.43 - bottom
  for (let i = 0; i < bays * 11; i++)
    k.box((i / (bays * 11) - 0.5) * w, bottom + height / 2, 0.259, 0.02, height, 0.026, web)
  for (let i = 0; i <= bays; i++) {
    const x = (i - bays / 2) * span
    k.box(x, 6.46, 0.116, 0.141, 13.01, 0.299, beam)
    k.box(x, 6.45, 0.266, 0.247, 13.01, 0.049, aluminium)
    k.box(x, 12.94, 0.15, 0.201, 0.162, 0.96, charcoal)
  }
  k.box(0, 12.92, 0.626, w + 0.12, 0.176, 0.185, charcoal)
  if (!entrance) return
  k.box(0, 2.408, 0.365, w, 0.579, 0.27, '#263536')
  k.sign(
    0,
    2.41,
    0.51,
    w - 0.48,
    0.494,
    'CAMBRIDGE LEISURE   •   CAR PARK',
    'transparent',
    '#e9eeeb',
    0,
    wayfinding
  )
  for (const s of [-1, 1]) {
    const x = s * w * 0.25
    k.box(x, 0.057, 0.141, w / 2 - 0.39, 0.153, 0.296, 'asphalt:#706e68')
    for (const a of [-1, 1]) k.box(x + a * (w / 4 - 0.54), 0.47, 0.193, 0.16, 0.95, 0.21, '#cba741')
  }
}

const model: BuildingDetail = {
  id: 'w4196870',
  name: 'Cambridge Leisure Park car park',
  aliases: ['Clifton Way car park'],
  view: [1297.2, 1449, 1283.4, 1430.5, 5.5],
  eaves: 4 * deck,
  roofRise: 0,
  roof: 'asphalt:#8a8780',
  wall: '#252c30',
  extra(k, { points }) {
    // Meet the north pavement of Clifton Way below the mapped kerb and
    // both vehicle lanes. The stair chamfers leave a tapering apron.
    const back = (x: number) => 1438 + ((x - 1271.9) * 0.8) / 38.1
    for (let i = 3; i < 11; i++) {
      const [x, z] = points[i],
        [u, v] = points[i + 1]
      const finish = i < 10 ? 'pavement:#c5beb0' : 'asphalt:#898781'
      k.tri([x, -0.041, z], [x, -0.041, back(x)], [u, -0.041, back(u)], finish)
      k.tri([x, -0.041, z], [u, -0.041, back(u)], [u, -0.041, v], finish)
    }
    // The stair roof projects slightly above the open deck.
    const stair = points.slice(0, 11)
    stair.forEach(([x, z], i) => {
      const [u, v] = stair[(i + 1) % stair.length]
      k.tri([1276.8, 13.65, 1431.3], [x, 13.65, z], [u, 13.65, v], beam)
    })
  },
  facade(k, { a, w, h }) {
    if (w > 9) {
      frame(k, w, near(a, 1283.5, 1430.5))
      return true
    }
    // Fold the green stair enclosure around the surveyed chamfered plan.
    k.box(0, 6.79, 0.02, w + 0.012, 13.68, 0.134, sage)
    k.box(0, 13.65, 0.029, w + 0.014, 0.102, 0.173, aluminium)
    if (near(a, 1272.5, 1435.7)) {
      k.box(1.79, 7.05, 0.123, 1.317, 12.96, 0.108, 'glass:#7f979e')
      for (let i = 0; i <= 9; i++) k.box(1.79, 0.59 + (i * h) / 8, 0.191, 1.37, 0.061, 0.05, aluminium)
      for (const x of [1.13, 2.45]) k.box(x, 7.05, 0.19, 0.079, 12.96, 0.058, aluminium)
      vestibule(k, -0.59, 3.08, 0.171, aluminium, 'plateGlass:#536565')
      const style = { ...wayfinding, vertical: true, raised: true }
      k.sign(0.5, 10.35, 0.124, 5.82, 0.925, 'CAMBRIDGE', 'transparent', '#fafcf6', 0, {
        ...style,
        weight: 400,
      })
      k.sign(-0.47, 11.1, 0.124, 4.32, 0.925, 'LEISURE', 'transparent', '#fafcf6', 0, style)
    } else if (near(a, 1281.6, 1434.1)) {
      k.box(0, 8.78, 0.143, 2.02, 2.02, 0.194, '#275f93')
      k.sign(0, 8.78, 0.26, 1.89, 1.89, 'P', 'transparent', '#faf9f0', 0, { ...wayfinding, height: 1.14 })
    }
    return true
  },
}
export default model
