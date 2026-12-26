import type { Vec2 } from '../../geo'
import { foundationLevel, wallFooting } from '../foundations'
import type { Kit } from '../kit'
import { flatRoof } from '../regional/bandedWall'
import { length, yawOf } from '../roadPlan'
import { walkHeight } from '../walkHeight'
import { glazedEntrance } from './shopDisplays'
import type { BuildingDetail } from './types'

// One mapped outline wraps the refurbished ranges, reception and new lab.
// Heights and materials from the 14 March 2018 report, paragraphs 8.26–35.
// https://democracy.cambridge.gov.uk/documents/s42001/172111FUL%20-%20Report.pdf
// The 2020 aerial shows the stepped roof and the banks of PV. Bay spacing,
// the breaks between the wings and the depth of the upper setback are estimates.
// https://www.agri-tech-e.co.uk/wp-content/uploads/2020/12/university-of-cambridge-agri-tech-ecosystem2-pdf-pdf.pdf#page=10
const frame = 'metal:#41474a'
const glass = 'glass:#516673'
const dark = '#3e4346'
const brick = 'brick:#b17b65'
const slab = 'stone:#c5c1b7'
const oak = '#b78355'
const deck = 'metal:#777b7b'

function atrium(k: Kit, w: number, foot: number, step?: number) {
  // The fins turn the glazed corner. The concrete piers stay at the
  // façade and leave the mapped path to the pair of doors clear.
  const h = 7.4
  const count = 12
  const pitch = w / count
  k.box(0, (h + foot) / 2, -0.09, w, h - foot, 0.18, glass)
  for (let i = 0; i <= count; i++) {
    const u = i * pitch - w / 2
    k.box(u, (h + foot) / 2, 0.048, 0.061, h - foot, 0.15, frame)
    if (i % 3 === 0) k.box(u, (h + foot) / 2, 0.247, 0.263, h - foot, 0.426, slab)
  }
  for (const y of [2.77, 3.85, 6.48]) k.box(0, y, 0.074, w, 0.098, 0.14, frame)
  k.box(0, 7.34, 0.5, w + 1.38, 0.25, 1.57, frame)
  for (let i = 0; i < 6; i++)
    k.box(0, 5.94 + i * 0.218, 0.664, w + 1.31, 0.099, 0.258, i % 2 ? oak : '#a77750', 0.22)
  if (step === undefined) return
  // The last metre of w993665354 meets the south-west side, 7.7 m
  // along it. A second set of tall lights continues towards the café.
  const door = -w / 2 + 5 * pitch
  k.at(door, step, 0.136, 0, () => glazedEntrance(k, 2 * pitch - 0.08, 2.73 - step, frame, true))
  k.box(door, 2.88, 0.62, pitch * 2 + 0.52, 0.166, 1.56, frame)
  k.box(door, 2.788, 0.7, pitch * 2 + 0.4, 0.039, 1.34, oak)
}

function retained(k: Kit, w: number, foot: number, h: number, floors: number, bays: number) {
  // Folded dark overcladding around the Bingham, Weaver and Granary
  // buildings. The flutes continue over the spandrels between floors.
  k.box(0, (h + foot) / 2, -0.11, w + 0.02, h - foot, 0.22, dark)
  const pitch = (w - 0.65) / bays
  for (let j = 0; j <= bays; j++) {
    const x = (j - bays / 2) * pitch
    k.box(x, (h + foot) / 2, 0.014, 0.155, h - foot, 0.077, '#515659')
    if (j === bays) break
    const pane = pitch - 0.79
    const centre = x + pitch / 2
    for (let i = 0; i < floors; i++) {
      const y = ((i + 0.52) * h) / floors
      k.box(centre, y, 0.046, pane, 1.87, 0.102, (i + j) % 3 ? 'glass:#405564' : glass)
      k.box(centre, y, 0.105, 0.065, 1.91, 0.093, frame)
      k.box(centre, y - 0.96, 0.105, pane + 0.17, 0.081, 0.252, 'metal:#93908b')
      k.box(centre, y + 0.975, 0.112, pane + 0.16, 0.093, 0.25, frame)
    }
  }
  k.box(0, h - 0.071, 0.016, w + 0.086, 0.149, 0.28, 'metal:#787d7b')
}

function lab(k: Kit, w: number, foot: number, bays: number, aspect: 'front' | 'north' | 'end') {
  // The fall of the land exposes a low service plinth. Recess the
  // circulation glazing under the first-floor band of brick.
  const pitch = (w - 0.6) / bays
  k.box(0, (foot + 3.74) / 2, -0.11, w + 0.02, 3.74 - foot, 0.22, frame)
  k.box(0, 5.91, 0.027, w + 0.08, 4.36, 0.403, brick)
  k.box(0, 8.08, 0.041, w + 0.21, 0.095, 0.504, frame)
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5 - bays / 2) * pitch
    const vents = aspect === 'north' && i < 4
    if (vents) {
      for (let j = 0; j < 8; j++)
        k.box(x, 0.92 + j * 0.32, 0.03, pitch - 0.34, 0.112, 0.13, 'metal:#72787b', 0.29)
    } else {
      k.box(x, 2.01, 0.023, pitch - 0.085, 2.85, 0.073, glass)
      k.box(x, 2.01, 0.083, 0.066, 2.91, 0.093, frame)
      if (aspect === 'front')
        for (const side of [-1, 1]) k.box(x + side * pitch * 0.39, 2.05, 0.174, 0.084, 3.35, 0.34, oak, 0, 0.24)
    }
    // Box cowls leave the pane in shade along the lab's south side.
    const pane = pitch - 0.98
    k.box(x, 5.96, 0.262, pane, 2.32, 0.096, 'glass:#465d6a')
    for (const side of [-1, 1]) k.box(x + (side * pane) / 2, 5.96, 0.438, 0.086, 2.45, 0.463, frame)
    k.box(x, 5.96, 0.333, 0.076, 2.34, 0.075, frame)
    for (const side of [-1, 1]) k.box(x, 5.96 + side * 1.18, 0.442, pane + 0.095, 0.102, 0.48, frame)
  }
}

function photovoltaics(k: Kit, x: number, y: number, z: number, count: number) {
  k.box(x, y + 0.062, z, count * 1.31, 0.12, 2.36, 'metal:#a2a5a2')
  for (let i = 0; i < count; i++)
    k.box(x + (i + 0.5 - count / 2) * 1.31, y + 0.149, z, 1.262, 0.076, 2.28, 'glass:#2f3f54')
}

const model: BuildingDetail = {
  id: 'w777140722',
  name: 'Crop Science Centre',
  // Path w993665355 in the arrival garden, clear of the private service road.
  view: [-1455.2, -2233.6, -1460.79, -2247.74, 3.45],
  wall: brick,
  roof: deck,
  eaves: 12,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    const datum = foundationLevel(site)
    const corner: Vec2 = [-1456.96, -2265.37]
    const cut: Vec2 = [p[6][0] + (p[7][0] - p[6][0]) * 0.114, p[6][1] + (p[7][1] - p[6][1]) * 0.114]
    type Paint = (w: number, foot: number) => void
    function side(a: Vec2, b: Vec2, paint: Paint) {
      const foot = k.scope === 'building' ? -0.14 : wallFooting(a, b, datum, -0.14)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b), foot))
    }
    function returnWall(a: Vec2, b: Vec2, low: number, h: number) {
      side(a, b, (w) => k.box(0, (h + low) / 2, -0.055, w + 0.02, h - low, 0.11, dark))
    }
    for (const [i, n] of [
      [0, 8],
      [11, 1],
      [12, 9],
      [13, 4],
    ])
      side(p[i], p[(i + 1) % 14], (w, foot) => retained(k, w, foot, 8.7, 2, n))
    flatRoof(k, [p[0], p[1], p[11], p[12], p[13]], 8.7, deck)
    // Lower connecting atrium, behind the step of the two taller wings.
    side(p[1], p[2], (w, foot) =>
      atrium(k, w, foot, k.scope === 'building' ? 0 : walkHeight(-1461.15, -2247.47) - datum)
    )
    side(p[2], p[3], (w, foot) => atrium(k, w, foot))
    flatRoof(k, [p[1], p[2], p[3], corner], 7.4, deck)
    for (const [i, n] of [
      [3, 5],
      [4, 4],
      [5, 3],
      [9, 4],
      [10, 9],
    ])
      side(p[i], p[i + 1], (w, foot) => retained(k, w, foot, 12, 3, n))
    returnWall(p[1], corner, 7.36, 12)
    returnWall(corner, p[3], 7.36, 12)
    returnWall(p[11], p[1], 8.67, 12)
    returnWall(cut, p[9], 8.05, 12)
    side(p[6], cut, (w, foot) => {
      k.box(0, (foot + 12) / 2, -0.14, w, 12 - foot, 0.28, glass)
      for (let i = 0; i <= 4; i++) k.box(w * (i / 4 - 0.5), 6, 0.052, 0.086, 12, 0.136, frame)
      for (const y of [3.85, 7.91, 11.9]) k.box(0, y, 0.056, w, 0.167, 0.155, frame)
    })
    flatRoof(k, [p[1], corner, p[3], p[4], p[5], p[6], cut, p[9], p[10], p[11]], 12, deck)
    side(cut, p[7], (w, foot) => lab(k, w, foot, 11, 'front'))
    side(p[7], p[8], (w, foot) => lab(k, w, foot, 6, 'end'))
    side(p[8], p[9], (w, foot) => lab(k, w, foot, 11, 'north'))
    flatRoof(k, [cut, p[7], p[8], p[9]], 8.09, deck)
    // Inset laboratory storey behind the parapet, falling to the north.
    k.at(cut[0], 0, cut[1], yawOf(cut, p[7]), () => {
      k.box(21.7, 9.74, -12.5, 36.8, 3.48, 15.4, dark)
      for (const side of [-1, 1]) {
        k.box(21.7, 9.88, -12.5 + side * 7.712, 35.58, 1.77, 0.056, glass)
        for (let i = 0; i <= 18; i++)
          k.box(3.91 + i * 1.975, 9.88, -12.5 + side * 7.76, 0.074, 1.8, 0.118, frame)
      }
      k.box(21.7, 11.594, -12.5, 37.24, 0.53, 15.78, deck, 0, 0, -0.0045)
      for (const z of [-16, -12.3, -8.6]) photovoltaics(k, 21.7, 11.906, z, 20)
    })
    k.at(p[0][0], 0, p[0][1], yawOf(p[0], p[1]), () => {
      for (const z of [-12.7, -8.4, -4.1]) photovoltaics(k, 14.1, 8.7, z, 16)
      for (const u of [36, 44, 52]) {
        k.box(u, 12.21, -5, 4.65, 0.4, 2.43, frame)
        k.box(u, 12.45, -5, 4.37, 0.092, 2.13, glass)
      }
    })
    return true
  },
}
export default model
