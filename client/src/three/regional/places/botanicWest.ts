import type { Feature, Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { fins, foot, glasshouse, screen, slope, tunnel } from '../botanicWestParts'
import { chimney, on } from '../groveParts'
import { arched, flat, onSite, sash, wall, type Opening } from '../hillsVillas'
import type { Place } from '../placePainters'
import { hedge, pave, pitched } from '../placeParts'
import { front, low, range } from './plans/botanicWest'

// The main glasshouses of the Botanic Garden with the frames, pits and sheds behind them.
// The map has no outline for the main range.
//
// Measured: where each house stands, its ridge and the lower tier of the west house,
// first returns of the Environment Agency 1 m survey, flown on 11 December 2019.
// Seen: the white middle house with a hipped roof and a round-headed door, October 2000.
// https://www.cambridge2000.com/cambridge2000/html/0010/PA252757.html
// The teak house in two tiers at the west end, April 2006.
// https://www.cambridge2000.com/cambridge2000/html/2006/P42413288e.html
// History: rebuilt in teak in 1932 and 1933, refurbished from 2020.
// https://www.parksandgardens.org/places/cambridge-university-botanic-garden-glasshouse-range
// https://www.botanic.cam.ac.uk/glasshouse-range-refurbishment/
// Estimates: eaves, plinths, the spacing of the bars, all doors but the middle one, and every
// wall of the cottage, sheds, pits and shade houses behind the range.
const teak = '#8a5f41',
  white = '#ebebe4',
  glass = 'glass:#9fb4b3',
  brick = 'stock:#c6c4b8',
  slate = 'slate:#64686c'

/** House in two tiers under a gable, along local X. Its glass stands on a brick wall. */
function tiers(k: Kit, long: number, half: number) {
  const [plinth, eaves, shelf, clear, ridge, inner] = [0.8, 2.9, 4.5, 5.15, 6.7, 2.3]
  const look = { bar: teak, glass, step: 0.7 }
  for (const s of [0, Math.PI])
    k.at(0, 0, 0, s, () => {
      flat(k, -long, long, -0.3, plinth, half, brick)
      screen(k, [-long, long], [plinth, eaves], half - 0.03, { step: 0.7, rails: [1.9], frame: teak, glass })
      slope(
        k,
        [
          [-long, eaves, half],
          [long, eaves, half],
          [long, shelf, inner],
          [-long, shelf, inner],
        ],
        look
      )
      screen(k, [-long, long], [shelf, clear], inner, { step: 0.7, frame: teak, glass })
      slope(
        k,
        [
          [-long, clear, inner + 0.12],
          [long, clear, inner + 0.12],
          [long, ridge, 0],
          [-long, ridge, 0],
        ],
        look
      )
      k.box(0, eaves, half + 0.03, 2 * long + 0.1, 0.12, 0.14, teak)
      k.box(0, clear, inner + 0.12, 2 * long + 0.1, 0.1, 0.12, teak)
      // Gable
      k.at(long, 0, 0, Math.PI / 2, () => {
        flat(k, -half, half, -0.3, plinth, 0, brick)
        screen(k, [-half, half], [plinth, eaves], -0.03, { step: 0.75, rails: [1.9], frame: teak, glass })
        const top: Vec2[] = [
          [-half, eaves],
          [half, eaves],
          [inner, shelf],
          [inner, clear],
          [0, ridge],
          [-inner, clear],
          [-inner, shelf],
        ]
        for (let i = 2; i < top.length; i++)
          k.tri([...top[0], -0.03], [...top[i - 1], -0.03], [...top[i], -0.03], glass)
        for (let i = -6; i <= 6; i++) {
          const x = (i * half) / 6.13,
            d = Math.abs(x)
          const y =
            d > inner
              ? eaves + ((shelf - eaves) * (half - d)) / (half - inner)
              : clear + ((ridge - clear) * (inner - d)) / inner
          flat(k, x - 0.03, x + 0.03, eaves, y, 0.004, teak)
        }
        for (const y of [eaves, shelf]) k.box(0, y, 0, y > eaves ? 2 * inner : 2 * half, 0.12, 0.08, teak)
        for (const t of [-1, 1]) {
          const rake = (from: Vec2, to: Vec2) =>
            k.rod(t * from[0], from[1], 0.02, t * to[0], to[1], 0.02, 0.07, teak, 4)
          rake([half, eaves], [inner, shelf])
          rake([inner + 0.1, clear], [0, ridge])
        }
      })
    })
  k.box(0, ridge + 0.04, 0, 2 * long + 0.1, 0.12, 0.16, teak)
  // Double doors in the south gable
  k.at(long, 0, 0, Math.PI / 2, () => {
    k.box(0, 1.1, 0.02, 1.9, 2.4, 0.08, teak)
    for (const x of [-0.43, 0.43]) {
      flat(k, x - 0.33, x + 0.33, 0.75, 2.15, 0.07, glass)
      flat(k, x - 0.33, x + 0.33, 0.12, 0.65, 0.07, '#7c5538')
    }
  })
}

/** The tall white house in the middle: a glazed pyramid on high walls. */
function tropical(k: Kit) {
  const [w, d] = [8.5, 6],
    [plinth, eaves, ridge] = [0.9, 7.3, 9.9],
    top = 2.4
  const look = { bar: white, glass, step: 0.85 }
  for (const [turn, long, deep, half] of [
    [0, w, d, top],
    [Math.PI / 2, d, w, 0],
    [Math.PI, w, d, top],
    [-Math.PI / 2, d, w, 0],
  ])
    k.at(0, 0, 0, turn, () => {
      flat(k, -long, long, -0.3, plinth, deep, brick)
      screen(k, [-long, long], [plinth, eaves], deep - 0.03, {
        step: 0.85,
        rails: [2.9, 5.1],
        frame: white,
        glass,
      })
      for (let i = 0; i <= 4; i++)
        k.box(-long + (long * i) / 2, (plinth + eaves) / 2, deep, 0.14, eaves - plinth, 0.12, white)
      k.box(0, eaves, deep + 0.05, 2 * long + 0.2, 0.22, 0.24, white)
      const back = half ? 0 : w - (w - top)
      slope(
        k,
        [
          [-long, eaves + 0.1, deep],
          [long, eaves + 0.1, deep],
          [half, ridge, back],
          [-half, ridge, back],
        ],
        look
      )
    })
  k.box(0, ridge + 0.05, 0, 2 * top + 0.2, 0.16, 0.2, white)
  // Porch house on the walk, with a round-headed door
  k.at(0, 0, d + 1.65, -Math.PI / 2, () =>
    glasshouse(k, {
      long: 1.65,
      wide: 2.9,
      eaves: 3.1,
      ridge: 5,
      bar: white,
      glass,
      brick,
      open: ['left'],
      step: 0.7,
    })
  )
  k.at(0, 0, d + 3.3, 0, () => {
    const ring = arched(0, 0, 1.9, 3.1)
    for (let i = 2; i < ring.length; i++)
      k.tri([...ring[0], 0.05], [...ring[i - 1], 0.05], [...ring[i], 0.05], white)
    for (const x of [-0.4, 0.4]) {
      flat(k, x - 0.31, x + 0.31, 0.85, 2.05, 0.07, 'glass:#5f7474')
      flat(k, x - 0.31, x + 0.31, 0.12, 0.7, 0.07, '#dcdcd4')
    }
    const fan = arched(0, 2.12, 1.5, 0.83, 0.75)
    for (let i = 2; i < fan.length; i++)
      k.tri([...fan[0], 0.07], [...fan[i - 1], 0.07], [...fan[i], 0.07], 'glass:#5f7474')
    for (const x of [-0.35, 0, 0.35]) flat(k, x - 0.02, x + 0.02, 2.2, 2.9 - Math.abs(x) * 0.4, 0.08, white)
  })
}

const yaw = 0.1344
const paint: Place['paint'] = function* (k) {
  const at = (u: number, v: number, turn: number, draw: () => void) => {
    const [x, z] = range(u, v)
    rigid(k, k.ground(x, z), () => k.at(x, 0, z, yaw + turn, draw))
  }
  at(50.5, 11, 0, () =>
    glasshouse(k, {
      long: 40.5,
      wide: 2,
      eaves: 2.8,
      ridge: 4.4,
      step: 0.9,
      bar: white,
      glass,
      brick,
      door: 'both',
    })
  )
  yield
  at(14.3, 19.7, -Math.PI / 2, () => tiers(k, 6.9, 4.5))
  yield
  at(58.5, 19, 0, () => tropical(k))
  yield
  for (const [u, half, eaves, ridge] of low) {
    const long = (front - 13) / 2
    at(u, 13 + long, -Math.PI / 2, () =>
      glasshouse(k, {
        long,
        wide: half,
        eaves,
        ridge,
        step: 0.9,
        bar: white,
        glass,
        brick,
        open: ['left'],
        door: 'right',
      })
    )
    yield
  }
  // Boiler house and stores against the back of the corridor
  at(67, 7, 0, () => {
    for (const [turn, long, deep] of [
      [Math.PI, 9, 2],
      [Math.PI / 2, 2, 9],
      [-Math.PI / 2, 2, 9],
    ])
      k.at(0, 0, 0, turn, () => {
        flat(k, -long, long, -0.3, 2.35, deep, brick)
        if (long < 9) return
        for (const x of [-6, -1.5, 5]) k.box(x, 1.02, deep + 0.02, 0.95, 2.05, 0.06, '#4b5a4d')
        for (const x of [-3.8, 1.2, 3, 7.2]) k.box(x, 1.5, deep + 0.01, 1.1, 0.9, 0.06, white)
      })
    k.box(0, 2.4, -0.05, 18.3, 0.14, 4.3, '#7e8280')
  })
  yield
  // Gravel and low box edging between the houses, up to the walk
  const strip = (l: number, r: number) => [range(l, 27.9), range(r, 27.9), range(r, 13), range(l, 13)]
  for (const [l, r] of [
    [18.8, 23.6],
    [38.4, 42],
    [48, 49.9],
    [72.7, 76.2],
    [81.8, 85.2],
  ])
    pave(k, strip(l, r), -0.034, 'aggregate:#b8ab92')
  for (const [l, r] of [
    [19.2, 23.3],
    [38.7, 41.8],
    [73, 76],
    [82, 85],
  ]) {
    const line: Vec2[] = [range(l, 14.2), range(r, 14.2)]
    terrain(k, () => hedge(k, line, 0.7, 0.9, '#5d7a48'))
    yield
  }
}

/** Frame of a small building: X along the edge from its first corner to its second, building behind. */
const frame = (k: Kit, site: Feature, from: number, draw: (w: number, d: number, base: number) => void) => {
  const p = site.points,
    n = p.length,
    [a, b, c] = [p[from], p[(from + 1) % n], p[(from + 2) % n]]
  onSite(k, a, b, () =>
    draw(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]), foot(k))
  )
}
const pit =
  (eaves: number, ridge: number): NonNullable<Place['homes']>[string] =>
  (k, site) =>
    frame(k, site, 0, (w, d, base) =>
      k.at(w / 2, 0, -d / 2, Math.PI / 2, () =>
        glasshouse(k, {
          long: d / 2 - 0.05,
          wide: w / 2 - 0.05,
          eaves,
          ridge,
          base,
          step: 0.85,
          brick,
          glass,
          bar: white,
          door: 'both',
        })
      )
    )

/** Walls of a plain box in its own frame, with openings by side: front, right, rear, left. */
function shell(
  k: Kit,
  [l, b, r, f]: [number, number, number, number],
  [base, top]: Vec2,
  finish: string,
  holes: Opening[][] = []
) {
  const ring: Vec2[] = [
    [l, f],
    [r, f],
    [r, b],
    [l, b],
  ]
  ring.forEach((a, i) => on(k, a, ring[(i + 1) % 4], (w) => wall(k, [0, w, base, top], finish, holes[i] ?? [])))
}
const small = (x: number, y = 0.95, w = 1, h = 1.15): Opening =>
  sash(x, y, w, h, { panes: [2, 2], frame: white, sill: 'stone:#cfc7b6' })
function door(k: Kit, x: number, z: number, paint: string, w = 0.95) {
  k.box(x, 1.05, z + 0.02, w + 0.16, 2.2, 0.06, white)
  k.box(x, 1.02, z + 0.05, w, 2.05, 0.05, paint)
}

const homes: Place['homes'] = {
  w138142291: pit(1.7, 2.8),
  w138142292: pit(1.7, 2.9),
  w138142293: pit(1.7, 2.9),
  w138142289: pit(1.7, 2.9),
  w138142294: pit(1.7, 3.1),
  w138142290: pit(1.7, 3.1),
  w138142295: (k, site) =>
    frame(k, site, 0, (w, d) =>
      k.at(w / 2, 0, -d / 2, Math.PI / 2, () => tunnel(k, d / 2 - 0.05, w / 2 - 0.1, 3))
    ),
  // Shade houses in three rows with standing beds west of them
  w141329916: (k, site) =>
    frame(k, site, 0, (w, d, base) => {
      for (const [z, Z] of [
        [-1.5, -0.1],
        [-7.4, -3],
        [1 - d, -9],
      ]) {
        const [l, r] = [6.9, w - 0.2]
        k.box((l + r) / 2, 2.5, (z + Z) / 2, r - l, 0.05, Z - z, 'matte:#59655b')
        for (const [turn, x, at, long] of [
          [0, (l + r) / 2, Z, r - l],
          [Math.PI, (l + r) / 2, z, r - l],
          [Math.PI / 2, r, (z + Z) / 2, Z - z],
          [-Math.PI / 2, l, (z + Z) / 2, Z - z],
        ])
          k.at(x, 0, at, turn, () => {
            flat(k, -long / 2, long / 2, base, 2.5, -0.02, 'matte:#6b776a')
            fins(k, [-long / 2 + 0.05, long / 2 - 0.05], [base, 2.52], [-0.02, 0.03], {
              step: 2.3,
              thick: 0.09,
              finish: 'metal:#a3a9a6',
            })
          })
      }
      for (const z of [-2.4, -6, -9.6, -13]) {
        k.box(3.2, 0.2, z, 5.4, 0.9, 1.5, 'matte:#84725a')
        k.box(3.2, 0.68, z, 5.1, 0.1, 1.2, '#5f7a4a')
      }
    }),
  // Potting sheds behind the corridor
  w141329903: (k, site) => {
    const p = site.points
    if (p.length !== 8) return
    onSite(k, p[0], p[5], () => {
      const base = foot(k),
        w = 12.6
      shell(k, [0, -6.4, w, 0], [base, 3], brick, [
        [small(3), small(9.8)],
        [small(3.2)],
        [small(1.8), small(4), small(8.6), small(10.8)],
        [small(3.2)],
      ])
      door(k, 11.6, 0, '#4b5a4d')
      k.at(6.3, 0, -6.4, Math.PI, () => door(k, 0, 0, '#4b5a4d', 1.7))
      k.at(w / 2, 0, -3.2, 0, () =>
        pitched(k, { w: w / 2, d: 3.2, eaves: 3, ridge: 5, finish: slate, wall: brick, over: 0.25 })
      )
      shell(k, [1.75, 0, 8.4, 3.6], [base, 2.7], brick, [[small(1.4), small(5)]])
      k.box(5.08, 2.75, 1.8, 6.9, 0.14, 3.85, '#7e8280')
    })
  },
  // Workshops with one wide door towards the service yard
  w141329838: (k, site) =>
    frame(k, site, 0, (w, d, base) => {
      const lights = (n: number, long: number, skip = -1) =>
        Array.from({ length: n }, (_, i) => i)
          .filter((i) => i !== skip)
          .map((i) => small(((i + 0.5) * long) / n, 1.2, 1.5, 1.2))
      shell(k, [0, -d, w, 0], [base, 4.2], brick, [
        lights(4, w, 1),
        lights(4, d, 1),
        lights(4, w),
        lights(4, d),
      ])
      door(k, (1.5 * w) / 4, 0, '#48584f', 1.7)
      k.at(w, 0, (-1.5 * d) / 4, Math.PI / 2, () => {
        k.box(0, 1.6, 0.03, 3.3, 3.3, 0.08, '#c9ccc8')
        for (let i = 0; i < 10; i++) flat(k, -1.55, 1.55, 0.2 + i * 0.3, 0.23 + i * 0.3, 0.075, '#a9aeaa')
      })
      k.at(w / 2, 0, -d / 2, 0, () =>
        pitched(k, {
          w: w / 2,
          d: d / 2,
          eaves: 4.2,
          ridge: 5.4,
          finish: 'metal:#8d9491',
          wall: brick,
          over: 0.35,
        })
      )
    }),
  // The cottage: one floor under a long roof, with a taller range across its north end
  w138142283: (k, site) =>
    frame(k, site, 0, (w, d, base) => {
      const sunny: Opening[] = [small(2, 0.7, 1.2, 1.4), small(w - 2, 0.7, 1.2, 1.4)]
      const long = d - 6
      shell(k, [0, -long, w, 0], [base, 2.9], brick, [
        sunny,
        [small(3), small(6.4), small(12.6), small(15.4)],
        [],
        [small(2), small(5), small(11), small(14.4)],
      ])
      k.at(w, 0, -9.4, Math.PI / 2, () => door(k, 0, 0, '#365245'))
      k.at(w / 2, 0, -long / 2, Math.PI / 2, () =>
        pitched(k, {
          w: long / 2,
          d: w / 2,
          eaves: 2.9,
          ridge: 4.2,
          finish: slate,
          wall: brick,
          over: 0.35,
          hips: [2.4, 0],
        })
      )
      shell(k, [0.1, -d, w + 0.1, -long], [base, 4.4], brick, [
        [],
        [small(3, 0.9), small(3, 3, 1, 1.1)],
        [small(2, 0.9), small(w - 2, 0.9), small(2, 2.95, 1, 1.1), small(w - 2, 2.95, 1, 1.1)],
        [small(3, 0.9), small(3, 3, 1, 1.1)],
      ])
      k.at(w / 2 + 0.1, 0, -d + 3, 0, () =>
        pitched(k, { w: w / 2, d: 3, eaves: 4.4, ridge: 6.2, finish: slate, wall: brick, over: 0.3 })
      )
      chimney(k, w / 2, -long - 0.6, [3.6, 7.2], [1.1, 0.6], brick, 2)
    }),
}

export default { paint, homes } satisfies Place
