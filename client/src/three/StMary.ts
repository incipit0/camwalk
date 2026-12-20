import type { Kit } from './kit'
import { terrainHeight } from '@camwalk/shared'
import { buildingLevel } from './foundations'

// Great St Mary's, OSM w26344507. Local X follows the nave from the measured
// west door to the market. Historic England list entry 1126084 describes the elevations.
const stone = 'stone:#fffefa'
const weathered = 'stone:#ddd6c7'
const dress = '#d9cdb3'
const pale = '#ebe2cd'
const recess = '#635e55'
const lead = 'metal:#697273'
const gilt = '!#e5b758'
const half = Math.PI / 2
const sides = [-1, 1]

// A two-centred arch. All façade details face local +Z.
function arch(
  k: Kit,
  x: number,
  y: number,
  r: number,
  rise: number,
  z: number,
  thickness: number,
  trim: string,
  pane?: string
) {
  for (const side of sides) {
    let u = x + side * r,
      v = y
    const n = r > 1 ? 6 : 3
    for (let j = 1; j <= n; j++) {
      const t = j / n
      const a = x + side * r * (Math.sqrt(4 - 3 * t * t) - 1),
        b = y + t * rise
      if (pane) k.tri([x, y, z - 0.035], [u, v, z - 0.035], [a, b, z - 0.035], pane)
      k.rod(u, v, z, a, b, z, thickness, trim, 6)
      u = a
      v = b
    }
  }
}

function windowBay(
  k: Kit,
  x: number,
  sill: number,
  w: number,
  h: number,
  count: number,
  type: 'aisle' | 'clerestory' | 'west' | 'east' | 'belfry' = 'aisle'
) {
  const radius = w / 2,
    rise = w * 0.54,
    head = sill + h - rise,
    low = head - sill
  const wide = type === 'west' || type === 'east'
  const light = w / count
  const glass = type === 'belfry' ? '#25272b' : 'leaded:#526673'
  k.box(x, sill + low / 2, 0.037, w + 0.18, low, 0.12, recess)
  k.box(x, sill + low / 2, 0.105, w, low, 0.06, glass)
  arch(k, x, head, radius, rise, 0.16, 0.11, dress, glass)
  arch(k, x, head, radius + 0.17, rise + 0.19, 0.2, 0.072, pale)
  for (const s of sides) {
    k.box(x + s * (radius + 0.045), sill + low / 2, 0.12, 0.22, low, 0.28, dress)
    k.box(x + s * (radius + 0.21), head, 0.2, 0.29, 0.15, 0.31, pale)
    if (wide) {
      k.box(x + s * (radius + 0.21), sill + low / 2, 0.13, 0.09, low, 0.33, pale)
      arch(k, x + s * radius * 0.5, head, radius * 0.5, rise * 0.56, 0.2, 0.063, dress)
    }
  }
  if (type === 'belfry') {
    for (let j = 0; j < 14; j++) {
      k.box(x, sill + ((j + 0.5) * low) / 14, 0.16, w, 0.13, 0.14, '#534b43', -0.43)
    }
  } else {
    for (let j = 1; j < low / 0.8; j++) {
      k.box(x, sill + j * 0.8, 0.15, w, 0.034, 0.035, lead)
    }
  }
  for (let i = 0; i < count; i++) {
    const u = x - radius + (i + 0.5) * light
    const tip = head - 0.12 * w
    const crown = head + rise * Math.sqrt((4 - (1 + Math.abs(u - x) / radius) ** 2) / 3)
    if (i) k.box(u - light / 2, sill + low / 2, 0.204, 0.094, low, 0.14, dress)
    for (const s of sides) {
      k.rod(u + s * light * 0.47, tip, 0.197, u, tip + 0.48 * light, 0.197, 0.042, pale, 6)
    }
    k.box(u, (tip + crown) / 2, 0.18, 0.065, crown - tip, 0.072, dress)
    if (wide) {
      k.box(u, sill + low / 2, 0.16, 0.035, low, 0.033, lead)
      for (let j = 0; j < 4; j++) {
        const hue = ['#955954', '#526590', '#678685', '#ae8758'][(i + j) % 4]
        k.box(u, sill + low * (0.14 + j * 0.23), 0.17, light * 0.39, light * 0.39, 0.025, hue, 0, 0, 0.785)
      }
    }
  }
  if (type !== 'clerestory' && type !== 'belfry') {
    k.box(x, sill + low * 0.53, 0.21, w + 0.13, 0.15, 0.19, dress)
  }
  k.box(x, sill - 0.07, 0.12, w + 0.49, 0.16, 0.43, pale)
}

function battlements(k: Kit, x: number, y: number, width: number, count: number) {
  k.box(x, y - 0.18, 0.04, width, 0.24, 0.45, weathered)
  k.box(x, y, 0.1, width, 0.14, 0.54, pale)
  const interval = width / count
  for (let i = 0; i < count; i++) {
    const u = x - width / 2 + interval * (i + 0.5)
    k.box(u, y + 0.37, 0, interval * 0.56, 0.71, 0.54, stone)
    k.box(u, y + 0.74, 0, interval * 0.6, 0.11, 0.59, dress)
  }
}

function entrance(k: Kit, x: number, w: number, y: number) {
  const dark = '#362921'
  k.box(x, y / 2, 0.069, w + 0.3, y, 0.18, dark)
  arch(k, x, y, w / 2 + 0.07, w * 0.35, 0.195, 0.15, dress, dark)
  arch(k, x, y, w / 2 + 0.32, w * 0.35 + 0.26, 0.235, 0.105, pale)
  for (let j = 0; j < 12; j++) {
    k.box(x + ((j - 5.5) * w) / 12, y / 2, 0.18, w / 12 - 0.016, y, 0.084, j % 2 ? '#573823' : '#63412c')
  }
  for (const s of sides) {
    k.box(x + s * (w / 2 + 0.12), y / 2, 0.19, 0.25, y, 0.39, dress)
    k.box(x + s * (w / 2 + 0.31), y / 2, 0.13, 0.13, y, 0.39, pale)
    k.box(x + s * (w / 2 + 0.22), y, 0.19, 0.57, 0.19, 0.5, pale)
    for (const y0 of [0.44, y - 0.33]) k.box(x + s * w * 0.32, y0, 0.238, w * 0.34, 0.081, 0.06, lead)
    k.ball(x + s * 0.17, 1.1, 0.27, 0.052, 0.081, 0.054, gilt)
  }
  k.box(x, 0.05, 0.21, w + 0.7, 0.1, 0.81, weathered)
}

// Twelve gilt spokes and individually plotted Roman numerals on the 1679 dial.
function clock(k: Kit) {
  const face = '#162234'
  const disc = (r: number, z: number, c: string) => k.cyl(0, 0, z, r, r, 0.06, c, 48, half)
  disc(1.99, 0.04, recess)
  disc(1.93, 0.09, gilt)
  disc(1.84, 0.14, face)
  disc(1.37, 0.19, gilt)
  disc(1.31, 0.24, face)
  const labels = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
  labels.forEach((label, i) => {
    const a = (i * Math.PI) / 6,
      sx = Math.sin(a),
      sy = Math.cos(a)
    k.rod(0, 0, 0.29, 1.31 * sx, 1.31 * sy, 0.29, 0.021, gilt, 5)
    k.box(0.91 * sx, 0.91 * sy, 0.31, 0.15, 0.15, 0.036, gilt, 0, 0, 0.785 - a)
    for (let j = 0; j < label.length; j++) {
      const symbol = label[j],
        x = (j - (label.length - 1) / 2) * 0.205
      const stroke = (top: number, bottom: number) =>
        k.rod(
          1.76 * sx + top * sy,
          1.76 * sy - top * sx,
          0.22,
          1.45 * sx + bottom * sy,
          1.45 * sy - bottom * sx,
          0.22,
          0.023,
          gilt,
          5
        )
      if (symbol === 'I') stroke(x, x)
      else for (const s of sides) stroke(x + s * 0.081, symbol === 'X' ? x - s * 0.081 : x)
    }
  })
  k.rod(0, 0, 0.37, -0.94, 0.59, 0.37, 0.078, gilt)
  k.rod(0, 0, 0.38, 1.37, 0.76, 0.38, 0.052, gilt)
  disc(0.19, 0.4, gilt)
  k.sign(0, 2.12, 0.18, 1.01, 0.35, '1679', face, '#e7bb69')
}

function tower(k: Kit) {
  // 31 ft 9 in by 27 ft, with the turret tops about 110 ft above ground.
  const length = 9.68,
    width = 8.23
  k.box(length / 2, 15.48, 0, length, 30.96, width, stone)
  for (const y of [4.86, 15.58, 21.94, 29.46, 30.19]) {
    k.box(length / 2, y, 0, length + 0.3, 0.19, width + 0.3, dress)
    k.box(length / 2, y - 0.19, 0, length + 0.17, 0.17, width + 0.17, weathered)
  }
  for (const s of sides) {
    for (const u of [0.32, length - 0.32]) {
      const v = s * 3.88
      k.cyl(u, 16.3, v, 0.71, 0.71, 32.59, weathered, 8)
      for (const y of [0.82, 4.86, 10.4, 15.58, 21.94, 29.46, 31.07, 32.46]) {
        k.cyl(u, y, v, 0.84, 0.84, 0.24, dress, 8)
      }
      for (let j = 0; j < 8; j++) {
        const angle = (j * Math.PI) / 4
        k.box(u + 0.57 * Math.sin(angle), 32.96, v + 0.57 * Math.cos(angle), 0.41, 0.95, 0.32, stone, 0, angle)
      }
      k.cyl(u, 33.44, v, 0.78, 0.78, 0.18, pale, 8)
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = i * half,
      faceWidth = i % 2 ? width : length
    const d = (i % 2 ? length : width) / 2
    k.at(length / 2 + d * Math.sin(a), 0, d * Math.cos(a), a, () => {
      battlements(k, 0, 30.99, faceWidth, 5)
      for (const s of sides) {
        windowBay(k, s * 1.27, 23.32, 1.78, 5.14, 2, 'belfry')
        if (i !== 3) windowBay(k, s * 1.17, 18.79, 0.66, 1.76, 1, 'clerestory')
      }
    })
  }
  k.at(0, 0, 0, -half, () => {
    entrance(k, 0, 3.02, 3.15)
    windowBay(k, 0, 5.21, 4.27, 9.75, 4, 'west')
    k.at(0, 18.71, 0, 0, () => clock(k))
    for (const s of sides) {
      k.box(s * 2.96, 1.07, 0.27, 0.46, 2.14, 0.42, weathered)
      k.box(s * 2.96, 3.37, 0.18, 0.35, 2.46, 0.38, dress)
      k.box(s * 2.96, 2.19, 0.24, 0.53, 0.19, 0.51, pale)
    }
    k.sign(2.35, 1.43, 0.22, 0.89, 0.5, 'GREAT ST MARY’S', '#283950', '#f3dfac')
  })
}

// Project Great St Mary’s tracery and dressed stone from the south churchyard
// photograph, keeping mouldings and buttresses proud of the plane.
const churchPhoto = 'stmary:#fffaf3'
const churchUV = (x: number, y: number): [number, number] => [x / 2048, 1 - y / 917]

// In the 11 Dec 2025 photograph the stone piers narrow towards the eaves.
// Keep the 3.44 m mapped span at the feet of the buttresses, not the roof.
const porchX = 10.01
function southPorch(k: Kit) {
  type Point = [number, number, number]
  const uv = ([x, y]: Point) => churchUV(979 + x * (128 - 3 * y), 829 - 120 * y)
  const front = (a: Point, b: Point, c: Point) => k.tri(a, b, c, churchPhoto, [uv(a), uv(b), uv(c)])
  const apex: Point = [0, 4.02, 0.024]
  const crown: Point = [0, 2.58, 0.024]
  // A real opening in the photograph. The door sits in shadow behind the arch.
  k.box(0, 1.34, -1.68, 1.56, 2.68, 0.12, '#201d20')
  k.box(0, 2.89, -1.48, 1.5, 0.6, 2.96, recess)
  k.box(0, 0.033, -0.75, 1.56, 0.066, 1.8, weathered)
  for (const s of sides) {
    k.box(s * 1.125, 1.6, -1.48, 0.75, 3.2, 2.96, stone)
    k.box(s * 0.74, 1.32, -0.85, 0.055, 2.64, 1.54, '#61554b')
    const corner: Point = [s * 1.5, 3.2, 0.024]
    const foot: Point = [s * 0.75, 0, 0.024]
    const spring: Point = [s * 0.75, 1.94, 0.024]
    front([s * 1.5, 0, 0.024], corner, foot)
    front(foot, corner, spring)
    let a = spring
    for (const [x, y] of [
      [0.72, 2.12],
      [0.61, 2.28],
      [0.44, 2.41],
      [0.24, 2.5],
      [0, crown[1]],
    ]) {
      const b: Point = [s * x, y, 0.024]
      front(a, corner, b)
      k.tri(a, b, [b[0], y, -0.84], recess)
      k.tri(a, [b[0], y, -0.84], [a[0], a[1], -0.84], recess)
      a = b
    }
    front(crown, corner, apex)
    k.box(s * 0.76, 3.58, -1.43, 1.77, 0.11, 3.07, 'slate:#aca99e', 0, 0, -s * 0.5)
    k.box(s * 0.76, 3.66, 0.07, 1.8, 0.125, 0.22, weathered, 0, 0, -s * 0.5)
    k.box(s * 1.49, 0.7, -0.05, 0.46, 1.4, 0.67, weathered)
    k.box(s * 1.47, 1.86, -0.11, 0.35, 0.94, 0.53, stone)
    k.box(s * 1.45, 2.76, -0.15, 0.26, 0.89, 0.42, dress)
    k.box(s * 1.49, 0.49, -0.04, 0.49, 0.12, 0.73, dress)
    k.box(s * 1.49, 1.42, -0.02, 0.49, 0.09, 0.71, weathered, 0.25)
    k.box(s * 1.47, 2.35, -0.11, 0.39, 0.1, 0.59, weathered, 0.29)
    k.box(s * 0.77, 0.99, 0.044, 0.078, 1.98, 0.15, dress)
    k.box(s * 0.77, 1.96, 0.058, 0.17, 0.12, 0.18, pale)
  }
  // The carved figure and niche project in front of the three-light window.
  k.box(0, 3.89, 0.09, 0.36, 1.28, 0.37, weathered)
  front([-0.18, 3.25, 0.29], [0.18, 3.25, 0.29], [0.18, 4.53, 0.29])
  front([-0.18, 3.25, 0.29], [0.18, 4.53, 0.29], [-0.18, 4.53, 0.29])
  k.box(0, 3.24, 0.11, 0.44, 0.12, 0.45, weathered)
  k.box(0, 4.53, 0.11, 0.4, 0.13, 0.43, dress)
  for (const s of sides) {
    k.tri([0.17, 4.59, 0.11], [0, 4.59, 0.11 + s * 0.17], [0, 5.28, 0.11], dress)
    k.tri([-0.17, 4.59, 0.11], [0, 4.59, 0.11 + s * 0.17], [0, 5.28, 0.11], dress)
  }
}

function aisleLight(k: Kit, x: number, alternate: boolean, porch: boolean, south: boolean) {
  const west = south && alternate
  const halfWidth = south ? (alternate ? 2.62 : 1.99) : 2.196,
    base = south ? (porch ? 4.48 : 1.85) : porch ? 4.63 : 1.32,
    top = west ? 9.63 : south ? 9.19 : 9.52
  // Stop the south crop above the niche. It now stands on the gable.
  const bottom = south ? 288 : 338
  const a = porch
    ? [804, 39, 1162, 45, 1158, bottom, 803, bottom]
    : alternate
      ? [232, 19, 719, 30, 707, 578, 215, 578]
      : [1166, 41, 1541, 46, 1561, 579, 1180, 578]
  // Fold the photograph over the stone jambs on the passage side. The
  // mullions and glazing stay together on the original central plane.
  const jamb = alternate ? 0.16 : 0.13
  const cuts = south ? [0, jamb, jamb + 0.06, 1 - jamb - 0.06, 1 - jamb, 1] : [0, 1]
  // The broad west bay has more bare rubble than the crop. Mirror its
  // clear margins out to the corner quoin and the first buttress, keeping
  // the yew and the adjacent doorway out of the extended photograph.
  if (west) {
    cuts.unshift(-0.25)
    cuts.push(1.25)
    k.box(x - 3.83, 5.43, 0.03, 0.36, 8.42, 0.16, weathered)
  }
  const uv = (cut: number, i: number, j: number) => {
    const t = cut < 0 ? 0.1 : cut > 1 ? 0.87 : cut
    return churchUV(a[i] + t * (a[j] - a[i]), a[i + 1] + t * (a[j + 1] - a[i + 1]))
  }
  const point = (t: number, y: number): [number, number, number] => [
    x + (2 * t - 1) * halfWidth,
    west && y === base && (t <= jamb || t >= 1 - jamb) ? 1.22 : y,
    t === jamb || t === 1 - jamb ? 0.22 : 0.033,
  ]
  for (let i = 1; i < cuts.length; i++) {
    const u = cuts[i - 1],
      v = cuts[i]
    k.tri(point(u, base), point(v, base), point(v, top), churchPhoto, [uv(u, 6, 4), uv(v, 6, 4), uv(v, 0, 2)])
    k.tri(point(u, base), point(v, top), point(u, top), churchPhoto, [uv(u, 6, 4), uv(v, 0, 2), uv(u, 0, 2)])
  }
  if (!porch) {
    k.box(x, base + 0.26, 0.12, 3.5, 0.162, 0.384, weathered, south ? 0.12 : 0)
    if (south) k.box(x, base + 0.13, 0.078, 3.43, 0.086, 0.26, '#8b8171')
  }
}

// Distance east from the tower face. The broad west bay has a single
// four-light window. Align the short bay with the porch and leave room
// for the polygonal stair at the chapel junction.
const southBays = [0, 8.02, 2 * porchX - 8.02, 16.34, 20.45, 24.4, 28.42, 35.6]

function aisles(k: Kit, south: boolean) {
  const side = south ? 1 : -1
  const length = south ? 35.6 : 35.36
  k.at(length / 2, 0, south ? 10.35 : -11.085, south ? 0.003 : Math.PI - 0.016, () => {
    k.box(0, 5.08, -0.62, length, 10.16, 1.24, stone)
    battlements(k, 0, 10.19, length, 23)
    for (const y of [0.32, 1.22, 9.63]) k.box(0, y, 0.09, length, 0.19, 0.33, dress)
    if (south) {
      // The small square openings beneath the most westerly sill.
      const x = 4.01 - length / 2
      k.box(x, 1.58, 0.19, 3.45, 0.88, 0.29, dress)
      for (let j = -2; j <= 2; j++) {
        k.box(x + j * 0.66, 1.6, 0.34, 0.48, 0.53, 0.04, recess)
        k.box(x + j * 0.66, 1.6, 0.36, 0.41, 0.46, 0.03, '#2d3033')
      }
    }
    const bays = south ? southBays : Array.from({ length: 9 }, (_, i) => (i * length) / 8)
    for (let i = 0; i < bays.length - 1; i++) {
      const x = side * (bays[i] - length / 2)
      const u = x + (side * (bays[i + 1] - bays[i])) / 2
      aisleLight(k, u, south ? i === 0 : i % 3 === 0, south ? i === 1 : i === 2, south)
      if (i === 2 && !south) entrance(k, u - side * 1.6, 1.85, 2.37)
      if (south && (i === 1 || i === 3)) {
        // Rainwater pipes beside the stepped buttresses, visible from m17.
        k.box(x - 0.43, 5.04, 0.235, 0.102, 9.82, 0.14, 'metal:#34363a')
        k.box(x - 0.43, 9.42, 0.254, 0.25, 0.26, 0.22, 'metal:#34363a')
      }
      if (i === 0 || (south ? i === 6 : i === 2)) continue
      k.box(x, 1.46, 0.3, 0.83, 2.92, 0.77, weathered)
      k.box(x, 6.24, 0.18, 0.63, 6.64, 0.56, stone)
      k.box(x, 2.98, 0.29, 0.93, 0.23, 0.91, pale, 0.21)
      k.box(x, 8.8, 0.2, 0.77, 0.15, 0.69, dress)
      k.box(x, 9.33, 0.25, 0.72, 0.16, 0.56, pale, 0.41)
    }
  })
  k.at(19.33, 0, side * 4.58, south ? 0 : Math.PI, () => {
    battlements(k, 0, 18.01, 19.3, 13)
    k.box(0, 11.23, 0.11, 19.3, 0.25, 0.39, dress)
    for (let i = -2; i <= 2; i++) {
      windowBay(k, i * 3.86, 11.84, 2.61, 5.18, 4, 'clerestory')
      k.box((i + 0.5) * 3.86, 14.67, 0.09, 0.42, 6.77, 0.39, stone)
    }
  })
}

function phoneBox(k: Kit, x: number, z: number, index: number) {
  const red = '#ae2226',
    edge = '#db3931'
  k.at(x, terrainHeight(x, z), z, Math.PI - 0.096, () => {
    k.box(0, 0.072, 0, 0.85, 0.144, 0.85, '#25252a')
    k.box(0, 1.22, 0, 0.81, 2.18, 0.81, red)
    k.box(0, 2.32, 0, 0.86, 0.092, 0.86, edge)
    k.ball(0, 2.34, 0, 0.54, 0.17, 0.54, red)
    for (const dir of [0, ...(index === 0 ? [-1] : index === 2 ? [1] : [])]) {
      k.at(0, 0, 0, dir * half, () => {
        k.box(0, 1.17, 0.408, 0.62, 1.68, 0.025, 'glass:#566977')
        for (let j = 1; j < 8; j++) k.box(0, 0.33 + j * 0.21, 0.438, 0.64, 0.033, 0.035, edge)
        for (const s of sides) {
          k.box(s * 0.155, 1.17, 0.438, 0.031, 1.69, 0.038, edge)
          k.box(s * 0.366, 1.25, 0.419, 0.06, 2.22, 0.054, edge)
        }
        k.sign(0, 2.18, 0.431, 0.64, 0.158, 'TELEPHONE', '#fdf3d7', '#2a2722')
        k.box(-0.287, 1.08, 0.461, 0.035, 0.26, 0.036, lead)
        k.box(0, 2.358, 0.496, 0.13, 0.058, 0.022, gilt)
      })
    }
  })
}

export function stMary(k: Kit): void {
  k.at(33.79, buildingLevel('w26344507'), -147.76, 0.0713, () => {
    k.box(17.73, 4.66, -0.31, 35.42, 10.92, 19.82, stone)
    k.box(19.32, 13.98, 0, 19.32, 8.04, 9.16, stone)
    k.box(35.31, 7.02, 0.04, 12.68, 14.04, 7.63, stone)
    for (const s of sides) {
      aisles(k, s > 0)
      k.at(0, 0, s * 7.3, -half, () => {
        windowBay(k, 0, 2.03, 3.28, 6.68, 4)
        battlements(k, 0, 10.19, 6.05, 4)
      })
      k.at(s > 0 ? 35.6 : 35.36, 0, s * 7.2, half, () => {
        k.box(0, 5.1, -0.29, 6.52, 10.18, 0.58, stone)
        battlements(k, 0, 10.19, 6.52, 4)
        windowBay(k, 0, 2, 3.05, 6.55, 4)
      })
      k.at(38.54, 0, 0.04 + s * 3.815, s > 0 ? 0 : Math.PI, () => {
        windowBay(k, 0, 3.29, 3.08, 7.71, 4)
        battlements(k, 0, 14, 6.25, 4)
      })
      k.box(19.3, 18.44, s * 2.21, 19.36, 0.14, 4.47, 'slate:#c6cbd1', s * 0.19)
      k.box(35.3, 14.42, s * 1.89, 12.62, 0.14, 3.77, 'slate:#c6cbd1', s * 0.21)
    }
    k.at(41.65, 0, 0.04, half, () => {
      windowBay(k, 0, 3.13, 4.72, 9.57, 5, 'east')
      battlements(k, 0, 14, 7.63, 5)
      for (const s of sides) {
        k.box(3.48 * s, 6.72, 0.21, 0.67, 13.44, 0.86, weathered)
        for (const y of [1, 3.24, 9.25, 13.5]) k.box(3.48 * s, y, 0.29, 0.81, 0.18, 0.89, dress)
      }
    })
    // South porch and octagonal staircase at the east end of the aisle.
    k.at(porchX, 0, 13.23, 0, () => southPorch(k))
    k.cyl(28.42, 5.82, 10.19, 0.89, 0.96, 11.64, stone, 8)
    for (const y of [0.9, 5.6, 10.25, 11.67]) k.cyl(28.42, y, 10.19, 1, 1, 0.19, dress, 8)
    tower(k)
  })
  // Row of three telephone kiosks on St Mary's Street, nodes 4341845402–404.
  phoneBox(k, 72.59, -167.24, 0)
  phoneBox(k, 71.72, -167.33, 1)
  phoneBox(k, 70.83, -167.41, 2)
}
