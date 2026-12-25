import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { railings } from '../hillsVillas'
import type { Place } from '../placePainters'
import { gardenWall, hedge, pave, shrub } from '../placeParts'
import { like } from '../unionRoadParts'
import { boat, clipped, eastWall, lowWall, on, posts, ramp, statue } from './plans/unionRoad'

// Forecourts of the Scott Polar Research Institute and of the chemical laboratories.
// Seen: hedge, iron gate, statue and front steps in https://www.geograph.org.uk/photo/4982798 of
// 13 June 2016 and 1960478 of 2010, the west court with its boat, tree, ramp and yellow lines in
// 8315105 of May 2026, the planes and the low wall in
// https://www.cambridge2000.com/cambridge2000/html/0004/P4090675.html of 9 April 2000 and the garden on
// Union Road in https://www.cambridge2000.com/cambridge2000/html/2018/P70114731m.html of 11 July 2018.
// Measured: trees from the Environment Agency 1 m height survey flown on 11 December 2019.
// Estimated: the paths across the lawns, the length of the hedge and the wall at the east side.
const iron = '#24272a',
  bronze = 'metal:#4a5650',
  flags = 'flags:#c2bba9',
  yellow = 'marking:#d8b13a'

/** Bronze youth with his arms spread wide, on a stone pedestal over two steps. */
function youth(k: Kit) {
  const [x, z] = statue
  terrain(k, () =>
    k.at(x, 0, z, yawOf(on(1, 0), on(0, 0)) + Math.PI, () => {
      k.box(0, 0.08, 0, 2, 0.36, 2, 'portland:#d2c4a0')
      k.box(0, 0.36, 0, 1.2, 0.24, 1.2, 'portland:#dccda8')
      k.box(0, 0.95, 0, 0.78, 1, 0.78, 'portland:#e2d4b0')
      k.box(0, 1.5, 0, 0.92, 0.14, 0.92, 'stone:#a9bba6')
      k.box(0, 1.76, 0, 0.56, 0.4, 0.56, bronze)
      for (const s of [-1, 1]) {
        k.rod(s * 0.09, 1.96, 0, s * 0.1, 2.42, 0.02, 0.06, bronze, 6)
        k.rod(s * 0.1, 2.42, 0.02, s * 0.09, 2.84, 0, 0.085, bronze, 6)
        k.rod(s * 0.18, 3.36, 0, s * 0.52, 3.38, 0.02, 0.05, bronze, 6)
        k.rod(s * 0.52, 3.38, 0.02, s * 0.9, 3.44, 0.06, 0.035, bronze, 6)
        k.ball(s * 0.93, 3.45, 0.07, 0.05, 0.04, 0.04, bronze)
      }
      k.ball(0, 2.88, 0, 0.17, 0.16, 0.13, bronze)
      k.ball(0, 3.2, 0, 0.2, 0.3, 0.14, bronze)
      k.ball(0, 3.62, -0.02, 0.095, 0.13, 0.11, bronze)
    })
  )
}

/** White open boat on two trestles, with a tan strake and a short mast. */
function whaler(k: Kit) {
  const [x, z] = boat
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, yawOf(on(1, 0), on(0, 0)), () => {
      const stations = [-2.7, -1.9, -0.7, 0.7, 1.9, 2.7].map((u, i) => {
        const wide = [0.04, 0.55, 0.85, 0.85, 0.55, 0.04][i],
          rise = [0.32, 0.12, 0, 0, 0.12, 0.32][i]
        return {
          u,
          rows: [
            [0, 0.45 + rise * 0.7],
            [wide * 0.75, 0.75 + rise],
            [wide, 1.3 + rise],
          ] as Vec2[],
        }
      })
      for (let i = 1; i < stations.length; i++)
        for (const s of [-1, 1])
          for (let j = 1; j < 3; j++) {
            const [a, b] = [stations[i - 1], stations[i]]
            const at = (o: typeof a, n: number): [number, number, number] => [
              o.u,
              o.rows[n][1],
              s * o.rows[n][0],
            ]
            const quad = [at(a, j - 1), at(b, j - 1), at(b, j), at(a, j)]
            if (s < 0) quad.reverse()
            k.tri(quad[0], quad[1], quad[2], 'enamel:#e9e8e1')
            k.tri(quad[0], quad[2], quad[3], 'enamel:#e9e8e1')
          }
      for (let i = 1; i < stations.length; i++) {
        const [a, b] = [stations[i - 1], stations[i]]
        for (const s of [-1, 1])
          k.rod(
            a.u,
            a.rows[2][1],
            s * a.rows[2][0],
            b.u,
            b.rows[2][1],
            s * b.rows[2][0],
            0.035,
            'matte:#9a6a3f',
            5
          )
      }
      k.box(0, 1.22, 0, 4, 0.04, 1.2, 'matte:#a58a64')
      for (const u of [-1.4, 1.4]) {
        k.box(u, 0.35, 0, 0.12, 0.7, 1, 'matte:#6d5a45')
        k.box(u, 0.05, 0, 0.3, 0.12, 1.2, 'matte:#6d5a45')
      }
      k.rod(0.9, 1.2, 0, 0.9, 5.2, 0, 0.045, 'matte:#d6d0bf', 6)
    })
  )
}

function gate(k: Kit) {
  for (const [x, z] of posts)
    terrain(k, () =>
      k.at(x, 0, z, yawOf(on(1, 0), on(0, 0)), () => {
        k.box(0, 0.75, 0, 0.5, 1.7, 0.5, iron)
        k.box(0, 0.16, 0, 0.6, 0.4, 0.6, iron)
        k.box(0, 1.64, 0, 0.62, 0.1, 0.62, iron)
        k.cyl(0, 1.78, 0, 0.05, 0.42, 0.18, iron, 4)
      })
    )
  railings(k, on(19.6, 7.4), on(19.5, 9.3), 1.35, { pitch: 0.12, posts: 1 })
  railings(k, on(17.4, 7.4), on(17.5, 9.3), 1.35, { pitch: 0.12, posts: 1 })
}

/** Painted line on the ground. */
function stripe(k: Kit, a: Vec2, b: Vec2, tint: string, wide = 0.1) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, v] = [((b[1] - a[1]) / l) * (wide / 2), ((a[0] - b[0]) / l) * (wide / 2)]
  pave(
    k,
    [
      [a[0] + u, a[1] + v],
      [b[0] + u, b[1] + v],
      [b[0] - u, b[1] - v],
      [a[0] - u, a[1] - v],
    ],
    -0.014,
    tint
  )
}

const place: Place = {
  *paint(k) {
    // Lawns and paths before and beside the institute
    pave(
      k,
      [on(6.2, 6.6), on(19.6, 6.6), on(19.6, 13), on(17, 24.5), on(10.4, 24.5), on(6.4, 21.4)],
      -0.034,
      'grass:#739150'
    )
    pave(
      k,
      [on(19.6, 6.6), on(52.4, 6.6), on(52.4, 14.4), on(45, 14.4), on(44.4, 12.3), on(19.6, 13)],
      -0.034,
      'grass:#739150'
    )
    yield
    pave(
      k,
      [on(17.3, 6.4), on(19.5, 6.4), on(19.5, 9.4), on(52.4, 9.2), on(52.4, 10.9), on(17.3, 11.1)],
      -0.022,
      flags
    )
    pave(k, [on(29.4, 11), on(32.6, 11), on(32.6, 12.7), on(29.4, 12.8)], -0.022, flags)
    pave(k, [on(12.8, 10.6), on(17.3, 10.6), on(17.3, 14.2), on(12.8, 14.2)], -0.022, flags)
    yield
    // West court
    pave(
      k,
      [
        on(42.2, 14.4),
        on(53, 14.4),
        on(53, 48),
        on(46.7, 48),
        on(46.2, 35.3),
        on(38, 35.2),
        on(37.6, 24.6),
        on(42.2, 24.4),
      ],
      -0.032,
      'asphalt:#8b8683'
    )
    pave(k, [on(37.7, 24.7), on(46.8, 24.7), on(46.8, 29.6), on(37.9, 29.6)], -0.024, 'aggregate:#cfc8b8')
    yield
    for (const [a, b] of [
      [on(47.4, 30), on(47.4, 47)],
      [on(52.6, 30), on(52.6, 47)],
    ])
      stripe(k, a, b, yellow)
    for (let d = 30; d < 46; d += 3) {
      stripe(k, on(47.4, d), on(52.6, d + 2.6), yellow)
      stripe(k, on(52.6, d), on(47.4, d + 2.6), yellow)
    }
    yield
    for (const line of clipped) {
      hedge(k, line, 1.5, 1, '#5b7b47')
      yield
    }
    gardenWall(k, eastWall, 1.85, like('gault:#8d7a5e'))
    gardenWall(k, ramp, 0.85, 'aggregate:#cdc4ad', 'portland:#d8d0be', 0.24)
    terrain(k, () => {
      for (const d of [33.5, 34.9]) {
        const [a, b] = [on(46.4, d), on(39.8, d)]
        k.rod(a[0], 0.95, a[1], b[0], 1.55, b[1], 0.024, 'metal:#a9adad', 6)
        for (const t of [0, 0.33, 0.67, 1]) {
          const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
          k.rod(x, 0, z, x, 0.95 + 0.6 * t, z, 0.02, 'metal:#a9adad', 6)
        }
      }
    })
    yield
    gate(k)
    yield
    youth(k)
    whaler(k)
    yield

    // Planted strip before the laboratories
    pave(
      k,
      [
        [563.8, 621.2],
        [566.4, 626.6],
        [572.6, 629.9],
        [499.6, 663.5],
        [500, 652.4],
        [506.6, 646],
        [530.4, 635.7],
      ],
      -0.034,
      'grass:#739150'
    )
    pave(
      k,
      [
        [572.4, 628],
        [573.1, 630],
        [500.4, 663.5],
        [499.6, 661.6],
      ],
      -0.02,
      flags
    )
    yield
    gardenWall(k, lowWall, 0.5, like('brick:#8a6a52'), 'portland:#cec6b2', 0.3)
    yield
    for (const [x, z, size] of [
      [512, 652.6, 1],
      [526, 646.4, 1.2],
      [536.4, 642.2, 0.9],
      [547.4, 636.4, 1.1],
      [557.6, 632.6, 1],
    ])
      shrub(k, x, z, size, '#55713f')
    yield

    // Garden and paving of the newest laboratory on Union Road
    pave(
      k,
      [
        [581.2, 719],
        [602.4, 712.5],
        [600.6, 707],
        [581.7, 712.7],
      ],
      -0.03,
      'pavers:#b5aea2'
    )
    for (const [x, z, size] of [
      [584.4, 723.3, 0.8],
      [587.4, 722.3, 0.9],
      [590.6, 721.4, 0.7],
      [593.6, 720.4, 0.9],
      [585.6, 719.6, 0.8],
      [591.4, 717.8, 0.8],
    ])
      shrub(k, x, z, size, x % 3 > 1.5 ? '#6d8a4a' : '#587742')
    terrain(k, () => {
      k.at(592, 0, 715.1, 0.3, () => k.box(0, 0.24, 0, 5, 0.5, 0.6, 'aggregate:#c9c3b5'))
      for (const x of [597.8, 599.8]) k.cyl(x, 0.5, 717 - (x - 597.8) * 0.3, 0.07, 0.07, 1, 'metal:#a9adad', 8)
    })
  },
}
export default place
