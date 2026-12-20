import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
import type { Elevation } from './types'
import { marketSash } from './marketJoinery'

// The four-storey Gault brick range at no. 4 continues round the corner
// to no. 30 Market Hill. The footprint also contains much lower buildings
// at the other end, so its shared 9.9 m eaves would cut off a whole floor.
// Keep the surveyed shell and ridge. Raise only the visible eaves here.
const eaves = 13.16
const brick = 'stock:#fff9e8'
const slate = 'slate:#64636a'
const cream = '#f6f1e6'
const iron = 'metal:#333033'
const black = '#211f22'
const ink = '#202636'
const pane = 'plateGlass:#9ca9ae'
const brass = 'metal:#c4af8b'
const sides = [-1, 1]

// The raised footway turns the corner and rises along Market Hill.
// Extend the timber and stone below the crossfall. Keep the display
// floors, hanging goods and fascia on their original level.
const skirt = (k: Kit) => (k.scope === 'district' ? 0.1 : 0)

function dormer(k: Kit, x: number) {
  k.at(x, eaves, -0.37, 0, () => {
    k.box(0, 0.87, -1.02, 1.95, 1.79, 2.04, brick)
    marketSash(k, 0, 0.36, 1.22, 2, 1.48)
    k.tri([-1, 1.74, 0.01], [1, 1.74, 0.01], [0, 2.51, 0.01], brick)
    for (const s of sides) {
      k.box(s * 0.54, 2.12, -1.19, 1.39, 0.12, 2.78, slate, 0, 0, -s * 0.655)
      k.box(s * 0.54, 2.05, 0.18, 1.39, 0.123, 0.09, '#c4ad8c', 0, 0, -s * 0.655)
    }
    k.box(0, 1.73, 0.058, 2.02, 0.1, 0.159, '#c4ad8c')
  })
}

// Tall white T-lights sit behind the brick piers. The slight camber
// continues over each transom. The single lights wrap around the turret.
function casement(k: Kit, x: number, base: number, w: number, h: number) {
  const y = base + h / 2
  k.box(x, y, 0.037, w, h, 0.041, 'glass:#56616b')
  for (const s of sides) {
    k.box(x + s * (w / 2 - 0.037), y, 0.081, 0.074, h, 0.075, cream)
    k.box(x, y + s * (h / 2 - 0.038), 0.084, w, 0.076, 0.079, cream)
    if (w > 1)
      k.box(x + (s * w) / 4, base + h + 0.083, 0.138, w / 2 + 0.034, 0.16, 0.14, '#cbb89a', 0, 0, -s * 0.098)
  }
  if (w > 1) k.box(x, y, 0.091, 0.071, h, 0.079, cream)
  k.box(x, base + h * 0.756, 0.102, w, 0.076, 0.071, cream)
  k.box(x, base - 0.058, 0.117, w + 0.18, 0.116, 0.3, 'stone:#c1ad92')
}

function rooms(k: Kit, from: number, to: number, count: number, party = false) {
  const w = to - from,
    x = (from + to) / 2,
    step = w / count,
    opening = 1.46
  if (party) k.box(x, 3.52, 0.058, w, 7.04, 0.16, brick)
  for (const [base, h, top] of [
    [3.6, 2.34, 6.93],
    [6.93, 2.1, 10.03],
    [10.03, 1.94, eaves],
  ]) {
    if (party && base < 6) continue
    k.box(x, (base + h + top) / 2 + 0.205, 0.082, w, top - base - h - 0.41, 0.207, brick)
    k.box(x, base + 0.205, 0.082, w, 0.41, 0.207, brick)
    for (let i = 0; i <= count; i++) {
      const pier = step - opening,
        end = i === 0 || i === count
      const u = from + i * step
      k.box(
        u + (end ? ((i ? -1 : 1) * pier) / 4 : 0),
        base + 0.41 + h / 2,
        0.082,
        end ? pier / 2 : pier,
        h,
        0.207,
        brick
      )
      if (i < count) casement(k, u + step / 2, base + 0.41, opening, h)
    }
  }
  k.box(x, eaves - 0.17, 0.113, w, 0.19, 0.316, '#bba482')
  k.box(x, eaves - 0.034, 0.174, w, 0.117, 0.4, iron)
}

// Three faces of the octagon look out over Market Square. The shop glazing
// below turns the same corner. The pole and slate cap break the roofline.
function turret(k: Kit, step: number) {
  k.at(0.82, 0, -0.79, -Math.PI / 4 - 0.034, () => {
    const band = (bottom: number, top: number, radius: number, color: string) =>
      k.cyl(0, (bottom + top) / 2, 0, radius, radius, top - bottom, color, 8, 0, Math.PI / 8)
    band(step - skirt(k), 0.4, 1.32, black)
    band(0.4, 2.91, 1.09, '#6e4a35')
    band(2.91, 3.48, 1.43, cream)
    band(3.48, 3.65, 1.51, black)
    for (const level of [6.75, 9.89, 13.04, 14.76]) band(level, level + 0.12, 1.34, '#c5b294')
    band(14.87, 15.01, 1.49, iron)
    // Keep the brick and slate courses horizontal around the octagon.
    const half = 1.6 * Math.sin(Math.PI / 8),
      depth = 1.6 * Math.cos(Math.PI / 8)
    for (let i = -1; i < 7; i++) {
      k.at(0, 0, 0, (i * Math.PI) / 4, () => {
        k.box(0, 9.255, 1.1, 0.983, 11.21, 0.172, brick)
        k.tri([-half, 14.98, depth], [half, 14.98, depth], [0, 17.16, 0], slate, [
          [0, 0],
          [2 * half, 0],
          [half, Math.hypot(2.18, depth)],
        ])
        if (i > 1) return
        k.box(0, 1.65, 1.021, 0.861, 2.51, 0.027, 'plaster:#caa278')
        for (const s of sides) {
          k.box(s * 0.37, 1.65, 1.048, 0.018, 2.51, 0.02, '!#ebbf81')
          k.box(s * 0.494, 1.63, 1.18, 0.056, 2.59, 0.098, black)
        }
        k.box(0, 1.63, 1.208, 0.99, 2.47, 0.014, pane)
        k.at(0, 0, 1.175, 0, () => {
          casement(k, 0, 4.01, 0.625, 2.33)
          casement(k, 0, 7.34, 0.625, 2.1)
          casement(k, 0, 10.44, 0.625, 1.94)
          casement(k, 0, 13.29, 0.625, 1.23)
        })
      })
    }
    k.cyl(0, 17.66, 0, 0.025, 0.025, 1.04, iron, 8)
    k.cyl(0, 17.33, 0, 0.078, 0.078, 0.143, iron, 8)
  })
}

function fascia(k: Kit, from: number, to: number, paint: string, trim: string) {
  const x = (from + to) / 2,
    w = to - from
  k.box(x, 3.18, 0.223, w, 0.651, 0.479, paint)
  k.box(x, 3.53, 0.274, w, 0.148, 0.572, trim)
  k.box(x, 2.839, 0.222, w, 0.064, 0.486, trim)
  k.box(x, 2.78, 0.242, w, 0.028, 0.419, '#4a4039')
}

function display(k: Kit, from: number, to: number, paint: string, room: string, step: number) {
  const x = (from + to) / 2,
    w = to - from
  k.box(x, 1.59, 0.021, w, 2.46, 0.041, room)
  const base = step - skirt(k)
  k.box(x, 0.201 + base / 2, 0.205, w, 0.402 - base, 0.439, paint)
  k.box(x, 0.401, 0.213, w, 0.048, 0.455, paint)
  k.box(x, 1.586, 0.387, w, 2.341, 0.01, pane)
  for (const s of sides) {
    k.box(x + s * (w / 2 - 0.048), 1.409, 0.205, 0.096, 2.801, 0.433, paint)
    k.box(x + (s * w) / 4, 2.749, 0.206, 0.237, 0.024, 0.103, '!#ffebbd')
  }
}

function entrance(k: Kit, x: number, w: number, paint: string, step: number) {
  const foot = skirt(k)
  k.box(x, 1.395 + step / 2, 0.032, w, 2.788 - step, 0.058, 'shopWindow:#baa382')
  k.box(x, 0.044 + step - foot / 2, 0.216, w, 0.059 + foot, 0.476, 'stone:#b7a994')
  k.box(x, 1.395 + step / 2, 0.105, w, 2.639 - step, 0.014, pane)
  k.box(x, 2.35 + step, 0.132, w, 0.059, 0.07, paint)
  for (const s of sides) {
    k.box(x + s * (w / 2 - 0.04), 1.43 + step / 2, 0.129, 0.08, 2.713 - step, 0.087, paint)
    k.box(x + s * (w / 2 - 0.132), 1.14 + step, 0.206, 0.033, 0.621, 0.046, brass)
  }
}

// Folded leaves catch the light from both ends of the passage. Each
// hanging spray tapers towards its tip. No separate foliage materials.
function garland(k: Kit, w: number) {
  const leaves = ['#34572f', '#5b7637', '#698b54', '#3d5d48']
  const flower = ['#e5cbec', '#bd9dc6', '#fff4ee']
  for (let i = 0; i < 48; i++) {
    const x = 0.147 + ((w - 0.294) * i) / 47,
      y = 2.809 + 0.041 * Math.sin(i * 1.42)
    for (let j = 0; j < 4; j++) {
      const angle = i * 2.81 + j * 1.57
      const u = 0.164 * Math.cos(angle),
        v = -0.07 + 0.184 * Math.sin(angle)
      const z = 0.58 + 0.051 * Math.sin(i * 2.01 + j)
      for (const s of sides)
        k.tri(
          [x, y, 0.464],
          [x + u / 2 + s * v * 0.42, y + v / 2 - s * u * 0.42, z],
          [x + u, y + v, z - 0.04],
          leaves[(i + j) % 4]
        )
    }
    if (i % 3 === 0) continue
    const count = 4 + Math.round(2 * Math.sin(i * 4.68))
    for (let j = 0; j < count; j++) {
      const r = 0.054 - (0.024 * j) / count,
        u = x + 0.014 * j * Math.sin(i),
        v = y - 0.078 - j * 0.064
      for (const s of sides)
        k.tri([u, v, 0.539], [u + s * r, v - 0.078, 0.565], [u, v - 0.108, 0.613], flower[(i + j + s) % 3])
    }
  }
}

// The cabinets are shallow. Fold the visible front and sides of the
// garment around a single frame, using the same rods for all four figures.
function mannequin(k: Kit, x: number, cloth: string, dress = false) {
  const resin = '#e9d9bc',
    leg = dress ? resin : '#353641'
  const lean = Math.sin(x * 2) > 0 ? 1 : -1
  k.at(x, dress ? 0.451 : 0.426, 0.215, lean * 0.129, () => {
    k.ball(0.019 * lean, 1.642, 0, 0.099, 0.139, 0.105, resin)
    k.cyl(0, 1.498, 0, 0.055, 0.055, 0.137, resin, 8)
    const ring = (y: number, w: number): [number, number, number][] => [
      [-w, y, -0.052],
      [-w * 0.69, y, 0.078],
      [0, y, 0.114],
      [w * 0.69, y, 0.078],
      [w, y, -0.052],
    ]
    let top = ring(1.471, 0.072)
    for (const hem of [
      ring(1.392, 0.214),
      ring(1.033, 0.151),
      dress ? ring(0.519, 0.249) : ring(0.84, 0.191),
    ]) {
      for (let j = 0; j < 4; j++) {
        k.tri(top[j], hem[j], top[j + 1], cloth)
        k.tri(top[j + 1], hem[j], hem[j + 1], cloth)
      }
      top = hem
    }
    if (dress) k.box(0, 1.031, 0.033, 0.309, 0.029, 0.18, '#69432e')
    else {
      k.tri([-0.083, 1.455, 0.114], [0, 1.128, 0.119], [0.083, 1.455, 0.114], cream)
      k.tri([-0.023, 1.455, 0.117], [0, 1.128, 0.132], [0.023, 1.455, 0.117], '#813932')
    }
    for (const s of sides) {
      const ankle = s * (s === lean ? 0.157 : 0.079),
        elbow = s * 0.253,
        wrist = s * (s === lean ? 0.211 : 0.253)
      k.rod(s * 0.189, 1.414, 0, elbow, 1.1, 0.024, 0.061, cloth)
      k.rod(elbow, 1.119, 0.022, wrist, 0.866, 0.088, 0.054, cloth)
      k.rod(wrist, 0.869, 0.088, wrist, 0.751, 0.099, 0.034, resin)
      k.rod(s * 0.079, 0.874, 0, ankle, 0.079, 0, dress ? 0.048 : 0.066, leg)
      k.rod(ankle, 0.064, -0.044, ankle, 0.064, 0.102, 0.064, '#52382a')
    }
  })
}

// Folded knitwear and mannequins beneath the flowering garland at no. 4.
function boutique(k: Kit, w: number, step: number) {
  fascia(k, 0, w, ink, ink)
  const door = w / 2
  for (const [l, r] of [
    [0, door - 0.77],
    [door + 0.77, w],
  ]) {
    display(k, l, r, brick, 'shopWindow:#c1a78e', step)
    for (const x of [l + 0.067, (l + r) / 2, r - 0.067]) k.box(x, 1.59, 0.393, 0.066, 2.449, 0.067, ink)
    k.box((l + r) / 2, 0.419, 0.228, r - l, 0.061, 0.471, ink)
  }
  entrance(k, door, 1.54, ink, step)
  k.box(door, 3.388, 0.467, w, 0.014, 0.011, brass)
  k.sign(door, 3.153, 0.47, 3.623, 0.362, 'IRIS & VIOLET', 'transparent', '#ebce94', 0, {
    font: 'Arial',
    weight: 400,
    tracking: 0.16,
  })
  mannequin(k, 0.992, '#af536b', true)
  mannequin(k, 2.91, '#667b6e', true)
  const cloth = ['#b47e88', '#f3dec2', '#a7b18d', '#71718c']
  for (const s of sides) k.box(w - 1 + s * 0.683, 1.076, 0.086, 0.046, 1.312, 0.088, '#8b624b')
  for (const y of [0.84, 1.27, 1.7]) {
    k.box(w - 1, y, 0.205, 1.43, 0.051, 0.31, '#8b624b')
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2 + ((i + Math.round(y * 5)) % 3); j++)
        k.box(
          w - 1.445 + i * 0.449,
          y + 0.08 + j * 0.095,
          0.225,
          0.356 + 0.03 * Math.sin(i + j),
          0.094,
          0.221,
          cloth[(i + j + Math.round(y * 5)) % 4]
        )
  }
  garland(k, w)
}

// Tailored jackets hang in front of inset linen panels. The solid
// shoulders and open lapels give a profile as the player turns the corner.
function suit(k: Kit, x: number, cloth: string) {
  k.at(x, 0, 0.207, 0.17 * Math.sin(5 * x), () => {
    k.box(0, 2.36, 0, 0.023, 0.865, 0.023, brass)
    k.box(0, 1.571, 0, 0.417, 0.744, 0.129, cloth)
    k.tri([-0.094, 1.945, 0.066], [0, 1.602, 0.072], [0.094, 1.945, 0.066], cream)
    k.tri([-0.032, 1.945, 0.069], [0, 1.602, 0.081], [0.032, 1.945, 0.069], '#7f4638')
    for (const s of sides) {
      k.box(s * 0.24, 1.597, 0, 0.109, 0.638, 0.126, cloth, 0, 0, s * 0.126)
      k.box(s * 0.13, 1.933, 0, 0.246, 0.061, 0.129, cloth, 0, 0, -s * 0.296)
      k.tri([s * 0.077, 1.981, 0.071], [s * 0.157, 1.839, 0.092], [0, 1.586, 0.074], cloth)
      k.box(s * 0.132, 1.411, 0.068, 0.121, 0.017, 0.016, cloth)
    }
    for (const y of [1.464, 1.575]) k.box(0, y, 0.075, 0.017, 0.017, 0.013, brass)
  })
}

function menswear(k: Kit, from: number, to: number, fabric: string, step: number, standing = false) {
  const w = to - from,
    x = (to + from) / 2
  display(k, from, to, black, 'shopWindow:#ad906f', step)
  k.box(x, 1.583, 0.065, w * 0.71, 2.348, 0.035, 'plaster:#d8bc97')
  for (const s of sides) {
    k.box(x + s * w * 0.348, 1.583, 0.091, 0.019, 2.348, 0.023, '!#ffdea2')
    k.box(x + s * w * 0.236, 0.193 + step / 2, 0.428, w * 0.438, 0.222 - step, 0.022, '#373437')
    k.box(x + s * w * 0.236, 0.193 + step / 2, 0.438, w * 0.438 - 0.057, 0.166 - step, 0.013, black)
  }
  if (standing) mannequin(k, x, fabric)
  else if (w > 2) {
    suit(k, x - 0.43, fabric)
    suit(k, x + 0.43, '#a08d74')
  } else suit(k, x, fabric)
}

// Local coordinates relative to the mapped northeast corner. Join the
// raised attic wall to the measured ridge without changing the roof lift
// of G. David or filling the hostel courtyard.
function hip(k: Kit, w: number) {
  type Point = [number, number, number]
  const a: Point = [-0.11, eaves, 0.22],
    b: Point = [w + 0.2, eaves, 0.22],
    c: Point = [w + 1.07, eaves, -10.43],
    d: Point = [0.29, eaves, -7.26],
    east: Point = [3.88, 17.26, -3.97],
    west: Point = [w - 4.02, 17.26, -4.84]
  k.tri(a, b, east, slate)
  k.tri(east, b, west, slate)
  k.tri(b, c, west, slate)
  k.tri(c, d, west, slate)
  k.tri(west, d, east, slate)
  k.tri(d, a, east, slate)
  const foot: Point = [d[0], 9.82, d[2]]
  k.tri(d, c, foot, brick)
  k.tri(c, [c[0], 9.82, c[2]], foot, brick)
  for (const x of [6.12, 12.06, 18.06, 24.06]) {
    const z = east[2] + ((west[2] - east[2]) * (x - east[0])) / (west[0] - east[0])
    k.box(x, 16.97, z, 1.19, 1.989, 0.67, brick)
    k.box(x, 17.945, z, 1.321, 0.135, 0.794, '#ad9779')
    for (let i = -1; i <= 1; i++) k.cyl(x + i * 0.373, 18.214, z, 0.118, 0.118, 0.437, '#864932', 8)
  }
}

function serviceDoor(k: Kit, step: number) {
  const paint = '#414645',
    foot = skirt(k)
  k.box(0, 3.204 - step / 2, 0.079, 4.11, 0.792 - step, 0.18, brick)
  k.box(0, 1.404, 0.028, 1.51, 2.808, 0.056, '#222727')
  k.box(0, 2.563, 0.065, 1.32, 0.36, 0.015, 'glass:#49515d')
  k.box(0, 2.847, 0.135, 1.709, 0.147, 0.292, 'stone:#c1ad92')
  k.box(0, 0.048 - foot / 2, 0.177, 1.49, 0.066 + foot, 0.307, 'stone:#b7a994')
  for (const s of sides) {
    k.box(s * 1.405, 1.404 - foot / 2, 0.079, 1.3, 2.808 + foot, 0.18, brick)
    k.box(s * 0.705, 1.416, 0.119, 0.124, 2.704, 0.153, paint)
    k.box(s * 0.227, 2.559, 0.084, 0.034, 0.409, 0.028, paint)
    k.box(s * 1.397, 0.39, 0.191, 0.576, 0.337, 0.063, 'grate:#383331')
    for (const [y, h] of [
      [0.609, 0.79],
      [1.727, 0.949],
    ])
      k.box(s * 0.309, y, 0.067, 0.515, h, 0.047, paint)
  }
  for (const y of [0.136, 1.127, 2.324]) k.box(0, y, 0.077, 1.306, 0.132, 0.06, paint)
  k.box(0, 1.129, 0.115, 0.384, 0.074, 0.023, brass)
  k.box(0, 1.113, 0.132, 0.316, 0.025, 0.019, black)
  k.box(0.586, 1.186, 0.128, 0.038, 0.284, 0.097, brass)
}

export function passageSide(k: Kit, face: Elevation) {
  // Measured from the Market Hill corner towards King's Parade.
  const width = face.w
  const street = (x: number) => streetThreshold(k, 'r2196957', face, x - width / 2, 0.424)
  const corner = street(1.233)
  k.at(-width / 2, 0, 0, 0, () => {
    rooms(k, 1.38, width, 10)
    for (let j = 0; j < 5; j++) dormer(k, 4.331 + j * 5.877)
    hip(k, width)
    turret(k, corner)
    k.box(width + 0.015, 10.02, 0.024, 0.282, 6.24, 0.279, brick)
    for (const x of [9.27, 20.56, width - 0.119]) k.cyl(x, 8.33, 0.242, 0.054, 0.054, 9.54, iron, 8)
    fascia(k, 1.233, 16.45, cream, black)
    const bay = (16.45 - 1.233) / 5
    const coats = ['#454435', '#555568', '#7f5b41', '#434b61', '#395052']
    for (let i = 0; i < coats.length; i++)
      menswear(k, 1.233 + i * bay, 1.233 + (i + 1) * bay, coats[i], corner, i === 1)
    k.sign(8.84, 3.181, 0.47, 1.222, 0.433, 'BOSS', 'transparent', black, 0, { height: 0.8 })
    k.box(2.47, 3.168, 0.822, 0.067, 0.493, 0.744, black)
    for (const s of sides)
      k.sign(2.47 + s * 0.038, 3.168, 0.826, 0.646, 0.256, 'BOSS', black, cream, (s * Math.PI) / 2, {
        border: false,
      })
    const step = street(18.505)
    k.at(18.505, step, 0, 0, () => serviceDoor(k, step))
    const w = width - 20.56 - 0.034
    k.at(20.56, 0, 0, 0, () => boutique(k, w, street(20.56 + w / 2)))
  })
}

export function marketSide(k: Kit, face: Elevation) {
  const { w: width, h } = face
  const street = (x: number) => streetThreshold(k, 'r2196957', face, x + width / 2, 0.454)
  // BOSS occupies the two-bay brick end. Its door faces the square,
  // between a narrow pane on the left and the wider corner window.
  k.at(width / 2, 0, 0, 0, () => {
    rooms(k, -7.26, -1.31, 2)
    dormer(k, -4.285)
    fascia(k, -7.26, -1.234, cream, black)
    menswear(k, -7.26, -5.48, '#3c464e', street(-6.37))
    entrance(k, -4.85, 1.26, black, street(-4.85))
    menswear(k, -4.22, -1.234, '#434b61', street(-2.727), true)
    k.sign(-4.85, 3.181, 0.47, 1.222, 0.433, 'BOSS', 'transparent', black, 0, { height: 0.8 })
    const w = width - 7.26
    k.at(-width, 0, 0, 0, () => {
      k.box(w / 2, (h + 3.59) / 2, -0.018, w, h - 3.59, 0.087, 'plaster:#fff8e9')
      for (const x of [w * 0.19, w * 0.5, w * 0.81])
        for (const y of [4.21, 7.15]) marketSash(k, x, y, 1.8, 2, 1.177)
      k.box(w / 2, h - 0.108, 0.16, w, 0.216, 0.343, '#e3ded3')
      fascia(k, 0, w, cream, '#e7dec9')
      const x = w * 0.564
      const step = street(x - width)
      display(k, 0, x - 0.946, cream, 'shopWindow:#e6dfbd', step)
      entrance(k, x, 1.892, cream, step)
      display(k, x + 0.946, w, cream, 'shopWindow:#ddd1bd', step)
      k.sign(w / 2, 3.151, 0.473, 5.858, 0.489, 'ANTHROPOLOGIE', 'transparent', '#3c3934', 0, {
        tracking: 0.158,
        border: false,
      })
    })
  })
}

export function westReturn(k: Kit, width: number) {
  // The much lower roof of the shop at no. 3 exposes the west gable.
  k.at(-width / 2, 0, 0, 0, () => rooms(k, 0, width, 4, true))
}
