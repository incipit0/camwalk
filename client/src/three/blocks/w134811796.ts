import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { block, curve, face, glazing, onSide, punched, rect, ring, type Opening } from '../regional/judgeParts'
import { sheet, threshold, walls, type P3 } from '../regional/placeParts'
import { length, yawOf } from '../streetPlan'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Former furniture warehouse of 1888 to 1895, a Building of Local Interest, and the broad shed beside
// it, now dance studios. They traded as Bodywork Company until its site moved to the new name, seen in
// 2026 at https://www.glissonroadstudios.com/. A photograph in the New Town and Glisson Road Conservation Area Appraisal of
// 2012 shows the gable front: pale gault, red corners, courses and arches, small iron panes, two white
// hoist doors, the jib, the blank panel and the black door. The Environment Agency 1 m height survey
// of 11 December 2019 gives the eaves, both ridges and the slopes. The photograph shows no more of the
// shed than its dark brick at the corner, so its front, the back and both sides are estimates.
const gault = 'stock:#ece3cc',
  old = 'stock:#b9ad93',
  red = 'brick:#8f5545',
  slate = 'slate:#7d8389',
  sheeting = 'metal:#7c8285'
const white = '#e8e6df',
  iron = '#4c5254',
  stone = '#8d8a83',
  black = '#1f2224',
  glass = 'glass:#4a565e'
const eaves = 9,
  ridge = 11.7,
  wide = 10.2,
  deep = 18.4
const low = 5,
  high = 9.5

/** Red ring round an arch and its jambs, a little proud of the wall. */
function arch(k: Kit, x: number, half: number, spring: number) {
  k.at(0, 0, 0.03, 0, () => ring(k, x, spring, 0, half + 0.02, half + 0.42, red, 12, Math.PI))
}
/** Iron window with small panes behind an arched opening. */
function panes(k: Kit, x: number, w: number, sill: number, top: number) {
  const z = -0.17,
    spring = top - w / 2
  rect(k, x - w / 2, x + w / 2, sill, spring, z, glass)
  const head = curve(x, spring, w / 2, w / 2, 8)
  face(
    k,
    [...head].reverse().map(([u, v]): P3 => [u, v, z]),
    glass
  )
  for (let i = 1; i < 4; i++) {
    const u = x - w / 2 + (w * i) / 4,
      up = Math.sqrt((w / 2) ** 2 - (u - x) ** 2)
    rect(k, u - 0.02, u + 0.02, sill, spring + up, z + 0.02, iron)
  }
  const rows = Math.round((top - sill) / 0.36)
  for (let i = 1; i < rows; i++) {
    const v = sill + ((top - sill) * i) / rows,
      half = v > spring ? Math.sqrt(Math.max(0, (w / 2) ** 2 - (v - spring) ** 2)) : w / 2
    rect(k, x - half, x + half, v - 0.02, v + 0.02, z + 0.024, iron)
  }
  block(k, [x - w / 2 - 0.12, x + w / 2 + 0.12], [sill - 0.12, sill], [-0.17, 0.1], stone, 'fltru')
}
/** White boarded hoist doors. */
function hoist(k: Kit, x: number, w: number, sill: number, top: number) {
  const z = -0.12,
    spring = top - w / 2
  const head = curve(x, spring, w / 2, w / 2, 8)
  face(
    k,
    [[x - w / 2, sill, z], [x + w / 2, sill, z], ...[...head].reverse().map(([u, v]): P3 => [u, v, z])],
    white
  )
  for (let i = 1; i < 6; i++) {
    const u = x - w / 2 + (w * i) / 6,
      up = Math.sqrt((w / 2) ** 2 - (u - x) ** 2)
    rect(k, u - (i === 3 ? 0.02 : 0.008), u + (i === 3 ? 0.02 : 0.008), sill, spring + up, z + 0.01, '#8b8a84')
  }
  block(k, [x - w / 2 - 0.2, x + w / 2 + 0.2], [sill - 0.14, sill], [-0.12, 0.2], stone, 'fltru')
}
/** The gable front to Glisson Road. */
function front(k: Kit, foot: number) {
  const cols: [number, number, Opening[]][] = [
    [
      1.95,
      1.3,
      [
        { y: 4.25, w: 1.3, h: 1.85, rise: 0.65, steps: 8 },
        { y: 6.95, w: 1.3, h: 1.85, rise: 0.65, steps: 8 },
      ],
    ],
    [
      4.95,
      1.2,
      [
        { y: 3.9, w: 1.2, h: 2.4, rise: 0.6, steps: 8 },
        { y: 6.65, w: 1.2, h: 2.4, rise: 0.6, steps: 8 },
      ],
    ],
    [
      8.05,
      1.35,
      [
        { y: 4.25, w: 1.35, h: 1.9, rise: 0.67, steps: 8 },
        { y: 6.95, w: 1.35, h: 1.9, rise: 0.67, steps: 8 },
      ],
    ],
  ]
  const top = 9.08
  const edges = [0, 3.45, 6.5, wide]
  cols.forEach(([x, , holes], i) => punched(k, [edges[i], edges[i + 1]], [foot, top], 0, x, holes, gault, 0.18))
  // The gable above, whose slopes start just below the top of the arches.
  const slope = (ridge - eaves) / (wide / 2),
    in0 = (top - eaves) / slope
  face(
    k,
    [
      [in0, top, 0],
      [wide - in0, top, 0],
      [wide / 2, ridge, 0],
    ],
    gault
  )
  for (const [x, w, [a, b]] of cols)
    for (const { y, h } of [a, b]) {
      if (w === 1.2) hoist(k, x, w, y, y + h)
      else panes(k, x, w, y, y + h)
      arch(k, x, w / 2, y + h - w / 2)
    }
  // Red courses between the openings, at the springing and at the sills.
  for (const [spring, sill] of [
    [5.45, 4.45],
    [8.15, 7.15],
  ]) {
    const gaps: [number, number, number][] = [
      [0.55, cols[0][0], cols[0][1]],
      [cols[0][0], cols[1][0], 0],
      [cols[1][0], cols[2][0], 0],
      [cols[2][0], wide - 0.55, 0],
    ]
    gaps.forEach(([a, b], n) => {
      const l = n ? a + cols[n - 1][1] / 2 : a,
        r = n < 3 ? b - cols[n][1] / 2 : b
      rect(k, n ? l + 0.42 : l, n < 3 ? r - 0.42 : r, spring - 0.09, spring + 0.09, 0.012, red)
      rect(k, n ? l + 0.02 : l, n < 3 ? r - 0.02 : r, sill - 0.08, sill + 0.08, 0.012, red)
    })
  }
  // Toothed red corners.
  for (let y = foot, i = 0; y < 8.7; y += 0.34, i++) {
    const w = i % 2 ? 0.62 : 0.46
    rect(k, 0, w, y, Math.min(y + 0.34, 8.75), 0.014, red)
    rect(k, wide - w, wide, y, Math.min(y + 0.34, 8.75), 0.014, red)
  }
  // Cogged red course and stone verge below the slates.
  const turn = Math.atan(slope),
    long = Math.hypot(wide / 2, ridge - eaves)
  for (const s of [-1, 1]) {
    const x = wide / 2 + (s * wide) / 4,
      y = (ridge + eaves) / 2
    k.box(x, y - 0.24, 0.04, long, 0.16, 0.1, red, 0, 0, -s * turn)
    k.box(x, y - 0.06, 0.09, long + 0.12, 0.16, 0.24, '#57524c', 0, 0, -s * turn)
    for (let i = 1; i < 15; i++) {
      const t = i / 15
      k.box(
        wide / 2 + s * (wide / 2) * t,
        ridge - (ridge - eaves) * t - 0.36,
        0.04,
        0.12,
        0.1,
        0.09,
        red,
        0,
        0,
        -s * turn
      )
    }
  }
  // Blank panel, the vent above it and the louvres of the ground floor.
  rect(k, 2.85, 7.05, 9.55, 10.3, 0.014, red)
  rect(k, 2.98, 6.92, 9.67, 10.18, 0.02, 'plaster:#d9ccb4')
  rect(k, wide / 2 - 0.12, wide / 2 + 0.12, 10.85, 11.1, 0.012, black)
  for (const x of [4.55, 6.15]) {
    block(k, [x - 0.32, x + 0.32], [2.75, 3.4], [0, 0.05], '#c9c7bf')
    for (let i = 0; i < 6; i++)
      rect(k, x - 0.27, x + 0.27, 2.82 + i * 0.095, 2.86 + i * 0.095, 0.055, '#8e8f8a')
  }
  // Jib beside the upper hoist.
  k.box(6.35, 8.35, 0.12, 0.14, 1.9, 0.2, '#6e675a')
  k.rod(6.35, 9.1, 0.2, 5.25, 9.15, 0.75, 0.05, '#6e675a', 6)
  k.rod(6.35, 7.6, 0.2, 5.6, 9.1, 0.6, 0.03, '#6e675a', 5)
  k.box(6.35, 6.95, 0.2, 0.34, 0.3, 0.3, '#5d574c')
}

const model: BuildingDetail = {
  id: 'w134811796',
  name: 'Glisson Road Studios',
  aliases: [
    'Bodywork Dance Studios',
    'Bodywork Company',
    'Glisson Road warehouse',
    'Former furniture warehouse, Glisson Road',
  ],
  view: [962.5, 727.5, 952.5, 716, 5],
  wall: gault,
  roof: slate,
  eaves,
  mass(k, site) {
    const p = site.points
    if (p.length !== 8) return false
    const [a, b, c, d, e, f, g, h] = p
    if (!near(a, 947.2, 728.9) || !near(d, 972.1, 709.3)) return false
    walls(k, site, eaves, (side, foot) => {
      const l = -side.w / 2,
        r = side.w / 2
      const edge = p.indexOf(side.a)
      if (edge === 0) {
        k.at(l, 0, 0, 0, () => front(k, foot))
        // Black door at the left with its red lintel.
        const step = threshold(k, site, side, l + 1.35)
        block(k, [l + 0.85, l + 1.85], [step, step + 2.35], [0, 0.03], black, 'flr')
        rect(k, l + 0.75, l + 1.95, step + 2.35, step + 2.62, 0.032, red)
      } else if (edge === 6) {
        // Plain gable at the back.
        face(
          k,
          [
            [l, foot, 0],
            [r, foot, 0],
            [r, eaves, 0],
            [0, ridge, 0],
            [l, eaves, 0],
          ],
          old
        )
      } else if (edge === 7) {
        const n = 5,
          bay = side.w / n
        for (let i = 0; i < n; i++)
          punched(
            k,
            [l + i * bay, l + (i + 1) * bay],
            [foot, eaves],
            0,
            l + (i + 0.5) * bay,
            [
              { y: 4.1, w: 1.1, h: 1.7, rise: 0.2 },
              { y: 6.7, w: 1.1, h: 1.7, rise: 0.2 },
            ],
            old
          )
        for (let i = 0; i < n; i++)
          for (const y of [4.1, 6.7])
            glazing(
              k,
              [l + (i + 0.5) * bay - 0.55, l + (i + 0.5) * bay + 0.55],
              [y, y + 1.7],
              -0.155,
              iron,
              glass,
              {
                posts: [0.33, 0.66],
                rails: [0.25, 0.5, 0.75],
                edge: 0.04,
                bar: 0.03,
              }
            )
      } else if (edge === 2) {
        // Front of the shed: dark brick with a gable and a row of windows.
        face(
          k,
          [
            [l, foot, 0],
            [r, foot, 0],
            [r, low, 0],
            [0, high, 0],
            [l, low, 0],
          ],
          old
        )
        const step = threshold(k, site, side, 0)
        block(k, [-1.7, 1.7], [step, step + 2.7], [0, 0.04], '#2c3a44', 'flr')
        for (const s of [-1, 1]) {
          rect(k, s * 0.8 - 0.7, s * 0.8 + 0.7, step + 0.9, step + 2.55, 0.05, glass)
          rect(k, s * 0.8 - 0.03, s * 0.8 + 0.03, step + 0.9, step + 2.55, 0.06, '#2c3a44')
        }
        block(k, [-1.9, 1.9], [step + 2.7, step + 2.95], [0, 0.08], '#cfc7b6', 'flru')
        for (const x of [-8.3, -5.6, 5.6, 8.3].filter((x) => Math.abs(x) < r - 1)) {
          block(k, [x - 0.85, x + 0.85], [1.7, 3.3], [0, 0.03], '#dcd9cf', 'flrt')
          glazing(k, [x - 0.82, x + 0.82], [1.75, 3.25], 0.034, iron, glass, {
            posts: [0.33, 0.66],
            rails: [0.5],
          })
          rect(k, x - 1, x + 1, 3.3, 3.55, 0.012, red)
        }
        rect(k, l, r, 4.35, 4.5, 0.012, red)
      } else if (edge === 4) {
        const at = (x: number) => low + (high - low) * (1 - Math.abs(x) / r)
        face(
          k,
          [
            [l, foot, 0],
            [r, foot, 0],
            [r, at(r), 0],
            [0, high, 0],
            [l, at(l), 0],
          ],
          old
        )
      } else rect(k, l, r, foot, low, 0, old)
    })
    // The side of the warehouse above the shed, with two windows near the front.
    const q = (from: Vec2, to: Vec2, t: number): Vec2 => [
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t,
    ]
    k.at(b[0], 0, b[1], yawOf(b, g), () => {
      const n = 4,
        bay = deep / n
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * bay
        punched(
          k,
          [i * bay, (i + 1) * bay],
          [low - 0.1, eaves],
          0,
          x,
          [{ y: 6.7, w: 1.1, h: 1.7, rise: 0.2 }],
          old
        )
        glazing(k, [x - 0.55, x + 0.55], [6.7, 8.4], -0.155, iron, glass, {
          posts: [0.33, 0.66],
          rails: [0.25, 0.5, 0.75],
          edge: 0.04,
          bar: 0.03,
        })
      }
    })
    // Slates, then the sheeting over the shed.
    const ends: [Vec2, Vec2] = [q(a, b, 0.5), q(h, g, 0.5)]
    const up = ([x, z]: Vec2, y: number): P3 => [x, y, z]
    const out = (m: Vec2, n: Vec2, by: number): Vec2 => {
      const t = by / length(m, n)
      return [m[0] + (m[0] - n[0]) * t, m[1] + (m[1] - n[1]) * t]
    }
    const drop = (0.25 * (ridge - eaves)) / (wide / 2)
    sheet(
      k,
      [
        up(out(h, g, 0.25), eaves - drop),
        up(out(a, b, 0.25), eaves - drop),
        up(ends[0], ridge),
        up(ends[1], ridge),
      ],
      slate
    )
    sheet(
      k,
      [
        up(out(b, a, 0.25), eaves - drop),
        up(out(g, h, 0.25), eaves - drop),
        up(ends[1], ridge),
        up(ends[0], ridge),
      ],
      slate
    )
    const crown: [Vec2, Vec2] = [q(c, d, 0.5), q(f, e, 0.5)]
    sheet(k, [up(f, low), up(c, low), up(crown[0], high), up(crown[1], high)], sheeting)
    sheet(k, [up(d, low), up(e, low), up(crown[1], high), up(crown[0], high)], sheeting)
    onSide(k, c, d, (w) => {
      const turn = Math.atan((high - low) / (w / 2)),
        long = Math.hypot(w / 2, high - low)
      for (const s of [-1, 1])
        k.box(w / 2 + (s * w) / 4, (high + low) / 2 - 0.08, 0.05, long, 0.22, 0.16, '#5a5f61', 0, 0, -s * turn)
    })
    return true
  },
  facade: () => true,
}
export default model
