import { landmarkSites } from '../geo/landmarkSites'
import type { Kit } from './kit'

const stone = 'portland:#c9bc9e',
  edge = 'portland:#e1d5ba',
  shadow = 'portland:#837862'
type V = [number, number, number]
type Corners = [number, number, number, number, number, number, number, number]

// Pixel measurements on 600 × 450 reference grids. Subdivide the oblique
// view at Hitcham to keep lettering continuous across triangle diagonals.
// Original photographs, authors and share-alike terms in the photo credits.
function panel(k: Kit, name: 'marlowe' | 'hitcham', w: number, h: number, z: number, corners: Corners) {
  const steps = 10
  const vertex = (i: number, j: number) => {
    const s = i / steps,
      t = j / steps
    const sample = (n: number) =>
      (1 - t) * ((1 - s) * corners[n] + s * corners[n + 2]) +
      t * ((1 - s) * corners[n + 6] + s * corners[n + 4])
    return {
      p: [(s - 0.5) * w, (0.5 - t) * h, z] as V,
      uv: [sample(0) / 600, 1 - sample(1) / 450] as [number, number],
    }
  }
  for (let i = 0; i < steps; i++)
    for (let j = 0; j < steps; j++) {
      const a = vertex(i, j),
        b = vertex(i, j + 1),
        c = vertex(i + 1, j + 1),
        d = vertex(i + 1, j)
      const tint = name + ':#fffaf1'
      k.tri(a.p, b.p, c.p, tint, [a.uv, b.uv, c.uv])
      k.tri(a.p, c.p, d.p, tint, [a.uv, c.uv, d.uv])
    }
}

// Three adjacent panels, with the college arms at the chapel end.
// https://commons.wikimedia.org/wiki/File:War_Memorial_at_Pembroke_College,_Cambridge.jpg
const tablets: Corners[] = [
  [87, 1, 274, 45, 267, 308, 82, 343],
  [345, 70, 436, 102, 431, 277, 341, 300],
  [467, 111, 514, 130, 511, 266, 465, 275],
]
export function hitchamTablet(k: Kit, index: number) {
  const width = index === 0 ? 1.7 : 2.05
  k.box(0, 0, -0.014, width + 0.17, 2.32, 0.153, edge)
  for (const side of [-1, 1]) {
    k.box(side * (width / 2 + 0.01), 0, 0.073, 0.048, 2.2, 0.062, stone)
    k.box(0, side * 1.083, 0.071, width + 0.064, 0.049, 0.063, stone)
    k.box(0, side * 1.154, 0.008, width + 0.21, 0.087, 0.172, edge)
    k.box(1.47 * side, 0, -0.04, 0.112, 2.91, 0.102, stone)
    for (const y of [-1.31, 1.41]) k.box(1.47 * side, y, 0, 0.149, 0.123, 0.189, edge)
  }
  panel(k, 'hitcham', width, 2.135, 0.079, tablets[index])
  // Shallow oak ledge below the carving.
  k.box(0, -1.279, 0.05, 2.78, 0.071, 0.24, '#58412a')
  for (const s of [-1, 1]) k.box(1.11 * s, -1.466, 0.065, 0.08, 0.32, 0.141, '#493828')
}

// The plaque fills the central light between two pairs of sash windows.
// https://commons.wikimedia.org/wiki/File:Marlowe-Fletcher_Plaque.JPG
function corpus(k: Kit) {
  const bronze = 'metal:#a08854'
  k.box(0, 0, 0.117, 4.98, 2.52, 0.28, stone)
  panel(k, 'marlowe', 3.83, 2.39, 0.261, [35, 65, 597, 47, 598, 420, 28, 414])
  for (const s of [-1, 1]) {
    k.box(0, s * 1.23, 0.25, 4.012, 0.086, 0.21, edge)
    k.box(1.935 * s, 0, 0.242, 0.077, 2.39, 0.107, edge)
    for (const x of [0.49, 1.216]) k.box(x * s, -0.124, 0.267, 0.062, 1.85, 0.064, stone)
  }
  k.box(0, -0.007, 0.311, 0.855, 2.09, 0.088, bronze)
  panel(k, 'marlowe', 0.839, 2.07, 0.362, [249, 58, 371, 55, 372, 372, 246, 372])
  for (let j = 0; j < 16; j++) {
    const a0 = (j * Math.PI) / 16,
      a1 = ((j + 1) * Math.PI) / 16
    k.rod(
      0.471 * Math.cos(a0),
      0.696 + 0.413 * Math.sin(a0),
      0.378,
      0.471 * Math.cos(a1),
      0.696 + 0.413 * Math.sin(a1),
      0.378,
      0.026,
      bronze
    )
  }
}

// Simplified letterforms and inscriptions. The Eagle's replacement disc
// credits Franklin and Wilkins. The earlier disc is now in the Whipple.
// https://cambridgeppf.org/dna/
// https://cambridgeppf.org/stephen-perse/
// https://capturingcambridge.org/centre/kings-parade/white-horse-tavern/
function civic(k: Kit, lines: string[], sky = false, scale = 1) {
  const ink = sky ? '#101d34' : '#fbf5e8',
    base = sky ? '#589ee0' : '#174880'
  for (const [z, r, depth, tint] of [
    [0.121, 0.317, 0.128, 'metal:#1a324c'],
    [0.191, 0.308, 0.017, ink],
    [0.202, 0.299, 0.014, base],
  ] as const)
    k.cyl(0, 0, z, r * scale, r * scale, depth, tint, 48, Math.PI / 2)
  // Enamel escutcheon above the principal line.
  k.box(0, 0.181, 0.212, 0.066, 0.058, 0.007, '#9b3a30')
  k.ball(0, 0.158, 0.211, 0.033, 0.019, 0.006, '#e3d3ab')
  for (const s of [-1, 1]) {
    k.rod(s * 0.035, 0.143, 0.216, s * 0.05, 0.194, 0.216, 0.005, 'metal:#d3ad5a')
    k.ball(s * 0.041, 0.203, 0.215, 0.01, 0.012, 0.004, 'metal:#dec070')
  }
  for (const y of [0.172, 0.194, 0.218]) k.box(0, y, 0.218, 0.062, 0.005, 0.005, '#e6ce7f')
  for (const [i, line] of lines.entries()) {
    const title = i === 0,
      y = 0.088 - i * 0.048
    const w = Math.min(2 * Math.sqrt((0.268 * scale) ** 2 - y * y), line.length * (title ? 0.024 : 0.018))
    k.sign(0, y, 0.212, w, title ? 0.046 : 0.035, line, base, ink, 0, {
      height: 0.82,
      weight: 600,
      font: 'Georgia,serif',
      pixelsPerMetre: 2250,
      border: false,
    })
  }
}

// Champneys' octagonal cross with a carved drum, blind tracery and shields.
// https://historicengland.org.uk/listing/the-list/list-entry/1342869
// https://victorianweb.org/art/architecture/champneys/5b.jpg
function allSaints(k: Kit) {
  let base = -0.064
  for (const [r, h, top, tint] of [
    [1.09, 0.19, 1.09, shadow],
    [0.96, 0.14, 0.96, stone],
    [0.82, 0.14, 0.82, stone],
    [0.711, 0.152, 0.62, edge],
    [0.634, 0.075, 0.634, stone],
    [0.61, 1.12, 0.61, stone],
    [0.635, 0.11, 0.651, edge],
    [0.684, 0.111, 0.684, stone],
    [0.564, 0.092, 0.443, stone],
    [0.436, 0.15, 0.313, edge],
    [0.34, 0.1, 0.34, stone],
    [0.246, 1.69, 0.131, stone],
    [0.189, 0.108, 0.189, edge],
  ] as const) {
    k.cyl(0, base + h / 2, 0, top, r, h, tint, 8, 0, Math.PI / 8)
    base += h
  }
  for (let i = 0; i < 8; i++)
    k.at(0, 0, 0, (i * Math.PI) / 4, () => {
      k.box(0, 1.017, 0.562, 0.36, 0.707, 0.025, shadow)
      k.box(0, 1.02, 0.575, 0.333, 0.68, 0.019, stone)
      for (const s of [-1, 1]) {
        k.box(0.2 * s, 1.151, 0.567, 0.039, 1.11, 0.043, edge)
        k.rod(0.161 * s, 1.514, 0.582, 0, 1.672, 0.58, 0.024, edge)
        k.ball(0.194 * s, 1.742, 0.608, 0.043, 0.043, 0.049, shadow)
      }
      k.ball(0, 1.511, 0.56, 0.094, 0.112, 0.056, edge)
      for (let j = -1; j <= 1; j++)
        for (const s of [-1, 1]) k.rod(0.162 * j, 1.846, 0.633, 0.162 * j + s * 0.064, 1.78, 0.625, 0.013, edge)
      if (i === 0)
        for (const [j, line] of ['ALL SAINTS', 'CHURCH', '1865'].entries())
          k.sign(0, 1.19 - 0.072 * j, 0.588, 0.292, 0.049, line, 'transparent', '#625742', 0, {
            pixelsPerMetre: 1800,
            border: false,
          })
    })
  k.box(0, base + 0.381, 0, 0.141, 0.816, 0.153, edge)
  k.box(0, base + 0.436, 0, 0.704, 0.141, 0.15, edge)
  k.cyl(0, base + 0.436, 0, 0.119, 0.119, 0.189, stone, 8, Math.PI / 2)
  for (const [x, y] of [
    [-0.32, 0.436],
    [0.32, 0.436],
    [0, 0.752],
  ]) {
    k.ball(x, base + y, 0, 0.104, 0.101, 0.097, stone)
    k.ball(x, base + y, 0.084, 0.049, 0.049, 0.03, edge)
  }
}

// The bronze is built in sections, using the front-view outline from
// Vysotsky's photograph on a 450 x 600 grid. The return depths are
// estimates from the oblique view, especially the back of the chair.
// https://commons.wikimedia.org/wiki/File:William_Pitt_sculpture_at_Pembroke_College,_Cambridge.jpg
// https://historicengland.org.uk/listing/the-list/list-entry/1087088
function pitt(k: Kit) {
  const bronze = 'metal:#496b63',
    patina = 'metal:#71998e',
    dark = 'metal:#304b4c'
  for (const [y, w, h, d, c] of [
    [0.076, 1.42, 0.21, 1.49, shadow],
    [0.582, 1.24, 0.85, 1.33, stone],
    [1.061, 1.3, 0.11, 1.381, edge],
    [1.162, 1.24, 0.115, 1.34, bronze],
  ] as const)
    k.box(0, y, 0, w, h, d, c)
  k.box(0, 0.82, 0.677, 0.456, 0.143, 0.025, dark)
  k.sign(0, 0.82, 0.693, 0.393, 0.113, 'PITT', dark, '#e6c080', 0, { pixelsPerMetre: 940, tracking: 0.19 })
  k.box(0, 1.564, -0.237, 0.85, 0.689, 0.568, dark)
  k.box(0, 2.004, -0.404, 0.78, 0.826, 0.158, bronze)
  k.box(0, 1.854, -0.2, 0.854, 0.107, 0.602, bronze)
  // Each section gives image row, left, right, depth at centre, relief.
  // Wrap the patinated sides back to the seat along an elliptical arc.
  type Row = [number, number, number, number, number]
  function sculpt(rows: Row[]) {
    const row = (line: Row, i: number) => {
      const [v, l, r, z, bulge] = line
      const a = (Math.PI * i) / 18
      const u = l + (r - l) * (0.5 - 0.5 * Math.cos(a))
      const grain = 0.006 * Math.sin(u * 0.34 + v * 0.074)
      return {
        p: [(u - 222) * 0.0054, 1.215 + (479 - v) * 0.00537, z + bulge * (Math.sin(a) - 1) + grain] as V,
        uv: [u / 450, 1 - v / 600] as [number, number],
      }
    }
    for (let j = 1; j < rows.length; j++)
      for (let i = 0; i < 36; i++) {
        const a = row(rows[j - 1], i),
          b = row(rows[j], i),
          c = row(rows[j], i + 1),
          d = row(rows[j - 1], i + 1)
        const tint = i < 18 ? 'pitt:#faf7ee' : bronze
        k.tri(a.p, b.p, c.p, tint, [a.uv, b.uv, c.uv])
        k.tri(a.p, c.p, d.p, tint, [a.uv, c.uv, d.uv])
      }
  }
  sculpt([
    [162, 226, 228, -0.055, 0.012],
    [166, 216, 237, 0.024, 0.079],
    [177, 212, 245, 0.063, 0.103],
    [189, 213, 244, 0.067, 0.094],
    [204, 215, 241, 0.069, 0.083],
    [214, 219, 239, 0.052, 0.073],
    [220, 216, 242, 0.004, 0.084],
    [244, 192, 271, 0.055, 0.13],
  ])
  sculpt([
    [217, 211, 240, -0.01, 0.067],
    [225, 199, 260, 0.02, 0.124],
    [239, 181, 282, 0.078, 0.166],
    [262, 168, 280, 0.079, 0.174],
    [291, 159, 279, 0.113, 0.182],
    [306, 157, 281, 0.168, 0.221],
    [327, 143, 292, 0.33, 0.246],
    [351, 134, 298, 0.441, 0.225],
    [375, 126, 294, 0.432, 0.238],
    [403, 148, 291, 0.391, 0.177],
    [419, 154, 287, 0.374, 0.129],
    [437, 162, 228, 0.363, 0.106],
    [444, 169, 182, 0.359, 0.052],
  ])
  sculpt([
    [303, 151, 158, 0.002, 0.026],
    [334, 131, 163, 0.193, 0.116],
    [376, 109, 157, 0.33, 0.137],
    [406, 107, 151, 0.29, 0.145],
    [446, 117, 149, 0.24, 0.085],
    [452, 121, 140, 0.246, 0.033],
  ])
  sculpt([
    [232, 260, 277, 0.034, 0.021],
    [244, 253, 285, 0.148, 0.062],
    [254, 259, 305, 0.178, 0.078],
    [265, 282, 314, 0.156, 0.067],
    [273, 304, 317, 0.047, 0.047],
  ])
  sculpt([
    [409, 222, 252, 0.181, 0.065],
    [441, 226, 246, 0.264, 0.07],
    [467, 230, 255, 0.412, 0.072],
    [473, 234, 251, 0.437, 0.022],
  ])
  sculpt([
    [433, 171, 187, 0.347, 0.045],
    [465, 164, 180, 0.435, 0.059],
    [479, 153, 178, 0.544, 0.064],
    [484, 156, 172, 0.557, 0.018],
  ])
  for (const s of [-1, 1]) {
    k.box(0.416 * s, 1.892, -0.196, 0.143, 0.74, 0.517, bronze)
    k.box(0.415 * s, 2.28, -0.174, 0.171, 0.054, 0.584, patina)
    k.box(0.452 * s, 1.269, -0.117, 0.21, 0.106, 0.785, bronze)
  }
  // Mullioned library light and foliage immediately behind the plinth.
  k.box(0, 2.86, -1.34, 3.05, 5.77, 0.228, stone)
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 0.825
    for (let i = 0; i < 2; i++) {
      k.at(x, 2.14 + 1.86 * i, -1.219, 0, () => {
        const u = [117, 192, 271][j],
          v = i ? 2 : 156
        const a: V = [-0.364, -0.87, 0],
          b: V = [0.364, -0.87, 0],
          c: V = [0.364, 0.87, 0],
          d: V = [-0.364, 0.87, 0]
        const l = u / 450,
          r = (u + 62) / 450,
          t = 1 - v / 600,
          h = t - (i ? 0.22 : 0.099)
        k.tri(a, b, c, 'pitt:#cbc5c4', [
          [l, h],
          [r, h],
          [r, t],
        ])
        k.tri(a, c, d, 'pitt:#cbc5c4', [
          [l, h],
          [r, t],
          [l, t],
        ])
      })
    }
  }
  for (const y of [1.17, 3.07, 4.94]) k.box(0, y, -1.159, 2.67, 0.129, 0.28, edge)
  for (const s of [-1, 1]) {
    for (const x of [0.413, 1.246]) k.box(s * x, 3.1, -1.164, 0.101, 3.75, 0.189, edge)
    for (let i = 0; i < 64; i++) {
      const x = s * (0.91 + 0.26 * Math.sin(i * 12.71)),
        z = 0.62 - (i % 13) * 0.141,
        y = (i % 7) * 0.074 + 0.4 - 0.215 * z
      const end = x + 0.33 * Math.cos(i * 1.51)
      const a: V = [x, y - 0.53, z],
        b: V = [x + 0.16, y - 0.51, z + 0.13],
        c: V = [end + 0.29, y + 0.307, z + 0.12],
        d: V = [end - 0.15, y + 0.326, z - 0.215]
      const tint = i % 2 ? 'xuLeaves:#9bb7a0' : 'xuLeaves:#82958e'
      k.tri(a, b, c, tint, [
        [0, 0],
        [1, 0],
        [1, 1],
      ])
      k.tri(a, c, d, tint, [
        [0, 0],
        [1, 1],
        [0, 1],
      ])
    }
  }
}
const reliefs: Record<string, (k: Kit) => void> = {
  n1498617952: pitt,
  n1619379284: corpus,
  n2384369088: allSaints,
  n4450192813: (k) =>
    civic(
      k,
      [
        'DNA · The Secret of Life',
        '28 February 1953',
        'Watson and Crick',
        'Rosalind Franklin',
        'Maurice Wilkins',
      ],
      true
    ),
  n4450192814: (k) =>
    civic(k, ['WHITE HORSE INN', 'Little Germany', 'Cambridge scholars', 'and the Reformation', '1520s']),
  n11824397438: (k) =>
    civic(k, ['STEPHEN PERSE MD', '1548 – 1615', 'The Perse School', 'founded here', '1615'], false, 0.8),
}
export const memorialModels = landmarkSites
  .filter((site) => reliefs[site.id])
  .map(({ id, view, yaw, y }) => ({
    id,
    view,
    paint(k: Kit) {
      const freestanding = id === 'n1498617952' || id === 'n2384369088'
      k.at(view[0], freestanding ? 0 : y, view[1], yaw, () => reliefs[id](k))
    },
  }))
