import type { Kit } from '../kit'
import { guestGableRoof, guestShop } from '../regional/millGuestGables'
import { face, field, quad, type Point } from '../regional/millGuestRelief'
import type { BuildingDetail } from './types'

// April 2026. The shop is left of the passage when viewed from Mill Road.
// The private entrance retains its narrow strip under the full fascia.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=jY_jTicAreYnreX5ixbnpA&heading=212&pitch=11
// https://www.onthemarket.com/details/16528440/
// June 2011, p.43 also shows the two fretted gables and unequal casements.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=47
const charcoal = '#45474b',
  edge = '#34373a',
  orange = '#ff8046',
  cream = '#f5f0e6',
  alloy = 'metal:#b5afa8'
const wall = 'stock:#ddd6bb'

function upstairs(k: Kit, w: number) {
  for (const s of [-1, 1]) guestGableRoof(k, s * 1.516)
  for (const i of [-1, 0, 1]) {
    const x = i * 2.264,
      panes = i === 0 ? 2 : 4,
      width = panes * 0.471
    k.box(x, 4.872, 0.031, width + 0.086, 1.933, 0.067, '#514939')
    k.box(x, 4.872, 0.066, width, 1.85, 0.044, cream)
    for (let p = 0; p < panes; p++) {
      const u = x + (p - (panes - 1) / 2) * 0.471
      k.box(u, 4.877, 0.099, 0.399, 1.761, 0.026, p % 2 ? 'glass:#81919e' : 'glass:#97a5a8')
      // Fine leading is confined to the glazing between the heavier
      // opening frames. The middle pair are slightly narrower overall.
      for (const s of [-1, 1]) {
        face(k, u + s * 0.066, 4.877, 0.118, 0.012, 1.756, '#cec6b6')
        if (p === 0 || p === panes - 1) face(k, u + s * 0.181, 4.877, 0.121, 0.022, 1.756, '#d8d6cd')
      }
      for (const y of [4.283, 4.571, 4.859, 5.147, 5.574]) face(k, u, y, 0.123, 0.399, 0.012, '#cdc6b8')
      k.box(u, 5.341, 0.125, 0.457, 0.063, 0.047, cream)
    }
    for (const s of [-1, 1]) k.box(x + s * (width / 2 - 0.024), 4.872, 0.081, 0.064, 1.863, 0.115, cream)
    k.box(x, 3.909, 0.069, width + 0.161, 0.089, 0.193, 'stone:#c4b796')
  }
  // Slim stack and flashing above the passage to Brothers.
  const x = w / 2 - 0.146
  k.box(x, 8.82, -4.036, 0.298, 1.68, 0.814, wall)
  k.box(x, 9.69, -4.036, 0.362, 0.114, 0.894, wall)
  k.cyl(x, 9.976, -4.033, 0.114, 0.114, 0.456, '#a47b5c', 8)
  k.cyl(x, 10.181, -4.033, 0.132, 0.132, 0.073, '#b69072', 8)
  k.cyl(w / 2 - 0.084, 4.942, 0.092, 0.047, 0.047, 2.85, 'metal:#393b38', 8)
}

// Folded sacks and smaller groceries on the two low shelves. The bottles
// have a shoulder and cap, and sit behind the timber lip of the rack.
function packet(k: Kit, x: number, y: number, z: number, tint: string) {
  const a: Point = [x - 0.065, y, z],
    b: Point = [x + 0.065, y, z]
  const c: Point = [x + 0.069, y + 0.204, z + 0.029],
    d: Point = [x - 0.069, y + 0.204, z + 0.029]
  const e: Point = [x - 0.048, y + 0.272, z - 0.039],
    f: Point = [x + 0.048, y + 0.272, z - 0.039]
  quad(k, a, b, c, d, tint)
  quad(k, c, d, e, f, tint)
  quad(k, a, d, e, [x - 0.063, y, z - 0.127], '#866237')
  quad(k, b, c, f, [x + 0.063, y, z - 0.127], '#b68c50')
  face(k, x, y + 0.128, z + 0.026, 0.099, 0.057, cream)
  face(k, x, y + 0.128, z + 0.03, 0.062, 0.014, '#95694c')
  face(k, x, y + 0.275, z - 0.036, 0.105, 0.019, tint)
}

// The bottles use the same octagonal mould as the wheels. Wrap the
// printed stripe just around the two visible front facets of the label.
function bottle(k: Kit, x: number, neck: number, paint: string, label: string) {
  const base = neck - 0.037
  k.cyl(x, (base + 1) / 2, 0.558, 0.056, 0.056, base - 1, paint, 8)
  k.cyl(x, neck - 0.0185, 0.558, 0.027, 0.056, 0.037, paint, 8)
  k.cyl(x, neck + 0.017, 0.558, 0.029, 0.029, 0.035, '#ecdbae', 8)
  k.cyl(x, 1.115, 0.558, 0.059, 0.059, 0.096, label, 8)
  for (const s of [-1, 1]) {
    const u = x + s * 0.044
    quad(k, [x, 1.116, 0.62], [u, 1.116, 0.602], [u, 1.137, 0.602], [x, 1.137, 0.62], '#986751')
  }
}

function rack(k: Kit, x: number) {
  const timber = '#ae7044'
  for (const s of [-1, 1]) {
    for (const z of [0.337, 0.704]) k.box(x + s * 1.007, 0.584, z, 0.057, 0.941, 0.062, timber)
    k.cyl(x + s * 0.894, 0.067, 0.581, 0.068, 0.068, 0.121, edge, 8, Math.PI / 2)
    for (const y of [0.292, 0.513, 0.788, 0.997]) k.box(x + s * 1.007, y, 0.519, 0.061, 0.091, 0.409, timber)
  }
  for (const y of [0.163, 0.594, 0.969]) {
    k.box(x, y, 0.517, 2.063, 0.067, 0.442, timber)
    k.box(x, y + 0.038, 0.739, 2.073, 0.073, 0.049, '#955938')
  }
  k.box(x, 0.579, 0.732, 0.067, 0.909, 0.046, '#c1834d')
  for (let i = 0; i < 12; i++) {
    const u = x + (i - 5.5) * 0.157,
      tint = ['#c4b25a', '#f3ddac', '#9a4235', '#3c684c', '#dda456', '#68865f'][Math.floor(i / 2)]
    k.at(u, 0.197, 0.614 + 0.02 * Math.sin(i), 0.103 * Math.sin(i * 1.71), () => packet(k, 0, 0, 0, tint))
    k.box(u, 0.762, 0.581, 0.141, 0.246, 0.223, i % 3 ? '#594738' : '#93694b')
    face(k, u, 0.763, 0.701, 0.106, 0.122, tint)
    const top = i < 6 ? '#557152' : '#8eafbd'
    const neck = i < 4 ? 1.286 : i < 6 ? 1.224 : 1.252
    bottle(k, u, neck, top, i % 2 ? '#cca454' : '#e2d9c4')
    if (i % 3 === 1) face(k, u, 0.627, 0.767, 0.128, 0.047, cream)
  }
}

// A display of stocked shelves and the illustrated bakery panel visible
// beyond the glazing. Keep the clear opening between the two showcases.
function display(k: Kit, x: number, width: number, left: boolean) {
  k.box(x, 1.412, 0.219, width, 2.414, 0.016, 'plateGlass:#b6c1c7')
  k.box(x, 0.166, 0.105, width, 0.337, 0.226, charcoal)
  for (const s of [-1, 1]) k.box(x + s * (width / 2 - 0.026), 1.432, 0.164, 0.055, 2.419, 0.207, alloy)
  k.box(x + 0.127, 1.431, 0.191, 0.048, 2.383, 0.092, alloy)
  // The opaque bakery transfer screens the bottom three shelves on the right.
  for (let row = left ? 0 : 3; row < 4; row++) {
    const y = 0.384 + 0.342 * row
    k.box(x, y, 0.126, width - 0.105, 0.055, 0.124, '#755035')
    // Larger packs behind the pavement stand. The last two spaces on this
    // side are covered by the long orange notices beside the entrance.
    const n = left && row < 3 ? 12 : 15
    const pitch = (width - 0.313) / (n - 1)
    for (let i = 0; i < (left ? n - 2 : n); i++) {
      const u = x + (i - (n - 1) / 2) * pitch
      const colour = ['#8a4934', '#a56b35', '#cf9c50', '#6c7547', '#8d4337', '#cdac69', '#587352'][
        (Math.floor(i / 2) + 3 * row) % 7
      ]
      const height = 0.176 + 0.02 * (i % 3) + 0.041 * Math.sin(i * 1.24 + row * 1.973)
      k.box(u, y + height / 2 + 0.023, 0.123, pitch * 0.83, height, 0.095, colour)
      face(k, u, y + 0.11, 0.175, pitch * 0.694, i % 3 === 0 ? 0.077 : 0.053, i % 2 ? '#cfb48a' : cream)
    }
  }
  k.box(x, 2.257, 0.147, width - 0.115, 0.027, 0.139, '#ddd9c6')
  if (left) {
    // The stock bank sits forward of the aisle behind the left display.
    k.box(x, 1.39, -0.319, width, 2.428, 0.751, 'retailWindow:#676d65')
    const u = x - width / 2 + 0.364
    face(k, u, 1.672, 0.202, 0.518, 0.699, '#c9572d')
    for (let i = 0; i < 3; i++) face(k, u, 1.532 + 0.12 * i, 0.205, 0.348, 0.034, '#ede2b0')
    face(k, x + width / 2 - 0.214, 1.229, 0.244, 0.339, 1.384, orange)
    for (let i = 0; i < 9; i++)
      face(k, x + width / 2 - 0.214, 0.699 + i * 0.131, 0.249, 0.253, 0.033, '#ead7a5')
    rack(k, x)
  } else {
    // Wheat-coloured loaves and white flour on the lower window transfer.
    face(k, x, 0.861, 0.196, width - 0.096, 1.134, '#603328')
    face(k, x, 0.493, 0.201, width - 0.096, 0.369, '#c68849')
    for (let i = 1; i < 42; i++) {
      const v = x + (i / 42 - 0.5) * (width - 0.127)
      const h = 0.561 + Math.sin(i * 0.776) * 0.105
      k.tri(
        [v - 0.021, 0.334, 0.205],
        [v + 0.014, 0.334, 0.205],
        [v + Math.cos(i) * 0.067, h, 0.205],
        '#efd194'
      )
    }
    const u = x - 0.45
    for (let i = 0; i < 12; i++) {
      const p = (j: number, m: number): Point => [
        u + 0.493 * Math.cos((j * Math.PI) / 6) * m,
        0.788 + 0.296 * Math.sin((j * Math.PI) / 6) * m,
        0.207,
      ]
      k.tri(p(i, 0), p(i, 1), p(i + 1, 1), i < 6 ? '#c38a4d' : '#b47b41')
      quad(k, p(i, 1), p(i + 1, 1), p(i + 1, 1.076), p(i, 1.076), '#e4b777')
    }
    for (let i = -1; i <= 1; i++) k.box(u + i * 0.175, 0.818, 0.213, 0.046, 0.28, 0.009, '#ebd9b0', 0, 0, -0.37)
    for (let i = 0; i < 3; i++) {
      const v = x + 0.323 + i * 0.262,
        h = [0.715, 0.889, 0.64][i],
        top = 0.486 + h - 0.147
      const tint = ['#b66e39', '#ead4b5', '#ac6242'][i]
      face(k, v, (top + 0.486) / 2, 0.206, 0.201, top - 0.486, tint)
      quad(
        k,
        [v - 0.101, top, 0.206],
        [v + 0.101, top, 0.206],
        [v + 0.056, top + 0.057, 0.206],
        [v - 0.056, top + 0.057, 0.206],
        tint
      )
      face(k, v, top + 0.096, 0.206, 0.113, 0.079, tint)
      face(k, v, top + 0.143, 0.207, 0.129, 0.026, '#f7dfae')
      face(k, v, 0.726, 0.212, 0.166, 0.228, i === 1 ? '#9a6541' : '#dac18b')
    }
  }
}

// The property photograph shows a dark aisle between the two glazed
// showcases. A short return of shelving stands just inside each jamb.
function aisle(k: Kit, door: number, w: number) {
  k.box(0.345, 1.29, -0.095, w - 2.25, 2.61, 0.28, 'retailWindow:#797565')
  k.box(door, 1.189, 0.141, 1.038, 2.242, 0.01, 'plateGlass:#a4b4b9')
  for (const s of [-1, 1]) {
    const x = door + s * 0.443
    face(k, x, 0.989, 0.054, 0.166, 1.452, '#413b34')
    for (let i = 0; i < 4; i++) {
      const y = 0.392 + i * 0.35
      k.box(x, y + 0.016, 0.085, 0.187, 0.034, 0.091, '#aa8a65')
      const tint = ['#bbae66', '#6d864e', '#bf6a43', '#bd9b61'][(i + (s < 0 ? 1 : 0)) % 4]
      k.box(x, y + 0.143, 0.092, 0.111, 0.22, 0.055, tint)
      face(k, x, y + 0.168, 0.124, 0.069, 0.065, cream)
    }
  }
  for (const [y, z, width] of [
    [2.157, 0.119, 0.551],
    [1.967, 0.063, 0.296],
  ])
    face(k, door, y, z, width, 0.027, '#fff9da')
}

// The six small category signs and the two faces of the blade use the
// same 4×6 stroke alphabet so all eight labels can join the fascia mesh.
const strokes: Record<string, number[][]> = {
  A: [
    [0, 0, 2, 6, 4, 0],
    [1, 2, 3, 2],
  ],
  B: [
    [0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3],
    [3, 3, 4, 2, 4, 1, 3, 0, 0, 0],
  ],
  C: [[4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1]],
  E: [
    [4, 0, 0, 0, 0, 6, 4, 6],
    [0, 3, 3, 3],
  ],
  F: [
    [0, 0, 0, 6, 4, 6],
    [0, 3, 3, 3],
  ],
  G: [[4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1, 4, 3, 2, 3]],
  I: [[2, 0, 2, 6]],
  K: [
    [0, 0, 0, 6],
    [4, 6, 0, 2],
    [1, 3, 4, 0],
  ],
  L: [[0, 6, 0, 0, 4, 0]],
  N: [[0, 0, 0, 6, 4, 0, 4, 6]],
  O: [[1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5, 4, 1, 3, 0, 1, 0]],
  P: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3]],
  R: [
    [0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3],
    [2, 3, 4, 0],
  ],
  T: [
    [0, 6, 4, 6],
    [2, 0, 2, 6],
  ],
  U: [[0, 6, 0, 1, 1, 0, 3, 0, 4, 1, 4, 6]],
  V: [[0, 6, 2, 0, 4, 6]],
  Y: [
    [0, 6, 2, 3, 4, 6],
    [2, 3, 2, 0],
  ],
  '&': [[4, 0, 1, 5, 2, 6, 3, 5, 0, 2, 0, 1, 1, 0, 2, 0, 4, 3]],
  '-': [[0, 3, 4, 3]],
  ' ': [],
}

function label(k: Kit, x: number, y: number, z: number, word: string, blade = false) {
  const pitch = blade ? 0.067 : Math.min(0.095, 0.858 / word.length)
  const scale = pitch / 6.5,
    tint = blade ? orange : '#b14627'
  for (let i = 0; i < word.length; i++) {
    const left = x + pitch * (i - (word.length - 1) / 2) - 2 * scale
    for (const path of strokes[word[i]]) {
      const px = (j: number) => left + path[j] * scale
      const py = (j: number) => y + (path[j] - 3) * (blade ? 0.013 : 0.016)
      for (let j = 0; j < path.length - 2; j += 2) {
        const a = px(j),
          b = py(j + 1),
          c = px(j + 2),
          d = py(j + 3)
        const h = (scale * 0.639) / Math.hypot(c - a, d - b),
          u = (c - a) * h,
          v = (d - b) * h
        quad(
          k,
          [a - u - v, b - v + u, z],
          [a - u + v, b - v - u, z],
          [c + u + v, d + v - u, z],
          [c + u - v, d + v + u, z],
          tint
        )
      }
    }
  }
}

// The large orange slab capitals sit inside a cream keyline. Draw both
// layers directly on the board, including the curved bowl of the P.
function capitals(k: Kit) {
  for (const edge of [0.011, 0]) {
    const z = edge ? 0.246 : 0.255,
      paint = edge ? cream : orange
    const bar = (x: number, y: number, width: number, height: number) =>
      face(k, x, 3.227 + y, z, width + edge * 2, height + edge * 2, paint)
    const stem = (x: number, w: number, serif: number) => {
      bar(x, 0, w, 0.448)
      for (const s of [-1, 1]) bar(x, s * 0.203, serif, 0.042)
    }
    for (const x of [-2.718, -0.984]) {
      stem(x - 0.126, 0.062, 0.151)
      stem(x + 0.126, 0.062, 0.151)
      quad(
        k,
        [x - 0.162 - edge, 3.451 + edge, z],
        [x - 0.036 + edge, 3.451 + edge, z],
        [x + 0.162 + edge, 3.003 - edge, z],
        [x + 0.036 - edge, 3.003 - edge, z],
        paint
      )
    }
    for (const x of [-2.316, -1.382]) stem(x, 0.109, 0.239)
    bar(-1.624, 0, 0.134, 0.068)
    stem(-2.022, 0.109, 0.214)
    for (const s of [-1, 1]) bar(-1.948, 0.083 + s * 0.106, 0.163, 0.07)
    const bowl = (side: number, r: number): Point => {
      const a = Math.PI * (side / 6 - 0.5)
      return [-1.867 + r * Math.cos(a), 3.31 + r * Math.sin(a), z]
    }
    for (let side = 0; side < 6; side++)
      quad(
        k,
        bowl(side, 0.071 - edge),
        bowl(side, 0.141 + edge),
        bowl(side + 1, 0.141 + edge),
        bowl(side + 1, 0.071 - edge),
        paint
      )
  }
}

function fascia(k: Kit, w: number) {
  const style = { weight: 900, height: 1.109, font: 'Arial,sans-serif', border: false, raised: true }
  k.box(0, 3.078, 0.107, w - 0.021, 0.984, 0.247, charcoal)
  for (const y of [2.598, 3.558]) k.box(0, y, 0.167, w, 0.068, 0.367, edge)
  capitals(k)
  k.sign(1.104, 3.183, 0.252, 3.643, 0.415, 'Supermarket', 'transparent', '#ff8b4e', 0, {
    ...style,
    pixelsPerMetre: 189,
    tracking: 0.047,
  })
  k.sign(0, 2.838, 0.249, 3.173, 0.235, 'WORLDWIDE FOODS', 'transparent', cream, 0, {
    ...style,
    tracking: 0.066,
    pixelsPerMetre: 168,
  })
  for (const s of [-1, 1]) {
    const u = s * (w / 2 - 0.727)
    const words = s < 0 ? ['OFF LICENCE', 'TOBACCO', 'ORGANIC'] : ['FRUIT & VEG', 'GROCERY', 'BAKERY']
    for (const [i, word] of words.entries()) {
      const y = 3.364 - i * 0.266
      face(k, u, y, 0.249, 0.768, 0.196, '#ede5d7')
      for (const s of [-1, 1]) {
        const p = (j: number): Point => [
          u + s * (0.384 + 0.098 * Math.sin((j * Math.PI) / 6)),
          y + 0.098 * Math.cos((j * Math.PI) / 6),
          0.249,
        ]
        for (let j = 0; j < 6; j++) k.tri([u + s * 0.384, y, 0.249], p(j), p(j + 1), '#ede5d7')
      }
      label(k, u, y, 0.259, word)
    }
    const width = w / 2 - 0.152,
      x = s * (w / 4 - 0.015)
    k.box(x, 2.581, 0.487, width, 0.055, 0.621, charcoal, 0.251)
    k.box(x, 2.41, 0.783, width - 0.012, 0.198, 0.062, edge)
    k.sign(
      x,
      2.412,
      0.826,
      width - 0.297,
      0.121,
      s < 0 ? 'DELI  ·  TOBACCO  ·  GROCERY' : 'FRUIT & VEG  ·  ORGANIC  ·  BAKERY',
      'transparent',
      '#df8557',
      0,
      { ...style, tracking: 0.062, pixelsPerMetre: 138 }
    )
    for (const i of [-1, 1]) {
      const u = x + i * (width / 2 - 0.085)
      k.rod(u, 2.339, 0.086, u, 2.481, 0.779, 0.019, 'metal:#6e706e', 8)
    }
  }
  // The projecting oval has two faces, seen on both approaches.
  const x = 0.507 - w / 2
  k.box(x, 3.796, 0.348, 0.102, 0.098, 0.735, 'metal:#474847')
  k.cyl(x, 3.984, 0.718, 0.289, 0.289, 0.132, '#535359', 16, 0, 0, Math.PI / 2)
  for (const side of [-1, 1]) {
    k.at(x + side * 0.068, 3.984, 0.718, (side * Math.PI) / 2, () => {
      k.cyl(0, 0, 0, 0.256, 0.256, 0.029, charcoal, 16, Math.PI / 2)
      label(k, 0, 0, 0.021, 'NIP-IN', true)
      for (const s of [-1, 1]) face(k, 0, s * 0.079, 0.021, 0.331, 0.012, cream)
    })
  }
}

function nipIn(k: Kit, w: number) {
  upstairs(k, w)
  k.box(0, 1.317, 0.011, w, 2.681, 0.041, edge)
  const home = 0.52 - w / 2,
    paint = '#151e3a'
  k.box(home, 1.158, 0.066, 0.872, 2.329, 0.078, paint)
  for (const y of [0.481, 1.117, 1.756]) field(k, home, y, 0.109, 0.717, 0.551, 0.036, paint, '#101426')
  k.box(home, 2.408, 0.084, 0.887, 0.19, 0.099, 'glass:#46494f')
  for (const [x, width] of [
    [home + 0.709, 0.482],
    [w / 2 - 0.396, 0.772],
  ]) {
    k.box(x, 1.229, 0.094, width, 2.526, 0.199, '#79787a')
    const n = Math.round(width / 0.062)
    for (let j = 0; j < n; j++)
      face(k, x + width * ((j + 0.5) / n - 0.5), 1.216, 0.201, 0.023, 2.486, '#58595e')
    k.box(x, 0.677, 0.208, width - 0.014, 0.562, 0.034, '#454b59')
  }
  const door = 0.52,
    clear = 1.203
  aisle(k, door, w)
  k.box(door, 2.347, 0.119, clear, 0.096, 0.156, alloy)
  k.box(door, 0.048, 0.118, clear, 0.077, 0.23, alloy)
  for (const s of [-1, 1]) {
    k.box(door + s * 0.551, 1.159, 0.098, 0.066, 2.315, 0.142, alloy)
    const jamb = door + (s * clear) / 2
    const outer = s < 0 ? home + 0.951 : w / 2 - 0.782
    display(k, (jamb + outer) / 2, Math.abs(jamb - outer), s < 0)
  }
  k.box(door + 0.448, 1.078, 0.173, 0.033, 0.675, 0.119, alloy)
  fascia(k, w)
}

const model: BuildingDetail = {
  id: 'w135037195',
  name: 'Nip In',
  aliases: ['30 Mill Road', 'Nip In Supermarket'],
  view: [1143.77, 303.62, 1137.55, 314.25, 3.9],
  ...guestShop({ front: [1141.2, 316.6], wall, end: 'west' }, nipIn),
}
export default model
