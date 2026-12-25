import type { Vec2 } from '../../geo'
import { spray } from '../blocks/planting'
import type { Kit } from '../kit'
import { coping, cut, lights, offset, plate, rect, slab, wall, type Lights } from './magdaleneRiver'

// Modern kitchens and servery between River Court and the Hall. Their date is
// not confirmed. The pale band, the dark metal eaves and the climbers continue
// on the low range in front, so both outlines share these pieces.
// https://commons.wikimedia.org/wiki/File:1125500_I_MAGDALENE_COLLEGE,_THE_BUILDINGS_SURROUNDING_FIRST_COURT_Cambridge_20250614_0002.jpg
// https://commons.wikimedia.org/wiki/File:1125502_II_MAGDALENE_COLLEGE,_BRIGHT%27S_BUILDING_Cambridge_20260523_0001.jpg
// https://www.geograph.org.uk/photo/7806593
export const kitchenBrick = 'brick:#bfcad8',
  zinc = 'matte:#5b6368'
const pale = 'portland:#ece3d0',
  oak = 'matte:#a9793f',
  louvre = '#59646b'

/** A plant trained up a wall. Its top and edges are ragged. */
export function climber(k: Kit, left: number, right: number, top: number, z = 0.02) {
  const w = right - left,
    n = Math.max(2, Math.round(w / 0.42)),
    pitch = w / n
  for (let i = 0; i < n; i++) {
    const x = left + (i + 0.5) * pitch
    const edge = Math.min(1, 0.62 + 0.3 * Math.min(i, n - 1 - i))
    const height = top * edge * (0.86 + 0.14 * Math.sin(i * 2.7 + left * 3.1))
    k.box(x, height / 2 - 0.12, z + 0.04, pitch + 0.02, height - 0.26, 0.09, 'grass:#40532d')
    const rows = Math.max(2, Math.round(height / 0.42))
    for (let j = 0; j < rows; j++) {
      const sway = Math.sin(i * 7.3 + j * 2.9)
      spray(k, x + sway * 0.13, 0.12 + (height * (j + 0.55)) / rows, z + 0.07, 0.28 + 0.07 * sway)
    }
  }
}

/** A door of upright boards in a slim frame. */
export function boardedDoor(k: Kit, x: number, base: number, w: number, h: number) {
  k.box(x, base + h / 2, 0.01, w, h, 0.09, '#5b3f22')
  const boards = Math.round(w / 0.13)
  for (let i = 0; i < boards; i++)
    k.box(
      x + w * ((i + 0.5) / boards - 0.5),
      base + h / 2,
      0.04,
      w / boards - 0.012,
      h - 0.06,
      0.06,
      i % 3 ? oak : 'matte:#9c6e39'
    )
  k.box(x + w * 0.38, base + 1.05, 0.09, 0.03, 0.4, 0.05, '#c6c5bf')
}

function louvres(k: Kit, x: number, base: number, w: number, h: number) {
  k.box(x, base + h / 2, 0.005, w, h, 0.05, '#30383d')
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.03), base + h / 2, 0.03, 0.06, h, 0.09, louvre)
  const n = Math.round(h / 0.115)
  for (let i = 0; i < n; i++) k.box(x, base + (h * (i + 0.5)) / n, 0.035, w - 0.1, 0.022, 0.1, louvre, 0.6)
}

const tall = (x: number, w: number, n: number): Lights => ({
  x,
  sill: 3.05,
  w,
  h: 1.9,
  n,
  glazing: 'lead',
  jamb: 0.16,
  depth: 0.16,
})

/** `p` is the whole outline in local metres, `gable` the end wall of Bright’s. */
export function kitchens(k: Kit, p: Vec2[], gable: [Vec2, Vec2], foot: (a: Vec2, b: Vec2) => number) {
  // The roof is level over the prow. It falls towards the two courts behind.
  const break_ = -4.5,
    high = 5.5
  const height = ([, z]: Vec2) => high - Math.max(0, break_ - z) * 0.215
  const [river, court] = gable
  const west: Vec2 = [p[16][0] + ((p[0][0] - p[16][0]) * (break_ - p[16][1])) / (p[0][1] - p[16][1]), break_]
  const over = 0.42
  const outline = [p[0], p[1], p[2], p[3], river, court, p[10], p[11], p[12], p[13], p[14], p[15], p[16]]
  const eave = [over, over, 0.3, 0, 0, 0, over, 0.1, 0, 0, 0, 0, over]
  const plan = offset(outline, (i) => eave[i])
  // Split the enlarged plan at the change of slope.
  const cutWest: Vec2 = [west[0] - over, break_],
    cutEast: Vec2 = [river[0], break_]
  slab(
    k,
    [plan[0], plan[1], plan[2], plan[3], cutEast, cutWest],
    height,
    0.3,
    zinc,
    zinc,
    (i) => i === 3 || i === 4
  )
  slab(k, [cutWest, cutEast, ...plan.slice(5)], height, 0.3, zinc, zinc, (i) => i < 3)

  const side = (a: Vec2, b: Vec2, openings: Lights[], band: boolean, paint?: (w: number) => void) =>
    wall(k, a, b, (w) => {
      const base = foot(a, b)
      const ring = rect(-w / 2, base, w / 2, height(b) - 0.28)
      ring[3] = [-w / 2, height(a) - 0.28]
      if (a[1] < break_ !== b[1] < break_) {
        const t = (break_ - a[1]) / (b[1] - a[1])
        ring.splice(3, 0, [(t - 0.5) * w, high - 0.28])
      }
      plate(k, ring, openings.map(cut), kitchenBrick)
      for (const o of openings) lights(k, o, pale)
      if (band) k.box(0, 2.75, 0.02, w + 0.05, 0.2, 0.1, pale)
      paint?.(w)
    })
  // West side above the low range, then the prow and the river side.
  side(p[16], p[0], [], false, (w) => {
    k.box(w / 2 - 2.6, 2.75, 0.02, 5.2, 0.2, 0.1, pale)
    louvres(k, w / 2 - 0.85, 0.75, 1, 1.5)
    boardedDoor(k, w / 2 - 2.1, 0.02, 1.15, 2.25)
    k.box(w / 2 - 1.45, 2.4, 0.09, 0.12, 0.2, 0.16, '#373a3c')
  })
  side(p[0], p[1], [], true, (w) => climber(k, 0.35 - w / 2, w / 2 - 0.15, 2.3))
  side(p[1], p[2], [tall(1.25 - 4.26, 1.05, 2), tall(4.95 - 4.26, 1.75, 3)], true, (w) => {
    boardedDoor(k, 0.85 - w / 2, 0.02, 0.95, 2.35)
    climber(k, 2.4 - w / 2, w / 2 - 0.2, 2.35)
    k.box(1.75 - w / 2, 2.3, 0.09, 0.12, 0.2, 0.16, '#373a3c')
  })
  side(p[2], p[3], [], true)
  // Glazed link along Second Court. Only the wall over the garden wall shows.
  side(p[10], p[11], [], false, (w) => {
    k.box(0, 1.45, 0.02, w - 0.5, 2.5, 0.06, '#2b2f31')
    for (let i = 0; i < 5; i++)
      k.box(w * ((i + 0.5) / 5 - 0.5) * 0.92, 1.45, 0.055, (w * 0.92) / 5 - 0.08, 2.4, 0.02, 'glass:#36424c')
  })
  side(p[11], p[12], [], false)
  side(p[12], p[13], [], false)
  side(p[13], p[14], [], false)
  side(p[14], p[15], [], false)
  side(p[15], p[16], [], false)
}

/** Slatted screen between two brick walls. */
export function slattedGate(k: Kit, w: number, h: number) {
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.05), h / 2, 0, 0.09, h, 0.09, oak)
  const n = Math.round(w / 0.1)
  for (let i = 1; i < n; i++)
    k.box(w * (i / n - 0.5), h / 2 + 0.05, 0, 0.045, h - 0.1, 0.03, i % 3 ? oak : 'matte:#96693a')
  for (const y of [0.25, h - 0.2]) k.box(0, y, -0.03, w, 0.09, 0.04, oak)
}
