import type { Vec2 } from '../../../geo'
import { absolute, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { length } from '../../streetPlan'
import { leafDrift } from '../groveParts'
import { brickWall } from '../newHallRanges'
import type { Place } from '../placePainters'
import { along, hedge, pave, shrub } from '../placeParts'
import { strip } from '../ruralParts'
import plan, { boards, college, gate, hedges, priory } from './plans/blackfriarsDrive'

// Drive and garden edges of Blackfriars at the end of Buckingham Road. The
// curved line of the college wall and both ways: OpenStreetMap. The worn
// surface, leaf litter, ferns and brown gate beside the chapel bay follow the
// photograph on the priory's website, published in 2014:
// https://www.blackfriarscambridge.org.uk/present-priory/
// Estimated: height of the wall, the delivery gate and its fences, hedges and
// garden planting.

const tar = 'asphalt:#a8a298',
  timber = 'matte:#6f4d38'

/** Ferns at the foot of a wall. They lean away from it. */
function ferns(k: Kit, line: Vec2[], step: number) {
  absolute(k, () => {
    for (const [i, b] of line.slice(1).entries()) {
      const a = line[i],
        n = Math.max(1, Math.round(length(a, b) / step))
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n,
          x = a[0] + (b[0] - a[0]) * t,
          z = a[1] + (b[1] - a[1]) * t
        if ((i * 5 + j * 3) % 4 === 3) continue
        clump(k, [x, k.ground(x, z) - 0.03, z], 0.34 + ((j * 7) % 4) * 0.05, 0.62, '#7fa055', {
          seed: i + j * 1.7,
          cards: 9,
        })
      }
    }
  })
}

const place: Place = {
  *paint(k) {
    // Tarmac between the drive and the walls of the priory.
    pave(
      k,
      [
        priory(18.6, 0.02),
        priory(36.72, 0.02),
        priory(36.72, 8.7),
        priory(32.2, 8.9),
        priory(25.8, 10.8),
        priory(21.8, 14.3),
        priory(19.8, 13),
        priory(18.6, 9.4),
      ],
      -0.022,
      tar
    )
    pave(k, [priory(36.72, 4.87), priory(47.4, 4.75), priory(47.4, 7.4), priory(36.72, 7.6)], -0.022, tar)
    yield
    terrain(k, () => {
      for (const line of [
        [priory(36.9, 5), priory(40.4, 5)],
        [priory(44.8, 4.9), priory(47.4, 4.9)],
        [priory(24, 0.15), priory(36.6, 0.15)],
        [
          [-586, -1122.8],
          [-565.5, -1107.6],
        ],
      ] as Vec2[][])
        leafDrift(k, line, 1.1, -0.012)
    })
    pave(k, [priory(3, 2.5), priory(18.6, 2.5), priory(18.6, 0.02), priory(9, 0.02)], -0.03, 'flags:#cbc3b3')
    // Beds round the south house, whose walls stand inside the mapped outline.
    pave(k, [priory(0, -18), priory(1.4, -16.6), priory(1.4, 0), priory(0, 0)], -0.03, 'aggregate:#7a6552')
    pave(
      k,
      [priory(0, -18), priory(12, -18), priory(12, -16.6), priory(1.4, -16.6)],
      -0.03,
      'aggregate:#7a6552'
    )
    yield
    brickWall(k, college, 1.64)
    yield
    for (const [line, depth, height] of hedges) {
      hedge(k, line, height, depth, height < 1 ? '#a4b68c' : '#8fb06f')
      yield
    }
    for (const line of boards) {
      along(k, line, 0.16, (w, i) =>
        k.box(0, 1 + ((i * 5) % 3) * 0.02, 0, w - 0.035, 1.9, 0.03, i % 3 ? timber : 'matte:#7c5a43')
      )
      along(k, line, 2.6, (w) => {
        for (const y of [0.45, 1.6]) k.box(0, y, -0.04, w, 0.1, 0.05, timber)
        for (const s of [-1, 1]) k.box((s * w) / 2, 1, 0, 0.12, 2.1, 0.12, timber)
      })
    }
    yield
    for (const leaf of gate)
      along(k, leaf, 5, (w) => {
        k.box(-w / 2, 0.85, 0, 0.14, 1.8, 0.14, 'matte:#4c4640')
        for (const y of [0.3, 0.75, 1.2, 1.5]) k.box(0, y, 0, w, 0.09, 0.05, 'matte:#6b5f50')
        k.box(w / 2 - 0.04, 0.9, 0, 0.08, 1.35, 0.06, 'matte:#6b5f50')
      })
    yield
    ferns(
      k,
      [priory(40.4, 5.15), priory(40.9, 6.3), priory(42.6, 6.62), priory(44.3, 6.3), priory(44.9, 5.1)],
      0.55
    )
    ferns(
      k,
      [
        [-584.4, -1121.4],
        [-566.5, -1108.2],
      ],
      1.3
    )
    yield
    for (const [u, v, size, tint] of [
      [0.7, -15.2, 0.9, '#5f7f45'],
      [0.7, -12.4, 0.8, '#74884f'],
      [0.7, -5.6, 0.9, '#5a7a42'],
      [0.7, -2.6, 0.8, '#7a8c50'],
      [3.6, -17.3, 0.9, '#5f7f45'],
      [7.1, -17.3, 1, '#547540'],
      [10.4, -17.3, 0.8, '#74884f'],
      [10.6, 1, 1, '#567841'],
      [13.4, 0.9, 0.9, '#6a8449'],
      [16.4, 0.9, 1.1, '#567841'],
      [48.6, 5.6, 1.1, '#6f8c48'],
      [50.4, 5.3, 1.3, '#5b7c42'],
    ] as [number, number, number, string][])
      shrub(k, ...priory(u, v), size, tint)
    yield
    // A worn bench on the lawn faces the garden front.
    const [x, z] = priory(-7.5, -9)
    terrain(k, () =>
      k.at(x, 0, z, 2.472, () =>
        k.convexGround(
          [
            [-1.1, -0.7],
            [-1.1, 0.7],
            [1.1, 0.7],
            [1.1, -0.7],
          ],
          -0.03,
          'flags:#c4bcab'
        )
      )
    )
  },
  ribbon(k, f, i, s) {
    strip(k, s, -1.8, 1.8, tar, -0.012)
    // A long repair runs down the lane to the kitchen.
    if (f.id === plan.ways[0] && !i) strip(k, s, -0.18, 0.12, 'asphalt:#8f8b82', -0.007)
  },
}
export default place
