import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { along, gardenWall, pave, sheet } from '../placeParts'
import { deck, face, fronted, wall as cut } from '../trumpingtonRowParts'
import { court, dark, even, like } from '../unionRoadParts'
import { panel } from '../../blocks/botolphMasonry'
import { hall, mesh, meshGate, playground, wall } from './plans/unionRoadSchool'

// Grounds of the two schools south of Union Road and the garages of Princess and Hanover Court.
// Seen: garages in https://www.geograph.org.uk/photo/6715156 of December 2017, the playground in 974571 and
// 974573 of 21 September 2008, the wall on Coronation Street in
// https://www.cambridge2000.com/cambridge2000/html/2007/P41919865e.html of 19 April 2007 and the sports hall
// in https://cdcstudio.co.uk/projects/stephen-perse-foundation/ of about 2018.
// Measured: parking decks, stair towers and hall from the Environment Agency 1 m height survey flown on 11
// December 2019. Estimated: the markings, the fence, the pitch and the parapets of the garages.
const brown = like('brick:#8f7058'),
  coping = '#b4b0a5',
  steel = 'metal:#7d8486'

function stripe(k: Kit, a: Vec2, b: Vec2, tint: string, wide = 0.08) {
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
    -0.012,
    tint
  )
}

/** Welded mesh: posts, rails and widely spaced wires. */
function fence(k: Kit, line: Vec2[], high = 2.4) {
  along(k, line, 2.6, (size, _, last) => {
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, high / 2, 0, 0.07, high + 0.1, 0.07, steel)
    for (const y of [0.12, 1.25, high]) k.box(0, y, 0, size, 0.035, 0.035, steel)
    const n = Math.round(size / 0.2)
    for (let i = 1; i < n; i++) k.box((i / n - 0.5) * size, high / 2 + 0.06, 0, 0.012, high - 0.1, 0.012, steel)
  })
}

/** Garages on three levels in brown brick, open at the west corner, with a stair tower at either end. */
function garages(k: Kit, site: Parameters<typeof fronted>[1]) {
  fronted(k, site, 7, (ring) => {
    const w = 73.8,
      deep = 18.6,
      thick = 0.3
    const run = (p: Vec2, q: Vec2, top: number | ((x: number) => number), low = -0.5, step = 3.7) =>
      face(k, p, q, (n) => {
        const parts = typeof top === 'number' ? 1 : Math.max(1, Math.round(n / step))
        for (let i = 0; i < parts; i++) {
          const [x, high] = [
            ((i + 0.5) * n) / parts,
            typeof top === 'number' ? top : top(((i + 0.5) * n) / parts),
          ]
          k.box(x, (low + high) / 2, -thick / 2, n / parts, high - low, thick, brown)
          k.box(x, high + 0.06, -thick / 2, n / parts + 0.02, 0.12, thick + 0.1, coping)
        }
      })
    // Union Road: the upper deck, then a ramp whose wall climbs in steps to the corner
    run([0, 0], [52, 0], 7.3)
    run([52, 0], [w, 0], (x) => 3.2 + (x / 22) * 2)
    face(k, [0, 0], [w, 0], () => {
      for (const x of even(2, 50, 14)) panel(k, x, 4.9, 0.012, 0.22, 0.7, '#2f2c29')
      for (const x of even(3, 72, 18)) panel(k, x, 1.1, 0.012, 0.16, 0.5, '#2f2c29')
    })
    // Way in under the corner, on two brick piers
    const corner: Vec2[] = [[w, 0], ring[9], ring[0], ring[1]]
    for (let i = 0; i < 3; i++) run(corner[i], corner[i + 1], 5.2, i < 2 ? 2.7 : -0.5)
    for (const [x, z] of corner.slice(0, 3)) k.box(x - 0.3, 1.1, z - (z ? -0.3 : 0.3), 0.6, 3.3, 0.6, brown)
    run(ring[1], [62.5, -deep], 5.2)
    run([62.5, -deep], [0, -deep], 7.3)
    run([0, -deep], [0, 0], 7.3)
    // Dark levels behind the piers
    face(k, [w - 3, -1], [w - 3, -deep + 1], (n) => cut(k, [0, n], [-0.5, 4], '#3a3530'))
    const slab = 'aggregate:#a5a197'
    const level = (at: [number, number, number, number], y: number) => {
      const [l, r, f, b] = at
      deck(
        k,
        [
          [l, -f],
          [l, -b],
          [r, -b],
          [r, -f],
        ],
        y,
        slab
      )
    }
    level([w - 3, w, 1, deep - 1], -0.01)
    level([0.3, 53, 0.3, 5.6], 6.3)
    level([0.3, 62, 12.6, deep - 0.3], 6.3)
    level([0.3, w, 5.6, 12.6], 4)
    level([62, w, 12.6, deep - 0.3], 4)
    deck(
      k,
      [[w, -0.3], [w, -deep + 0.5], ring[0], ring[9]].map(([x, z]) => [x - (x > w ? 0.2 : 0), z] as Vec2),
      4,
      slab
    )
    deck(
      k,
      [[w, -0.3], [w, -deep + 0.5], ring[0], ring[9]].map(([x, z]) => [x - (x > w ? 0.2 : 0), z] as Vec2),
      -0.01,
      slab
    )
    sheet(
      k,
      [
        [53, 2, -0.3],
        [w, 4, -0.3],
        [w, 4, -5.6],
        [53, 2, -5.6],
      ],
      slab
    )
    for (const [p, q, y] of [
      [[53, -5.6], [0.3, -5.6], 6.3],
      [[0.3, -12.6], [62, -12.6], 6.3],
    ] as [Vec2, Vec2, number][])
      face(k, p, q, (n) => k.box(n / 2, y - 0.75, 0, n, 3.1, 0.2, brown))
    // Stair towers of the two blocks of flats
    for (const [l, r, f, b, top] of [
      [10.4, 14.4, 13.4, 18.7, 19.2],
      [62.4, 65.6, 13.6, 18.9, 12.4],
    ]) {
      k.box((l + r) / 2, top / 2 - 0.2, -(f + b) / 2, r - l, top + 0.4, b - f, brown)
      k.box((l + r) / 2, top + 0.06, -(f + b) / 2, r - l + 0.16, 0.16, b - f + 0.16, coping)
    }
  })
}

/** The school's hall: slats of timber below, pale brick above, and a green pitch inside a net on its roof. */
function sports(k: Kit) {
  const base = Math.min(...hall.map(([x, z]) => k.ground(x, z)))
  rigid(k, base, () => {
    hall.forEach((p, i) =>
      face(k, hall[(i + 1) % 4], p, (n) => {
        cut(k, [0, n], [-0.3, 3.5], 'matte:#8b5f43')
        for (const x of even(0.2, n - 0.2, Math.round(n / 3))) panel(k, x, 2.6, 0.012, 1.4, 1, '#5b4134')
        k.box(n / 2, 3.62, 0.05, n + 0.1, 0.3, 0.3, 'metal:#5c4640')
        cut(k, [0, n], [3.7, 7.9], court)
        k.box(n / 2, 7.95, -0.1, n, 0.12, 0.36, '#6b6259')
        for (const x of even(0, n, Math.round(n / 5))) k.rod(x, 7.9, -0.1, x, 11, -0.1, 0.04, steel, 5)
        for (const y of [9.5, 11]) k.rod(0, y, -0.1, n, y, -0.1, 0.02, steel, 4)
      })
    )
    deck(k, hall, 7.2, 'matte:#5b8a4c')
  })
}

const place: Place = {
  *paint(k) {
    pave(k, playground, -0.03, 'asphalt:#7f8083')
    yield
    // Netball court and a few games in yellow and white
    const u: Vec2 = [0.877, -0.48],
      v: Vec2 = [0.48, 0.877]
    const at = (a: number, b: number): Vec2 => [657.4 + u[0] * a + v[0] * b, 673.6 + u[1] * a + v[1] * b]
    const box = (l: number, r: number, f: number, b: number, tint: string) => {
      const ring = [at(l, f), at(r, f), at(r, b), at(l, b)]
      ring.forEach((p, i) => stripe(k, p, ring[(i + 1) % 4], tint))
    }
    box(1, 23, 1.6, 11, 'marking:#e8e7e0')
    stripe(k, at(12, 1.6), at(12, 11), 'marking:#e8e7e0')
    yield
    box(3, 8, 3.4, 5, 'marking:#d8b13a')
    box(14.5, 19.5, 6.4, 9.6, 'marking:#d8b13a')
    for (const a of [16.2, 17.8]) stripe(k, at(a, 6.4), at(a, 9.6), 'marking:#d8b13a')
    yield
    for (const line of [...mesh, meshGate]) {
      fence(k, line)
      yield
    }
    // Basket on a post
    const [x, z] = at(24.4, 6)
    terrain(k, () => {
      k.cyl(x, 1.5, z, 0.05, 0.06, 3.1, '#c9cdca', 8)
      k.at(x, 0, z, Math.atan2(-u[0], -u[1]), () => k.box(0, 3, 0.2, 1.1, 0.8, 0.05, '#e6e6df'))
    })
    yield
    // Concrete before the way in to the garages and along their wall
    pave(
      k,
      [
        [610, 723.6],
        [645, 708.6],
        [676.6, 690.8],
        [677.2, 691],
        [612.8, 726.8],
      ],
      -0.031,
      'aggregate:#bab5a9'
    )
    pave(
      k,
      [
        [607.2, 728],
        [609.8, 723.6],
        [612.8, 726.8],
        [611.1, 733.5],
        [616, 742.3],
        [613.4, 743.4],
      ],
      -0.03,
      'aggregate:#bab5a9'
    )
    yield
    for (const line of wall) {
      gardenWall(k, line, 2.35, like('gault:#a08c69'), '#9b8b6e', 0.3)
      yield
    }
    along(k, [wall[0][1], wall[1][0]], Infinity, (size) => {
      k.box(0, 1.1, 0, size, 2.1, 0.08, 'matte:#24262a')
      for (const s of [-1, 1]) k.box((s * size) / 2, 1.2, 0, 0.16, 2.5, 0.2, 'matte:#24262a')
      k.box(0, 1.1, 0.05, 0.05, 2, 0.03, dark)
    })
    yield
    sports(k)
  },
  homes: { w134388657: garages },
}
export default place
