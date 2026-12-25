import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { leafCard } from '../plants'
import { cheek, hipped, level, on, pane, pierced, sash, shelf, type Hole } from '../regional/groveParts'
import type { BuildingDetail } from './types'

// Wilson Court by van Heyningen and Haward, 1991 to 1994. The court faces follow
// the photographs and the drawing on the architects' project page, taken when
// the building was new: https://vhh.co.uk/project/wilson-court-fitzwilliam-college/
// Outline: OpenStreetMap. Parapet and ridge: Environment Agency 1 m lidar.
// Estimated: storey heights and window sizes read from the photographs, and
// both outer faces, which no photograph shows square on.

const brick = 'stock:#e9cdb9',
  burnt = 'stock:#c0a694',
  coping = 'stock:#a99a90',
  black = '#1f1f1f',
  glass = 'glass:#36424b',
  steel = 'metal:#d9dad7',
  roof = 'metal:#6f7476'
const top = 8.5,
  foot = -0.5,
  tall = 1.55,
  sills = [0.85, 3.45, 6.05],
  set = -0.6,
  // Half width of the glazed stair and the outer edge of the brickwork above
  // each storey, measured from the middle of the stair.
  slot = 1.2,
  edges = [6.2, 4.75, 3.3]
const wide = 1.6

const panes = { cols: 2, rows: 2, paint: black, rail: false, glass, frame: 0.08 }

/** Leaves that hang over a ledge. */
function trail(k: Kit, x: number, y: number, seed: number) {
  for (let i = 0; i < 12; i++) {
    const u = x + (((i * 0.618 + seed) % 1) - 0.5) * 0.9,
      lean = ((i * 0.37 + seed) % 1) - 0.5
    leafCard(
      k,
      (across, up) => [
        u + 0.13 * across + 0.3 * lean * up,
        y + 0.12 + (i % 3 ? -0.55 : 0.4) * up,
        -0.06 + 0.17 * up,
      ],
      i % 2 ? '#8fae6a' : '#a3b876',
      [0.65, 1]
    )
  }
}

/** One side of the stair. The brickwork steps back towards it at each storey. */
function flight(k: Kit, centre: number, side: 1 | -1, end: number, corner: boolean) {
  // Distances run from the stair towards one end of the wall.
  const x = (d: number) => centre + side * d
  const wall = (d: number, D: number, y: number, Y: number, z: number, finish = brick, holes: Hole[] = []) =>
    pierced(k, side > 0 ? [x(d), x(D)] : [x(D), x(d)], [y, Y], finish, holes, z)
  const flat = (d: number, D: number, y: number, up: 1 | -1, finish = brick) =>
    shelf(k, Math.min(x(d), x(D)), Math.max(x(d), x(D)), y, 0, set, finish, up)
  const turn = side > 0 ? 1 : -1
  const window = (d: number, y: number) => {
    // Two lights in front and one round the outer corner.
    sash(k, x(d - wide / 2 - 0.06), y, wide, tall, -0.09, panes)
    cheek(k, x(d - 0.08), y, y + tall, -0.09, set, glass, turn)
    k.box(x(d - 0.1), y + tall / 2, -0.07, 0.1, tall, 0.1, black)
    k.box(x(d - 0.08), y + tall / 2, set / 2 - 0.05, 0.03, 0.06, -set - 0.12, black)
  }
  sills.forEach((sill, i) => {
    const edge = edges[i],
      head = sill + tall,
      cap = sills[i + 1] ?? top
    const inner = edge - wide - 0.12
    if (i) wall(slot, inner, sill, head, 0)
    wall(slot, edge, head, cap, 0, i === 1 ? burnt : brick)
    cheek(k, x(edge), head, cap, 0, set, brick, turn)
    cheek(k, x(inner), sill, head, 0, set, brick, turn)
    flat(inner, edge, head, -1)
    if (i < 2) {
      flat(edges[i + 1], edge, cap, 1, coping)
      trail(k, x(edge - 0.6), cap, i * 0.3 + centre)
    }
    window(edge, sill)
    // Set-back wall beyond the step, with a small square window here and there.
    const last = corner ? end - 2.45 : end
    const tiny =
      i === 0 ? [] : [{ x: x(edge + (i === 2 ? 1.9 : 1.2)), w: 0.45, y: sill + 0.5, h: 0.45, back: black }]
    if (last > edge) wall(edge, last, sill, cap, set, brick, tiny)
    if (!corner) return
    // Corner windows at the open end stand one above the other.
    window(end - 0.62, sill)
    cheek(k, x(last), sill, head, -0.09, set, glass, side > 0 ? -1 : 1)
    k.box(x(last + 0.04), sill + tall / 2, -0.07, 0.1, tall, 0.1, black)
    wall(last, end, head, cap, 0)
    cheek(k, x(last), head, cap, 0, set, brick, side > 0 ? -1 : 1)
    flat(last, end, head, -1)
    wall(end - 0.7, end, sill, head, 0)
    if (i < 2) return
    flat(last, end, cap, 1, coping)
  })
  // Ledge along the foot, with a dark niche beside the stair.
  wall(slot, edges[0] - wide - 0.12, foot, sills[0] + tall, 0, brick, [
    { x: x(2.25), w: 1.45, y: 0, h: 2.4, deep: 0.8, back: burnt },
  ])
  wall(edges[0] - wide - 0.12, end, foot, sills[0], 0)
  flat(edges[0] - wide - 0.12, end, sills[0], 1, coping)
}

function courtFace(k: Kit, w: number, centre: number, open: 'left' | 'right', name: string) {
  const deep = -0.95
  flight(k, centre, 1, w - centre, open === 'right')
  flight(k, centre, -1, centre, open === 'left')
  const [l, r] = [centre - slot, centre + slot]
  const [mid, head] = [5.2, sills[2] + tall]
  for (const [y, Y] of [
    [0, mid],
    [sills[2], head],
  ]) {
    cheek(k, l, y, Y, 0, deep, brick)
    cheek(k, r, y, Y, 0, deep, brick, -1)
    shelf(k, l, r, Y, 0, deep, 'plaster:#d9d5cb', -1)
    if (y) shelf(k, l, r, y, 0, deep, coping)
  }
  pane(k, l, r, foot, 0, 0, burnt)
  pane(k, l, r, mid, sills[2], 0, brick)
  pane(k, l, r, head, top, 0, brick)
  // Double doors under a steel canopy, then stairs behind a black grid.
  sash(k, centre, 0.02, 2 * slot, 2.55, deep, { ...panes, cols: 4, rows: 3 })
  sash(k, centre, 2.6, 2 * slot, mid - 2.6, deep, { ...panes, cols: 5, rows: 5 })
  sash(k, centre, sills[2] + 0.02, 2 * slot, tall, deep, { ...panes, cols: 5, rows: 3 })
  k.box(centre, 2.68, 0.1, 2.34, 0.1, 1.9, steel)
  k.box(centre, 2.68, 1.06, 2.42, 0.14, 0.05, '#efefec')
  for (const [y, Y] of [
    [2.7, mid],
    [sills[2], head],
  ])
    k.rod(centre + 0.35, y, -0.2, centre + 0.35, Y, -0.2, 0.035, '#e6e7e4', 8)
  k.rod(centre + 0.09, 0.85, deep + 0.14, centre + 0.09, 1.35, deep + 0.14, 0.018, steel, 6)
  k.sign(l - 0.17, 2, 0.02, 0.3, 0.32, name, 'transparent', '#f2f0ea', 0, { border: false, height: 0.95 })
}

/** Regular windows on the two sides that face away from the court. */
function outerFace(k: Kit, w: number, seed: number) {
  const n = 8,
    bay = w / n
  const small = (i: number, storey: number) => (i * 3 + storey + seed) % 7 === 0
  const holes = sills.flatMap((y, storey) =>
    Array.from({ length: n }, (_, i): Hole => {
      const x = (i + 0.5) * bay
      return small(i, storey)
        ? { x, w: 0.45, y: y + 0.75, h: 0.45, deep: 0.2, back: black }
        : { x, w: 1.5, y, h: tall, deep: 0.14 }
    })
  )
  pierced(k, [0, w], [foot, top], brick, holes)
  for (const { x, w: size, y, back } of holes) if (!back) sash(k, x, y, size, tall, -0.14, panes)
  for (const y of [2.8, 5.4]) k.box(w / 2, y, 0.004, w, 0.075, 0.02, burnt)
}

function endWall(k: Kit, w: number, slits: Vec2[]) {
  const holes = slits.flatMap(([x, storey]): Hole[] => [
    { x, w: 0.5, y: sills[storey] - 0.1, h: 1.9, deep: 0.25, back: black },
  ])
  pierced(k, [0, w], [foot, top], brick, holes)
}

// Plan in metres along the south-east face (u) and out from it (v).
const plan: Vec2[] = [
  [0, 0],
  [30.92, 0],
  [30.87, -11.45],
  [13.51, -11.39],
  [13.99, -11.77],
  [12.25, -14.35],
  [11.77, -13.98],
  [11.72, -31.11],
  [-0.01, -31.14],
]

/** Main entrance across the inner corner, under two storeys of wide windows. */
function corner(k: Kit) {
  on(k, plan[3], plan[4], (w) => pane(k, 0, w, foot, top, 0, brick))
  on(k, plan[5], plan[6], (w) => pane(k, 0, w, foot, top, 0, brick))
  on(k, plan[4], plan[5], (w) => {
    const x = w / 2
    const windows = [sills[1], sills[2]].map((y): Hole => ({ x, w: 2.5, y, h: tall, deep: 0.14 }))
    pierced(k, [0, w], [foot, top], brick, [...windows, { x, w: 2.2, y: 0, h: 2.35, deep: 0.8 }])
    for (const { y } of windows) sash(k, x, y, 2.5, tall, -0.14, { ...panes, cols: 3 })
    sash(k, x, 0.02, 2.2, 2.33, -0.8, { ...panes, cols: 3, rows: 3 })
    k.sign(x, 2.9, 0.02, 2.3, 0.28, 'WILSON COURT', 'transparent', '#f2f0ea', 0, {
      border: false,
      height: 0.8,
      tracking: 0.08,
    })
  })
}

const model: BuildingDetail = {
  id: 'w100307858',
  name: 'Wilson Court, Fitzwilliam College',
  view: [-797, -1166, -794, -1141, 4],
  wall: brick,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 9) return false
    k.at(-789, 0, -1123.2, 1.07532, () => {
      on(k, plan[0], plan[1], (w) => outerFace(k, w, 2))
      on(k, plan[1], plan[2], (w) =>
        endWall(k, w, [
          [3.4, 1],
          [3.4, 2],
          [8.6, 0],
        ])
      )
      on(k, plan[2], plan[3], (w) => courtFace(k, w, 9.97, 'left', 'Y'))
      corner(k)
      on(k, plan[6], plan[7], (w) => courtFace(k, w, 6.93, 'right', 'X'))
      on(k, plan[7], plan[8], (w) =>
        endWall(k, w, [
          [8.2, 0],
          [8.2, 1],
          [8.2, 2],
        ])
      )
      on(k, plan[8], plan[0], (w) => outerFace(k, w, 4))
      level(k, plan, 8.2, 'matte:#6f6e6a')
      // Low metal roofs set back behind the parapet.
      hipped(k, [1.6, -9.8, 29.3, -1.6], [8.22, 9.65], roof)
      hipped(k, [1.6, -29.5, 10.1, -1.6], [8.22, 9.65], roof)
      // Brick on edge along the parapets that stand in one plane.
      for (const i of [0, 1, 3, 4, 5, 7, 8])
        on(k, plan[i], plan[(i + 1) % 9], (w) => k.box(w / 2, top, -0.13, w + 0.02, 0.09, 0.3, coping))
      for (const [i, c] of [
        [2, 9.97],
        [6, 6.93],
      ])
        on(k, plan[i], plan[i + 1], (w) => {
          k.box(c, top, -0.3, 2 * edges[2], 0.09, 0.62, coping)
          k.box(w / 2, top, set - 0.13, w, 0.09, 0.3, coping)
        })
    })
    return true
  },
}
export default model
