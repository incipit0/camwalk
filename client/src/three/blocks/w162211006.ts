import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { deck, facing, felt, glassOf, light, masonry } from '../regional/carlyleParts'
import { coat, flat, panel, sheet } from '../regional/homeFinish'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Boarded studio range of Cambridge Artworks, on the south side of its yard.
//
// Seen: the end next to the gable, in the photograph named in w162211016.ts:
// weathered dark boards and a long row of narrow timber lights under a deep dark
// eave, over white blockwork with large glazed doors.
//
// Measured: this part at 5.8 m, 5.5 m deep, with a part of 4.5 m behind it and one of
// 2.6 m towards Green's Road, from the Environment Agency 1 m height survey flown on
// 11 December 2019. Sizes in the photograph are read by eye.
//
// Estimates: that the row of lights runs on to the far end, all walls towards the
// street and the south, and that the low part belongs to the studios.
const white = 'matte:#e4e4de',
  tar = 'matte:#3b342e',
  oak = 'matte:#57483c'
const block = coat('painted:#dedde0')
const [low, mid, top] = [2.6, 4.5, 5.75]

/** Lapped boards, no two neighbours quite alike. */
function boards(k: Kit, from: number, to: number, y: number, Y: number) {
  const n = Math.round((Y - y) / 0.19),
    each = (Y - y) / n
  for (let i = 0; i < n; i++)
    k.box(
      (from + to) / 2,
      y + (i + 0.5) * each,
      0.02,
      to - from,
      each,
      0.035,
      ['matte:#453d36', 'matte:#4f463d', 'matte:#3e3731'][(i * 5) % 3],
      0.09
    )
}

/** Narrow lights between posts, each group about 1.6 m wide. */
function lights(k: Kit, from: number, to: number, y: number, Y: number) {
  const groups = Math.max(1, Math.round((to - from) / 1.65)),
    each = (to - from) / groups
  sheet(k, from, to, y, Y, 0.012, oak)
  for (let i = 0; i < groups; i++) {
    const l = from + i * each
    k.box(l, (y + Y) / 2, 0.05, 0.12, Y - y + 0.1, 0.1, tar)
    for (let j = 0; j < 4; j++) {
      const w = (each - 0.16) / 4
      sheet(
        k,
        l + 0.08 + j * w + 0.025,
        l + 0.08 + (j + 1) * w - 0.025,
        y + 0.06,
        Y - 0.05,
        0.025,
        glassOf(i * 3 + j)
      )
    }
  }
  k.box(to, (y + Y) / 2, 0.05, 0.12, Y - y + 0.1, 0.1, tar)
  k.box((from + to) / 2, y - 0.03, 0.07, to - from, 0.08, 0.14, tar)
}

function front(k: Kit, w: number, base: number) {
  const start = 0.8,
    [l, r] = [2.6, 5.7]
  const foot = Math.max(0.02, base + 0.16)
  panel(k, 0, start, base, low, 0, block)
  masonry(k, [start, w], [base, 2.35], block, [
    {
      x: (l + r) / 2,
      y: foot,
      w: r - l,
      h: 2.2 - foot,
      fill(z) {
        sheet(k, l, r, foot, 2.2, z, white)
        for (let i = 0; i < 4; i++) {
          const x = l + 0.06 + (i * (r - l - 0.06)) / 4
          sheet(k, x + 0.03, x + 0.69, foot + 0.22, 2.1, z + 0.015, glassOf(i + 1))
        }
      },
    },
  ])
  boards(k, start, w, 2.35, 3.85)
  lights(k, start + 0.06, w - 0.1, 3.88, 5.35)
  k.box((start + w) / 2, 5.4, 0.03, w - start, 0.12, 0.08, tar)
}

const model: BuildingDetail = {
  id: 'w162211006',
  name: 'Cambridge Artworks studios',
  partOf: 'w162211016',
  view: [262.4, -1242.4, 256, -1237.65, 3.2],
  wall: 'matte:#57483c',
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 7) return false
    const level = foundationLevel(site)
    const wall = (i: number, paint: (w: number, base: number) => void) => {
      const [a, b] = [p[i], p[(i + 1) % 7]]
      const { base } = wallProfile(a, b, level, -0.12)
      facing(k, a, b, (w) => paint(w, base))
    }
    wall(4, (w, base) => front(k, w, base))
    // Low part towards the street.
    const small = (x: number, n: number) =>
      light(k, x, 1.05, 1.1, 1.05, { frame: white, sill: white, lights: 2, rail: 0, n })
    wall(3, (w, base) => masonry(k, [0, w], [base, low], block, [small(w / 2, 1)]))
    wall(2, (w, base) => {
      masonry(k, [0, w], [base, low], block, [small(1.4, 2), small(w - 1.4, 3)])
      k.box(w / 2, low, 0.05, w + 0.1, 0.2, 0.16, tar)
    })
    wall(1, (w, base) => masonry(k, [0, w], [base, low], block, []))
    wall(0, (w, base) => panel(k, 0, w, base, mid, 0, block))
    wall(6, (w, base) => masonry(k, [0, w], [base, mid], block, [small(1.6, 4), small(w - 1.6, 5)]))
    wall(5, (w, base) => panel(k, 0, w, base, mid, 0, block))

    // X runs west from the start of the boarded front and -Z runs south.
    k.at(p[4][0], 0, p[4][1], yawOf(p[4], p[5]), () => {
      const roof = (y: number, ...ring: Vec2[]) =>
        deck(
          k,
          ring.map(([x, v]): Vec2 => [x, -v]),
          y,
          felt
        )
      const [start, deep] = [0.8, 5.5]
      roof(low, [-3.4, 0.73], [0, 0], [start, 0], [start, 6.22], [-2.85, 6.2])
      roof(mid, [1.16, deep], [7.5, deep], [7.65, 8.75], [1.71, 9.06])
      k.at(start, 0, -deep, -Math.PI / 2, () => {
        boards(k, 0, deep, low, 3.85)
        lights(k, 1.6, deep - 0.6, 3.88, 5.35)
        panel(k, 0, 1.6, 3.85, 5.4, 0.01, flat(oak))
        panel(k, deep - 0.6, deep, 3.85, 5.4, 0.01, flat(oak))
      })
      k.at(7.5, 0, -deep, Math.PI, () => panel(k, 0, 7.5 - start, mid - 0.05, 5.5, 0, flat(oak)))
      // Flat roof with a deep dark edge.
      k.box((start + 7.3) / 2, top - 0.14, -deep / 2 + 0.12, 7.3 - start + 0.5, 0.28, deep + 0.6, felt)
      k.box((start + 7.3) / 2 - 0.02, top - 0.15, 0.45, 7.3 - start + 0.56, 0.34, 0.05, tar)
      k.box(start - 0.27, top - 0.15, -deep / 2 + 0.12, 0.05, 0.34, deep + 0.64, tar)
    })
    return true
  },
}
export default model
