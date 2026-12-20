import { type Kit, terrain } from '../kit'
import { aluminium, charcoal, wayfinding } from '../regional/junction'
import { disc, jamb, panel, sheet, shelf, sliders } from '../regional/leisureFacades'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// SMC CovellMatthews' secondary frame uses 220 mm circular columns and
// 200 mm square rails. The long façades have overlapping curved screens.
// https://www.galvanizing.org.nz/docs/Design-for-Galvanizing.pdf#page=129
// https://www.caunton.co.uk/Project.aspx?id=100
// https://commons.wikimedia.org/wiki/File:Car_park,_Cambridge_Leisure_Park_-_geograph.org.uk_-_5570671.jpg
const sage = '#65836f'
const steel = 'metal:#8b9599',
  zinc = 'metal:#acb3b5'
// In October 2024 five covered decks were visible on Clifton Way, plus
// the roof. Only the uppermost level above the two exits has mesh.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=xOrXdGiQJUgtmxT2enTMwA&heading=356&pitch=24
const deck = 2.696,
  roof = 5 * deck,
  crest = roof + 1.73,
  towerHeight = roof + 2.58
const rails = [0, deck, 2 * deck, 3 * deck, 4 * deck, roof, crest]

function decks(k: Kit, w: number, bays: number, entrance: boolean) {
  const pitch = w / bays
  // The crash barriers and floors already mask the inner frame. Run
  // each pier the full height behind them, stopping above the exits.
  const start = entrance ? deck : 0
  for (let i = 0; i < bays; i++) {
    panel(k, (i + 0.758 - bays / 2) * pitch, (roof + start) / 2, 0.046, 0.168, roof - start, '#464c50')
  }
  for (let floor = 0; floor <= 5; floor++) {
    const y = floor * deck
    // The inside face is in shade. Project the concrete crash barrier
    // and the primary steel girder out to the galvanised mesh.
    if (floor || !entrance) {
      panel(k, 0, y + 0.379, 0.092, w, 0.774, '#636c70')
      shelf(k, 0, y + 0.76, w, 0.004, 0.133, steel)
      panel(k, 0, y + 0.742, 0.127, w, 0.085, zinc)
      panel(k, 0, y + 1.013, 0.133, w, 0.053, aluminium)
    }
    if (floor > 0) {
      const taper = w < 40 ? 0.132 : 0
      sheet(
        k,
        [-w / 2, y - 0.486, 0.141],
        [w / 2, y - 0.486 + taper, 0.141],
        [w / 2, y, 0.141],
        [-w / 2, y, 0.141],
        steel
      )
      sheet(
        k,
        [-w / 2, y - 0.486, 0.025],
        [w / 2, y - 0.486 + taper, 0.025],
        [w / 2, y - 0.486 + taper, 0.145],
        [-w / 2, y - 0.486, 0.145],
        charcoal
      )
      panel(k, 0, y - 0.074, 0.167, w, 0.152, '#a5a4a1')
    }
    if (floor === 5 || (!floor && entrance)) continue
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5 - bays / 2) * pitch
      panel(k, x, y + 2.121, 0.042, 1.562, 0.043, '!#ecd9af')
      if (entrance) {
        panel(k, x, y + 2.193, 0.053, 1.615, 0.076, '#36393b')
        panel(k, x + pitch * 0.258, y + 0.905, 0.136, 0.04, 0.258, zinc)
      }
      const variant = i * 5 + floor * 3 + Math.floor(i / 3) + bays
      if (variant % 7 < 2) continue
      // Parked cars read as intermittent roofs and pillars, behind the
      // safety rail. Nothing projects outside the enclosing structure.
      const c = x - 0.471 + ((variant % 9) - 4) * 0.25
      const rise = ((variant % 5) - 2) * 0.071
      const half = 0.575 + (variant % 4) * 0.031
      const crown = y + 1.437 + rise
      const tint = ['#555d63', '#393b44', '#655c59', '#424e55', '#674845'][(i * 3 + floor) % 5]
      sheet(
        k,
        [c - 1.032, y + 0.69, 0.062],
        [c + 1.032, y + 0.69, 0.062],
        [c + half + 0.041, crown, 0.062],
        [c - half - 0.041, crown, 0.062],
        tint
      )
      sheet(
        k,
        [c - 0.821, y + 0.909, 0.075],
        [c + 0.821, y + 0.909, 0.075],
        [c + half, crown - 0.114, 0.075],
        [c - half, crown - 0.114, 0.075],
        '#303a40'
      )
      // Only the open bays reveal the headrests and tail lamps.
      if (entrance) {
        panel(k, c, crown - 0.176, 0.083, 0.184, 0.067, '#26292a')
        for (const s of [-1, 1]) {
          panel(k, c + s * 0.411, y + 1.034, 0.081, 0.268, 0.197, '#23272b')
          panel(k, c + s * 0.86, y + 0.954, 0.082, 0.231, 0.104, tint)
          panel(k, c + s * 0.768, y + 0.869, 0.084, 0.417, 0.077, (i + floor) % 2 ? '#743836' : '#9b9380')
        }
      }
    }
  }
}

// Keep the screen shallow at walking height. Round stanchions support
// each wave and horizontal tie plates run back to the main frame.
function screen(k: Kit, w: number, bays: number, entrance: boolean) {
  const bottom = entrance ? 4 * deck : 0,
    h = crest - bottom,
    step = w / bays
  const curved = w > 50
  const section = (i: number) => {
    if (!curved) return 0.305
    const t = (i % 4) / 4
    return 0.238 + 0.172 * (1 - Math.cos(2 * Math.PI * t))
  }
  const runs = curved ? bays / 4 : 1
  // Adjacent bays share a plane up to each crest. Carry mesh and rails
  // across them in one piece, breaking at the overlap or change of angle.
  const length = curved ? 2 : bays
  for (let r = 0; r < runs; r++) {
    const first = (r * bays) / runs,
      last = first + bays / runs
    for (let i = first; i < last; i += length) {
      const x0 = i * step - w / 2,
        x1 = x0 + length * step
      const l = x0 - (i === first && r > 0 ? 0.315 : 0)
      const d0 = section(i) + (i === first && r > 0 ? 0.199 : 0),
        d1 = section(i + length)
      const span = x1 - l
      const stripe = (y: number, thickness: number, offset: number, colour: string) => {
        const b = y - thickness / 2,
          t = y + thickness / 2
        sheet(k, [l, b, d0 + offset], [x1, b, d1 + offset], [x1, t, d1 + offset], [l, t, d0 + offset], colour)
      }
      const wires = Math.ceil(span / 0.201)
      for (let j = 0; j < wires; j++) {
        const z = d0 + ((d1 - d0) * (j + 0.5)) / wires
        const x = l + (span * (j + 0.5)) / wires
        if (j % 3 === 0) k.box(x, bottom + h / 2, z - 0.012, 0.033, h, 0.026, zinc)
        else panel(k, x, bottom + h / 2, z, 0.018, h, steel)
      }
      for (let floor = entrance ? 4 : 0; floor < 6; floor++) {
        const y = floor * deck
        for (const dy of [1.332, 1.948]) {
          if (y + dy < crest - 0.127) stripe(y + dy, 0.015, 0.012, steel)
        }
      }
      // One instanced square tube per uninterrupted run. Mitre the
      // meeting edges at each crest by letting the runs lap slightly.
      const angle = Math.atan2(d0 - d1, span)
      const tube = Math.hypot(span, d1 - d0)
      for (const y of rails) {
        if (y < bottom) continue
        k.box((l + x1) / 2, y, (d0 + d1) / 2 - 0.036, tube + 0.012, 0.198, 0.187, zinc, 0, angle)
        if (y > deck) shelf(k, x0, y - 0.109, 0.141, 0.012, d0 + 0.067, steel)
      }
    }
  }
  for (let i = 0; i <= bays; i++) {
    const x = ((i - bays / 2) * (w - 0.211)) / bays,
      z = section(i)
    // A short-elevation jamb carries the last rail at each corner.
    k.cyl(x, crest / 2, z - 0.083, 0.11, 0.11, crest + 0.12, steel, 8)
    if (i === bays) for (const y of rails) shelf(k, x, y - 0.112, 0.172, 0.006, z + 0.051, steel)
  }
}

function lanes(k: Kit, w: number) {
  // Both lanes retain their original centre lines. Suggest the ceiling,
  // deep piers and barrier arms on the building side of the apron.
  k.box(0, 2.435, 0.24, w, 0.489, 0.462, steel)
  panel(k, 0, 2.639, 0.487, w, 0.076, zinc)
  for (const side of [-1, 1]) {
    const x = (side * w) / 4
    const span = w / 2 - 0.379
    disc(k, x, 2.463, 0.503, 0.325, '#e9e6db')
    disc(k, x, 2.463, 0.514, 0.293, '#b72c29')
    panel(k, x, 2.463, 0.527, 0.476, 0.116, '#f6f4ee')
    panel(k, x, 1.141, 0.021, span, 2.298, '#1f282b')
    panel(k, x, 1.973, 0.037, span, 0.51, '#373f42')
    shelf(k, x, 2.19, span, 0.02, 0.459, '#3b4649')
    panel(k, x, 1.72, 0.028, span, 0.119, '#313b3d')
    for (const s of [-1, 1]) {
      panel(k, x + s * 1.166, 0.873, 0.031, 0.146, 1.588, '#33393b')
      panel(k, x + s * 0.911, 1.559, 0.033, 0.362, 0.032, '#947c56')
      panel(k, x + s * 0.715, 0.821, 0.029, 0.131, 1.31, '#273031')
    }
    for (const s of [-1, 1]) {
      const p = x + s * (span / 2)
      jamb(k, p, 1.086, 2.214, 0.015, 0.291, steel)
      panel(k, p - s * 0.342, 1.396, 0.047, 0.215, 1.589, '#414c4f')
      panel(k, p - s * 0.358, 1.976, 0.068, 0.623, 0.038, '!#e6dbba')
      const b = p - s * 0.227
      k.box(b, 0.483, 0.219, 0.137, 1.019, 0.199, '#d4ab47')
      for (const v of [0.625, 0.836]) panel(k, b, v, 0.326, 0.137, 0.077, '#353b3e')
    }
    k.box(x, 0.057, 0.141, w / 2 - 0.39, 0.153, 0.296, 'asphalt:#706e68')
    const arm = span - 0.971
    const left = x - arm / 2
    k.box(left, 0.548, 0.126, 0.319, 1.019, 0.213, '#b69445')
    panel(k, left, 0.803, 0.245, 0.199, 0.256, '#273039')
    panel(k, left, 0.857, 0.26, 0.158, 0.068, '!#a0c6bd')
    k.box(x, 0.819, 0.155, arm, 0.099, 0.087, '#dfdfd8')
    for (let i = 0; i < 6; i++) panel(k, left + (arm * (i + 0.5)) / 6, 0.819, 0.213, arm / 13, 0.097, '#ac393b')
  }
}

// The 2023 view through the square shows the green repaint and the
// lettering beside the stair light. The original finish was blue.
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7646198.jpg
function stair(k: Kit) {
  const sill = 2.794
  const span = towerHeight - 0.397 - sill,
    middle = sill + span / 2
  panel(k, 1.79, middle, 0.109, 1.394, span, '#26343a')
  for (let i = 0; i < 10; i++) {
    const y = sill + (i * span) / 10
    panel(k, 1.79, y + span / 20, 0.121, 1.36, span / 10, i % 2 ? '#566768' : '#697a7f')
    if (i % 2 === 0) {
      panel(k, 1.79, y + 0.075, 0.135, 1.36, 0.146, '#909b9b')
      panel(k, 1.664, y + 1.202, 0.146, 0.598, 0.039, '!#eee5bf')
    } else {
      sheet(
        k,
        [1.129, y + 0.119, 0.139],
        [2.445, y + 0.858, 0.139],
        [2.445, y + 0.952, 0.139],
        [1.129, y + 0.213, 0.139],
        steel
      )
    }
    panel(k, 1.79, y, 0.187, 1.438, 0.067, aluminium)
  }
  k.box(1.79, middle, 0.168, 1.321, span, 0.029, 'plateGlass:#859ca4')
  for (const x of [1.094, 2.477]) k.box(x, middle, 0.153, 0.079, span, 0.146, aluminium)
  panel(k, 1.79, sill + span, 0.187, 1.438, 0.067, aluminium)
  panel(k, -0.59, 1.329, 0.106, 3.238, 2.694, '#253138')
  for (const side of [-1, 1]) {
    panel(k, -0.59 + side * 1.189, 1.17, 0.118, 0.645, 2.258, '#626c69')
    panel(k, -0.59 + side * 0.868, 1.172, 0.131, 0.085, 2.36, steel)
    panel(k, -0.59 + side * 0.431, 2.204, 0.13, 0.381, 0.062, '!#ffdfad')
  }
  sliders(k, -0.59, 0.166, 3.08)
  k.box(-2.298, 1.419, 0.107, 0.176, 0.322, 0.145, charcoal)
  panel(k, -2.298, 1.481, 0.195, 0.124, 0.078, '!#bccec6')
  for (const x of [0.431, -0.649]) panel(k, x, towerHeight - 0.59, 0.12, 0.051, 0.58, aluminium)
  const style = { ...wayfinding, vertical: true, raised: true, height: 1.033 }
  k.sign(0.433, towerHeight - 4.515, 0.143, 7.48, 1.078, 'CAMBRIDGE', 'transparent', '#f7f8f2', 0, {
    ...style,
    weight: 400,
  })
  k.sign(-0.649, towerHeight - 3.645, 0.143, 5.74, 1.066, 'LEISURE', 'transparent', '#f7f8f2', 0, style)
}

// The shallow control booth wraps two canted faces at the foot of the
// tower. Mitre the sloping soffit at the surveyed chamfers.
function booth(k: Kit, l: number, r: number, leftMitre: number, rightMitre: number, lobby = false) {
  const x = (l + r) / 2,
    w = r - l
  const left = lobby ? -2.465 : l
  const a = left - leftMitre,
    b = r + rightMitre
  sheet(k, [left, 2.612, 0], [r, 2.612, 0], [b, 2.766, 0.964], [a, 2.766, 0.964], steel)
  sheet(k, [left, 2.749, 0], [r, 2.749, 0], [b, 2.903, 0.964], [a, 2.903, 0.964], zinc)
  panel(k, (a + b) / 2, 2.834, 0.964, b - a, 0.137, aluminium)
  for (const u of [!leftMitre ? a : null, !rightMitre ? b : null]) {
    if (u === null) continue
    sheet(k, [u, 2.612, 0], [u, 2.766, 0.964], [u, 2.903, 0.964], [u, 2.749, 0], steel)
    jamb(k, u === a ? l - 0.051 : r + 0.051, 1.309, 2.68, 0, 0.151, steel)
  }
  panel(k, x, 1.323, 0.151, w + 0.101, 2.687, steel)
  panel(k, x, 1.701, 0.161, w - 0.174, 1.263, '#37444a')
  panel(k, x, 1.628, 0.175, w - 0.214, 0.944, '#444947')
  panel(k, x, 1.154, 0.184, w - 0.145, 0.135, '#737169')
  if (lobby || leftMitre > 0.2) {
    const u = x + (lobby ? 0.322 : -0.381)
    panel(k, u, 1.267, 0.191, 0.055, 0.196, '#303639')
    panel(k, u, 1.493, 0.194, 0.523, 0.31, '#293038')
    panel(k, u, 1.501, 0.203, 0.472, 0.249, lobby ? '#4b646d' : '#3d5057')
    panel(k, x, 2.196, 0.194, 0.479, 0.051, '!#e5dcbd')
  } else
    for (let j = 0; j < 4; j++)
      panel(k, x + 0.427, 1.214 + j * 0.067, 0.193, 0.317, 0.057, j % 2 ? '#b1aa9a' : '#847664')
  k.box(x, 1.712, 0.219, w - 0.161, 1.225, 0.026, 'plateGlass:#809aa1')
  for (const y of [1.082, 2.348]) k.box(x, y, 0.201, w + 0.095, 0.077, 0.214, zinc)
  for (const u of [l + 0.042, x, r - 0.042]) k.box(u, 1.701, 0.233, 0.081, 1.27, 0.108, zinc)
  for (const y of [0.269, 0.609, 0.949]) panel(k, x, y, 0.175, w, 0.02, '#505c61')
}
const model: BuildingDetail = {
  id: 'w4196870',
  name: 'Cambridge Leisure Park car park',
  aliases: ['Clifton Way car park'],
  view: [1297.2, 1449, 1283.4, 1430.5, 5.5],
  eaves: roof,
  roofRise: 0,
  roof: 'asphalt:#8a8780',
  wall: '#252c30',
  extra(k, { points }) {
    // Meet the north pavement of Clifton Way below the mapped kerb and
    // both vehicle lanes. The stair chamfers leave a tapering apron.
    const back = (x: number) => 1438 + ((x - 1271.9) * 0.8) / 38.1
    terrain(k, () => {
      for (let i = 3; i < 11; i++) {
        const [x, z] = points[i],
          [u, v] = points[i + 1]
        const finish = i < 10 ? 'pavement:#c5beb0' : 'asphalt:#898781'
        k.tri([x, -0.041, z], [x, -0.041, back(x)], [u, -0.041, back(u)], finish)
        k.tri([x, -0.041, z], [u, -0.041, back(u)], [u, -0.041, v], finish)
      }
    })
    // The stair roof projects slightly above the open deck.
    const stair = points.slice(0, 11)
    stair.forEach(([x, z], i) => {
      const [u, v] = stair[(i + 1) % stair.length]
      k.tri([1276.8, towerHeight, 1431.3], [x, towerHeight, z], [u, towerHeight, v], steel)
    })
  },
  facade(k, { a, w }) {
    if (w > 9) {
      const entrance = near(a, 1283.5, 1430.5)
      const bays = w > 50 ? 12 : w > 30 ? 6 : 2
      decks(k, w, bays, entrance)
      screen(k, w, bays, entrance)
      if (entrance) lanes(k, w)
      return true
    }
    k.box(0, towerHeight / 2 - 0.028, 0.019, w + 0.016, towerHeight + 0.068, 0.126, sage)
    k.box(0, towerHeight, 0.034, w + 0.035, 0.109, 0.206, aluminium)
    k.box(0, 0.146, 0.026, w + 0.014, 0.334, 0.149, '#526e61')
    if (near(a, 1272.5, 1435.7)) {
      stair(k)
      booth(k, 1.052, w / 2, 0, 0.275, true)
    } else if (near(a, 1277.9, 1436.4)) booth(k, -w / 2, w / 2, 0.275, 0.14)
    else if (near(a, 1280.1, 1435.4)) booth(k, -w / 2, w / 2, 0.14, 0)
    else if (near(a, 1281.6, 1434.1)) {
      k.box(0, 10.21, 0.151, 1.979, 1.979, 0.193, '#275f93')
      const white = '#faf9f0'
      panel(k, -0.376, 10.21, 0.258, 0.263, 1.457, white)
      for (const y of [10.164, 10.811]) panel(k, -0.059, y, 0.258, 0.37, 0.251, white)
      const letter = (i: number, r: number): [number, number, number] => {
        const angle = (i * Math.PI) / 12
        return [0.126 + r * Math.cos(angle), 10.488 + r * Math.sin(angle), 0.258]
      }
      for (let j = -6; j < 6; j++)
        sheet(k, letter(j, 0.2), letter(j, 0.449), letter(j + 1, 0.449), letter(j + 1, 0.2), white)
    }
    return true
  },
}
export default model
