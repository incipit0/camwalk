import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// University Centre (Grad Pad), Granta Place. The river elevation consists
// of three horizontal tiers with projecting, chamfered corners and a
// recessed glazed ground floor below. The dimensions follow the indentations
// in w27411570. The façade references are opposite and oblique views.
// https://www.cambridge2000.com/cambridge2000/html/0011/PB132837.html
// https://www.greatercambridgeplanning.org/media/s2poqswe/granta-place.pdf
const concrete = 'portland:#d4d4c8',
  panel = 'portland:#e5e5df',
  seam = '#746e67',
  steel = 'metal:#343d40'
const smoked = 'glass:#40545b'

export const riverFacing = (x: number, yaw: number) => x <= -77 && Math.sin(yaw) <= -0.24
const wide = (w: number) => w > 4.8
export const centrePiers = (w: number) => (wide(w) ? [0.378 - w / 2, w / 2 - 0.378] : [])

// The camera can swing up beneath the first tier. Keep its clearance
// tied to the underside and the outer lip of each projecting bay.
const level = 3.261
const slab = { y: level - 0.085, height: 0.153 }
const lip = { z: 0.683, depth: 0.244 }
const chamfer = { y: 3.257, height: 0.067, z: 0.123, depth: 0.311 }
export function centreProjection(w: number) {
  const base = wide(w) ? slab : chamfer
  const edge = wide(w) ? lip : chamfer
  return { soffit: base.y - base.height / 2, depth: edge.z + edge.depth / 2 }
}

function course(k: Kit, w: number, y: number, height: number, depth: number, stone: string) {
  k.box(0, y, 0.062, w, height, depth, stone)
  const n = Math.max(1, Math.round(w / 1.592))
  const face = 0.065 + depth / 2
  for (let i = 1; i < n; i++) k.box((i / n - 0.5) * w, y, face, 0.028, height, 0.013, seam)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * w
    for (const s of [-1, 1])
      k.cyl(x + (w * 0.366 * s) / n, y + 0.042, face, 0.037, 0.037, 0.024, seam, 7, Math.PI / 2)
  }
}

function riverFront(k: Kit, w: number, entrance: boolean) {
  const n = Math.max(2, Math.round(w / 1.321))
  // Granta Place falls by nearly half a metre from the entrance to
  // the north corner. Carry both the sill and piers into the bank.
  const drop = k.scope === 'building' ? 0 : 0.62
  if (drop) k.box(0, 0.007 - drop / 2, 0.073, w, drop + 0.014, 0.166, 'stone:#807261')
  k.box(0, 1.62, 0.039, w, 3.224, 0.079, 'glass:#393f41')
  for (let i = 0; i <= n; i++) k.box(w * (i / n - 0.5), 1.63, 0.113, 0.067, 3.237, 0.157, steel)
  k.box(0, 2.413, 0.149, w, 0.094, 0.155, steel)
  if (entrance) {
    // Keep the stone threshold within the jambs and the capsule radius.
    const sill = k.scope === 'building' ? 0 : -0.231
    k.box(0, (0.029 + sill) / 2, 0.131, 2.633, 0.029 - sill, 0.327, 'stone:#948d81')
    for (const s of [-1, 1]) {
      k.box(s * 0.574, 1.23, 0.157, 1.117, 2.402, 0.118, 'glass:#5b6263')
      k.box(s * 0.588, 1.095, 0.241, 1.091, 0.042, 0.042, 'metal:#a89c83')
    }
    k.sign(0, 2.727, 0.199, Math.min(4.36, w - 0.241), 0.377, 'UNIVERSITY CENTRE', '#373b3a', '#efe9dd', 0, {
      font: 'Arial,sans-serif',
      weight: 500,
      border: false,
      tracking: 0.091,
    })
  }
  for (const x of centrePiers(w)) k.box(x, 1.612 - drop / 2, 0.147, 0.402, 3.247 + drop, 0.486, 'stone:#776c61')
  for (let i = 0; i < 3; i++) {
    const lift = 3.339 * i,
      base = level + lift
    k.box(0, slab.y + lift, 0.238, w, slab.height, 0.946, steel)
    course(k, w, base + 0.472, 0.951, 1.354, i === 1 ? concrete : panel)
    const y = base + 1.762
    k.box(0, y, 0.153, w, 1.719, 0.677, steel)
    k.box(0, y, 0.493, w - 0.147, 1.537, 0.061, smoked)
    for (let j = 1; j < n; j++) k.box(w * (j / n - 0.5), y, 0.547, 0.039, 1.592, 0.068, steel)
    for (const s of [-1, 1]) {
      k.box(0, y + s * 0.823, lip.z, w, 0.063, lip.depth, steel)
      k.box((w / 2 - 0.113) * s, y, 0.599, 0.216, 1.593, 0.31, concrete)
    }
    course(k, w, base + 2.919, 0.678, 1.365, panel)
  }
  k.box(0, 13.326, 0.306, w, 0.122, 1.054, steel)
  k.box(0, 13.524, 0.118, w, 0.333, 0.62, concrete)
}
export default {
  id: 'w27411570',
  name: 'University Centre',
  aliases: ['Grad Pad'],
  view: [-97.66, 290.48, -90.543, 303.624, 5.325],
  eaves: 13.5,
  wall: 'stock:#cabb9e',
  roof: 'slate:#aaa69d',
  facade(k, { w, yaw, x, z }) {
    if (!riverFacing(x, yaw)) return false
    if (wide(w)) riverFront(k, w, x > -90 && z > 309 && z < 318)
    else {
      for (let j = 0; j < 3; j++) {
        const y = chamfer.y + j * 3.339
        k.box(0, y + 1.674, 0.092, w, 3.315, 0.264, 'portland:#cdc6b9')
        k.box(0, y, chamfer.z, w, chamfer.height, chamfer.depth, steel)
        if (w > 2.39) k.box(0, y + 1.857, 0.239, w - 0.422, 1.551, 0.075, smoked)
      }
    }
    return true
  },
} satisfies BuildingDetail
