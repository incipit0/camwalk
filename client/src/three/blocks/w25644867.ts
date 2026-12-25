import type { Kit } from '../kit'
import { panel, reveal, sheet, type Point } from '../regional/westCambridgeLabs'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// BDP's three-storey Physics of Medicine, 19 J J Thomson Avenue. The west
// glass corridor is taller than the zinc lounge. The two-storey lab glazing
// faces east, as seen looking north to Maxwell in VMZINC's fourth image.
// https://www.bdp.com/us/projects/university-of-cambridge-physics-of-medicine
// https://www.cambridge2000.com/cambridge2000/html/2008/P92017995.html
// https://www.vmzinc.com/en-gb/universite-de-cambridge%2C-maxwell-centre%2C-cambridge-%28uk%29
// https://www.google.com/maps/@?api=1&map_action=pano&pano=ju05EL6aSKjSSEsWkF24Ig&heading=103.08&pitch=9
// https://www.google.com/maps/@?api=1&map_action=pano&pano=Qi3J3U2_thZeFbRhvbt4Ug&heading=138.01&pitch=7
// https://www.greatercambridgeplanning.org/media/uxaiooz3/matter-9-cambridge-city-council-and-south-cambridgeshire-district-council.pdf#page=60
// https://www.accessable.co.uk/university-of-cambridge/west-cambridge-site/access-guides/department-of-physics-centre-for-physics-of-medicine
const zinc = 'metal:#525257',
  dark = 'metal:#303338',
  frame = 'metal:#b4b7b9',
  pearl = 'metal:#d9dcda',
  glazing = 'glass:#5f7985',
  west = -18.28,
  entry = 20.841

// The barrel is low at the north end and highest about 47 m along. Its curve
// follows the Environment Agency's 1 m survey, less the depth of the verge.
// T runs from -1 in the north to 1 in the south, in metres above the eaves.
const eaves = 9.744
function rise(t: number) {
  return 13.901 - 0.00183 * (31.57 * (t + 1) - 47) ** 2 - eaves
}

// An open bottom gap, four horizontal straps, a splayed mesh drum and a
// bundle of slender dark flues. The BDP frontal photograph shows the steel
// outer sleeve slightly higher on one side, raised clear of the roof. The
// survey puts it 40.5 m from the north end and just east of the middle.
const cowlX = 8.93,
  cowlZ = -11.5
function cowl(k: Kit, h: number) {
  const point = (t: number, r: number, y: number): Point => [
    cowlX + Math.sin(t) * r,
    h + y,
    cowlZ + Math.cos(t) * r,
  ]
  for (let i = 0; i < 16; i++) {
    const t = (i * Math.PI) / 8,
      u = ((i + 1) * Math.PI) / 8
    const at = (a: number, s: number, lip = 0) =>
      point(a, 2.238 - 0.351 * s + lip, 0.519 + s * (4.013 + 0.242 * Math.sin(a)))
    sheet(k, at(t, 0), at(u, 0), at(u, 1), at(t, 1), i % 3 ? 'metal:#a8aaac' : 'metal:#b2b3b2')
    for (let j = 0; j <= 4; j++) {
      const p = j * 0.248
      sheet(k, at(t, p, 0.021), at(u, p, 0.021), at(u, p + 0.019, 0.021), at(t, p + 0.019, 0.021), pearl)
    }
    for (let j = 0; j < 3; j++) {
      const p = t + (j * (u - t)) / 3
      sheet(
        k,
        at(p, 0, 0.022),
        at(p + 0.009, 0, 0.022),
        at(p + 0.009, 1, 0.022),
        at(p, 1, 0.022),
        'metal:#888c91'
      )
    }
    if (i % 2 === 0) {
      k.rod(...point(t, 1.437, -0.063), ...point(t, 1.437, 0.594), 0.062, dark, 8)
      k.cyl(cowlX + 0.596 * Math.sin(t), h + 2.76, cowlZ + 0.596 * Math.cos(t), 0.112, 0.112, 5.702, dark, 8)
    }
  }
  k.cyl(cowlX, h + 0.526, cowlZ, 2.231, 2.231, 0.063, dark, 24)
}

// Run the barrel from north to south. The east wall is slightly shorter
// than the avenue frontage. Interpolate between surveyed endpoints in the
// west wall's coordinates to keep the zinc clerestory closed at both ends.
function roof(k: Kit, w: number, h: number) {
  const edge = (t: number, z: number, offset = 0): Point => {
    const x = w * (t - 0.5),
      back = -30.434 + 62.026 * t
    return [x + (back - x) * Math.max(0, -z / 19.71), h + rise(2 * t - 1) + offset, z]
  }
  for (let i = 0; i < 32; i++) {
    const t = i / 32,
      u = (i + 1) / 32
    // The backing must stay just behind the east wall. A constant depth
    // would cut across the standing seams and the south plant grille.
    const left = edge(t, -19.756 + 0.091 * t),
      right = edge(u, -19.756 + 0.091 * u)
    sheet(k, [left[0], h - 0.021, left[2]], [right[0], h - 0.021, right[2]], right, left, zinc)
    sheet(
      k,
      edge(t, 2.181, 0.349),
      edge(u, 2.181, 0.349),
      edge(u, -20.178, 0.349),
      edge(t, -20.178, 0.349),
      zinc
    )
    for (const z of [2.181, -20.178]) {
      sheet(k, edge(t, z), edge(u, z), edge(u, z, 0.349), edge(t, z, 0.349), zinc)
    }
    sheet(k, edge(t, -0.15), edge(u, -0.15), edge(u, 2.181), edge(t, 2.181), i % 2 ? '#c8c5b9' : '#c1c0b5')
    sheet(k, edge(t, -19.694), edge(u, -19.694), edge(u, -20.178), edge(t, -20.178), frame)
    sheet(
      k,
      edge(t, 0, -0.006),
      edge(t + 0.0003, 0, -0.006),
      edge(t + 0.0003, 2.181, -0.006),
      edge(t, 2.181, -0.006),
      dark
    )
  }
  for (const t of [0, 1]) {
    sheet(k, edge(t, 2.181), edge(t, 2.181, 0.349), edge(t, -20.178, 0.349), edge(t, -20.178), zinc)
    sheet(k, edge(t, 0, -0.114), edge(t, 0), edge(t, -19.704), edge(t, -19.704, -0.114), dark)
  }
  cowl(k, h + rise((2 * cowlX) / w) + 0.17)
}

// Four banks of silver blades stand clear of the glazing. The lower edge
// of each slat tips out from the uprights, leaving daylight in the gaps.
function screen(k: Kit, x: number, roofHeight: number, top: number) {
  const width = 1.324,
    low = 1.272
  k.box(x, roofHeight / 2, 0.205, 0.183, roofHeight, 0.185, dark)
  k.box(x, roofHeight - 0.157, 0.205, 0.261, 0.279, 0.289, frame)
  for (const s of [-1, 1]) {
    const a = x + s * 0.556
    k.box(a, (low + top) / 2, 0.609, 0.042, top - low + 0.048, 0.033, frame)
    for (let j = 0; j <= 4; j++) {
      const y = low + 0.087 + (j * (top - low - 0.174)) / 4
      k.box(a, y, 0.317, 0.045, 0.058, 0.61, dark)
    }
  }
  for (let j = 0; j < 4; j++) {
    const base = low + (j * (top - low)) / 4,
      d = (top - low) / 4 - 0.064,
      blades = 19,
      pitch = d / blades,
      half = (0.73 * pitch) / 2
    for (let i = 0; i < blades; i++) {
      const y = base + pitch * i
      if (i === 0 || i === 10) k.box(x, y, 0.624, width, 2 * half, 0.117, pearl)
      else
        sheet(
          k,
          [x - width / 2, y - half, 0.646],
          [x + width / 2, y - half, 0.646],
          [x + width / 2, y + half, 0.622],
          [x - width / 2, y + half, 0.622],
          i % 4 === 0 ? 'metal:#ede0c8' : 'metal:#f6e7d0'
        )
    }
  }
}

function corridor(k: Kit, w: number, h: number) {
  const right = w / 2,
    centre = (west + right) / 2
  const height = (x: number) => h + rise(x / right)
  // Tall opaque north bay, with just two small lights between the seams.
  for (let i = 0; i < 22; i++) {
    const a = ((west + right) * i) / 22 - right,
      b = ((west + right) * (i + 1)) / 22 - right
    sheet(
      k,
      [a, 0, 0.023],
      [b, 0, 0.023],
      [b, height(b), 0.023],
      [a, height(a), 0.023],
      i % 3 ? zinc : 'metal:#56565a'
    )
    sheet(k, [a, 0, 0.026], [a + 0.034, 0, 0.075], [a + 0.034, height(a), 0.075], [a, height(a), 0.026], dark)
  }
  reveal(k, west - 3.18, 6.092, 0.085, 4.21, 1.017, 0.064, frame, glazing)
  reveal(k, west - 8.304, 1.996, 0.085, 2.088, 1.681, 0.064, frame, glazing)

  // Fine silver structural glazing, with narrow high-level opening lights
  // and a darker recessed gallery behind each horizontal rail.
  const bays = 44
  for (let i = 0; i < bays; i++) {
    const a = west + ((right - west) * i) / bays,
      b = west + ((right - west) * (i + 1)) / bays
    sheet(
      k,
      [a, 0, 0.019],
      [b, 0, 0.019],
      [b, height(b), 0.019],
      [a, height(a), 0.019],
      i % 4 === 0 ? 'glass:#547181' : glazing
    )
    const bottom = Math.abs(a - entry) < 1.59 ? 3.018 : 0
    k.box(a, (height(a) + bottom) / 2, 0.089, 0.052, height(a) - bottom, 0.111, frame)
  }
  for (const y of [3.441, 4.608, 8.231, 9.739, 11.206]) {
    k.box(centre, y, 0.121, right - west, 0.058, 0.119, frame)
    if (y === 4.608 || y === 9.739) panel(k, centre, y - 0.156, 0.034, right - west, 0.231, 'glass:#374349')
  }
  for (let i = 0; i < 17; i++) {
    const x = i < 15 ? -16.214 + i * 2.257 : 27.197 + (i - 15) * 2.771
    screen(k, x, height(x), Math.min(12.358 + 0.343 * Math.sin(x / 13.4), height(x) - 0.35))
    if (i === 14 || i === 16) continue
    const a = x + (i === 15 ? 1.386 : 1.127)
    for (const y of [6.708, 10.803]) {
      if (y === 6.708 && i % 4 !== 1 && i !== 15) continue
      panel(k, a, y, 0.162, 2.014, 0.82, y > 8 ? pearl : dark)
      panel(k, a, y, 0.173, 1.883, 0.702, 'glass:#36484f')
      sheet(
        k,
        [a - 1, y - 0.391, 0.168],
        [a + 1, y - 0.391, 0.168],
        [a + 1, y - 0.42, 0.271],
        [a - 1, y - 0.42, 0.271],
        frame
      )
    }
  }
  // Glimpses of the pale interior fittings below the first floor.
  for (let j = 0; j < 6; j++) {
    const x = -13.66 + 4.498 * j
    panel(k, x, 2.912, 0.04, 0.024, 0.941, frame)
    sheet(
      k,
      [x - 0.201, 2.342, 0.056],
      [x + 0.201, 2.342, 0.056],
      [x + 0.081, 2.601, 0.056],
      [x - 0.081, 2.601, 0.056],
      '#c2c3ba'
    )
    panel(k, x, 1.241, 0.047, 2.806, 0.89, 'glass:#99a89f')
    panel(k, x, 1.655, 0.065, 0.671, 0.067, frame)
    panel(k, x, 0.846, 0.068, 3.143, 0.117, '#84644e')
    k.box(x, 1.69, 0.081, 3.657, 3.321, 0.008, 'plateGlass:#bccece')
  }
}

function lounge(k: Kit, x: number) {
  // Continuous flat-lock zinc around the two radiused corners. Use the
  // same profile for the soffit, courses, top and parapet, including the
  // two short returns where the side windows face along the avenue.
  const half = 4.131,
    radius = 1.317,
    front = 4.127,
    bottom = 3.237,
    top = 11.159
  const edge: [number, number][] = [[-half, 0.16]]
  for (const s of [-1, 1])
    for (let i = 0; i <= 5; i++) {
      const a = ((s < 0 ? i : 5 - i) * Math.PI) / 10
      edge.push([s * (half - radius + radius * Math.cos(a)), front - radius + radius * Math.sin(a)])
    }
  edge.push([half, 0.16])
  for (let i = 0; i < edge.length - 1; i++) {
    const [a, z] = edge[i],
      [b, d] = edge[i + 1]
    const p = (t: number, y: number, lip = 0): Point => [
      x + (a + (b - a) * t) * (1 + lip),
      y,
      (z + (d - z) * t) * (1 + lip),
    ]
    k.tri([x, bottom, 0.159], p(0, bottom), p(1, bottom), '#636363')
    k.tri([x, top, 0.159], p(0, top), p(1, top), zinc)
    sheet(k, p(0, bottom), p(1, bottom), p(1, top), p(0, top), dark)
    for (let j = 0; j < 27; j++) {
      const y = bottom + (j * (top - bottom)) / 27
      sheet(
        k,
        p(0, y + 0.017, 0.002),
        p(1, y + 0.017, 0.002),
        p(1, y + 0.293, 0.002),
        p(0, y + 0.293, 0.002),
        ['metal:#59575d', 'metal:#57565b', 'metal:#5c595e'][j % 3]
      )
      if (i === 6)
        for (let u = 0; u < 3; u++) {
          const t = (u + 0.25 + (j % 2) * 0.49) / 3
          sheet(
            k,
            p(t, y, 0.004),
            p(t + 0.002, y, 0.004),
            p(t + 0.002, y + 0.28, 0.004),
            p(t, y + 0.28, 0.004),
            dark
          )
        }
    }
    for (const y of [top + 0.087, top + 0.514, top + 0.814]) {
      sheet(k, p(0, y, -0.043), p(1, y, -0.043), p(1, y + 0.032, -0.043), p(0, y + 0.032, -0.043), frame)
    }
    if (i % 3 === 0 || i === 1 || i === 11)
      k.rod(...p(0, top, -0.043), ...p(0, top + 0.841, -0.043), 0.022, frame, 8)
  }
  k.box(x + half * 0.957, top + 0.42, 0.16, 0.042, 0.846, 0.043, frame)
  for (const a of [-1.272, 0, 1.272]) k.box(x + a, top + 0.409, front * 0.957, 0.034, 0.834, 0.041, frame)

  // The wider front light and its smaller opening pane share the same
  // silver subframe. The left return has a taller square picture window.
  const y = 6.123
  reveal(k, x, y, front + 0.03, 4.32, 1.541, 0.097, pearl, 'glass:#556e80')
  k.box(x + 1.008, y, front + 0.106, 0.112, 1.542, 0.129, pearl)
  k.box(x, y, front + 0.089, 4.218, 1.393, 0.012, 'plateGlass:#c1d4dc')
  panel(k, x - 1.632, y - 0.029, front + 0.068, 0.148, 1.329, '#7c7b71')
  panel(k, x - 0.321, y - 0.633, front + 0.069, 1.106, 0.098, '#7a5241')
  for (const s of [-1, 1])
    k.at(x + s * half, 0, 1.478, (s * Math.PI) / 2, () => {
      reveal(k, 0, 6.117, 0.038, s === -1 ? 2.212 : 0.929, s === -1 ? 2.358 : 1.492, 0.067, frame, glazing)
    })
}

function entrance(k: Kit, x: number) {
  lounge(k, x)
  // The white circular piers and silver automatic doors remain on the
  // original approach. The blue departmental sign is freestanding outside.
  for (const s of [-1, 1]) {
    k.cyl(x + s * 3.37, 1.608, 0.206, 0.261, 0.261, 3.267, '#d9d5c9', 12)
    k.cyl(x + s * 3.37, 3.201, 0.206, 0.299, 0.299, 0.084, '#c7c4b7', 12)
    k.box(x + s * 1.553, 1.226, 0.229, 0.118, 2.462, 0.178, frame)
    k.box(x + s * 0.766, 1.119, 0.259, 0.057, 2.234, 0.143, pearl)
    panel(k, x + s * 0.768, 1.095, 0.191, 1.487, 2.193, 'glass:#475f62')
    panel(k, x + s * 1.181, 1.223, 0.209, 0.463, 1.918, 'glass:#8a7d66')
    panel(k, x + s * 1.882, 1.107, 0.046, 0.444, 2.176, '#8f7555')
    panel(k, x + s * 2.181, 1.589, 0.048, 0.093, 3.168, frame)
    panel(k, x + s * 0.47, 2.079, 0.221, 0.397, 0.037, '#c6bc9e')
    panel(k, x + s * 0.64, 1.138, 0.223, 0.058, 1.916, frame)
    panel(k, x + s * 0.31, 0.153, 0.226, 0.597, 0.215, '#66615b')
    k.box(x + s * 2.461, 1.587, 0.066, 1.641, 3.166, 0.012, 'plateGlass:#b9d2d5')
    for (const y of [0.986, 1.414])
      for (let j = 0; j < 11; j++) panel(k, x + s * (0.087 + 0.13 * j), y, 0.318, 0.043, 0.026, '#d7d6cd')
    panel(k, x + s * 0.769, 2.767, 0.182, 1.479, 0.579, 'glass:#636e68')
    panel(k, x + s * 0.83, 2.334, 0.376, 1.056, 0.024, '#a9a79e')
    k.box(x + s * 1.791, 3.218, 2.814, 0.326, 0.05, 0.207, '#e4e1cd')
  }
  k.box(x, 1.097, 0.296, 0.061, 2.21, 0.091, pearl)
  k.box(x, 1.099, 0.282, 2.998, 2.21, 0.013, 'plateGlass:#c1d6dd')
  k.box(x, 2.335, 0.279, 3.208, 0.296, 0.171, pearl)
  k.box(x, 2.371, 0.404, 0.198, 0.082, 0.083, dark)
  k.box(x, 2.812, 0.218, 0.055, 0.707, 0.077, frame)
  k.box(x, 0.037, 0.269, 3.199, 0.078, 0.167, frame)
  k.box(x, -0.071, 5.39, 7.89, 0.079, 10.81, 'flags:#ccc9bf')
}

// The east wall runs from south to north, against the roof's own parameter.
function standingSeams(k: Kit, w: number, h: number, panels: number, curved = false) {
  for (let i = 0; i < panels; i++) {
    const x = w * (i / panels - 0.5)
    const head = curved ? h + rise(1 - (2 * i) / panels) - 0.048 : h
    // Each raised joint catches the light along one side of the fold.
    if (i % 3 === 1)
      panel(k, x + (0.5 * w) / panels, head / 2, 0.011, w / panels - 0.023, head, 'metal:#56555a')
    k.box(x + 0.014, head / 2, 0.029, 0.027, head, 0.061, 'metal:#666468')
  }
}

function laboratory(k: Kit, w: number, h: number) {
  standingSeams(k, w, h, 98, true)
  // Long double-height strips punctuated by recessed plant louvres.
  // The southern grille runs over the first four openings on this side.
  const strips = [
    [-28.52, 1.614],
    [-24.27, 1.626],
    [-20.72, 2.801],
    [-16.86, 3.493],
    [-12.36, 1.637],
    [-8.47, 1.697],
    [-4.01, 2.881],
    [0.331, 2.786],
    [4.801, 2.845],
    [13.272, 3.126],
    [21.87, 2.853],
    [26.95, 1.868],
  ]
  for (const [x, d] of strips) {
    reveal(k, x, 4.557, 0.079, d, 9.117, 0.098, frame, glazing)
    panel(k, x, 4.345, 0.151, d - 0.12, 0.091, frame)
    panel(k, x, 4.693, 0.107, d - 0.12, 0.505, 'glass:#748486')
    panel(k, x, 0.734, 0.123, d - 0.12, 0.514, 'glass:#47595d')
    if (d > 2.5) panel(k, x - 0.556, 1.806, 0.14, 0.083, 3.556, frame)
  }
  for (const [left, count] of [
    [-30.94, 20],
    [-14.63, 8],
    [-6.14, 7],
    [9.59, 9],
    [20.14, 8],
  ]) {
    const y = 9.131
    for (let i = 0; i < count; i++) {
      const a = left + i * 0.621,
        b = a + 0.621
      const head = (x: number) => h + rise((-2 * x) / w) - 0.132
      sheet(k, [a, y, 0.079], [b, y, 0.079], [b, head(b), 0.079], [a, head(a), 0.079], 'metal:#202329')
      sheet(k, [a, y, 0.079], [a + 0.012, y, 0.311], [a + 0.012, head(a), 0.311], [a, head(a), 0.079], zinc)
      panel(k, a + 0.047, (y + head(a)) / 2, 0.311, 0.071, head(a) - y, 'metal:#6e696a')
    }
  }
}

const model: BuildingDetail = {
  id: 'w25644867',
  name: 'Physics of Medicine',
  aliases: ['Centre for Physics of Medicine'],
  view: [-1839.4, -644.2, -1825.2, -640.9, 5],
  eaves,
  roofRise: 0,
  roof: zinc,
  wall: zinc,
  facade(k, { a, w, h }) {
    if (near(a, -1812.1, -690)) {
      roof(k, w, h)
      corridor(k, w, h)
      entrance(k, entry)
    } else if (near(a, -1828.4, -629)) {
      // The south gable stands well above the northern eaves.
      const head = h + rise(1) - 0.114
      k.box(0, (h + head) / 2, -0.1, w, head - h, 0.2, zinc)
      standingSeams(k, w, head, 32)
      reveal(k, -2.95, 6.374, 0.081, 1.037, 2.942, 0.09, frame, glazing)
      reveal(k, 1.38, 6.378, 0.081, 2.499, 2.051, 0.09, frame, glazing)
    } else if (near(a, -1809.4, -623.9)) laboratory(k, w, h)
    else standingSeams(k, w, h, 31)
    return true
  },
}

export default model
