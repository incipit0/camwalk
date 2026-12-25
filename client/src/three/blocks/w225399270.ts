import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, threshold, walls, type P3 } from '../regional/placeParts'
import { along } from '../regional/places/plans/brookgate'
import { courses, deck, glaze, inside, pane, pierced } from '../regional/stationOffices'
import { length, yawOf } from '../streetPlan'
import { spray } from './planting'
import { plainSash, sashWindow } from './sashWindow'
import type { BuildingDetail } from './types'

// The Earl of Derby, a public house of the late 19th century.
// Front and south side, May 2021, with the grey ground floor:
// https://www.geograph.org.uk/photo/6855779
// North side, July 2023: https://www.geograph.org.uk/photo/7845229
// South side, March 2023: https://www.geograph.org.uk/photo/7646205
// Eaves and ridges: Environment Agency 1 m lidar, December 2019. The map draws
// the low strip on the north side and the two-storey house as one outline. The
// width of that strip, the rear and the annexe openings are estimated.
type Span = [number, number]
const brick = 'stock:#d2c8ad',
  annexe = 'stock:#ddd3bb',
  render = 'matte:#c8cbce',
  groove = 'matte:#989da0',
  dark = 'matte:#34383b',
  slate = 'slate:#8b8582',
  green = '#22372d',
  cream = '#e9e2c8',
  white = '#eceae3',
  lead = 'metal:#8d9397'
const eaves = 5.8,
  ridge = 8.2

/** Hipped roof over four walls. The slopes stop `run` metres in, at a small lead flat. */
function hipped(k: Kit, ring: Vec2[], low: number, high: number, run: number) {
  const over = 0.45,
    drop = low - ((high - low) / run) * over,
    foot = inside(ring, -over),
    top = inside(ring, run),
    up = ([x, z]: Vec2, y: number): P3 => [x, y, z]
  ring.forEach((a, i) => {
    const j = (i + 1) % ring.length
    sheet(k, [up(foot[i], drop), up(foot[j], drop), up(top[j], high), up(top[i], high)], slate)
    sheet(
      k,
      [up(ring[j], drop - 0.03), up(foot[j], drop - 0.03), up(foot[i], drop - 0.03), up(a, drop - 0.03)],
      dark
    )
    k.rod(foot[i][0], drop + 0.03, foot[i][1], top[i][0], high + 0.03, top[i][1], 0.075, slate, 6)
    k.rod(top[i][0], high + 0.03, top[i][1], top[j][0], high + 0.03, top[j][1], 0.08, slate, 6)
    const w = length(foot[i], foot[j])
    k.at((foot[i][0] + foot[j][0]) / 2, drop, (foot[i][1] + foot[j][1]) / 2, yawOf(foot[i], foot[j]), () =>
      k.box(0, -0.02, 0.03, w + 0.1, 0.15, 0.12, dark)
    )
  })
  deck(k, top, high, lead)
}

const holesAt = (list: number[], wide: number) => list.map((x): Span => [x - wide / 2, x + wide / 2])
/** Upper wall with sashes and flat brick heads. */
function upper(k: Kit, whole: Span, [low, high]: Span, list: number[], tint = brick, wide = 1.05) {
  const holes = holesAt(list, wide),
    [sill, head] = [low + 0.28, low + 1.92]
  pierced(k, whole, [low, high], [sill, head], holes, 0.12, tint)
  for (const x of list) {
    sashWindow(k, x, (sill + head) / 2, -0.12, wide, head - sill, 3, white)
    k.box(x, sill - 0.03, 0.03, wide + 0.16, 0.09, 0.16, 'stone:#d5cbb9')
    pane(k, [x - wide / 2 - 0.1, x + wide / 2 + 0.1], [head, head + 0.24], 0.006, 'brick:#ab9270')
  }
}
/** Grey ground floor with grooves and a dark plinth. */
function rendered(k: Kit, [l, r]: Span, base: number, holes: Span[], [sill, head]: Span) {
  pierced(k, [l, r], [base, 3.12], [sill, head], holes, 0.12, render)
  courses(k, [l, r], [0.92, 1.35, 1.78, 2.21, 2.64], 0.02, groove, holes, [sill, head])
  k.box((l + r) / 2, (base + 0.5) / 2, 0.012, r - l, 0.5 - base, 0.05, dark)
}
const board = (k: Kit, x: number, y: number, w: number, h: number) => {
  k.box(x, y, 0.025, w, h, 0.05, 'enamel:' + cream)
  k.box(x, y, 0.035, w - 0.07, h - 0.07, 0.05, 'enamel:' + green)
}
const flowers = (k: Kit, x: number, y: number, w: number) => {
  k.box(x, y, 0.13, w, 0.17, 0.2, 'matte:#3a2f28')
  for (let i = 0; i < 3; i++)
    spray(k, x + (i - 1) * w * 0.31, y + 0.06, 0.15, 0.34, i % 2 ? '#c94a78' : '#d8786a')
}
function chimney(k: Kit, [x, z]: Vec2, yaw: number, [low, high]: Span, [w, d]: Span, pots: number) {
  k.at(x, 0, z, yaw, () => {
    k.box(0, (low + high) / 2, 0, w, high - low, d, brick)
    for (const [y, out] of [
      [high - 0.5, 0.1],
      [high - 0.34, 0.2],
      [high - 0.02, 0.1],
    ])
      k.box(0, y, 0, w + out, 0.14, d + out, 'stock:#a89d86')
    for (let i = 0; i < pots; i++)
      k.cyl((i - (pots - 1) / 2) * 0.33, high + 0.3, 0, 0.1, 0.13, 0.6, i % 3 ? '#c08a4e' : '#b5714a', 10)
  })
}

function front(k: Kit, w: number, base: number) {
  const windows = [-3.45, -0.35, 3.05],
    whole: Span = [-w / 2, w / 2]
  rendered(k, whole, base, holesAt(windows, 1.1), [0.62, 2.62])
  for (const x of windows) {
    sashWindow(k, x, 1.62, -0.12, 1.1, 2, 3, white)
    k.box(x, 0.58, 0.03, 1.26, 0.08, 0.16, 'stone:#d5cbb9')
  }
  k.box(0, 3.4, 0.03, w, 0.56, 0.1, dark)
  upper(k, whole, [3.68, eaves], windows)
  k.box(-0.3, 3.38, 0.1, 5.3, 0.52, 0.06, 'enamel:' + green)
  k.sign(-0.3, 3.38, 0.135, 5.1, 0.46, 'EARL OF DERBY', green, cream, 0, {
    font: 'Georgia,serif',
    weight: 700,
    height: 0.78,
    border: false,
    tracking: 0.06,
    raised: true,
  })
  for (const x of [-1.95, 1.35, 4.75]) board(k, x, 1.75, 0.85, 1.15)
  for (const x of windows) flowers(k, x, 3.78, 1.15)
  // Sign on its bracket, with a face to each direction of the road
  const x = w / 2 - 0.55
  k.box(x, 5.42, 0.5, 0.05, 0.05, 1, dark)
  k.rod(x, 4.98, 0.04, x, 5.4, 0.62, 0.018, dark, 6)
  k.box(x, 4.82, 0.6, 0.07, 1.1, 0.8, 'enamel:' + green)
  for (const s of [-1, 1]) {
    k.sign(x + s * 0.042, 5.05, 0.6, 0.7, 0.2, 'EARL OF', green, cream, (s * Math.PI) / 2, serif)
    k.sign(x + s * 0.042, 4.8, 0.6, 0.7, 0.2, 'DERBY', green, cream, (s * Math.PI) / 2, serif)
  }
}
const serif = { font: 'Georgia,serif', weight: 700, height: 0.62, border: false }

/** South wall. +X runs from the road to the rear. */
function side(k: Kit, w: number, base: number, foot: number) {
  const l = -w / 2,
    split = l + 3.5,
    window = l + 2.4
  rendered(k, [l, split], base, holesAt([window], 1.1), [0.62, 2.62])
  sashWindow(k, window, 1.62, -0.12, 1.1, 2, 3, white)
  k.box((l + split) / 2, 3.4, 0.03, split - l, 0.56, 0.1, dark)
  pane(k, [split, w / 2], [base, 3.68], 0, brick)
  upper(k, [l, w / 2], [3.68, eaves], [l + 2.4, l + 5.4, l + 8.6])
  board(k, l + 1, 4.8, 1.05, 0.75)
  k.cyl(l + 3.9, (base + eaves) / 2, 0.07, 0.05, 0.05, eaves - base, dark, 8)
  // Lean-to with a glass roof. The drive passes 95 cm in front of the wall.
  const [a, b, deep] = [split + 0.75, w / 2 - 0.35, 0.92],
    mid = (a + b) / 2,
    wide = b - a
  k.at(mid, foot, 0, 0, () => {
    k.box(0, 0.36, deep - 0.06, wide, 0.86, 0.12, 'paintedStock:#e6e7e6')
    pane(k, [-wide / 2, wide / 2], [0.78, 2.2], deep - 0.03, 'glass:#66757a')
    for (let i = 0; i <= 8; i++) k.box((i / 8 - 0.5) * wide, 1.5, deep - 0.02, 0.07, 1.46, 0.08, white)
    for (const y of [0.8, 1.78, 2.2]) k.box(0, y, deep - 0.02, wide + 0.06, 0.08, 0.1, white)
    // White door in the middle
    k.box(0.3, 1.02, deep, 0.92, 2.04, 0.08, white)
    pane(k, [-0.02, 0.62], [1.05, 1.9], deep + 0.045, 'glass:#5b6a70')
    const roof: P3[] = [
      [-wide / 2 - 0.08, 2.24, deep + 0.05],
      [wide / 2 + 0.08, 2.24, deep + 0.05],
      [wide / 2 + 0.08, 3.05, 0],
      [-wide / 2 - 0.08, 3.05, 0],
    ]
    sheet(k, roof, 'glass:#8b9a98')
    for (let i = 0; i <= 9; i++) {
      const x = (i / 9 - 0.5) * wide
      k.rod(x, 2.27, deep + 0.04, x, 3.07, 0.02, 0.018, lead, 4)
    }
    for (const s of [-1, 1])
      k.at((s * wide) / 2, 0, deep / 2, (s * Math.PI) / 2, () => {
        k.box(0, 0.36, -0.05, deep, 0.86, 0.1, 'paintedStock:#e6e7e6')
        const [p, q] = s > 0 ? [2.2, 3.03] : [3.03, 2.2]
        k.tri([-deep / 2, 0.78, 0], [deep / 2, 0.78, 0], [deep / 2, q, 0], 'glass:#66757a')
        k.tri([-deep / 2, 0.78, 0], [deep / 2, q, 0], [-deep / 2, p, 0], 'glass:#66757a')
      })
  })
}

/** Low strip along the north side, with the main door at the road. */
function strip(k: Kit, site: Feature, ring: Vec2[]) {
  walls(
    k,
    site,
    3.35,
    (wall, base, i) => {
      if (i === 1) return
      const { w } = wall,
        whole: Span = [-w / 2, w / 2]
      k.box(0, 3.4, -0.1, w + 0.06, 0.12, 0.34, i ? 'stone:#9d9484' : dark)
      if (!i) {
        rendered(k, whole, base, [], [1, 2])
        pane(k, whole, [3.12, 3.35], 0, dark)
        k.at(0.1, threshold(k, site, wall, 0.1), 0, 0, () => {
          for (const s of [-1, 1]) k.box(s * 0.68, 1.25, 0.08, 0.2, 2.5, 0.16, white)
          k.box(0, 2.62, 0.1, 1.72, 0.26, 0.2, white)
          k.box(0, 2.79, 0.12, 1.86, 0.08, 0.25, white)
          k.box(0, 1.24, 0.03, 1.16, 2.48, 0.06, '#d9d8d2')
          k.box(0, 1.04, 0.07, 0.94, 2.06, 0.05, white)
          pane(k, [-0.42, 0.42], [2.16, 2.44], 0.065, 'glass:#5b666c')
          for (const u of [-0.22, 0.22]) {
            k.box(u, 0.55, 0.1, 0.32, 0.72, 0.02, '#dcdad2')
            pane(k, [u - 0.16, u + 0.16], [1.12, 1.9], 0.1, 'glass:#5b666c')
          }
          k.box(0.38, 1.02, 0.12, 0.05, 0.12, 0.05, 'metal:#b9a368')
        })
        return
      }
      pane(k, whole, [base, 3.35], 0, brick)
      if (i !== 3) return
      const foot = threshold(k, site, wall, 0)
      k.at(0, foot, 0, 0, () => {
        k.box(-w / 2 + 2, 1.12, 0.02, 1.5, 2.24, 0.05, '#3b1d1b')
        for (let j = 0; j < 6; j++) k.box(-w / 2 + 1.4 + j * 0.24, 1.12, 0.06, 0.03, 2.2, 0.03, dark)
        glaze(k, [w / 2 - 6.7, w / 2 - 5], [1.35, 2.35], 0.02, {
          frame: white,
          glass: 'glass:#59676d',
          bars: [0.5],
          rails: [0.66],
        })
        k.box(w / 2 - 1.6, 1.05, 0.03, 1, 2.1, 0.06, white)
        for (const u of [-0.2, 0.2])
          for (const y of [0.98, 1.5])
            pane(k, [w / 2 - 1.6 + u - 0.17, w / 2 - 1.6 + u + 0.17], [y, y + 0.46], 0.065, 'glass:#5b666c')
      })
    },
    ring
  )
  deck(k, ring, 3.3, lead)
}

const model: BuildingDetail = {
  id: 'w225399270',
  name: 'Earl of Derby',
  view: [1118.6, 1323.4, 1131.5, 1317, 3.4],
  wall: brick,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 10) return false
    const [, b, c, d, e, f, g, h, i, j] = p
    const a = along(j, p[0])(2.4, 0),
      rear = along(i, b)(2.4, 0),
      house = [a, p[0], b, rear]
    walls(
      k,
      site,
      eaves,
      (wall, base, n) => {
        const { w } = wall
        if (!n) return front(k, w, base)
        if (n === 1) return side(k, w, base, threshold(k, site, wall, 2))
        if (n === 2) return pane(k, [-w / 2, w / 2], [3.3, eaves], 0, brick)
        upper(k, [-w / 2, w / 2], [3.3, eaves], [-w / 2 + 3.2, -w / 2 + 6.4, w / 2 - 1.3])
        plainSash(k, -w / 2 + 0.95, 4.35, 0.02, 0.6, 1.5)
        k.cyl(0.9, 4.6, 0.07, 0.05, 0.05, 2.4, dark, 8)
        k.box(w / 2 - 3.8, 4.55, 0.02, 1.5, 0.95, 0.04, '#dcdcd3')
      },
      house
    )
    strip(k, site, [j, a, rear, i])
    hipped(k, house, eaves, ridge, 4)
    const north = along(rear, a),
      n = length(rear, a)
    chimney(k, north(n - 4.6, -0.5), yawOf(rear, a), [4.9, 10.2], [1.05, 0.8], 2)
    const south = along(p[0], b)
    chimney(k, south(4.9, -4.6), yawOf(p[0], b), [7.4, 9.3], [1.5, 0.75], 4)

    // Flat link, then the lower range behind it
    walls(
      k,
      site,
      3.5,
      ({ w }, base, n) => {
        if (n > 2 && n !== 4) return
        pane(k, [-w / 2, w / 2], [base, 3.5], 0, brick)
        k.box(0, 3.5, -0.08, w + 0.04, 0.14, 0.26, dark)
        if (n !== 1) return
        // Awning over the bench tables
        for (const x of [-2.9, 2.9]) k.box(x, 1.2, 1.9, 0.1, 2.5, 0.1, 'matte:#5b3a26')
        sheet(
          k,
          [
            [-3.1, 2.42, 2.05],
            [3.1, 2.42, 2.05],
            [3.1, 2.95, 0.02],
            [-3.1, 2.95, 0.02],
          ],
          'matte:#702a26'
        )
        k.box(0, 2.36, 2.04, 6.2, 0.16, 0.03, 'matte:#7a2f2a')
        k.box(-1.5, 1.05, 0.03, 1, 2.1, 0.06, green)
        glaze(k, [0.4, 2.4], [0.95, 2.2], 0.02, { frame: white, glass: 'glass:#59676d', bars: [0.5] })
      },
      [b, c, d, e, h, i]
    )
    deck(k, [b, c, d, e, h, i], 3.46, lead)
    const back = [e, f, g, h]
    walls(
      k,
      site,
      5,
      ({ w }, base, n) => {
        const whole: Span = [-w / 2, w / 2]
        if (n === 3) return pane(k, whole, [3.4, 5], 0, annexe)
        pane(k, whole, [base, 5], 0, annexe)
        const count = n === 1 ? 2 : 4
        for (let j = 0; j < count; j++) {
          const x = ((j + 0.5) / count - 0.5) * (w - 1)
          for (const y of [0.95, 3.35]) {
            if (!n && y < 1 && j === 1) {
              k.box(x, 1.05, 0.03, 0.98, 2.1, 0.06, green)
              continue
            }
            glaze(k, [x - 0.55, x + 0.55], [y, y + 1.15], 0.015, {
              frame: white,
              glass: 'glass:#54626a',
              bars: [0.5],
            })
            k.box(x, y - 0.04, 0.04, 1.24, 0.08, 0.12, 'stone:#d5cbb9')
          }
        }
      },
      back
    )
    hipped(k, back, 5, 7, 4.1)
    if (k.scope !== 'district') return true
    benches(k, along(c, d))
    return true
  },
}
export default model

/** Two bench tables under the awning. */
function benches(k: Kit, at: (s: number, out: number) => Vec2) {
  const [a, b] = [at(0, 0), at(1, 0)]
  for (const s of [2.2, 5.6]) {
    const [x, z] = at(s, 1.05)
    k.at(x, 0.02, z, yawOf(a, b), () => {
      k.box(0, 0.72, 0, 1.7, 0.05, 0.62, 'matte:#6b4a33')
      for (const v of [-0.58, 0.58]) k.box(0, 0.43, v, 1.7, 0.05, 0.24, 'matte:#6b4a33')
      for (const u of [-0.62, 0.62]) {
        k.box(u, 0.38, 0, 0.07, 0.05, 1.3, 'matte:#5b3f2b')
        for (const v of [-0.3, 0.3]) k.box(u, 0.36, v, 0.07, 0.74, 0.07, 'matte:#5b3f2b')
      }
    })
  }
}
