import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { coat, dim, panel, shaded, sheet } from '../regional/homeFinish'
import { casement, type Hole } from '../regional/homeFronts'
import { hallWall } from '../regional/vineryPlan'
import { hole, onSite, tiled, verge, wall, type Site } from '../regional/vineryWalls'
import type { BuildingDetail } from './types'

// Christadelphian Hall, 184 Vinery Road, a long brick room with its gable to
// the bend. The front comes from the photograph on the ecclesia’s own site,
// date unknown, uploaded in May 2020. It shows the brick, the white surround,
// both notice boards, the rendered wall between two piers and the iron gate:
// https://cambridgechristadelphians.org/wp-content/uploads/2020/05/cambridge-ecclesia.jpg
// Eaves, ridge and plan follow the 2022 survey. Nothing above the door head,
// on the sides or at the back is photographed, so those parts are estimates.
const brick = coat('brick:#735245'),
  render = '#dddcd6'
const white = '#e4e6e1',
  coping = '#77756d',
  cover = 'slate:#6b6a68',
  iron = '#1e1f20',
  fascia = '#d9d8d0'
const eaves = 3.15,
  ridge = 5.65
/** Centre and width of the doorway. It lies a little right of the middle. */
const door = 5.15,
  opening = 1.45,
  jamb = 0.52,
  head = 2.62

function notices(k: Kit) {
  // White frames on the brick. Only the heading can be read in the photograph.
  const board = (x: number, w: number, tint: string) => {
    k.box(x, 1.62, 0.025, w, 1.06, 0.05, '#cfd4d3')
    k.box(x, 1.62, 0.04, w - 0.07, 0.99, 0.04, tint)
  }
  board(7.45, 1.5, '#1b5a94')
  k.sign(7.45, 1.95, 0.063, 1.36, 0.16, 'CHRISTADELPHIAN MEETINGS', 'transparent', '#eef2f2', 0, {
    border: false,
    font: 'Arial,sans-serif',
    height: 0.62,
    weight: 800,
    pixelsPerMetre: 420,
  })
  board(2.75, 1.5, '#1c4d72')
  k.box(2.88, 1.68, 0.062, 0.98, 0.62, 0.02, '#c9d0d0')
  k.box(2.88, 1.68, 0.074, 0.88, 0.52, 0.01, '#e8edec')
}

function entrance(k: Kit, floor: number) {
  for (const s of [-1, 1])
    k.box(
      door + s * (opening / 2 + jamb / 2),
      (head + 0.42 + floor) / 2 - 0.05,
      0.03,
      jamb,
      head + 0.52,
      0.12,
      white
    )
  k.box(door, head + 0.21, 0.03, opening + 0.02, 0.42, 0.12, white)
  k.box(door, head + 0.45, 0.07, opening + 2 * jamb + 0.16, 0.09, 0.26, '#d3d5d0')
  // Inner doors with a light above, at the back of the porch.
  const z = -0.92
  const w = opening
  sheet(k, door - w / 2, door + w / 2, floor, head, z, '#2b2825')
  k.box(door, 2.13, z + 0.05, w, 0.07, 0.08, '#8b8c88')
  k.box(door, 2.37, z + 0.02, w - 0.12, 0.38, 0.03, 'glass:#2c333a')
  for (const s of [-1, 1]) {
    k.box(door + s * w * 0.245, floor + 1.05, z + 0.04, w * 0.47, 2.08, 0.05, '#4d3626')
    k.box(door + s * w * 0.245, floor + 1.38, z + 0.066, w * 0.29, 1.1, 0.02, 'glass:#2e363d')
    k.box(door + s * 0.07, floor + 1.05, z + 0.09, 0.03, 0.3, 0.05, 'metal:#b8a474')
  }
  k.box(door, floor - 0.04, -0.4, w, 0.1, 1.1, '#9d998f')
}

function frontWall(k: Kit) {
  const {
    z,
    wall: [from, to],
    piers,
    posts,
    pier,
    high,
  } = hallWall
  terrain(k, () => {
    k.box((from + to) / 2, high / 2 - 0.15, z, to - from, high + 0.3, 0.2, render)
    k.box((from + to) / 2, high + 0.03, z, to - from, 0.08, 0.29, coping)
    for (const x of piers) {
      k.box(x, 0.3, z, pier, 1.1, pier, brick.tint)
      k.box(x, 0.89, z, pier + 0.12, 0.09, pier + 0.12, coping)
    }
    // Iron gate on the right with its scrolls, a plain one on the left.
    const gate = (x0: number, x1: number, scrolls: boolean) => {
      const w = Math.abs(x1 - x0),
        x = (x0 + x1) / 2
      k.box(x1, 0.52, z, 0.06, 1.24, 0.06, iron)
      for (const y of [0.12, 0.72, 1.02]) k.box(x, y, z, w - 0.02, 0.028, 0.02, iron)
      const n = Math.round(w / 0.11)
      for (let i = 1; i < n; i++) k.box(Math.min(x0, x1) + (i * w) / n, 0.58, z, 0.014, 0.94, 0.014, iron)
      if (!scrolls) return
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1]) {
          const cx = Math.min(x0, x1) + ((i + 0.5) * w) / 4 + s * 0.05
          for (let j = 0; j < 6; j++) {
            const t = (j / 6) * Math.PI * 1.6
            k.box(
              cx + s * 0.045 * Math.cos(t),
              0.4 + 0.11 * Math.sin(t),
              z,
              0.012,
              0.055,
              0.012,
              iron,
              0,
              0,
              s * t
            )
          }
        }
    }
    gate(piers[1] + pier / 2, posts[1], true)
    gate(piers[0] - pier / 2, posts[0], false)
  })
}

const model: BuildingDetail = {
  id: 'w133271223',
  name: 'Christadelphian Hall',
  view: [2382.6, 254.2, 2389.4, 249.2, 2.2],
  wall: brick.tint,
  roof: 'slate:#8d8a86',
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    onSite(k, site, 3, (s) => {
      const gable: Vec2[] = [
        [0, eaves],
        [s.w / 2, ridge - 0.03],
        [s.w, eaves],
      ]
      const floor = s.ground(door, 0.3)
      wall(
        k,
        s,
        [0, 0],
        [s.w, 0],
        { top: gable, holes: [hole('recess', door, opening, floor, head, 0.95)], paint: brick },
        () => {
          entrance(k, floor)
          notices(k)
        }
      )
      wall(
        k,
        s,
        [s.w, -s.d],
        [0, -s.d],
        { top: gable, holes: [hole('door', 6.4, 0.95, 0, 2.1)], paint: brick },
        () => {
          k.box(6.4, 1.04, -0.05, 0.93, 2.1, 0.05, '#48525a')
        }
      )
      const sides = (): Hole[] =>
        Array.from({ length: 5 }, (_, i) => ({ ...hole('window', 2.4 + i * 4.2, 1.5, 1.25, 2.55), lights: 2 }))
      for (const [p, q] of [
        [
          [0, -s.d],
          [0, 0],
        ],
        [
          [s.w, 0],
          [s.w, -s.d],
        ],
      ] as [Vec2, Vec2][]) {
        const holes = sides()
        wall(k, s, p, q, { top: eaves, holes, paint: brick }, () => {
          for (const [i, h] of holes.entries()) {
            casement(k, h.x, h.low, h.w, h.top - h.low, -0.09, 2, 'top', white, i + p[0])
            k.box(h.x, h.low - 0.03, 0.02, h.w + 0.12, 0.07, 0.24, '#a9a69c')
            panel(
              k,
              h.x - h.w / 2 - 0.1,
              h.x + h.w / 2 + 0.1,
              h.top,
              h.top + 0.21,
              0.012,
              shaded(brick, 0.85),
              i
            )
          }
        })
      }
      cap(k, s)
      if (k.scope === 'building') return
      terrain(k, () =>
        k.convexGround(
          [
            [-0.3, 0],
            [-0.3, hallWall.z + 0.95],
            [s.w + 1, hallWall.z + 0.95],
            [s.w + 1, 0],
          ],
          0.012,
          'pavement:#bcb7ac'
        )
      )
      frontWall(k)
    })
    return true
  },
}
export default model

function cap(k: Kit, s: Site) {
  const mid = s.w / 2,
    out = 0.22,
    pitch = (ridge - eaves) / mid
  const [near, far] = [0.14, -s.d - 0.14]
  const low = eaves - out * pitch
  tiled(
    k,
    [
      [-out, low, far],
      [-out, low, near],
      [mid, ridge, near],
      [mid, ridge, far],
    ],
    cover
  )
  tiled(
    k,
    [
      [s.w + out, low, near],
      [s.w + out, low, far],
      [mid, ridge, far],
      [mid, ridge, near],
    ],
    cover
  )
  k.rod(mid, ridge + 0.01, near, mid, ridge + 0.01, far, 0.1, '#5a5856', 7)
  for (const x of [-out, s.w + out]) {
    const side = Math.sign(x)
    k.box(x - side * 0.02, low - 0.08, (near + far) / 2, 0.03, 0.15, near - far, fascia)
    k.box(x + side * 0.05, low - 0.02, (near + far) / 2, 0.1, 0.08, near - far, dim(fascia, 0.35))
    k.box(x - side * (out / 2), low - 0.14, (near + far) / 2, out, 0.02, near - far, '#a5a298')
  }
  for (const z of [near - 0.02, far + 0.02])
    k.at(0, 0, z, 0, () => {
      verge(k, [-out, low], [mid, ridge], 0, fascia)
      verge(k, [mid, ridge], [s.w + out, low], 0, fascia)
    })
}
