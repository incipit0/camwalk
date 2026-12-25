import type { Vec2 } from '../../geo'
import { length } from '../streetPlan'
import type { Kit } from '../kit'
import {
  coping,
  downpipe,
  lead,
  leaf,
  light,
  mottledBrick,
  pierced,
  quad,
  tiledSlope,
  yardWall,
} from '../regional/stEdmundsHomes'
import type { Opening } from '../regional/stEdmundsHomes'
import { collegeYaw, walls, type P3, type Wall } from '../regional/stEdmundsShell'
import { spray } from './planting'
import type { BuildingDetail } from './types'

// Six stepped houses under parallel tiled slopes, with a tall blank wall to
// the lawn. Openings follow photographs of 2019 and 2024, listed with the
// remaining estimates in tools/buildings/sites/w147318776.json.
// https://commons.wikimedia.org/wiki/File:Maisonettes_at_St_Edmund%27s_College.jpg
const pitch = 0.335,
  depth = 6.46
const tiles = 'slate:#93857c',
  dark = 'enamel:#2b2728',
  white = '#e9e8e3'
// House 0 is the northernmost. Floors follow the falling ground. The 1 m
// survey puts each roof about 9 cm below its northern neighbour.
const floor = (n: number) => 0.3 - 0.12 * n
const crest = (n: number) => 7.015 - 0.09 * n

const openings =
  (w: number, f: number) =>
  (u: number, y: number, a: number, b: number): Opening => ({ x: u - w / 2, y: y + f, w: a, h: b })

function lawnFront(k: Kit, { w, low }: Wall, n: number) {
  const f = floor(n),
    top = crest(n) - 0.1
  const at = openings(w, f)
  const door = at(1.34, 1.03, 0.86, 2.06),
    kitchen = at(3.3, 1.72, 1.24, 1),
    upper = [at(1.06, 3.98, 1.06, 0.94), at(3.14, 3.98, 1.2, 0.94)]
  pierced(k, w, low, () => top, [door, kitchen, ...upper])
  leaf(k, door, n === 1 ? '#b8312f' : white, n === 1 ? white : dark, { foot: 0.3 })
  for (const o of [kitchen, ...upper]) light(k, o, dark, { transom: 0.13 })
  // Pale panels under the kitchen window and the letter plate.
  for (const e of [-1, 1]) k.box(kitchen.x + e * 0.31, 0.77 + f, 0.012, 0.61, 0.6, 0.03, white)
  k.box(door.x + 0.03, 1.06 + f, -0.02, 0.23, 0.05, 0.02, 'metal:#77736a')
  if (n === 1) {
    // Banner over the red door in March 2024. Its wording is not legible.
    k.box(door.x + 0.12, 2.72 + f, 0.02, 1.4, 0.62, 0.02, '#eceae4')
    k.box(door.x - 0.38, 2.76 + f, 0.034, 0.22, 0.28, 0.012, '#a83a33')
  }
  for (let i = 0; i < 5; i++)
    k.box(((i + 0.5) / 5 - 0.5) * w, crest(n) + 0.01, -0.08, w / 5 - 0.012, 0.22, 0.25, coping)
  if (n === 4)
    for (const [u, y, s] of [
      [0.1, 0.6, 0.3],
      [0.24, 1, 0.3],
      [0.1, 1.5, 0.32],
      [0.33, 1.8, 0.27],
      [0.1, 2.2, 0.25],
      [0.4, 2.4, 0.2],
      [0.13, 2.8, 0.2],
    ])
      spray(k, w / 2 - u, y + f, 0.03, s)
}

function lawnReturn(k: Kit, { w, low, yaw }: Wall, n: number) {
  pierced(k, w, low, (x) => crest(n) - 0.1 - pitch * (x + w / 2))
  const a = Math.atan(pitch)
  k.box(
    0.02,
    crest(n) + 0.01 - pitch * (0.02 + w / 2),
    -0.08,
    w / Math.cos(a) + 0.05,
    0.2,
    0.24,
    coping,
    0,
    0,
    -a
  )
  // Brick stub wall beside the next house's door. The mapped return is too
  // short to give a bearing, so the stub takes the college grid.
  const top = floor(n) + 1.26
  k.at(0.05 - w / 2, 0, -0.113, Math.PI + collegeYaw - yaw, () => yardWall(k, 1.05, low - 0.05, top, top))
}

function gardenFront(k: Kit, { w, low }: Wall, n: number) {
  const f = floor(n),
    eave = crest(n) - pitch * depth
  const at = openings(w, f)
  const patio = at(1.45, 1.07, 1.72, 2.1),
    dining = at(3.72, 1.58, 1.08, 1.04),
    upper = [at(1.12, 3.68, 1.14, 0.96), at(3.42, 3.68, 1.14, 0.96)]
  pierced(k, w, low, () => eave, [patio, dining, ...upper])
  for (const o of [dining, ...upper]) light(k, o, dark, { transom: 0.15, pane: 'glass:#66727a' })
  light(k, patio, dark, { mullions: [0], pane: 'glass:#5b676d', sill: false })
  k.box(patio.x, f - 0.14, 0.24, 2, 0.32, 0.6, 'stone:#a9a49a')
  k.box(0, eave - 0.07, 0.13, w, 0.1, 0.12, downpipe)
  k.at(-w / 2 + 0.113, 0, 0, -Math.PI / 2, () => yardWall(k, 2, low - 0.05, f + 1.85, f + 1.1))
  if (!n) k.at(w / 2 - 0.113, 0, 0, -Math.PI / 2, () => yardWall(k, 2, low - 0.05, f + 1.85, f + 1.1))
}

function gable(k: Kit, { w, low }: Wall, n: number) {
  // The brickwork rises towards the lawn, on the left when seen from the chapel.
  const s = n ? 1 : -1,
    a = Math.atan(pitch)
  const top = (x: number) => crest(n) - pitch * (w / 2 + s * x)
  pierced(k, w, low, top)
  k.box(0.16 * s, top(0.16 * s) + 0.015, 0.02, (w - 0.02) / Math.cos(a), 0.1, 0.13, tiles, 0, 0, -s * a)
  k.box(-s * (w / 2 - 0.1), crest(n) - 0.01, -0.08, 0.25, 0.25, 0.22, coping)
  if (n) {
    const eave = top(w / 2)
    k.cyl(w / 2 - 0.07, (eave + low) / 2 - 0.05, 0.05, 0.036, 0.036, eave - low - 0.2, downpipe, 6)
    k.box(w / 2 - 0.07, eave - 0.2, 0.06, 0.16, 0.2, 0.12, downpipe)
  }
}

const model: BuildingDetail = {
  id: 'w147318776',
  name: 'The Maisonettes, St Edmund’s College',
  aliases: ['The Maisonettes', 'Maisonettes', 'St Edmund’s College Maisonettes'],
  view: [-600.5, -1021.5, -589.5, -1024.6, 3],
  wall: mottledBrick,
  roof: tiles,
  eaves: 4.6,
  roofRise: 2.2,
  mass(k, site) {
    const p = site.points
    if (p.length !== 24) return false
    walls(k, site, crest(0), (face) => {
      const { i, w, low } = face
      if (i === 11) gable(k, face, 0)
      else if (i === 23) gable(k, face, 5)
      else if (i > 11) (i % 2 ? lawnReturn : lawnFront)(k, face, (i - 12) >> 1)
      else if (i % 2 === 0) gardenFront(k, face, 5 - i / 2)
      else {
        // Sheltered north return of the house that steps out on the garden side.
        const n = 5 - (i - 1) / 2
        pierced(k, w, low, (x) => crest(n) - pitch * (depth - w / 2 - x))
      }
    })
    for (let n = 0; n < 6; n++) {
      const nw = p[12 + 2 * n],
        sw = p[13 + 2 * n],
        se = p[2 * (5 - n)],
        ne = p[2 * (5 - n) + 1]
      const on = (a: Vec2, b: Vec2, s: number, lift = 0): P3 => {
        const t = s / length(a, b)
        return [a[0] + (b[0] - a[0]) * t, crest(n) - pitch * s + lift, a[1] + (b[1] - a[1]) * t]
      }
      const eave = length(nw, ne) + 0.22
      tiledSlope(k, on(sw, se, eave), on(nw, ne, eave), on(nw, ne, 0.15), on(sw, se, 0.15), tiles)
      // Dark soffit behind the gutter.
      quad(
        k,
        on(nw, ne, eave),
        on(sw, se, eave),
        on(sw, se, eave - 0.24, -0.09),
        on(nw, ne, eave - 0.24, -0.09),
        dark
      )
      if (n) {
        quad(k, on(nw, ne, 0.15), on(nw, ne, eave), on(nw, ne, eave, -0.2), on(nw, ne, 0.15, -0.2), lead)
        k.rod(...on(nw, ne, 0.2, 0.015), ...on(nw, ne, eave, 0.015), 0.045, lead, 4)
      }
      if (n < 5) {
        // Pale lead at the head of each step shows clearly from the air.
        const c = on(sw, se, 0.52, 0.02)
        const yaw = Math.atan2(nw[1] - ne[1], ne[0] - nw[0])
        k.at(c[0], c[1], c[2], yaw, () =>
          k.box(0, 0, -0.26, 0.82, 0.03, 0.56, 'metal:#c4c6c6', 0, 0, -Math.atan(pitch))
        )
      }
    }
    return true
  },
}
export default model
