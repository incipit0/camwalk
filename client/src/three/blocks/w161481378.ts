import type { Vec2 } from '../../geo'
import { fill, openWall, plane, quad, slab, upright } from '../regional/clareHallParts'
import { surveyFrame, type Plan } from '../regional/surveyFrame'
import { climber, hole, type Hole } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Michael Stoker Building, Clare Hall, by Ralph Erskine's office with Nicholas Ray, 1985 to 1988.
//   List entry 1454213: red brick, a slope from the fourth to the second floor, a stair tower at the corner,
//   flat roofs to the west. https://britishlistedbuildings.co.uk/101454213
//   Garden side, April 2000: https://www.cambridge2000.com/cambridge2000/html/0004/P4070627.html
//   Herschel Road with the glazed stair, June 2000: https://www.cambridge2000.com/cambridge2000/html/0006/P6271539.html
// Seen: both long sides and the tower. Measured in the height survey of December 2019: 12.1 m at the
// tower, 5.8 m along the west half and 3 to 3.9 m over the dining room. Estimates: the west end.
const brick = 'brick:#f0c3ab',
  cream = '#efeee8',
  board = 'matte:#4a2f2a',
  metal = 'metal:#c3c8c8',
  concrete = 'matte:#d6d3ca'
const top = (u: number) => Math.max(5.8, 12.3 - 0.39 * u)
const bend = 6.5 / 0.39

const model: BuildingDetail = {
  id: 'w161481378',
  name: 'Michael Stoker Building',
  view: [-938, -50, -945, -41, 4],
  wall: brick,
  eaves: 5.8,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 12) return false
    surveyFrame(k, site, 7, (wall) => {
      const front = 1,
        back = 8.55
      const under = (a: Plan, b: Plan, level: number, holes: Hole[]) =>
        wall(a, b, (w, base) => {
          const s = b[0] > a[0] ? 1 : -1,
            x = (u: number) => s * (u - (a[0] + b[0]) / 2)
          const local = holes.map((h) => ({ ...h, l: Math.min(x(h.l), x(h.r)), r: Math.max(x(h.l), x(h.r)) }))
          const crown: Vec2[] = [
            [w / 2, top(b[0])],
            [-w / 2, top(a[0])],
          ]
          openWall(k, w, base, level, local, brick, level < 5.79 || top(a[0]) !== top(b[0]) ? crown : [])
          fill(k, local, { frame: cream, lights: 2, sill: cream })
        })

      // Road side: brick with low strips of glass, behind the stair.
      under([1.1, front], [bend, front], 5.8, [
        hole(4.6, 5.6, 0.95, 0.6),
        hole(9.6, 2.6, 0.95, 0.6),
        hole(3.4, 3.4, 3.75, 0.6),
      ])
      wall([bend, front], [23.35, front], (w, base) => {
        const lights = [
          hole(-1.2, 1.4, 1, 1.2),
          hole(1.8, 0.7, 1.3, 0.7),
          hole(-1.2, 1.4, 3.7, 1.2),
          hole(1.8, 0.7, 4, 0.7),
        ]
        openWall(k, w, base, 5.8, lights, brick)
        fill(k, lights, { frame: cream, sill: cream })
      })
      // The stair climbs along the road in a glazed box with a stepped underside.
      const roof = (u: number) => 9.9 - 0.42 * u
      const foot = [
        [0.1, 6.7],
        [1.9, 6.7],
        [4.6, 4],
        [6.3, 4],
        [9.1, 1.3],
        [10.7, 1.3],
        [12.2, -0.3],
        [16.8, -0.3],
      ]
      const low = (u: number) => {
        const i = foot.findIndex(([x], j) => j && x >= u)
        const [a, b] = [foot[i - 1], foot[i]]
        return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0])
      }
      const cuts = [0.1, 1, 1.9, 3.1, 4.6, 5.4, 6.3, 7.6, 9.1, 9.9, 10.7, 12.2, 13.6, 15, 16.8]
      cuts.slice(1).forEach((b, i) => {
        const a = cuts[i],
          clear = [0, 1, 4, 5, 8, 9, 12].includes(i)
        const [ya, yb, Ya, Yb] = [low(a), low(b), roof(a), roof(b)]
        const strip = (p: number, q: number, P: number, Q: number, z: number, paint: string) =>
          upright(
            k,
            [
              [a, p],
              [b, q],
              [b, Q],
              [a, P],
            ],
            paint,
            z
          )
        if (clear) strip(ya, yb, Ya, Yb, 0, 'glass:#7f9197')
        else {
          // A strip of glass follows the slope above the boards.
          strip(ya, yb, Ya - 1.15, Yb - 1.15, 0, board)
          strip(Ya - 1.15, Yb - 1.15, Ya, Yb, 0, 'glass:#7f9197')
          k.rod(a, Ya - 1.15, 0.02, b, Yb - 1.15, 0.02, 0.035, '#2f2a29', 4)
        }
        k.box(a, (ya + Ya) / 2, 0.02, 0.06, Ya - ya, 0.07, '#2f2a29')
        // Underside.
        if (ya > 0 || yb > 0) {
          k.tri([a, ya, -front], [b, yb, -front], [b, yb, 0], concrete)
          k.tri([a, ya, -front], [b, yb, 0], [a, ya, 0], concrete)
          k.rod(a, ya, 0.03, b, yb, 0.03, 0.07, concrete, 4)
        }
      })
      plane(
        k,
        [
          [16.95, -0.15, roof(16.95) + 0.04],
          [16.95, front, roof(16.95) + 0.04],
          [0, front, roof(0) + 0.04],
          [0, -0.15, roof(0) + 0.04],
        ],
        'zinc:#4b5157'
      )
      k.rod(0, roof(0) + 0.02, 0.15, 16.95, roof(16.95) + 0.02, 0.15, 0.07, '#33383c', 4)
      wall(
        [0.1, front],
        [0.1, 0],
        (w) =>
          fill(k, [{ l: -w / 2, r: w / 2, y: 6.7, Y: roof(0.1) }], {
            frame: '#2f2a29',
            lights: 1,
            bars: [0.45],
            deep: 0,
            tint: 'glass:#7f9197',
          }),
        6.7
      )
      wall([16.8, 0], [16.8, front], (w, base) => {
        quad(k, -w / 2, w / 2, base, roof(16.8), 0, board)
      })

      // Garden side: white windows and long balconies in dark boards.
      under([17, back], [1.15, back], 5.8, [
        ...[14.6, 11.4, 8.2, 5, 2.6].flatMap((u, i) => [
          hole(u, i % 2 ? 1.1 : 1.6, i % 2 ? 0.15 : 0.95, i % 2 ? 2.1 : 1.3),
          hole(u, 1.6, 3.05, 1.9),
        ]),
        ...[16.2, 9.8].map((u) => hole(u, 0.6, 1.5, 0.6)),
      ])
      wall(
        [8.6, back + 0.02],
        [1.2, back + 0.02],
        (w) => {
          const lights = [
            hole(w / 2 - 1.5, 1.4, 8.45, 1.2),
            hole(w / 2 - 2, 1.6, 5.85, 1.5),
            hole(w / 2 - 5.4, 1.6, 5.85, 1.5),
          ]
          for (const { l, r, y, Y } of lights) {
            k.box((l + r) / 2, (y + Y) / 2, 0.02, r - l, Y - y, 0.05, cream)
            for (const s of [-1, 1])
              k.box(
                (l + r) / 2 + (s * (r - l)) / 4,
                (y + Y) / 2,
                0.05,
                (r - l) / 2 - 0.12,
                Y - y - 0.14,
                0.02,
                'glass:#4a565d'
              )
          }
        },
        6
      )
      for (const [l, r, y] of [
        [1.3, 13.4, 2.85],
        [1.3, 8.4, 5.6],
        [1.3, 4, 8.3],
      ]) {
        slab(k, (l + r) / 2, back + 0.62, y - 0.16, y, r - l, 1.24, cream)
        slab(k, (l + r) / 2, back + 1.24, y + 0.08, y + 1, r - l, 0.06, board)
        slab(k, r, back + 0.62, y + 0.08, y + 1, 0.06, 1.24, board)
        slab(k, (l + r) / 2, back + 1.24, y + 1.02, y + 1.07, r - l, 0.09, '#5b403a')
      }

      // West end and the dining room, glazed towards the lawn under a tilted roof.
      wall([23.35, front], [23.3, 16.6], (w, base) => {
        const lights = [hole(-5.4, 1.4, 1, 1.2), hole(-5.4, 1.4, 3.7, 1.2), hole(3.4, 2.2, 1.3, 1)]
        const mid = w / 2 - 8.05
        openWall(k, w, base, 3.7, [lights[0], lights[2]], brick)
        k.at((mid - w / 2) / 2, 0, 0, 0, () => {
          const high = [hole(-5.4 - (mid - w / 2) / 2, 1.4, 3.7, 1.2)]
          openWall(k, mid + w / 2, 3.7, 5.8, high, brick)
          fill(k, high, { frame: cream })
        })
        fill(k, [lights[0], lights[2]], { frame: cream })
      })
      const slope = (u: number) => 2.85 + (u - 16.7) * 0.15
      const side = (a: Plan, b: Plan, n: number) =>
        wall(a, b, (w, base) => {
          quad(k, -w / 2, w / 2, base, 0.75, 0, brick)
          fill(k, [{ l: -w / 2 + 0.1, r: w / 2 - 0.1, y: 0.78, Y: 2.45 }], {
            frame: '#3a2c29',
            lights: n,
            deep: 0,
            tint: 'glass:#6c7978',
          })
          upright(
            k,
            [
              [-w / 2, 2.45],
              [w / 2, 2.45],
              [w / 2, slope(b[0])],
              [-w / 2, slope(a[0])],
            ],
            board
          )
        })
      side([23.3, 16.6], [16.7, 13.7], 4)
      side([16.7, 13.7], [19.2, back], 4)
      wall([19.2, back], [bend, back], (w, base) => {
        const door = hole(0.5, 1, 0.1, 2.1)
        openWall(k, w, base, 5.8, [door, hole(0.2, 0.7, 3.8, 0.7)], brick)
        fill(k, [door, hole(0.2, 0.7, 3.8, 0.7)], { frame: cream, lights: 1 })
      })
      wall(
        [23.3, back],
        [19.2, back],
        (w) => {
          const lights = [hole(0, 1.4, 4.1, 1)]
          openWall(k, w, 2.8, 5.8, lights, brick)
          fill(k, lights, { frame: cream })
        },
        2.8
      )
      plane(
        k,
        [
          [16.1, 13.8, slope(16.1) + 0.12],
          [18.9, back, slope(18.9) + 0.12],
          [23.6, back, slope(23.6) + 0.12],
          [23.6, 17.1, slope(23.6) + 0.12],
        ],
        'felt:#a7a9a5'
      )
      for (const [a, b] of [
        [
          [16.1, 13.8],
          [18.9, back],
        ],
        [
          [16.1, 13.8],
          [23.6, 17.1],
        ],
        [
          [23.6, 17.1],
          [23.6, back],
        ],
      ])
        k.rod(a[0], slope(a[0]) + 0.02, -a[1], b[0], slope(b[0]) + 0.02, -b[1], 0.13, cream, 4)

      // Main roofs with their white edge.
      plane(
        k,
        [
          [bend, back + 0.2, 5.86],
          [bend, 0.85, 5.86],
          [1, 0.85, top(1) + 0.06],
          [1, back + 0.2, top(1) + 0.06],
        ],
        'zinc:#c3c8c8'
      )
      plane(
        k,
        [
          [23.5, back + 0.2, 5.86],
          [23.5, 0.85, 5.86],
          [bend, 0.85, 5.86],
          [bend, back + 0.2, 5.86],
        ],
        'felt:#a7a9a5'
      )
      for (const d of [0.85, back + 0.2]) {
        k.rod(1, top(1) - 0.02, -d, bend, 5.78, -d, 0.11, cream, 4)
        slab(k, (bend + 23.5) / 2, d, 5.68, 5.88, 23.5 - bend, 0.14, cream)
      }

      // Stair tower at the corner, half covered with creeper.
      const tower: Plan[] = [
        [1.15, 6],
        [-2.7, 6],
        [-2.65, front],
        [1.15, front],
      ]
      const lights = [1.1, 3.8, 6.5, 9.4]
      tower.slice(1).forEach((b, i) =>
        wall(tower[i], b, (w, base) => {
          const holes = lights
            .slice(i === 0 ? 1 : 0)
            .map((y) => hole(i === 1 ? -0.6 : -w / 2 + 1.1, 1.05, y, 1.05))
          openWall(k, w, base, 11.9, holes, brick)
          fill(k, holes, { frame: cream, lights: 1, sill: cream })
          if (i === 1)
            climber(k, [-0.2, w / 2 + 0.12], [0, 10.6], { seed: 5, leaves: 3, rooted: true, size: 0.7 })
          if (i === 2)
            climber(k, [-w / 2 - 0.12, -w / 2 + 0.8], [0, 8.6], { seed: 9, leaves: 3, rooted: true, size: 0.7 })
          k.box(0, 11.98, 0.06, w + 0.2, 0.2, 0.14, '#4d565c')
        })
      )
      wall([1.15, front], [1.15, 6], (w) => quad(k, -w / 2, w / 2, 11.7, 11.9, 0, brick), 11.7)
      wall([1.15, 6], [1.15, back], (w, base) => {
        quad(k, -w / 2, w / 2, base, top(1.15), 0, brick)
        k.box(0.2, 1.1, 0.03, 1, 2.1, 0.06, board)
      })
      const cap: [number, number, number] = [-0.77, 13, -3.5]
      const eaves = tower.map(([u, d]): [number, number, number] => [
        u + (u < 0 ? -0.15 : 0.1),
        12.08,
        -d + (d > 3 ? -0.15 : 0.15),
      ])
      eaves.forEach((p, i) => k.tri(p, cap, eaves[(i + 1) % 4], metal))
      for (const p of eaves) k.rod(...p, ...cap, 0.04, cream, 4)
    })
    return true
  },
}
export default model
