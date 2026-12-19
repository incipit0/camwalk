import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The 1930s range has a Portland stone arcade to the square and a higher
// Ketton stone bay at Rose Crescent. John Sutton's photos (market-hill/199
// and 82) show the low attic windows, the slit and the two small balconies.
// https://historicengland.org.uk/listing/the-list/list-entry/1200398
// https://www.cai.cam.ac.uk/discover/buildings/st-michaels-court
// https://www.geograph.org.uk/photo/5030770
// https://www.geograph.org.uk/photo/8005736
const portland = 'portland:#e8d9bf',
  shade = 'portland:#bcb098',
  dress = 'stone:#dac39e',
  black = '#232521',
  pale = '#f0dfc4',
  brass = 'metal:#b19464'

// Thin glazing bars lie on the outside of the glass. Only the centre
// mullion casts a noticeable shadow across the casement.
function bar(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  k.tri([l, b, z], [r, b, z], [r, t, z], tint)
  k.tri([l, b, z], [r, t, z], [l, t, z], tint)
}

function casement(k: Kit, x: number, y: number, w: number, h: number, lights: number, seed: number) {
  const panes = ['glass:#64584e', 'glass:#353841', 'glass:#4e5053', 'glass:#676e70', 'glass:#3c4248']
  const frame = '#ece9db'
  k.box(x, y, -0.173, w, h, 0.034, panes[seed % panes.length])
  if (lights % 2 === 0) k.box(x, y, -0.113, 0.065, h, 0.092, frame)
  for (const s of [-1, 1]) {
    bar(k, x + (s * w) / 2, y, -0.13, 0.066, h, frame)
    if (lights > 2) bar(k, x + (s * w) / (lights === 4 ? 4 : 6), y, -0.128, 0.05, h, frame)
    bar(k, x, y + (s * h) / 2, -0.134, w, 0.069, frame)
  }
  for (const dy of [-0.125, 0.181]) bar(k, x, y + dy * h, -0.132, w, 0.038, frame)
  // A few part-drawn curtains give the rooms different depths at dusk.
  if (lights === 4 && seed % 5 < 3) {
    const side = seed % 2 ? 1 : -1
    const drape = y < 6 && side < 0 ? '#65383b' : seed % 3 ? '#8d877f' : '#736c61'
    const width = w * (seed % 3 ? 0.18 : 0.11)
    bar(k, x + side * (w / 2 - width / 2), y, -0.147, width, h, drape)
    bar(k, x + side * (w / 2 - width * 0.7), y, -0.145, 0.042, h, '#665957')
  }
}

// Widths and sill heights are estimates from the photographs. The nine
// principal bays follow the bend independently of the shop divisions.
function rooms(k: Kit, section: number, w: number) {
  const end = section === 3
  const finish = end ? dress : portland
  const top = end ? 16.91 : 15.64
  const centres = [[1.5, 5.37, 9.28, 13.23], [2.07, 6.43, 10.89], [1.5, 5.67, 8.75], [w / 2]][section]
  // The set-back wall is continuous behind the apertures. Fill the
  // spandrels and piers separately so the glass is physically recessed.
  k.box(w / 2, (3.55 + top) / 2, -0.71, w + 0.02, top - 3.55, 0.75, finish)
  let base = 3.55
  for (let floor = 0; floor < 4; floor++) {
    const h = floor === 3 ? 1.51 : 1.921
    const sill = 4.091 + floor * 3.002 + (floor === 3 ? 0.27 : 0)
    const y = sill + h / 2
    k.box(w / 2, (sill + base) / 2, -0.184, w + 0.018, sill - base, 0.448, finish)
    if (!end && floor) {
      k.box(w / 2, base + 0.435, 0.016, w + 0.06, 0.093, 0.314, portland)
      k.box(w / 2, base + 0.376, 0.036, w + 0.025, 0.028, 0.087, shade)
    }
    let left = 0
    for (const [i, x] of centres.entries()) {
      const slit = section === 2 && i === 2
      const width = end ? 1.135 : slit ? 0.316 : 2.515
      const cant = slit || end || floor === 3 ? 0.015 : 0.126
      const edge = x - width / 2 - cant
      if (edge > left) k.box((edge + left) / 2, y, -0.184, edge - left, h, 0.448, finish)
      left = x + width / 2 + cant
      const seed = section * 11 + i * 7 + floor * (i + 2 + floor)
      const corner = section === 0 && i === 0
      if (corner) {
        // The westernmost light turns away towards St Mary's Street.
        const joint = x - width / 4
        k.at(joint - 0.038, 0, 0, -0.245, () => casement(k, -width / 8, y, width / 4, h, 1, seed))
        k.at(joint, 0, 0, 0, () => casement(k, (3 * width) / 8, y, (3 * width) / 4, h, 3, seed))
      } else casement(k, x, y, width, h, end ? 2 : slit ? 1 : 4, seed)
      // One stone face on each side of the opening. The curved corner
      // needs a deeper reveal behind the light turned towards the west.
      for (const s of [-1, 1]) {
        const bent = corner && s < 0
        const inner = x + s * (width / 2 - (bent ? 0.026 : 0.002))
        const outer = x + s * (width / 2 + cant)
        const z = bent ? -0.327 : -0.164
        const a = s < 0 ? outer : inner,
          b = s < 0 ? inner : outer
        const za = s < 0 ? 0.04 : z,
          zb = s < 0 ? z : 0.04
        k.tri([a, sill, za], [b, sill, zb], [b, sill + h, zb], shade)
        k.tri([a, sill, za], [b, sill + h, zb], [a, sill + h, za], shade)
      }
      k.box(x, sill - 0.03, -0.038, width + 2 * cant + 0.11, 0.084, 0.324, finish)
      if (section === 2 && i === 1 && (floor === 1 || floor === 2)) {
        const rail = 'metal:#6c857c'
        k.box(x, sill - 0.115, 0.158, 2.97, 0.149, 0.563, finish)
        k.box(x, sill + 0.41, 0.425, 2.89, 0.037, 0.041, rail)
        for (let j = -8; j <= 8; j++) bar(k, x + j * 0.179, sill + 0.196, 0.425, 0.02, 0.456, rail)
        for (const s of [-1, 1]) k.box(x + s * 1.43, sill + 0.41, 0.223, 0.036, 0.036, 0.425, rail)
      }
    }
    k.box((w + left) / 2, y, -0.184, w - left, h, 0.448, finish)
    base = sill + h
  }
  k.box(w / 2, (base + top) / 2, -0.491, w + 0.027, top - base, 1.062, finish)
  if (end) {
    // Short attic light and projecting hood above the Rose Crescent bay.
    k.box(w / 2, 15.46, 0.046, 0.923, 0.476, 0.036, 'glass:#555956')
    for (const j of [-2, -1, 0, 1, 2]) bar(k, w / 2 + j * 0.226, 15.46, 0.069, 0.043, 0.478, pale)
    for (const s of [-1, 1]) k.box(w / 2, 15.46 + s * 0.226, 0.103, 1.065, 0.073, 0.212, finish)
  }
  k.box(w / 2, top, -0.479, w + 0.082, 0.136, 1.246, finish)
  k.box(w / 2, top + 0.079, -0.47, w + 0.099, 0.037, 1.262, 'metal:#846f5b')
}

// Brass-handled glazed leaves set behind the plane of the displays.
// https://desktop.sociability.app/venuedetails/gails-bakery-cambridge-market-hill-market-hill-cambridge
function entrance(k: Kit, x: number, w: number, wood: string) {
  const clear = 1.94
  k.box(x, 0.067, -0.304, clear + 0.14, 0.066, 0.728, shade)
  k.box(x, 1.393, -0.588, clear, 2.588, 0.013, 'plateGlass:#a9a69b')
  k.box(x, 2.43, -0.542, clear, 0.071, 0.091, wood)
  k.box(x, 0.203, -0.54, clear, 0.218, 0.078, wood)
  for (const side of [-1, 1]) {
    const edge = x + (side * clear) / 2
    k.box(edge, 1.376, -0.453, 0.083, 2.67, 0.425, wood)
    k.box(x + side * 0.022, 1.36, -0.548, 0.042, 2.14, 0.071, wood)
    k.box(x + side * 0.131, 1.188, -0.449, 0.033, 0.664, 0.035, brass)
    for (const y of [0.92, 1.46]) k.box(x + side * 0.131, y, -0.497, 0.026, 0.026, 0.114, brass)
    k.box(x + (side * (w + clear)) / 4, 1.351, -0.29, (w - clear) / 2, 2.641, 0.017, 'plateGlass:#939799')
  }
}

// The bakery's pendant lights, shelves and flour-dusted crusts sit
// between the glass and the shared cafe interior. Stock is illustrative.
// https://gails.com/pages/cambridge-market-hill
// https://www.geograph.org.uk/photo/7662601
function bakery(k: Kit, x: number, w: number, loaves: boolean) {
  const oak = '#a26a41'
  k.box(x, 0.592, -0.557, w - 0.3, 0.511, 0.361, loaves ? oak : '#795442')
  k.box(x, 0.854, -0.526, w - 0.25, 0.057, 0.419, '#d5af81')
  for (const s of [-1, 1]) {
    const u = x + s * w * 0.193
    k.box(u, 2.366, -0.564, 0.021, 0.703, 0.021, '#413327')
    k.cyl(u, 1.998, -0.564, 0.074, 0.16, 0.137, '#efe4d3', 8)
    bar(k, u, 1.926, -0.45, 0.217, 0.017, '!#ffe1a4')
  }
  if (!loaves) return
  for (const y of [0.891, 1.188]) {
    k.box(x, y, -0.53, w - 0.39, 0.036, 0.34, '#d5af81')
    for (let j = 0; j < 6; j++) {
      const u = x + ((j - 2.5) * (w - 0.48)) / 6
      k.cyl(u, y + 0.094, -0.534, 0.108, 0.108, 0.28, j % 2 ? '#af5c20' : '#c2792a', 8, 0, 0, Math.PI / 2)
      for (const s of [-1, 1]) {
        const a = u + s * 0.042
        k.tri([a - 0.026, y + 0.141, -0.433], [a, y + 0.154, -0.439], [a + 0.022, y + 0.185, -0.463], '#efba7c')
      }
    }
  }
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.205), 1.05, -0.414, 0.045, 0.315, 0.049, brass)
}

// Small features facing out of the arcade need only a visible front face.
function disc(k: Kit, x: number, y: number, z: number, radius: number, sides: number, tint: string) {
  let a = x + radius,
    b = y
  for (let i = 1; i <= sides; i++) {
    const angle = (i * Math.PI * 2) / sides
    const u = x + radius * Math.cos(angle),
      v = y + radius * Math.sin(angle)
    k.tri([x, y, z], [a, b, z], [u, v, z], tint)
    a = u
    b = v
  }
}

function basket(k: Kit, x: number) {
  k.box(x, 2.952, 0.057, 0.04, 0.041, 0.436, black)
  for (const s of [-1, 1]) k.rod(x, 2.949, 0.25, x + s * 0.211, 2.474, 0.25, 0.009, black, 5)
  k.cyl(x, 2.41, 0.246, 0.251, 0.103, 0.174, '#44362b', 8)
  k.ball(x, 2.477, 0.257, 0.327, 0.116, 0.209, '#3b5524')
  for (let j = -6; j <= 6; j++) {
    const u = x + j * 0.053,
      y = 2.522 - j * j * 0.004
    const z = 0.478 - j * j * 0.0046
    k.tri(
      [u - 0.061, y, z],
      [u + 0.016, y - (j % 2 ? 0.101 : 0.151), z + 0.005],
      [u + 0.056, y + 0.052, z - 0.016],
      j % 2 ? '#4e732c' : '#293e20'
    )
    disc(k, u, y + (j % 2 ? 0.016 : -0.039), z + 0.01, 0.047, 5, j % 2 ? '#ac1731' : '#da5068')
    if (j % 2) disc(k, u + 0.009, y - 0.076, z + 0.02, 0.024, 5, '#cf314a')
  }
}

// Lit cases either side of the timber entrance at 17 Market Hill.
// https://www.thewosgroupplc.com/news-media/mappin-webb-re-opens-cambridge-boutique-after-an-exciting-renovation-project-this-july/
function watches(k: Kit, x: number, w: number, dark: boolean) {
  const width = w - 0.52
  const lining = dark ? '#244138' : '#ddd1b0'
  k.box(x, 1.372, -0.768, width, 1.74, 0.067, lining)
  for (const s of [-1, 1]) k.box(x + (s * width) / 2, 1.373, -0.568, 0.042, 1.74, 0.397, brass)
  for (let row = 0; row < 4; row++) {
    const y = 0.53 + row * 0.556
    k.box(x, y, -0.553, width, 0.056, 0.377, brass)
    bar(k, x, y - 0.027, -0.358, width - 0.07, 0.021, '!#ffedce')
    if (row === 3) break
    for (let j = -1; j <= 1; j++) {
      const u = x + j * width * 0.294
      const stand = dark ? '#d1bb94' : '#403d39'
      const rise = j === 0 ? 0.154 : 0.098
      k.box(u, y + rise / 2 + 0.022, -0.515, 0.397, rise, 0.176, stand)
      k.box(u, y + rise + 0.169, -0.524, 0.086, 0.265, 0.077, j ? '#524332' : brass)
      const centre = y + rise + 0.17
      const ivory = (j + row) % 2
      k.cyl(u, centre, -0.466, 0.081, 0.081, 0.031, brass, 8, Math.PI / 2)
      disc(k, u, centre, -0.444, 0.066, 8, ivory ? '#eee2c6' : '#27302e')
      for (const s of [-1, 1])
        k.tri(
          [u - 0.007, centre, -0.442],
          [u + 0.007, centre, -0.442],
          [u + s * 0.031, centre + (s < 0 ? 0.014 : 0.043), -0.442],
          ivory ? black : pale
        )
    }
  }
}

// Jackets in the corner displays, with the stitched plackets and
// contrasting cord collars visible when coming round from the square.
function outfitter(k: Kit, x: number, w: number, side: number) {
  for (const s of [-1, 1]) {
    const u = x + s * w * 0.2
    const coat = s === side ? '#374237' : '#786447'
    k.box(u, 1.464, -0.563, 0.475, 0.836, 0.196, coat)
    for (const a of [-1, 1]) {
      k.box(u + a * 0.101, 0.709, -0.557, 0.169, 0.773, 0.153, s > 0 ? '#584c42' : '#ad9e80', 0, 0, a * 0.031)
      k.box(u + a * 0.268, 1.501, -0.565, 0.117, 0.733, 0.133, coat, 0, 0, a * 0.147)
      k.box(u + a * 0.083, 1.851, -0.451, 0.139, 0.059, 0.042, '#4b3020', 0, 0, a * 0.644)
      bar(k, u + a * 0.139, 1.358, -0.446, 0.163, 0.053, '#283226')
      bar(k, u + a * 0.139, 1.322, -0.452, 0.163, 0.11, s === side ? '#354038' : '#79674a')
    }
    k.ball(u, 2.026, -0.556, 0.115, 0.168, 0.119, '#c7b596')
    bar(k, u, 1.421, -0.451, 0.021, 0.747, '#bea66a')
  }
}

function arcade(k: Kit, section: number, w: number) {
  const cafe = section === 0,
    jeweller = section === 1
  const count = [5, 4, 3, 1][section]
  const door = [2, 1, 1, -1][section]
  const bay = w / count
  const wood = cafe ? '#683932' : jeweller ? '#23302d' : '#362e27'
  const room = cafe ? 'cafeWindow:#ead3ab' : 'shopWindow:#cebea2'
  const trim = section === 3 ? dress : portland
  // Recessed room, soffit and pavement stay behind the mapped arcade line.
  k.box(w / 2, 0.016, -0.435, w + 0.029, 0.083, 1.014, 'stone:#a09383')
  k.box(w / 2, 3.602, -0.492, w + 0.038, 0.22, 1.258, trim)
  k.box(w / 2, 3.762, -0.036, w + 0.026, 0.102, 0.47, trim)
  k.box(w / 2, 3.077, -0.484, w + 0.006, 0.841, 0.432, wood)
  k.box(w / 2, 2.674, -0.414, w + 0.018, 0.054, 0.463, brass)
  for (let j = 0; j < count; j++) {
    const x = bay * (j + 0.5)
    k.box(x, 1.382, -0.869, bay, 2.722, 0.037, room)
    k.box(x - bay / 2 + 0.03, 1.355, -0.566, 0.088, 2.697, 0.6, wood)
    if (j === door) {
      entrance(k, x, bay, wood)
    } else {
      k.box(x, 0.183, -0.556, bay, 0.318, 0.636, wood)
      k.box(x, 0.349, -0.557, bay, 0.04, 0.655, brass)
      k.box(x, 1.5, -0.278, bay - 0.084, 2.289, 0.012, 'plateGlass:#a4b4b5')
      if (cafe) bakery(k, x, bay, j === 1)
      else if (jeweller) watches(k, x, bay, j === 3)
      else outfitter(k, x, bay, j === 0 ? 1 : -1)
    }
    if (cafe && (j === 1 || j === 4)) continue
    // Return the end piers to the backing wall so the shop interiors
    // close at both ends of the row when seen from the side streets.
    const pier = j === 0 ? 0.169 : j * bay
    const depth = cafe && j === 0 ? 1.16 : 0.378
    k.box(pier, 1.768, 0.121 - depth / 2, 0.346, 3.546, depth, trim)
    k.box(pier, 0.227, -0.068, 0.396, 0.447, 0.418, shade)
    if (cafe && j) basket(k, pier)
  }
  if (section === 3) {
    k.box(w - 0.144, 1.746, -0.458, 0.324, 3.508, 1.16, dress)
    return
  }
  if (cafe)
    k.sign(w / 2, 3.091, -0.249, 2.313, 0.561, 'GAIL’S', 'transparent', '#fff5e5', 0, {
      font: 'Arial',
      height: 0.888,
      tracking: 0.145,
      raised: true,
    })
  else if (jeweller) {
    k.box(bay * 1.5, 3.083, -0.029, bay * 2.693, 0.784, 0.39, wood)
    for (const y of [2.722, 3.442]) bar(k, bay * 1.5, y, 0.17, bay * 2.68, 0.018, brass)
    k.sign(bay * 1.5, 3.09, 0.176, 5.602, 0.535, 'MAPPIN & WEBB', 'transparent', pale, 0, {
      weight: 500,
      tracking: 0.135,
      height: 0.82,
      raised: true,
    })
  } else
    k.sign(w / 2, 3.04, -0.25, 2.587, 0.663, 'Barbour', 'transparent', pale, 0, {
      height: 0.886,
      raised: true,
    })
}

function marketHill(k: Kit, building: Feature) {
  // The eastern window and slit straddle a slight dogleg in the survey.
  // On this single plane the offset from the intermediate vertex is 4 cm.
  const p = building.points
  const bends = [p[6], p[5], p[4], p[2], p[1]]
  for (let i = 0; i < bends.length - 1; i++) {
    const a = bends[i],
      b = bends[i + 1],
      w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      rooms(k, i, w)
      arcade(k, i, w)
    })
  }
}

// Rose Crescent return and recessed corner window.
// https://unsplash.com/photos/R5P1haqb7YU
// https://www.linkedin.com/posts/j-barbour-%26-sons-ltd_new-store-opening-cambridge-meet-barbour-activity-7270779808358227969-n96o
export default {
  id: 'w13864148',
  name: 'Barbour · 16 Market Hill',
  view: [105.42, -200.68, 101.937, -195.097, 2.22],
  // Move only the backing wall about a metre behind the colonnade. The
  // original OSM footprint still locates the piers, collision and map pins.
  shell(b) {
    return {
      ...b,
      points: b.points.map(([x, z], i) => (i >= 1 && i <= 6 ? [x - 0.37, z - 0.94] : [x, z])),
    }
  },
  extra: marketHill,
  facade(k, { x, w, h, yaw }) {
    if (x < 100 || Math.sin(yaw) < 0.8) return false
    k.box(0, h / 2, 0.041, w, h, 0.087, 'stone:#d7c4a2')
    k.box(0, 0.204, 0.078, w, 0.408, 0.176, 'stone:#a18d73')
    const start = -w / 2
    for (const y of [3.94, 6.878, h - 0.417]) k.box(0, y, 0.109, w + 0.067, 0.1, 0.243, dress)
    for (let j = 0; j < 5; j++) {
      const u = ((j - 2) * w) / 5
      for (let y = 5.318; y < h - 0.88; y += 2.914) {
        k.box(u, y, 0.097, 1.354, 1.857, 0.109, 'glass:#515b61')
        for (const s of [-1, 0, 1]) k.box(u + s * 0.648, y, 0.157, 0.101, 2.014, 0.158, dress)
        for (const s of [-1, 0.373, 1]) k.box(u, y + s * 0.929, 0.161, 1.506, 0.094, 0.178, dress)
      }
    }
    for (let j = 0; j < 2; j++) {
      const u = start + 1.783 + j * 3.217
      // Set the same wax jackets behind glass on the Rose Crescent return.
      k.box(u, 1.614, 0.103, 2.931, 2.655, 0.017, 'shopWindow:#c7af8b')
      k.at(u, 0, 0.793, 0, () => outfitter(k, 0, 2.931, j ? -1 : 1))
      k.box(u, 1.614, 0.369, 2.931, 2.655, 0.012, 'plateGlass:#a4b4b5')
      for (const s of [-1, 1]) k.box(u + s * 1.508, 1.551, 0.226, 0.094, 3.076, 0.325, black)
      k.box(u, 0.182, 0.226, 3.107, 0.347, 0.327, black)
      k.box(u, 0.352, 0.226, 3.107, 0.037, 0.332, brass)
      k.box(u, 3.021, 0.226, 3.107, 0.169, 0.327, black)
    }
    k.box(start + 1.782, 3.344, 0.2, 3.107, 0.517, 0.265, black)
    k.sign(start + 1.782, 3.344, 0.345, 2.893, 0.492, 'Barbour', 'transparent', pale, 0, {
      height: 0.836,
      raised: true,
    })
    const door = start + 8.77
    k.box(door, 1.524, 0.169, 2.442, 3.058, 0.193, dress)
    k.box(door, 1.39, 0.274, 1.993, 2.776, 0.048, '#504031')
    for (const y of [0.767, 2.011])
      for (const s of [-1, 1]) k.box(door + s * 0.467, y, 0.309, 0.794, 1.069, 0.045, '#352b24')
    for (const s of [-1, 1]) k.box(door + s * 0.113, 1.256, 0.352, 0.044, 0.362, 0.075, brass)
    k.box(start + 12.177, 1.793, 0.091, 1.684, 1.96, 0.089, 'leaded:#52595f')
    for (const s of [-1, 0, 1]) k.box(start + 12.177 + s * 0.824, 1.793, 0.178, 0.106, 2.033, 0.139, dress)
    return true
  },
} satisfies BuildingDetail
