import type { BuildingDetail, Elevation } from './types'
import { terrain, type Kit } from '../kit'
import { streetThreshold } from '../coreFrontage'
import { drain } from './garretWindows'
import { sash } from './trumpingtonSashes'

const id = 'w136330938'

// The cast lane plate and the earlier painted order are separate fittings.
// https://historicengland.org.uk/images-books/photos/item/CHP01/01/0750
// https://www.greatercambridgeplanning.org/media/1512/historic-core-appraisal-2016-laundress-lane.pdf#page=2
function order(k: Kit) {
  const paint = '#232d35',
    white = '#eee8da',
    font = 'Arial,sans-serif'
  const small = { font, weight: 600, border: false, height: 0.894, tracking: 0.054, pixelsPerMetre: 814 }
  k.box(0, 2.374, 0.092, 1.861, 0.463, 0.086, '#343332')
  k.box(0, 2.376, 0.141, 1.822, 0.426, 0.037, paint)
  k.sign(0, 2.474, 0.163, 1.68, 0.153, 'No Thoroughfare', paint, white, 0, {
    ...small,
    smallCaps: true,
    height: 0.987,
  })
  k.sign(0, 2.326, 0.163, 1.73, 0.127, 'For Carriages or Horses', paint, white, 0, {
    ...small,
    smallCaps: true,
    height: 0.974,
  })
  k.sign(-0.484, 2.221, 0.163, 0.666, 0.059, '24th March 1857', paint, white, 0, small)
  k.box(-0.311, 2.857, 0.086, 1.209, 0.147, 0.044, 'metal:#919587')
  k.sign(-0.311, 2.857, 0.112, 1.193, 0.14, 'LAUNDRESS  LANE', '#c6ccc4', '#374947', 0, {
    font: 'Georgia,serif',
    weight: 500,
    border: false,
    tracking: 0.087,
    height: 0.786,
    pixelsPerMetre: 828,
  })
  for (const s of [-1, 1]) {
    k.ball(-0.311 + 0.58 * s, 2.858, 0.117, 0.008, 0.008, 0.006, 'metal:#63655f')
    for (const v of [-1, 1]) k.ball(0.885 * s, 2.375 + 0.173 * v, 0.16, 0.012, 0.012, 0.008, 'metal:#575851')
  }
  k.box(0.244, 1.98, 0.113, 0.274, 0.34, 0.129, 'metal:#22282c')
  k.rod(0.244, 0.27, 0.064, 0.244, 1.913, 0.064, 0.024, '#dad6c9')
  k.box(1.016, 2.409, 0.11, 0.146, 0.303, 0.118, '#bbb4a4')
  k.rod(1.016, 0.287, 0.061, 1.016, 2.313, 0.061, 0.016, '#dad7c8')
}

function whitewash(k: Kit, face: Elevation) {
  const { w, h } = face
  k.box(0, h / 2, 0.005, w, h, 0.094, 'plaster:#efebe2')
  // The painted base dips at the corner and rises towards Silver Street.
  // Short runs let the terrain painter fit both ends of each strip.
  const paint = 'plaster:#625b54'
  if (k.scope !== 'district') k.box(0, 0.138, 0.044, w, 0.279, 0.066, paint)
  else
    terrain(k, () => {
      const ends = [0, 1.25, 3, w * 0.75, w]
      for (let i = 1; i < ends.length; i++) {
        const a = ends[i - 1],
          b = ends[i]
        k.box((a + b - w) / 2, 0.098, 0.044, b - a, 0.359, 0.066, paint)
      }
    })
  // Shallow raked joints remain visible through the limewash at the corner.
  k.at(-w / 2, 0, 0, 0, () => {
    for (let i = 0; i < 44; i++) {
      const y = 0.274 + i * 0.077
      k.box(1.901, y, 0.053, 3.802, 0.005, 0.004, '#c5bfb2')
      for (let j = 0; j < 16; j++)
        k.box(0.091 + 0.231 * j + (i % 2) * 0.116, y + 0.038, 0.053, 0.004, 0.072, 0.003, '#cec8bc')
    }
    // The lane dips between the corner sign and the green door.
    const notice = streetThreshold(k, id, face, 1.198 - w / 2, 0.16)
    const step = streetThreshold(k, id, face, 4.612 - w / 2)
    k.at(1.198, notice, 0, 0, () => order(k))
    k.box(4.612, step + 1.209, 0.068, 1.352, 2.378, 0.083, '#262d26')
    k.box(4.612, step + 1.202, 0.116, 1.161, 2.262, 0.046, '#293e32')
    for (const s of [-1, 1])
      for (const y of [0.554, 1.616, 2.031]) {
        const ht = y < 1 ? 0.864 : 0.297
        k.box(4.612 + s * 0.251, step + y, 0.141, 0.422, ht, 0.032, '#152a1d')
        k.box(4.612 + s * 0.251, step + y, 0.159, 0.349, ht - 0.061, 0.037, '#2d4536')
      }
    k.box(4.179, step + 1.094, 0.197, 0.136, 0.032, 0.093, 'metal:#a69672')
    // Carry the underside into the crossfall at the low jamb.
    const depth = k.scope === 'district' ? 0.08 : 0
    k.box(4.612, step + 0.055 - depth / 2, 0.128, 1.344, 0.083 + depth, 0.257, 'stone:#b3ab98')
  })
  const bays = Math.round(w / 3.18)
  // Keep the six sashes in a single course. Allow 38 cm beneath
  // the projecting stone at the uphill end of the last sill.
  const end = w / 2 - w / (2 * bays) + 0.745
  const lift = Math.max(0, streetThreshold(k, id, face, end, 0.218) - 0.47)
  for (let j = 0; j < bays; j++) {
    const x = w * ((j + 0.5) / bays - 0.5)
    if (j > 1) sash(k, x, 1.732 + lift, 1.223, 1.492)
    for (const y of [4.765, 7.469]) sash(k, x, y, 1.251, 1.473)
  }
  drain(k, w / 2 - 0.159, h)
}

// Glazed link and two contrasting walls of Laundress Lane.
// https://www.geograph.org.uk/photo/7362969
export default {
  id,
  name: 'Laundress Lane Buildings',
  view: [-99.22, 264.1, -100.87, 265.51, 2.766],
  wall: 'stock:#d3c2ab',
  facade(k, face) {
    const { w, h, z, yaw } = face
    if (!(Math.sin(yaw) > 0.84 || z > 266)) return false
    if (w > 22 && Math.sin(yaw) > 0.92) {
      whitewash(k, face)
      return true
    }
    const narrow = w < 3.4
    const n = Math.max(1, Math.floor(w / 3.034))
    k.box(0, 0.208, 0.044, w, 0.469, 0.133, 'stock:#a89a84')
    k.box(0, h - 0.154, 0.139, w, 0.152, 0.316, 'metal:#40382f')
    for (let i = 0; i < n; i++) {
      const u = w * ((i + 0.5) / n - 0.5)
      if (narrow) {
        k.box(u, 1.152, 0.073, 1.077, 2.318, 0.146, '#344036')
        for (let j = -3; j <= 3; j++) k.box(u + j * 0.14, 1.127, 0.158, 0.129, 2.203, 0.043, '#435143')
        k.box(u, 2.327, 0.132, 1.247, 0.123, 0.235, 'stone:#bcab8e')
        k.box(u + 0.321, 1.084, 0.211, 0.181, 0.032, 0.081, 'metal:#b5a26c')
      } else sash(k, u, 2.092, 1.252, 1.454)
      sash(k, u, 4.956, 1.29, 1.582)
      sash(k, u, 7.702, 1.242, 1.492)
    }
    drain(k, w / 2 - 0.129, h)
    return true
  },
} satisfies BuildingDetail
