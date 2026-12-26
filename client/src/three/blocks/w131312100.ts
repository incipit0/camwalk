import type { Kit } from '../kit'
import { archRing, archTop, plate, reveal, ribbon, tileSlope, type Pt } from '../regional/bodleyMasonry'
import type { BuildingDetail } from './types'

// Former Baptist chapel, west side of Chapel Street. The June 2009 city
// appraisal §6.1.18 records a three-bay pediment and round-arched returns.
// https://democracy.cambridge.gov.uk/documents/s64469/23-00064-FUL%20-%20Chapel%20Street%20Final.pdf
// The proposed new accommodation is not assumed complete. The rear, colours,
// side bay count and the divisions of the windows are estimates.
const stock = 'stock:#e2d2ae',
  dress = 'stock:#ecdbb8',
  stone = 'portland:#d8ccb2',
  tile = 'slate:#797f84'
const frame = '#e3dfcd',
  half = 4.13,
  length = 28.88,
  eaves = 6.8,
  ridge = 9.5

function roundBay(k: Kit, x: number, entry: boolean) {
  const arch = { x, w: 1.545, sill: entry ? 0.051 : 1.108, spring: 4.82, apex: 5.5925 }
  const lip = archRing(arch, 0.122, entry ? 0 : 0.136)
  const inner = archRing(arch)
  reveal(k, lip, inner, 0, 0.219, dress)
  ribbon(k, archRing(arch, 0.252, 0).slice(2), 0.21, -0.014, 0.102, dress)
  for (const s of [-1, 1]) {
    k.box(x + s * 1.019, 2.402, 0.026, 0.22, 4.853, 0.159, dress)
    k.box(x + s * 1.019, 4.81, 0.054, 0.32, 0.157, 0.199, stone)
  }
  plate(k, inner, [], -0.22, 'glass:#48535a')
  ribbon(k, inner, 0.073, -0.226, -0.14, frame)
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 0.251,
      y = entry ? 2.62 : arch.sill
    const h = archTop(arch, u) - y
    k.box(u, y + h / 2, -0.173, 0.033, h, 0.059, frame)
  }
  for (let i = 0; i < (entry ? 5 : 8); i++)
    k.box(x, 4.82 - i * 0.46, -0.161, arch.w, i === 0 || i === 4 ? 0.094 : 0.037, 0.067, frame)
  if (entry) {
    k.box(x, 1.361, -0.144, 1.569, 2.64, 0.094, '#424f4a')
    for (const s of [-1, 1]) {
      for (const y of [0.636, 1.87]) k.box(x + s * 0.386, y, -0.082, 0.591, 1.008, 0.04, '#536159')
      k.box(x + s * 0.104, 1.218, -0.034, 0.039, 0.375, 0.088, 'metal:#b1a27f')
    }
    k.box(x, 2.672, -0.059, 1.657, 0.16, 0.205, stone)
    k.box(x, 0.025, 0.054, 1.924, 0.134, 0.561, stone)
  } else k.box(x, 0.927, 0.042, 2.007, 0.144, 0.27, stone)
  return lip
}

function facade(k: Kit, w: number, bays: number, pediment = false, entrance = false) {
  const pitch = w / bays
  const outline: Pt[] = [
    [-w / 2, -0.38],
    [w / 2, -0.38],
    [w / 2, eaves],
  ]
  if (pediment) outline.push([0, ridge])
  outline.push([-w / 2, eaves])
  const openings = Array.from({ length: bays }, (_, i) =>
    roundBay(k, (i + 0.5 - bays / 2) * pitch, entrance && i === 1)
  )
  plate(k, outline, openings, 0, stock)
  k.box(0, 6.415, 0.032, w + 0.122, 0.135, 0.16, dress)
  k.box(0, 6.694, 0.048, w + 0.19, 0.21, 0.217, stone)
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.202), 3.091, 0.044, 0.351, 6.713, 0.148, dress)
    k.box(s * (w / 2 - 0.202), 0.15, 0.076, 0.476, 0.934, 0.21, stone)
    if (!pediment) continue
    k.box((s * half) / 2, 8.19, -0.043, 5.156, 0.193, 0.333, stone, 0, 0, -s * Math.atan2(2.7, half))
  }
  if (pediment) {
    k.cyl(0, 7.81, 0.069, 0.51, 0.51, 0.148, stone, 20, Math.PI / 2)
    k.cyl(0, 7.81, 0.143, 0.374, 0.374, 0.078, '#393a36', 20, Math.PI / 2)
    for (let i = -2; i <= 2; i++)
      k.box(
        0,
        7.81 + i * 0.124,
        0.184,
        Math.sqrt(0.374 ** 2 - (i * 0.124) ** 2) * 1.95,
        0.063,
        0.071,
        '#83745f',
        0.36
      )
  }
}

const model: BuildingDetail = {
  id: 'w131312100',
  name: 'Former Baptist Chapel, Chapel Street',
  tenantUnverified: true,
  view: [1550.2, -1486.69, 1537.45, -1488.8, 4.47],
  wall: stock,
  roof: tile,
  eaves,
  roofRise: ridge - eaves,
  mass(k, { points }) {
    if (points.length !== 4) return false
    k.at((points[1][0] + points[2][0]) / 2, 0, (points[1][1] + points[2][1]) / 2, 2.365, () => {
      facade(k, half * 2, 3, true, true)
      k.at(0, 0, -length, Math.PI, () => facade(k, half * 2, 3, true))
      for (const s of [-1, 1]) {
        k.at(s * half, 0, -length / 2, (s * Math.PI) / 2, () => {
          facade(k, length, 8)
          k.box(0, 6.766, 0.179, length, 0.138, 0.127, 'metal:#484643')
          for (let i = -1; i <= 1; i++)
            k.box(i * length * 0.48, 3.332, 0.156, 0.107, 6.763, 0.127, 'metal:#474444')
        })
        const a = s > 0 ? 0 : -length,
          b = s > 0 ? -length : 0
        tileSlope(k, [s * half, eaves, a], [s * half, eaves, b], [0, ridge, b], [0, ridge, a], tile)
      }
      k.box(0, ridge, -length / 2, 0.192, 0.167, length, '#615951')
    })
    return true
  },
}
export default model
