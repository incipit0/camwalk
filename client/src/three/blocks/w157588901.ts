import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Robert Grumbold's chapel, 1694–97. Main Court, looking north.
// https://historicengland.org.uk/listing/the-list/list-entry/1125480
// https://media-cdn.tripadvisor.com/media/photo-s/13/bd/b7/1d/photo0jpg.jpg
// https://darkhearttravel.com/st-catharines-college/
// https://i0.wp.com/darkhearttravel.com/wp-content/uploads/2015/08/dsc_0057.jpg
const stone = 'portland:#e3c396'
const edge = 'portland:#f4ddb3'
const shade = 'portland:#ad8e65'
const base = 'portland:#a99279'
const white = 'plaster:#f7eddb'
const tile = 'slate:#bd8365'
const sides = [-1, 1]

function pediment(k: Kit, y: number, z: number, w: number, rise: number, dormer = false) {
  const face = dormer ? white : stone
  const lip = dormer ? '#f5eddf' : edge
  k.tri([-w / 2, y, z], [w / 2, y, z], [0, y + rise, z], face)
  k.box(0, y - 0.11, z - 0.085, w - 0.12, 0.14, 0.34, dormer ? '#b6aa95' : shade)
  k.box(0, y, z - 0.04, w, 0.112, 0.49, lip)
  const angle = Math.atan2(rise, w / 2)
  const run = Math.hypot(w / 2, rise)
  for (const s of sides) {
    const x = (s * w) / 4
    k.box(x, y + rise / 2 - 0.07, z - 0.077, run, 0.172, 0.335, face, 0, 0, -s * angle)
    k.box(x, y + rise / 2 + 0.03, z - 0.047, run + 0.089, 0.09, 0.475, lip, 0, 0, -s * angle)
    k.box(x, y + rise / 2 + 0.098, z - 0.071, run + 0.11, 0.051, 0.566, '#7f7361', 0, 0, -s * angle)
  }
}

function dormer(k: Kit, x: number, h: number) {
  k.at(x, h + 0.62, -0.86, 0, () => {
    // Sink the cheeks through the lowest part of the surveyed roof mesh.
    k.box(0, 0.453, -1.22, 1.85, 2.206, 2.49, 'plaster:#908477')
    k.box(0, 0.752, 0.046, 1.84, 1.56, 0.108, white)
    for (const s of sides) {
      k.box(s * 0.419, 0.751, 0.105, 0.762, 1.27, 0.04, 'leaded:#637181')
      for (let j = 1; j < 4; j++) k.box(s * 0.419, 0.124 + j * 0.313, 0.137, 0.767, 0.018, 0.022, '#c8c3b7')
      k.box(s * 0.51, 1.858, -1.105, 1.266, 0.107, 2.47, tile, 0, 0, -s * 0.535)
    }
    k.box(0, 0.735, 0.132, 0.084, 1.345, 0.092, white)
    k.box(0, 0.035, 0.105, 2.06, 0.107, 0.263, '#dcd4c6')
    pediment(k, 1.555, 0.171, 2.097, 0.619, true)
  })
}

// The transom sits well above mid-height. The dark lead grid in each light
// continues past the saddle bars, behind the moulded stone cross.
function windowBay(k: Kit, blind: boolean, glazed: string) {
  const bottom = 5.41,
    top = 10.073,
    y = (top + bottom) / 2
  k.box(0, y, 0.055, 2.877, top - bottom + 0.241, 0.14, '#51402d')
  if (!blind) {
    k.box(0, y, 0.128, 2.543, top - bottom, 0.054, glazed)
    for (const s of sides) k.box(s * 0.643, y, 0.164, 0.031, top - bottom, 0.027, '#524b40')
    for (let j = 1; j < 8; j++)
      k.box(0, bottom + (j * (top - bottom)) / 8, 0.162, 2.54, 0.027, 0.029, '#544d42')
    k.box(0, y, 0.166, 0.148, top - bottom + 0.051, 0.19, stone)
    k.box(0, 8.657, 0.171, 2.58, 0.144, 0.189, edge)
  } else k.box(0, y, 0.111, 2.57, top - bottom, 0.084, 'brick:#c6a290')
  for (const s of sides) {
    k.box(s * 1.303, y, 0.14, 0.118, 4.796, 0.234, shade)
    k.box(s * 1.475, y, 0.09, 0.284, 4.877, 0.319, stone)
    k.box(s * 1.372, y, 0.241, 0.079, 4.829, 0.11, edge)
    k.box(s * 1.6, y, 0.25, 0.065, 4.84, 0.086, edge)
    k.box(s * 1.497, 10.053, 0.298, 0.271, 0.642, 0.26, shade)
    k.box(s * 1.497, 10.055, 0.393, 0.186, 0.439, 0.171, stone, 0.29)
    for (const v of [-1, 1]) {
      const r = v < 0 ? 0.089 : 0.138
      k.cyl(s * 1.497, 10.053 + v * 0.214, 0.423 + v * 0.07, r, r, 0.274, edge, 12, 0, 0, Math.PI / 2)
    }
  }
  k.box(0, 5.317, 0.138, 3.415, 0.189, 0.424, edge)
  k.box(0, 10.238, 0.11, 3.215, 0.379, 0.311, stone)
  k.box(0, 10.073, 0.218, 2.819, 0.091, 0.184, edge)
  pediment(k, 10.561, 0.282, 3.771, 0.983)
}

function lowerPanel(k: Kit) {
  for (const s of sides) {
    k.box(s * 1.466, 3.015, 0.052, 0.334, 4.372, 0.183, stone)
    k.box(s * 1.589, 0.471, 0.043, 0.197, 0.862, 0.174, base)
    k.box(s * 1.431, 0.727, 0.038, 0.432, 0.38, 0.175, stone)
  }
  for (const y of [1.134, 4.987]) k.box(0, y, 0.063, 2.679, 0.362, 0.165, stone)
}

function portal(k: Kit) {
  for (let j = 0; j < 5; j++)
    k.box(0, 0.084 + 0.157 * j, 1.195 - j * 0.159, 4.051 - j * 0.227, 0.166, 2.421 - j * 0.318, base)
  k.box(0, 2.45, 0.066, 3.043, 3.51, 0.145, '#2c2118')
  for (const s of sides) {
    k.box(s * 0.393, 2.398, 0.153, 0.776, 3.23, 0.063, '#583723')
    for (const [y, height] of [
      [1.389, 0.887],
      [2.768, 1.581],
      [3.803, 0.312],
    ]) {
      k.box(s * 0.39, y, 0.192, 0.593, height, 0.04, '#352116')
      k.box(s * 0.39, y, 0.21, 0.499, height - 0.105, 0.048, '#794e30')
    }
    k.ball(s * 0.129, 1.913, 0.275, 0.053, 0.053, 0.067, 'metal:#dfaa53')
    k.box(s * 0.946, 2.364, 0.174, 0.351, 3.332, 0.375, stone)
    k.box(s * 0.815, 2.369, 0.327, 0.073, 3.312, 0.172, edge)
    const x = s * 1.345
    k.box(x, 0.62, 0.472, 0.746, 0.963, 0.939, base)
    k.cyl(x, 2.67, 0.625, 0.214, 0.268, 2.965, stone, 16)
    for (const [y, r] of [
      [1.137, 0.354],
      [1.239, 0.302],
      [3.986, 0.246],
      [4.105, 0.338],
    ])
      k.cyl(x, y, 0.625, r, r, 0.109, edge, 16)
    for (const v of sides) {
      k.cyl(x + v * 0.233, 4.16, 0.651, 0.13, 0.13, 0.575, stone, 12, Math.PI / 2)
      k.cyl(x + v * 0.233, 4.16, 0.946, 0.068, 0.068, 0.031, shade, 12, Math.PI / 2)
    }
  }
  k.box(0, 4.124, 0.185, 2.213, 0.259, 0.338, edge)
  k.box(0, 4.541, 0.453, 3.522, 0.647, 1.113, stone)
  for (const y of [4.298, 4.503, 4.867, 5.112]) k.box(0, y, 0.527, 3.822, 0.123, 1.208, edge)
  for (let j = -7; j <= 7; j++) k.box(j * 0.234, 4.976, 0.86, 0.107, 0.153, 0.433, stone)
  k.box(0, 5.218, 0.55, 3.961, 0.096, 1.321, 'metal:#777473')
}

function courses(k: Kit, w: number, h: number) {
  k.box(0, 0.438, 0.015, w, 0.88, 0.11, 'brick:#ac9080')
  for (const y of [0.86, 5.146, h - 0.48]) k.box(0, y, 0.062, w + 0.17, 0.132, 0.233, stone)
  const count = Math.round(w / 0.393)
  for (let i = 0; i < count; i++)
    k.box(((i + 0.5) / count - 0.5) * w, h - 0.332, 0.175, 0.148, 0.204, 0.366, stone)
  k.box(0, h - 0.177, 0.104, w + 0.57, 0.169, 0.637, edge)
  k.box(0, h - 0.048, 0.111, w + 0.72, 0.109, 0.788, 'metal:#857c6c')
  const step = (h - 0.51) / 33
  for (const s of sides) {
    for (let i = 0; i < 33; i++) {
      const span = i % 2 ? 0.438 : 0.769
      k.box(
        (s * (w - span + 0.088)) / 2,
        step * (i + 0.5),
        0.052,
        span,
        step - 0.027,
        0.128,
        i < 2 ? base : stone
      )
    }
  }
}

export default {
  id: 'w157588901',
  name: "St Catharine's College Chapel",
  view: [-31.1, 119.4, -41.4, 98.4, 7.19],
  wall: 'brick:#e6b198',
  roof: tile,
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) < -0.9) return true // Party wall with the north range.
    courses(k, w, h)
    const south = Math.cos(yaw) > 0.9
    const end = w < 12
    // Four pedimented cross windows over three blind panels and a portico.
    // The college range abuts the westernmost bay on the Chapel Court side.
    for (const u of end ? [-0.217, 0.217] : south ? [-0.376, -0.126, 0.124, 0.374] : [-0.374, -0.124, 0.126]) {
      k.at(u * w, 0, 0, 0, () => {
        const door = south && u < -0.25
        windowBay(k, end, door ? 'leaded:#99a3a1' : 'leaded:#515f71')
        if (door) portal(k)
        else lowerPanel(k)
      })
      if (south) dormer(k, u * w, h)
    }
    return true
  },
} satisfies BuildingDetail
