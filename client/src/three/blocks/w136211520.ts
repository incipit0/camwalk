import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { pitch } from '../regional/groveJudgeParts'
import { block, onSide, punched, rect, sweep, type Opening } from '../regional/judgeParts'
import {
  bandAt,
  bay,
  break_,
  cornice,
  corniceFoot,
  doorBays,
  doorstep,
  end,
  frontDoor,
  gault,
  lead,
  parapet,
  sash,
  setBack,
  slate,
  steps,
  stone,
  street,
  streetFront,
  stucco,
  white,
} from '../regional/scroopeFront'
import { length, yawOf } from '../streetPlan'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Nos 1 to 5 Scroope Terrace, 1839 and 1864, Grade II. The Royal Cambridge
// Hotel holds the other houses of the row. Geograph 7780771, 7780770 and
// 7725422 (2023), 5649748 (2017), 4141896 (2014) and 709236 (2008) give the
// bays, joinery, balconies, porch and stacks. List entry 1392049 names the
// materials. The 1 m survey gives the plan of the roofs and wings and their
// heights above the street. Storey heights are scaled from the photographs.
// The windows and dormers at the back are estimates.
// https://britishlistedbuildings.co.uk/101049092
// https://www.geograph.org.uk/photo/7780771
// https://www.geograph.org.uk/photo/709236
const D = street,
  back = -12.4,
  outer = 47.5,
  porchBack = -3.9
const eaves = D + 11.35,
  ridge = { row: D + 14.2, north: D + 14.75 }

/** Rear wings: ends along the terrace, depth behind the front, then heights at the terrace and at the far end. */
const wings: [u: number, U: number, far: number, near: number, end: number, rows: number[]][] = [
  [0.15, 3.5, -17.95, 10.4, 10.4, [1.3, 4.6, 7.8]],
  [10, 14.7, -17.4, 7, 3.8, [1.3]],
  [17.1, 21.44, -17.7, 3.1, 3.1, [1.1]],
  [26, 30.1, -17.4, 10.1, 10.1, [1.3, 4.5, 7.6]],
  [36.85, 40.8, -17.7, 3, 3, [1.1]],
]

/** Sashes in the back wall and the wings, with a stone sill to each. */
function rearWall(
  k: Kit,
  x: number,
  X: number,
  y: number,
  Y: number,
  at: number[],
  rows: number[],
  seed: number
) {
  const n = at.length,
    w = (X - x) / Math.max(1, n)
  if (!n || !rows.length) return rect(k, x, X, y, Y, 0, gault)
  at.forEach((c, i) => {
    const openings = rows.map((sill): Opening => ({ y: sill, w: 1.04, h: 1.72 }))
    punched(k, [x + i * w, x + (i + 1) * w], [y, Y], 0, c, openings, gault, 0.12)
    rows.forEach((sill, j) => {
      sash(k, c, sill, 1.04, 1.72, -0.12, seed + i * 3 + j * 5)
      block(k, [c - 0.6, c + 0.6], [sill - 0.09, sill], [-0.1, 0.07], stone, 'ft')
    })
  })
}

function shell(k: Kit) {
  // North side of the terrace, over the porch
  k.at(end, 0, 0, Math.PI / 2, () => {
    const deep = -back
    rect(k, 0, deep, -0.3, parapet.north - 0.09, 0, gault)
    sweep(k, 0, deep, bandAt(D + 9.04, 0.16, 0.05), stucco, [1, 0])
    sweep(k, 0, deep, cornice(corniceFoot.north), stucco, [1, 0])
    block(k, [0, deep], [parapet.north - 0.09, parapet.north], [-0.36, 0.05], stone, 'flrtb')
    for (const x of [0.35, 7.4])
      k.cyl(x, (D + 5.1 + corniceFoot.north) / 2, 0.09, 0.05, 0.05, 6.7, '#23262a', 6)
  })
  // The party wall to the hotel, then the step where the northern houses come forward
  k.at(0, 0, back, -Math.PI / 2, () => {
    rect(k, 0, -back + setBack, -0.3, parapet.row, 0, gault)
    // Gable end of the slates, over the lower roof of the hotel
    const u = -6.5 - back
    k.tri([u - 3.24, parapet.row, 0], [u + 2.83, parapet.row, 0], [u, ridge.row, 0], gault)
  })
  k.at(break_, 0, setBack, -Math.PI / 2, () => {
    rect(k, 0, -setBack, -0.6, D + 4.72, 0, stucco)
    rect(k, 0, -setBack, D + 4.72, parapet.north - 0.09, 0, gault)
    rect(k, -0.4, 0, parapet.row - 0.1, parapet.north - 0.09, 0, gault)
  })
  // Back wall. Windows stay clear of the wings.
  k.at(end, 0, back, Math.PI, () => {
    for (let i = 14; i >= 0; i--) {
      const l = end - (i + 1) * bay,
        c = l + bay / 2,
        u = end - c
      const wing = wings.find(([a, b]) => u > a - 0.8 && u < b + 0.8),
        top = u > 41 ? 8 : (wing?.[3] ?? 0)
      const rows = [2.2, D + 5.6, D + 9.1].filter((y) => y > top + 0.2)
      rearWall(k, l, l + bay, -0.4, eaves, [c], rows, i * 4)
    }
    k.box(end / 2, eaves - 0.02, 0.1, end, 0.12, 0.16, '#34373a')
  })
}

function roofs(k: Kit) {
  const mid = -6.5,
    foot = back - 0.25
  for (const [part, x, X, hip] of [
    ['row', 0, break_, 0],
    ['north', break_, end - 0.36, 5.4],
  ] as const) {
    const top = ridge[part],
      front = part === 'row' ? setBack - 0.36 : -0.36,
      low = top - 0.53 * (front - mid)
    pitch(
      k,
      [
        [x, low, front],
        [X, low, front],
        [X - hip, top, mid],
        [x, top, mid],
      ],
      slate
    )
    pitch(
      k,
      [
        [x, eaves, foot],
        [X, eaves, foot],
        [X - hip, top, mid],
        [x, top, mid],
      ],
      slate
    )
    if (hip)
      pitch(
        k,
        [
          [X, low, front],
          [X, eaves, foot],
          [X - hip, top, mid],
        ],
        slate
      )
    k.rod(x, top + 0.03, mid, X - hip, top + 0.03, mid, 0.09, lead, 6)
  }
  // Gable of the higher northern roof above its neighbour
  k.at(break_, 0, foot, -Math.PI / 2, () => {
    const u = (z: number) => z - foot
    for (const [a, b, y, Y, q, Q] of [
      [u(foot), u(mid), eaves - 0.1, ridge.row - 0.1, eaves, ridge.north],
      [u(mid), u(-0.75), ridge.row - 0.1, D + 11, ridge.north, ridge.north - 0.53 * 5.75],
    ])
      quad(k, a, b, y, Y, q, Q)
  })
  // Dormers of the attics
  for (let i = 0; i < 5; i++) {
    const c = (3 * i + 1.5) * bay
    if (c > 38) continue
    k.at(c, 0, -11.1, Math.PI, () => {
      block(k, [-0.62, 0.62], [D + 11.7, D + 13.2], [-2.6, 0], lead, 'lrt')
      rect(k, -0.62, 0.62, D + 11.7, D + 13.2, 0, white)
      sash(k, 0, D + 11.98, 0.96, 1.08, 0.012, i)
    })
  }
  // Each party wall carries a front and a back stack.
  for (const i of [3, 6, 9, 12])
    for (const z of [-3.5, -9.2]) {
      const x = i * bay,
        top = D + (i > 8 ? 16.5 : 16.1),
        w = i > 8 ? 0.62 : 0.5
      block(k, [x - w, x + w], [D + 12, top], [z - 0.75, z + 0.75], gault, 'flrb')
      block(k, [x - w - 0.07, x + w + 0.07], [top - 0.4, top - 0.24], [z - 0.82, z + 0.82], gault, 'flrbtu')
      block(k, [x - w - 0.07, x + w + 0.07], [top - 0.08, top + 0.06], [z - 0.82, z + 0.82], gault, 'flrbtu')
      for (const v of [-0.45, 0, 0.45]) k.cyl(x, top + 0.28, z + v, 0.11, 0.14, 0.46, 'matte:#c2a878', 8)
    }
}
function quad(k: Kit, a: number, b: number, y: number, Y: number, q: number, Q: number) {
  k.tri([a, y, 0], [b, Y, 0], [b, Q, 0], gault)
  k.tri([a, y, 0], [b, Q, 0], [a, q, 0], gault)
}

function porch(k: Kit) {
  const top = D + 5.05,
    c = (end + outer) / 2,
    roof = D + 8.7
  punched(k, [end, outer], [-0.4, top], 0, c, [{ y: doorstep, w: 1.2, h: 2.9 }], stucco, 0.2)
  frontDoor(k, c, doorstep, -0.2, '#1d1f22')
  for (const s of [-1, 1])
    block(k, [c + s * 0.78 - 0.14, c + s * 0.78 + 0.14], [doorstep, D + 3.95], [0, 0.06], stucco, 'flr')
  sweep(k, end, outer, cornice(top - 0.62), stucco, [0, 1])
  k.at(outer, 0, 0, Math.PI / 2, () => {
    rect(k, 0, -porchBack, -0.4, top, 0, stucco)
    sweep(k, 0, -porchBack, cornice(top - 0.62), stucco, [1, 0])
    // The taller brick stub behind
    rect(k, -porchBack, 12.7, -0.4, roof, 0, gault)
    block(k, [-porchBack, 12.7], [roof, roof + 0.1], [-0.3, 0.05], stone, 'flrt')
    rect(k, 5.2, 6.1, D + 5.7, D + 6.35, 0.012, white)
    rect(k, 5.28, 6.02, D + 5.78, D + 6.27, 0.026, 'glass:#4a555e')
  })
  block(k, [end, outer], [top, roof], [porchBack - 0.3, porchBack], gault, 'f')
  block(k, [end, outer], [roof, roof + 0.1], [porchBack - 0.3, porchBack + 0.05], stone, 'flrt')
  k.at(outer, 0, -12.7, Math.PI, () => rect(k, 0, outer - end, -0.4, roof, 0, gault))
  pitch(
    k,
    [
      [end, top, 0],
      [outer, top, 0],
      [outer, top, porchBack],
      [end, top, porchBack],
    ],
    lead
  )
  pitch(
    k,
    [
      [end, roof, porchBack],
      [outer, roof, porchBack],
      [outer, roof, -12.7],
      [end, roof, -12.7],
    ],
    lead
  )
}

function rearWings(k: Kit) {
  wings.forEach(([u, U, far, high, low, rows], i) => {
    const deep = back - far,
      w = U - u,
      tall = high === low
    onSide(k, [U, far], [u, far], () =>
      rearWall(k, 0, w, -0.4, low, w > 4 ? [w * 0.27, w * 0.73] : [w / 2], rows, i * 6)
    )
    for (const [a, b, side] of [
      [[U, back], [U, far], 1],
      [[u, far], [u, back], -1],
    ] as [Vec2, Vec2, number][])
      onSide(k, a, b, () => {
        const h = side > 0 ? [high, low] : [low, high]
        k.tri([0, -0.4, 0], [deep, -0.4, 0], [deep, h[1], 0], gault)
        k.tri([0, -0.4, 0], [deep, h[1], 0], [0, h[0], 0], gault)
        if (tall)
          for (const sill of rows) {
            rect(k, deep / 2 - 0.6, deep / 2 + 0.6, sill - 0.08, sill, 0.05, stone)
            sash(k, deep / 2, sill, 1.04, 1.72, 0.012, i + Math.round(sill))
          }
      })
    const out = 0.12
    pitch(
      k,
      [
        [u - out, high, back],
        [U + out, high, back],
        [U + out, low, far - out],
        [u - out, low, far - out],
      ],
      tall ? lead : slate
    )
    if (!tall) return
    for (const [a, b] of [
      [
        [U, back],
        [U, far],
      ],
      [
        [U, far],
        [u, far],
      ],
      [
        [u, far],
        [u, back],
      ],
    ] as Vec2[][])
      onSide(k, a, b, (d) => block(k, [-out, d + out], [low - 0.02, low + 0.16], [-0.1, out], stone, 'flrtu'))
  })
}

const model: BuildingDetail = {
  id: 'w136211520',
  name: 'Scroope Terrace',
  aliases: ['Department of Architecture'],
  view: [304.5, 620.5, 285.6, 626.6, 6],
  wall: gault,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const i = site.points.findIndex((p) => near(p, 291.6, 649.6)),
      a = site.points[i],
      b = site.points[(i + 1) % site.points.length]
    if (i < 0 || Math.abs(length(a, b) - 47.64) > 0.5) return false
    // X runs north from the hotel and +Z faces the street.
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      streetFront(k)
      // White name plate beside the last window
      block(k, [44.04, 44.66], [D + 6.7, D + 7.12], [0, 0.03], white, 'flrtu')
      for (const [j, text] of ['SCROOPE', 'TERRACE'].entries())
        k.sign(44.35, D + 7.0 - j * 0.18, 0.036, 0.58, 0.17, text, '#f1eee6', '#26282b', 0, {
          height: 0.68,
          border: false,
        })
      shell(k)
      roofs(k)
      porch(k)
      rearWings(k)
      if (k.scope !== 'district') return
      const level = foundationLevel(site)
      for (const bays of doorBays) {
        const x = (bays + 0.5) * bay,
          wall = bays < 9 ? setBack : 0
        k.at(0, 0, wall, 0, () => steps(k, x, doorstep, bays === 3 ? 3.8 : 1.2, 0.85, level))
      }
      steps(k, (end + outer) / 2, doorstep, 1.1, 0.85, level)
    })
    return true
  },
}
export default model
