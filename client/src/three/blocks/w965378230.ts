import { bridgeApproaches } from '../../geo/bridgeApproaches'
import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
import { shopReveal } from '../trinityReveal'
import type { BuildingDetail } from './types'

// Former Philosophical Society on the passage. The dark basement continues
// round the corner through the gap beside Lichfield House.
// https://www.greatercambridgeplanning.org/media/s41a5lct/all-saints-passage.pdf#page=3
const surgery = bridgeApproaches.find((shop) => shop.node === 'n2384369054')!
const brick = 'stock:#958774',
  base = 'stock:#796d5b',
  iron = 'metal:#3a3938',
  pale = '#e4dfcf',
  trim = 'portland:#c8b48a',
  glass = 'glass:#62717b'

function arch(k: Kit, x: number, y: number, r: number, blind: boolean) {
  const fill = blind ? 'stock:#887b68' : glass
  const h = blind ? 2.308 : 2.533
  const count = 10,
    pitch = Math.PI / count
  const top = (i: number): [number, number, number] => [
    x + r * Math.cos(i * pitch),
    y + r * Math.sin(i * pitch),
    0.061,
  ]
  k.box(x, y - h / 2, 0.019, 2 * r, h, 0.084, fill)
  // Share the stock brick instances across all twelve heads. Overlap the
  // inner chord slightly and vary the relief at the joints.
  const inner = r * Math.cos(pitch / 2) - 0.005,
    outer = r + 0.129,
    centre = (inner + outer) / 2
  for (let i = 0; i < count; i++) {
    const theta = (i + 0.5) * pitch
    k.tri([x, y, 0.061], top(i), top(i + 1), fill)
    k.box(
      x + centre * Math.cos(theta),
      y + centre * Math.sin(theta),
      0.048,
      outer - inner,
      2 * outer * Math.tan(pitch / 2) - 0.008,
      i % 2 ? 0.128 : 0.118,
      i % 2 ? 'stock:#ab997d' : 'stock:#a4937b',
      0,
      0,
      theta
    )
  }
  k.box(x, y - h - 0.056, 0.107, 2 * r + 0.144, 0.107, 0.241, 'portland:#c9bc9f')
  if (blind) return
  for (let i = -1; i <= 1; i++) {
    const theta = Math.PI / 2 + (i * Math.PI) / 4
    k.box(
      x + (r / 2) * Math.cos(theta),
      y + (r / 2) * Math.sin(theta),
      0.084,
      r,
      0.024,
      0.025,
      pale,
      0,
      0,
      theta
    )
  }
  for (const u of [-1, -1 / 3, 1 / 3, 1])
    k.box(x + r * u, y - h / 2, 0.086, Math.abs(u) === 1 ? 0.062 : 0.026, h, 0.083, pale)
  for (const v of [0, 1 / 3, 2 / 3, 1]) k.box(x, y - h * v, 0.088, 2 * r, v === 0 ? 0.074 : 0.033, 0.086, pale)
}

function bay(k: Kit, x: number, side: boolean) {
  // The lower fanlights and the upper blind arches have the same spring line
  // within each row. Only the side window is wider.
  const r = side ? 0.566 : 0.426
  arch(k, x, 4.47, r, false)
  arch(k, x, 8.626, r, true)
  k.box(x, 0.693, 0.054, r * 1.87, 0.914, 0.075, 'grate:#524943')
  k.box(x, 1.251, 0.058, r * 2.34, 0.201, 0.095, base)
  k.box(x, 11.387, 0.027, r * 2.05, 1.624, 0.071, 'sash:#ddd6cb')
  k.box(x, 10.513, 0.066, r * 2.38, 0.12, 0.154, trim)
}

function band(k: Kit, x: number, width: number, bottom: number, eaves: number) {
  k.box(x, (bottom + 1.481) / 2, 0.012, width, 1.481 - bottom, 0.085, base)
  for (const y of [1.486, 5.836, 9.843, eaves - 0.497, eaves - 0.108])
    k.box(x, y, 0.078, width, y > 12 ? 0.174 : 0.103, 0.195, y === 1.486 ? trim : 'stock:#b9aa92')
}

function doorway(k: Kit, step: number) {
  const crown = 2.919,
    low = k.scope === 'district' ? -0.086 : 0
  k.at(0, step, 0, 0, () => {
    shopReveal(k, 0, [0.532, 0.065], [0.582, 0.263], crown - step, '#b79f78', 0.25)
    if (k.scope === 'district') k.box(0, -0.044, 0.122, 1.142, 0.101, 0.256, 'portland:#ab9f89')
    k.box(0, (0.107 + crown - step) / 2, 0.031, 1.07, crown - step - 0.107, 0.069, '#554734')
    for (const x of [-0.252, 0.252]) {
      k.box(x, 0.471, 0.062, 0.419, 0.485, 0.047, '#67543d')
      k.box(x, 1.48, 0.064, 0.414, 1.133, 0.039, 'glass:#665e53')
    }
    k.box(0, 2.512, 0.062, 0.877, 0.48, 0.034, 'glass:#564f49')
    k.box(0.079, 1.026, 0.108, 0.036, 0.283, 0.072, 'metal:#bc955a')
  })
  for (const s of [-1, 1]) {
    k.box(s * 0.698, (crown + low) / 2, 0.129, 0.237, crown - low, 0.293, trim)
    k.box(s * 0.698, 2.822, 0.14, 0.298, 0.199, 0.313, trim)
    k.box(s * 0.698, (0.389 + low) / 2, 0.13, 0.29, 0.389 - low, 0.313, 'stone:#ac9e88')
    k.box(s * 0.693, 1.371, 0.145, 0.098, 2.427, 0.281, '#ad9873')
    k.box(s * 0.458, 3.35, 0.193, 1.034, 0.093, 0.417, trim, 0, 0, -s * 0.365)
  }
  k.box(0, 3.016, 0.151, 1.745, 0.217, 0.336, trim)
  k.box(0, 3.143, 0.188, 1.934, 0.068, 0.431, trim)
  k.tri([-0.919, 3.152, 0.278], [0.919, 3.152, 0.278], [0, 3.529, 0.278], '#887351')
  k.box(-0.696, 1.208, 0.29, 0.087, 0.183, 0.044, iron)
}

export default {
  id: surgery.id,
  name: surgery.name,
  aliases: surgery.aliases,
  view: [...surgery.pos, ...surgery.view, 1.68],
  wall: brick,
  facade(k, face) {
    const { a, b, w, h } = face
    const baseY = k.scope === 'district' ? -0.122 : 0
    if (a[0] === 70.3 && b[0] === 79.37) {
      // Lichfield House runs within 21 cm of this wall. Ornament only the exposed end.
      band(k, w / 2 - 1.657, 3.316, baseY, h)
      bay(k, w / 2 - 1.62, true)
      return true
    }
    if (a[0] !== 79.37 || b[0] !== 85.5) return false
    for (const side of [-1, 1]) {
      const width = w / 2 - 0.786
      band(k, side * (w / 2 - width / 2), width, baseY, h)
      for (const col of [1, 2]) bay(k, (side * col * w) / 5, false)
    }
    // Raised central bay with a recessed, pedimented entrance.
    k.box(0, (h + 3.166) / 2, 0.041, 1.575, h - 3.166, 0.11, brick)
    k.at(0, 0, 0.093, 0, () => {
      arch(k, 0, 6.115, 0.427, true)
      arch(k, 0, 9.654, 0.427, true)
      k.box(0, 11.747, 0.018, 0.922, 1.546, 0.064, 'sash:#e6dfcf')
      k.box(0, h - 0.123, 0.037, 1.708, 0.247, 0.189, trim)
    })
    doorway(k, streetThreshold(k, surgery.id, face, 0, 0.263))
    return true
  },
} satisfies BuildingDetail
