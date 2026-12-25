import { quad } from '../regional/churchillGlass'
import { felt, lid, shell, within, type Grid, type Wall } from '../regional/churchillCollegeParts'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Cowan Court, Churchill College, by 6a architects, completed in 2016.
// Weathered oak boards, pale oak windows, plinth and the garden doors of the north side:
// Geograph 7818478, 6 July 2024. Number and rhythm of the windows: Geograph 5238440,
// 21 December 2016, and 6071557, 21 February 2019. Oak walk round the birches:
// Geograph 7818432, 6 July 2024. All are on Wikimedia Commons.
// Heights and the size of the court: Environment Agency 1 m lidar, December 2019.
// The outer walls bow in by a little between their corners. They are straight here.
// Estimated: east and south sides in detail, and where the shutters stand open.
const old = 'matte:#5f5750',
  worn = 'matte:#776d63',
  gap = 'matte:#38332f',
  oak = 'matte:#bd8a50',
  lining = 'matte:#99714c',
  plinth = 'portland:#bdb7ab',
  pane = 'glass:#55656c'
const grid: Grid = { at: [-1180.7, -905], yaw: -0.3867 },
  top = 9.85,
  floors = [0.35, 3.4, 6.5, top - 0.02]

/** Upright boards of mixed age, with a dark joint every metre or so. */
function boards(k: Kit, l: number, r: number, y: number, Y: number, z: number, seed: number) {
  quad(k, l, r, y, Y, z, old)
  let x = l
  for (let i = 0; x < r - 0.7; i++) {
    const s = (i * 7 + seed * 5) % 11,
      w = 0.16 + (s % 4) * 0.11
    if (s < 7) quad(k, x, x + w, y, Y, z + 0.006, worn)
    x += w + 0.35 + (s % 3) * 0.3
    if (s % 2) quad(k, x - 0.12, x - 0.095, y, Y, z + 0.008, gap)
  }
}

/** Wide oak window with a solid shutter each side of the glass. */
function window(k: Kit, x: number, y: number, z: number, w = 2.05, h = 1.75) {
  k.box(x, y + h / 2, z + 0.03, w, h, 0.12, oak)
  quad(k, x - w / 2 + 0.45, x + w / 2 - 0.45, y + 0.07, y + h - 0.07, z + 0.095, pane)
  for (const s of [-1, 1])
    quad(k, x + s * (w / 2 - 0.44) - 0.012, x + s * (w / 2 - 0.44) + 0.012, y, y + h, z + 0.097, gap)
}

function outside(k: Kit, { w, side }: Wall, base: number) {
  quad(k, 0, w, base, floors[0], 0.02, plinth)
  const north = side === 'n'
  floors.slice(1).forEach((Y, i) => {
    const y = floors[i],
      z = i * 0.07
    boards(k, 0, w, y, Y, z, i + side.charCodeAt(0))
    // Each floor stands a little further out, over a shadow
    if (i) k.box(w / 2, y - 0.01, z / 2, w + 2 * z, 0.05, z + 0.02, gap)
    const n = 9,
      pitch = (w - 3.4) / n
    for (let j = 0; j <= n; j++) {
      const x = 1.7 + (j + (i === 1 ? 0.35 : 0)) * pitch
      if (x > w - 1.3) continue
      if (north && !i && j < 7) continue
      window(k, x, y + 0.82, z)
    }
    if (!north || i) return
    // Way in by the east corner, and doors to the garden
    window(k, 1.7, y + 0.82, 0)
    quad(k, 3.6, 5.3, 0.05, 2.75, 0.012, lining)
    quad(k, 3.75, 4.6, 0.1, 2.6, 0.02, 'glass:#2c3134')
    for (let j = 0; j < 6; j++) {
      const x = 7.4 + j * 3.2
      k.box(x, 1.55, 0.03, 1.75, 2.35, 0.12, oak)
      for (const s of [-1, 1]) quad(k, x + s * 0.42 - 0.34, x + s * 0.42 + 0.34, 0.5, 2.62, 0.095, pane)
    }
  })
  k.box(w / 2, top, 0.05, w + 0.3, 0.05, 0.3, 'metal:#3b3a38')
}

/** Upper floors stand over an open walk lined with oak. */
function inside(k: Kit, { w }: Wall) {
  const deep = 1.7,
    head = 2.95
  quad(k, -deep, w + deep, -0.1, head, -deep, lining)
  for (let i = 0; i < 5; i++) quad(k, 1 + i * 3.8, 1.03 + i * 3.8, 0, head, 0.01 - deep, gap)
  for (const x of [2.6, 6.4, 10.2, 14, 17.4]) {
    quad(k, x - 0.46, x + 0.46, 0, 2.15, 0.012 - deep, oak)
    k.box(x + 0.36, 1, 0.04 - deep, 0.04, 0.16, 0.05, 'metal:#a9a7a0')
  }
  for (const y of [head, 6.35]) {
    boards(k, 0, w, y, y + 1.2, 0, 3)
    quad(k, 0, w, y + 1.2, y + 3.4, 0, pane)
    const n = 15
    for (let i = 0; i <= n; i++) k.box((i * w) / n, y + 2.3, 0.03, i % 3 ? 0.07 : 0.3, 2.2, 0.09, oak)
    for (const v of [1.2, 3.36]) k.box(w / 2, y + v, 0.04, w, 0.09, 0.11, oak)
  }
}

const model: BuildingDetail = {
  id: 'r6656412',
  name: 'Cowan Court, Churchill College',
  view: [-1131, -944, -1146, -933, 4.5],
  wall: old,
  roof: felt,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 5) return false
    const [w, a, b, c, d] = [37.25, 9.1, 28.5, -28.65, -9.2]
    shell(
      k,
      site,
      grid,
      [
        { at: [0, -w, w, c], top },
        { at: [0, c, a, d], top },
        { at: [b, c, w, d], top },
        { at: [0, d, w, 0], top },
      ],
      (wall, base) => (wall.w > 30 ? outside(k, wall, base) : inside(k, wall))
    )
    within(k, grid, () => {
      // Soffit and paving of the walk
      for (const [y, finish, under] of [
        [2.95, lining, true],
        [0.02, 'portland:#a6a196', false],
      ] as const)
        for (const at of [
          [a - 1.7, c - 1.7, b + 1.7, c],
          [a - 1.7, d, b + 1.7, d + 1.7],
          [a - 1.7, c, a, d],
          [b, c, b + 1.7, d],
        ] as [number, number, number, number][])
          lid(k, at, y, finish, under)
    })
    return true
  },
}
export default model
