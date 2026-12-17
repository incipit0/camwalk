import type { Kit } from '../kit'
import { arcade, bronze, doors, limestone, pane, rail, recessed } from '../regional/stationCourts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The broad, pale neighbour to the silo. Formation's Station Road photograph
// shows four large openings below paired windows and inset loggias. Metal
// balconies project from the darker return towards the Mill.
// https://formationarchitects.co.uk/projects/3-4-station-square
// https://www.cb1cambridge.co.uk/offices/three-and-four-station-square
const stock = 'stock:#e6c898',
  depth = 1.88,
  soffit = 7.08,
  terrace = 20.24
const zinc = 'metal:#545254'

function colonnade(k: Kit, w: number, count: number, door: number, rear: boolean, left: number, right: number) {
  const bay = w / count
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * bay - w / 2
    const start = i === 0 ? left : x - bay / 2,
      end = i === count - 1 ? right : x + bay / 2,
      centre = (start + end) / 2
    k.box(centre, soffit / 2, -1.745, end - start, soffit, 0.328, bronze)
    for (const s of [-1, 1]) {
      k.box(x + s * (bay / 2 - 0.273), soffit / 2, -0.311, 0.58, soffit, 0.622, stock)
      k.box(x + s * (bay / 2 - 0.589), soffit / 2, -0.454, 0.093, soffit, 0.928, limestone)
      k.box(x + s * (bay / 2 - 0.297), 0.214, -0.285, 0.642, 0.438, 0.665, 'stone:#a9a092')
    }
    const span = end - start - 0.51
    k.box(centre, 1.657, -1.55, span, 3.258, 0.094, rear ? 'glass:#455154' : 'shopWindow:#94897c')
    k.box(centre, 5.484, -1.55, span, 3.032, 0.094, pane)
    const lights = Math.round(span / 1.49)
    for (let j = 1; j < lights; j++)
      k.box(centre + (j / lights - 0.5) * span, 3.54, -1.48, 0.072, 7.053, 0.14, bronze)
    k.box(centre, 3.628, -1.447, span, 0.704, 0.195, bronze)
    if (i === door) {
      doors(k, x, -1.351)
      k.box(x, 3.212, -1.037, 3.83, 0.152, 1.159, bronze)
      k.sign(x, 3.638, -1.339, 2.61, 0.314, '4  STATION SQUARE', '#483e37', '#f5e4cd', 0, { tracking: 0.05 })
    }
  }
}

function upper(k: Kit, w: number, count: number, rear: boolean) {
  const bay = w / count
  k.box(0, (soffit + terrace) / 2, -0.122, w + 0.046, terrace - soffit, 0.254, stock)
  k.box(0, soffit + 0.037, -0.031, w + 0.068, 0.14, 0.232, limestone)
  for (let i = 0; i < count; i++) {
    const cx = (i + 0.5) * bay - w / 2,
      hand = i % 2 ? -1 : 1
    const span = (bay - 1.18) / 4
    for (let j = 0; j < 3; j++) {
      const wide = j === 2,
        width = wide ? span * 2 - 0.21 : span - 0.203
      const x = cx + hand * span * (wide ? 1 : j - 1.5)
      for (let row = 0; row < 4; row++) {
        const y = 9.067 + 3.066 * row
        k.box(x, y, 0.013, width, 2.942, 0.064, wide ? rail : bronze)
        k.box(x, y, 0.053, width - 0.172, 2.754, 0.058, wide ? 'glass:#424953' : pane)
        k.box(x, y - 0.59, 0.091, width - 0.058, 0.067, 0.086, bronze)
        if (wide) {
          const z = rear ? 1.228 : 0.174
          k.box(x, y, 0.109, 0.095, 2.861, 0.135, bronze)
          k.box(x, y - 1.442, z / 2, width + 0.21, 0.152, z + 0.14, rear ? zinc : limestone)
          k.box(x, y - 0.93, z, width - 0.014, 0.964, 0.041, 'glass:#696f71')
          k.box(x, y - 0.425, z, width + 0.128, 0.066, 0.079, rail)
          for (const s of [-1, 1]) {
            k.box(x + s * (width / 2 + 0.021), y - 0.953, z / 2, 0.073, 1.028, z + 0.042, rail)
            if (!rear) k.box(x + s * (width / 2 + 0.055), y, 0.084, 0.114, 2.925, 0.281, stock)
          }
        }
      }
    }
    if (!rear) for (let j = 1; j < 4; j++) k.box(cx, 7.52 + j * 3.066, 0.061, bay, 0.108, 0.198, limestone)
  }
  k.box(0, terrace - 0.12, -0.16, w + 0.066, 0.25, 0.46, stock)
}

const model: BuildingDetail = {
  id: 'w915481006',
  name: '4 Station Square',
  aliases: ['Four Station Square', 'Four The Square', '4 The Square'],
  view: [1310, 1108, 1288.1, 1103.1, 8.5],
  eaves: 23.46,
  wall: zinc,
  roof: zinc,
  roofRise: 0,
  shell: (f) => ({ ...f, points: recessed(f, depth) }),
  facade(k, { w }) {
    const count = Math.max(1, Math.round(w / 3.48)),
      step = w / count
    k.box(0, 23.433, 0.023, w, 0.094, 0.257, rail)
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * step - w / 2,
        width = Math.min(1.756, step * 0.68)
      k.box(x, 21.803, 0.039, width, 2.784, 0.104, pane)
      k.box(x, 21.803, 0.113, 0.091, 2.803, 0.115, rail)
      // Slatted brise-soleil over the set-back roof lights.
      for (let j = 0; j < 5; j++) k.box(x, 23.137, 0.226 * j + 0.13, width + 0.39, 0.063, 0.124, rail)
      for (const s of [-1, 1]) k.box(x + s * (width / 2 + 0.183), 23.149, 0.574, 0.054, 0.143, 1.156, rail)
    }
    return true
  },
  extra(k, f) {
    arcade(k, f, depth, soffit, terrace, (a, w, left, right) => {
      const rear = near(a, 1271.1, 1080.3),
        east = near(a, 1282.7, 1116)
      const count = Math.max(1, Math.round(w / 6.85))
      colonnade(k, w, count, east ? 1 : rear ? 2 : -1, rear, left, right)
      upper(k, w, count, rear)
    })
  },
}
export default model
