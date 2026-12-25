import type { Vec2 } from '../../geo'
import { fill, openWall, plane, quad, upright, type Spot } from '../regional/clareHallParts'
import type { Kit } from '../kit'
import { surveyFrame, type Plan, type Wall } from '../regional/surveyFrame'
import { hole } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Needham Research Institute and its library on the history of science in East Asia. Lyster,
// Grillet and Harding, begun in 1984, finished in 1991.
//   Entrance, July 2000: https://www.cambridge2000.com/cambridge2000/html/0007/P7211796.html
//   Porch, plaque, and the veranda over the garden, published in 2025: https://www.nri.cam.ac.uk/about/
//   Bin Brook runs under the building: https://www.parksandgardens.org/places/needham-research-institute
// Seen: the entrance with its joinery, the west wall, the veranda with red columns and a fretted rail,
// pantiles with a glazed ridge, and the glazed upper floor in the middle. Measured in the height survey
// of December 2019: ridges at 8.8, 9.9 and 7.6 m. The map ends two paths at the
// north corner, so it has a second porch. Estimates: that porch, the north side and the two gables.
const brick = 'brick:#e3bfb6',
  tiles = 'pantile:#b0583d',
  copper = 'zinc:#667672',
  lead = 'metal:#5c686a',
  timber = '#2f3a37',
  joinery = '#eceae2',
  red = 'matte:#a02c22',
  post = 'matte:#5b3527',
  glazing = 'glass:#3f4b50'

/** Fretted white rail of the veranda, one bay wide. */
function fret(k: Kit, l: number, r: number) {
  const w = r - l,
    x = (t: number) => l + w * t
  k.box((l + r) / 2, 1.02, 0, w, 0.09, 0.13, post)
  for (const y of [0.16, 0.88]) k.box((l + r) / 2, y, 0, w, 0.05, 0.05, joinery)
  for (const t of [0.04, 0.34, 0.66, 0.96]) k.box(x(t), 0.5, 0, 0.05, 0.76, 0.05, joinery)
  for (const [a, b, y] of [
    [0.04, 0.34, 0.62],
    [0.34, 0.66, 0.4],
    [0.34, 0.66, 0.66],
    [0.66, 0.96, 0.36],
  ])
    k.box((x(a) + x(b)) / 2, y, 0, x(b) - x(a), 0.045, 0.045, joinery)
}

/** Dark glazed wall behind the veranda with red columns before it. */
function gallery(k: Kit, w: number, foot: number, y: number, Y: number, step = 2.7) {
  const n = Math.max(1, Math.round(w / step))
  quad(k, -w / 2, w / 2, foot, y, 0, brick)
  fill(k, [{ l: -w / 2, r: w / 2, y, Y }], {
    frame: timber,
    lights: n * 2,
    bars: [0.24, 0.72],
    deep: 0,
    tint: glazing,
  })
  for (let i = 0; i <= n; i++)
    k.cyl(
      Math.min(w / 2 - 0.2, Math.max(0.2 - w / 2, (i / n - 0.5) * w)),
      (y + Y) / 2,
      0.22,
      0.15,
      0.16,
      Y - y,
      red,
      10
    )
}

/** Deck, posts, rail and copper roof of the veranda beside a wall that faces it. */
function veranda(k: Kit, wall: Wall, a: Plan, b: Plan, deep: number, high: number) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: Plan = [(b[1] - a[1]) / w, -(b[0] - a[0]) / w],
    out = (p: Plan, t: number): Plan => [p[0] + n[0] * t, p[1] + n[1] * t]
  wall(out(a, deep), out(b, deep), (long, base) => {
    quad(k, -long / 2, long / 2, base, -0.02, 0, brick)
    k.box(0, -0.02, -deep / 2, long, 0.1, deep, 'matte:#8d7f6d')
    const bays = Math.max(1, Math.round(long / 2.6))
    for (let i = 0; i <= bays; i++)
      k.box((i / bays - 0.5) * (long - 0.2), (high - 0.6) / 2, -0.12, 0.17, high - 0.6, 0.17, post)
    for (let i = 0; i < bays; i++)
      k.at(0, 0, -0.12, 0, () =>
        fret(k, (i / bays - 0.5) * (long - 0.2) + 0.09, ((i + 1) / bays - 0.5) * (long - 0.2) - 0.09)
      )
    k.box(0, high - 0.68, -0.12, long, 0.2, 0.14, timber)
    k.box(0, high - 0.66, 0.42, long + 0.2, 0.12, 0.1, lead)
  })
  const [p, q] = [out(a, deep + 0.4), out(b, deep + 0.4)]
  plane(
    k,
    [
      [...p, high - 0.6],
      [...q, high - 0.6],
      [...b, high + 0.35],
      [...a, high + 0.35],
    ] as Spot[],
    copper
  )
  const under = [
    [...p, high - 0.64],
    [...a, high + 0.28],
    [...b, high + 0.28],
    [...q, high - 0.64],
  ].map(([u, d, y]): [number, number, number] => [u, y, -d])
  k.tri(under[0], under[1], under[2], timber)
  k.tri(under[0], under[2], under[3], timber)
}

/** Brick bays between piers: a glazed bay under a lead hood, and a tall narrow window above. */
function bays(k: Kit, w: number, base: number, top: number, step: number, tall = true) {
  const n = Math.max(1, Math.round(w / step)),
    x = (i: number) => ((i + 0.5) / n - 0.5) * w
  const low = Array.from({ length: n }, (_, i) => hole(x(i), 1.75, 0.35, 2.15)),
    high = tall ? low.map((h) => hole((h.l + h.r) / 2, 0.62, 3.05, Math.min(1.5, top - 3.35))) : []
  openWall(k, w, base, top, [...low, ...high], brick)
  fill(k, low, { frame: timber, lights: 2, bars: [0.3], tint: glazing })
  fill(k, high, { frame: timber, lights: 1, tint: glazing })
  for (let i = 0; i < n; i++) {
    k.box(x(i), 2.68, 0.3, 2, 0.06, 0.78, lead, 0.62)
    for (const s of [-1, 1]) k.box(x(i) + s * 0.9, 1.35, 0.1, 0.09, 2.3, 0.24, timber)
  }
  for (let i = 0; i <= n; i++) {
    const at = Math.min(w / 2 - 0.22, Math.max(0.22 - w / 2, (i / n - 0.5) * w))
    k.box(at, (top + base) / 2, 0.12, 0.44, top - base, 0.26, brick)
  }
}
/** White band and dark gutter under the eaves, with timber brackets. */
function eavesBoard(k: Kit, w: number, y: number, out: number) {
  k.box(0, y - 0.05, out, w, 0.16, 0.05, joinery)
  k.box(0, y + 0.02, out + 0.07, w, 0.1, 0.12, lead)
  const n = Math.round(w / 3)
  for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * (w - 0.6), y - 0.12, out / 2, 0.12, 0.16, out, timber)
}
/** Long rooflight on a ridge. */
function lantern(k: Kit, l: number, r: number, d: number, ridge: number) {
  k.at((l + r) / 2, ridge, -d, 0, () => {
    const w = r - l
    for (const s of [0, Math.PI])
      k.at(0, 0, 0, s, () => {
        k.tri([-w / 2, -0.35, 0.95], [w / 2, -0.35, 0.95], [w / 2, 0.42, 0.6], 'glass:#5f7378')
        k.tri([-w / 2, -0.35, 0.95], [w / 2, 0.42, 0.6], [-w / 2, 0.42, 0.6], 'glass:#5f7378')
        const n = Math.round(w / 1.3)
        for (let i = 0; i <= n; i++)
          k.rod((i / n - 0.5) * w, -0.35, 0.97, (i / n - 0.5) * w, 0.42, 0.62, 0.035, timber, 4)
      })
    for (const s of [-1, 1]) k.box((s * w) / 2, 0, 0, 0.16, 0.95, 1.7, lead)
    k.box(0, 0.46, 0, w + 0.3, 0.1, 1.5, lead)
  })
}

const model: BuildingDetail = {
  id: 'w120124325',
  name: 'Needham Research Institute',
  view: [-1097.3, -115.5, -1089.2, -111.55, 2.6],
  wall: brick,
  eaves: 5,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 17) return false
    // Library along Sylvester Road. U runs south, D east to the garden.
    surveyFrame(k, site, 15, (wall) => {
      const long = 21.8,
        deep = 12.4,
        ridge = 8.6,
        mid = 6.9,
        eaves = 4.7
      wall([0, 0], [long, 0], (w, base) => {
        bays(k, w, base, eaves, 3.1)
        eavesBoard(k, w + 1.2, eaves - 0.3, 0.75)
      })
      // The end wall beside the porch carries the slate tablet in a ring of bricks.
      wall([0, deep], [0, 0], (w, base) => {
        quad(k, -w / 2, w / 2, base, eaves, 0, brick)
        k.at(w / 2 - 1.9, 1.75, 0, 0, () => {
          k.cyl(0, 0, 0.03, 0.88, 0.88, 0.06, 'brick:#c9958a', 8, Math.PI / 2, 0, Math.PI / 8)
          k.cyl(0, 0, 0.05, 0.66, 0.66, 0.07, 'matte:#3d434b', 8, Math.PI / 2, 0, Math.PI / 8)
          k.box(0, 0.02, 0.09, 0.2, 0.2, 0.012, 'matte:#a5352b')
          k.sign(0, 0.34, 0.09, 0.84, 0.13, 'NEEDHAM RESEARCH INSTITUTE', '#3d434b', '#dcdcd6', 0, {
            border: false,
            height: 0.4,
          })
        })
      })
      const gable: Vec2[] = [
        [deep / 2, eaves + 0.5],
        [mid - deep / 2, ridge],
      ]
      wall([long, 0], [long, deep], (w, base) => {
        bays(k, w, base, eaves, 3.1)
        upright(k, [[-w / 2, eaves], [w / 2, eaves], ...gable], brick)
        k.box(mid - w / 2, 6.2, 0.02, 1.2, 1.3, 0.05, timber)
        k.box(mid - w / 2, 6.2, 0.04, 1, 1.1, 0.04, glazing)
      })
      wall([long, deep], [2.4, deep], (w, base) => gallery(k, w, base, 0.05, 3.2))
      veranda(k, wall, [long - 0.2, deep], [2.4, deep], 2.55, 3.85)
      wall([long, deep], [2.4, deep], (w) => quad(k, -w / 2, w / 2, 3.2, eaves + 0.5, 0, timber), 3.2)
      const o = 0.75,
        west = eaves - 0.42,
        east = eaves + 0.28
      plane(
        k,
        [
          [-o, -o, west],
          [long + 0.35, -o, west],
          [long + 0.35, mid, ridge],
          [5, mid, ridge],
        ],
        tiles
      )
      plane(
        k,
        [
          [long + 0.35, deep + 0.45, east],
          [-o, deep + 0.45, east],
          [5, mid, ridge],
          [long + 0.35, mid, ridge],
        ],
        tiles
      )
      plane(
        k,
        [
          [-o, deep + 0.45, east],
          [-o, -o, west],
          [5, mid, ridge],
        ],
        tiles
      )
      wall([0, deep], [0, 0], (w) => eavesBoard(k, w + 1, eaves - 0.3, 0.75))
      for (const [d, y, D, Y] of [
        [-o, west, mid, ridge],
        [mid, ridge, deep + 0.45, east],
      ])
        k.rod(long + 0.37, y - 0.05, -d, long + 0.37, Y - 0.05, -D, 0.1, joinery, 4)
      lantern(k, 6.2, long - 0.6, mid, ridge)
    })

    // Two floors in the middle, turned to face the corner. U runs south-west.
    surveyFrame(k, site, 10, (wall) => {
      const long = 20.8,
        deep = 13.2,
        ridge = 9.9,
        mid = 6.8,
        eaves = 6.5
      wall([0, 0], [long, 0], (w, base) => {
        bays(k, w, base, eaves, 3.45)
        eavesBoard(k, w + 1.6, eaves - 0.3, 0.85)
      })
      for (const [a, b] of [
        [
          [long, 0],
          [long, deep],
        ],
        [
          [0, deep],
          [0, 0],
        ],
      ] as [Plan, Plan][])
        wall(a, b, (w, base) => {
          quad(k, -w / 2, w / 2, base, eaves, 0, brick)
          eavesBoard(k, w + 1.6, eaves - 0.3, 0.85)
        })
      wall([long, deep], [0, deep], (w, base) => {
        gallery(k, w, base, 0.05, 3.2)
        quad(k, -w / 2, w / 2, 3.2, 4.3, 0, timber)
        gallery(k, w, 4.25, 4.3, eaves, 2.6)
        eavesBoard(k, w + 1.6, eaves - 0.3, 0.85)
      })
      veranda(k, wall, [17.4, deep], [1.6, deep], 2.8, 3.9)
      const o = 0.9,
        y = eaves - 0.35,
        [l, r] = [6.6, long - 6.6]
      plane(
        k,
        [
          [-o, -o, y],
          [long + o, -o, y],
          [r, mid, ridge],
          [l, mid, ridge],
        ],
        tiles
      )
      plane(
        k,
        [
          [long + o, deep + o, y],
          [-o, deep + o, y],
          [l, mid, ridge],
          [r, mid, ridge],
        ],
        tiles
      )
      plane(
        k,
        [
          [-o, deep + o, y],
          [-o, -o, y],
          [l, mid, ridge],
        ],
        tiles
      )
      plane(
        k,
        [
          [long + o, -o, y],
          [long + o, deep + o, y],
          [r, mid, ridge],
        ],
        tiles
      )
      const soffit = (pts: Spot[]) => {
        const [a, b, c, d] = pts.map(([u, v, h]): [number, number, number] => [u, h, -v])
        k.tri(a, b, c, timber)
        k.tri(a, c, d, timber)
      }
      soffit([
        [-o, -o, y - 0.02],
        [-o, 0, y - 0.02],
        [long + o, 0, y - 0.02],
        [long + o, -o, y - 0.02],
      ])
      soffit([
        [long + o, deep + o, y - 0.02],
        [long + o, deep, y - 0.02],
        [-o, deep, y - 0.02],
        [-o, deep + o, y - 0.02],
      ])
      lantern(k, l + 0.4, r - 0.4, mid, ridge)
    })

    // Garden wing to the east. U runs west, D south to the veranda.
    surveyFrame(k, site, 4, (wall) => {
      const long = 19.7,
        deep = 12.1,
        ridge = 7.5,
        mid = 6.6,
        eaves = 4.1
      wall([0, 0], [long, 0], (w, base) => {
        bays(k, w, base, eaves, 3.3, false)
        eavesBoard(k, w + 0.9, eaves - 0.3, 0.7)
      })
      wall([0, deep], [0, 0], (w, base) => {
        bays(k, w, base, eaves, 4, false)
        upright(
          k,
          [
            [-w / 2, eaves],
            [w / 2, eaves],
            [w / 2 - mid, ridge],
          ],
          brick
        )
        k.box(w / 2 - mid, 5.4, 0.02, 1.2, 1.3, 0.05, timber)
        k.box(w / 2 - mid, 5.4, 0.04, 1, 1.1, 0.04, glazing)
      })
      wall([long, deep], [0, deep], (w, base) => {
        gallery(k, w, base, 0.05, 3.1)
        quad(k, -w / 2, w / 2, 3.1, eaves + 0.3, 0, timber)
      })
      veranda(k, wall, [long - 2.2, deep], [0.2, deep], 2.55, 3.65)
      wall([long, 0], [long, deep], (w, base) => {
        quad(k, -w / 2, w / 2, base, eaves, 0, brick)
        upright(
          k,
          [
            [-w / 2, eaves],
            [w / 2, eaves],
            [mid - w / 2, ridge],
          ],
          brick
        )
      })
      const o = 0.7,
        y = eaves - 0.38
      plane(
        k,
        [
          [-0.35, -o, y],
          [long + 0.35, -o, y],
          [long + 0.35, mid, ridge],
          [-0.35, mid, ridge],
        ],
        tiles
      )
      plane(
        k,
        [
          [long + 0.35, deep + 0.4, eaves + 0.12],
          [-0.35, deep + 0.4, eaves + 0.12],
          [-0.35, mid, ridge],
          [long + 0.35, mid, ridge],
        ],
        tiles
      )
      for (const [d, h, D, H] of [
        [-o, y, mid, ridge],
        [mid, ridge, deep + 0.4, eaves + 0.12],
      ])
        k.rod(-0.37, h - 0.05, -d, -0.37, H - 0.05, -D, 0.1, joinery, 4)
      lantern(k, 1.2, long - 2.5, mid, ridge)
    })

    // Porches in the two corners between the ranges: white joinery on a gentle curve, a
    // pantiled canopy, and a glazed drum behind it.
    surveyFrame(k, site, 15, (wall) => {
      const porch = (line: Plan[], inner: Plan[], top: number, door: boolean) => {
        const out = (p: Plan, t: number): Plan => {
          const [a, b] = [line[0], line[line.length - 1]],
            w = Math.hypot(b[0] - a[0], b[1] - a[1])
          return [p[0] + ((b[1] - a[1]) / w) * t, p[1] - ((b[0] - a[0]) / w) * t]
        }
        line.slice(1).forEach((b, i) => {
          const a = line[i]
          wall(a, b, (w, base) => {
            const n = Math.max(1, Math.round(w / 1.05)),
              way = door && i === line.length - 2 ? 1 : -1
            quad(k, -w / 2, w / 2, base, 0.04, 0, brick)
            quad(k, -w / 2, w / 2, 0.04, 2.45, 0, joinery)
            quad(k, -w / 2, w / 2, 2.45, 3.1, 0, 'matte:#8a5a35')
            for (let j = 0; j < n; j++) {
              const [l, r] = [(j / n - 0.5) * w, ((j + 1) / n - 0.5) * w]
              const m = (l + r) / 2
              for (const [y, Y] of j === way || (door && n === 1)
                ? [
                    [0.25, 0.65],
                    [1, 2.2],
                  ]
                : [
                    [0.22, 0.62],
                    [0.85, 1.25],
                    [1.35, 1.75],
                    [1.85, 2.25],
                  ])
                k.box(m, (y + Y) / 2, 0.012, (r - l) * 0.74, Y - y, 0.02, glazing)
              for (const y of [0.74, 2.34]) k.box(m, y, 0.012, r - l, 0.025, 0.02, 'matte:#8a5a35')
              k.box(l, 1.25, 0.012, 0.03, 2.4, 0.02, 'matte:#8a5a35')
            }
          })
          const [p, q] = [out(a, 1.15), out(b, 1.15)],
            [P, Q] = [out(a, -1.3), out(b, -1.3)]
          plane(
            k,
            [
              [...p, 2.62],
              [...q, 2.62],
              [...Q, 3.75],
              [...P, 3.75],
            ] as Spot[],
            tiles
          )
          k.rod(p[0], 2.56, -p[1], q[0], 2.56, -q[1], 0.1, lead, 4)
          k.rod(p[0], 2.46, -p[1], q[0], 2.46, -q[1], 0.06, joinery, 4)
          wall(
            P,
            Q,
            (w) =>
              fill(k, [{ l: -w / 2, r: w / 2, y: 3.7, Y: top }], {
                frame: '#aeb6b6',
                lights: Math.max(2, Math.round(w / 0.7)),
                deep: 0,
                tint: 'glass:#93a4a6',
              }),
            3.7
          )
          k.rod(P[0], top + 0.05, -P[1], Q[0], top + 0.05, -Q[1], 0.12, lead, 4)
        })
        const roof = [...line.map((p) => out(p, -1.2)), ...inner]
        const [o, ...rest] = roof
        for (let i = 1; i < rest.length; i++)
          plane(
            k,
            [
              [...o, top + 0.08],
              [...rest[i - 1], top + 0.08],
              [...rest[i], top + 0.08],
            ],
            'felt:#6d7371'
          )
      }
      porch(
        [
          [-4.9, 6.4],
          [-3.6, 5.3],
          [-0.05, 4.1],
        ],
        [
          [1, 9],
          [0, 14],
          [-2, 12],
        ],
        4.75,
        true
      )
      porch(
        [
          [-17.8, 29.7],
          [-17.8, 27.5],
          [-17.4, 26.2],
          [-16.2, 24.3],
        ],
        [
          [-11.5, 24.5],
          [-12, 28],
          [-14, 30.5],
        ],
        4.5,
        true
      )
    })
    return true
  },
}
export default model
