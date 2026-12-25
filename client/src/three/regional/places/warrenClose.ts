import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { foundationLevel } from '../../foundations'
import { rigid, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, pave, shrub } from '../placeParts'
import {
  balconies,
  bars,
  boarding,
  boards,
  buff,
  deck,
  edge,
  frameWhite,
  juliet,
  oriel,
  paleBlue,
  pane,
  plane,
  rearWall,
  rhythm,
  roofLevel,
  ruled,
  slabGrey,
  steel,
  taupe,
  towerFront,
  towerSide,
  upstand,
  vents,
  type Frame,
  type Louvre,
  type Tint,
} from '../triangleFrames'
import plan, {
  beds,
  bench,
  bollards,
  cars,
  grit,
  lamps,
  lane,
  north,
  store,
  stores,
  vinter,
  vinterNorth,
  west,
} from './plans/warrenClose'

// Warren Close, Vinter Terrace and the Triangle flats, built about 2003 to 2006.
// Geograph photographs, CC BY-SA 2.0. Block B from the park: 8046034, John
// Sutton, 14 May 2025. Block C from the park: 7354650, Mr Ignavy, 30 May 2022,
// and its north end: 1041328, Sebastian Ballard, 31 July 2008. Courtyard: 994328
// and 1083156, 2008. South ends and gate: 7094931, 15 January 2022. Vinter
// Terrace: 1084626, 2008. Warren Close: 7563754 and 7563756, 30 July 2023, and
// 8269370, 12 March 2026. Rear of 50/60 Station Road: 8010124, 3 April 2025.
// Roofs: Environment Agency 1 m laser survey, December 2019.
// Estimated: louvre positions other than on Block B, the courtyard side of the
// long terrace, planting, parking bays and the exact lines of the kerbs. The
// courtyard is about a metre higher in life. Its steps are drawn flush here.

const groundAt = (k: Kit, site: Feature, x: number) => k.ground(x, 0.4) - foundationLevel(site)

/** Panels of Block B as left edge, colour, from the ground up. The first two rows are partly hidden by trees. */
const blockB = (
  [
    'B1.4 G5 N9 B13.1 P20.1 G23',
    'B1.4 G5 N9 B13.1 P20.1 G23',
    'G2.8 G4.8 N6.4 G13.1 P20.1 G21.1',
    'B1.4 N2.3 G7.6 N11.9 B13.1 P20.1 N21.1 P24.7',
    'G3 N5.3 P6.6 G7.8 B13.1 P20.1 P24.7',
    'B1.4 N5.3 G7.6 N11.1 N13.1 B20.1 B21.1 B24.7',
  ] as const
).map((row) =>
  row.split(' ').map((item): Louvre => {
    const tint = ({ B: 'blue', G: 'grey', N: 'green', P: 'pale' } as Record<string, Tint>)[item[0]],
      x = Number(item.slice(1)),
      w = x === 13.1 ? 1.12 : 0.92
    return [x + w / 2, tint, w]
  })
)

/** End of a block: boards over brick with a stack of box windows and a few small ones. */
function endWall(
  k: Kit,
  [x, X]: Vec2,
  base: number,
  top: number,
  change: number,
  { plinth, storey }: { plinth: number; storey: number },
  oriels: { at: number; tint: string; from?: number } | undefined,
  small: number[]
) {
  plane(k, x, X, base, Math.min(top, change), 0, buff)
  if (top > change + 0.4) boards(k, x, X, change, top, 0.03)
  k.box((x + X) / 2, top - 0.12, 0.05, X - x, 0.32, 0.12, frameWhite)
  for (let f = 0; plinth + (f + 1) * storey < top; f++) {
    const y = plinth + f * storey
    if (oriels && f >= (oriels.from ?? 1)) oriel(k, oriels.at, y + 0.35, oriels.tint)
    for (const u of small) pane(k, u, y + 0.95, 0.9, 1.25)
  }
}
/** Boarded corner with tall strip windows, on either face. */
function strip(k: Kit, [x, X]: Vec2, base: number, top: number, plinth: number, storey: number) {
  boards(k, x, X, base, top, 0.02, taupe, '#71695e')
  k.box((x + X) / 2, top - 0.12, 0.05, X - x, 0.32, 0.12, frameWhite)
  for (let y = plinth; y + 2.6 < top; y += storey)
    pane(k, (x + X) / 2, y + 0.3, 1.5, 2.25, { lights: 2, rows: 2 })
}

const homes: Place['homes'] = {
  /** Block A, stepping up from three storeys to six beside Warren Close. */
  w59278104(k, site) {
    const size = { plinth: 1.2, storey: 3.1 },
      change = 1.2 + 3 * 3.1
    const lines = Array.from({ length: 20 }, (_, i) => (i * 100.43) / 19)
    const steps = [0, lines[5], lines[10], lines[14], 100.43],
      top = (n: number) => roofLevel(size, n)
    const rise = (u: number) => 3 + steps.slice(1, 4).filter((s) => u > s + 0.01).length
    edge(k, site, 15, (_, base) => {
      balconies(k, base, {
        ...size,
        lines,
        storeys: lines.slice(1).map((x) => rise(x - 1)),
        depth: 1.8,
        crown: 0.8,
        panels: rhythm(lines, 2),
      })
      const back = (x: number) => -12.42 - 0.0092 * x
      steps.slice(1).forEach((X, i) => {
        const x = steps[i]
        deck(
          k,
          [
            [x, -1.8],
            [X, -1.8],
            [X, back(X)],
            [x, back(x)],
          ],
          top(i + 3)
        )
        if (i) upstand(k, [x, back(x)], [x, -1.8], top(i + 2), top(i + 3))
      })
      for (const [x, X, n] of [
        [33.48, 41.08, 4],
        [59.11, 65.99, 5],
        [84.03, 91.2, 6],
      ])
        deck(
          k,
          [
            [x, back(x) + 0.1],
            [X, back(X) + 0.1],
            [X, back(X) - 2.35],
            [x, back(x) - 2.35],
          ],
          top(n) + 0.02
        )
      for (const [i, x] of [12, 44, 63, 90].entries())
        vents(
          k,
          [
            [x, -7],
            [x + 7, -5],
          ],
          top(i + 3)
        )
    })
    // Along Warren Close, from the east. Distances run back along the courtyard side.
    for (const [i, from] of [
      [1, 100.45],
      [5, 84.03],
      [9, 59.11],
      [13, 33.48],
    ])
      edge(k, site, i, (w, base) => {
        const cut = steps.find((s) => s > from - w + 0.5 && s < from - 0.5)
        const x = cut === undefined ? w : from - cut
        rearWall(k, 0, x, base, top(rise(from - 1)), change, { ...size, seed: i })
        if (x < w) rearWall(k, x, w, base, top(rise(from - x - 1)), change, { ...size, seed: i + 2 })
      })
    for (const [i, n] of [
      [3, 6],
      [7, 5],
      [11, 4],
    ]) {
      edge(k, site, i - 1, (w, base) => towerSide(k, w, base, top(n), size, true))
      edge(k, site, i, (w, base) => towerFront(k, w, base, top(n), { ...size, step: groundAt(k, site, 1.75) }))
      edge(k, site, i + 1, (w, base) => towerSide(k, w, base, top(n), size, false))
    }
    edge(k, site, 0, (w, base) =>
      endWall(k, [1.8, w], base, top(6), change, size, { at: 5.6, tint: '#aac8a6' }, [10.2])
    )
    edge(k, site, 14, (w, base) =>
      endWall(k, [0, w - 1.8], base, top(3), 7.4, size, { at: 6.6, tint: '#aac8a6' }, [2.4])
    )
  },

  /** Block C, between the courtyard and the park. */
  w59278102(k, site) {
    const size = { plinth: 0.9, storey: 3.05 },
      change = 0.9 + 3 * 3.05,
      top = (n: number) => roofLevel(size, n)
    // Frames on both sides. Posts from the north on one and from the south on the other.
    const court = [0, 6.04, 12.08, 18.12, 24.16, 30.2, 36.2, 42.2, 48.2, 53.4, 58.6],
      park = [0, 5.67, 7.67, 13.35, 19.05, 24.72, 30.4, 32.4, 38.06, 43.72, 49.38]
    const common = { ...size, depth: 1.8, crown: 0.8 }
    edge(k, site, 2, (_, base) => {
      balconies(k, base, {
        ...common,
        lines: court,
        storeys: [6, 6, 6, 6, 6, 5, 5, 5, 4, 4],
        panels: rhythm(court, 4),
        open: [true, false],
      })
      deck(
        k,
        [
          [0, -1.8],
          [30.2, -1.8],
          [30.2, -13.6],
          [-0.12, -13.5],
        ],
        top(6)
      )
      deck(
        k,
        [
          [30.2, -1.8],
          [48.2, -1.8],
          [49.3, -13.6],
          [30.2, -13.6],
        ],
        top(5)
      )
      deck(
        k,
        [
          [48.2, -1.8],
          [61.3, -1.8],
          [50.86, -13.6],
          [49.3, -13.6],
        ],
        top(4)
      )
      deck(
        k,
        [
          [58.6, 0],
          [62.89, 0],
          [61.3, -1.8],
          [58.6, -1.8],
        ],
        top(4)
      )
      upstand(k, [30.2, -1.8], [30.2, -13.6], top(5), top(6))
      upstand(k, [48.2, -1.8], [49.3, -13.6], top(4), top(5))
      // The south corner comes forward to the line of the frame.
      strip(k, [58.6, 62.89], base, top(4), size.plinth, size.storey)
      k.at(58.6, 0, -1.8, -Math.PI / 2, () => plane(k, 0, 1.8, base, top(4), 0, taupe))
      vents(
        k,
        [
          [15, -7.6],
          [19, -6],
          [24, -9],
          [40, -8],
          [44, -6],
        ],
        top(5)
      )
      vents(
        k,
        [
          [9, -8],
          [13, -6],
        ],
        top(6)
      )
    })
    edge(k, site, 0, (_, base) => {
      balconies(k, base, {
        ...common,
        lines: park,
        storeys: [5, 5, 5, 5, 6, 6, 6, 6, 6, 6],
        panels: rhythm(park, 0, [1, 6]),
      })
      plane(k, -1.62, 0, base, change, -1.8, buff)
      boards(k, -1.62, 0, change, top(4), -1.8)
      // Stair doors under white canopies
      for (const x of [6.67, 31.4]) {
        const step = groundAt(k, site, x)
        k.box(x, step + 1.15, -0.02, 1.7, 2.3, 0.08, 'enamel:#4d9a5b')
        plane(k, x - 0.7, x + 0.7, step + 0.3, step + 2.1, 0.03, 'glass:#5d6b70')
        k.box(x, step + 1.15, 0.03, 0.08, 2.2, 0.04, 'enamel:#4d9a5b')
        k.box(x, step + 2.55, 0.3, 2.3, 0.16, 0.8, frameWhite)
      }
    })
    edge(k, site, 1, (w, base) =>
      endWall(k, [1.8, w - 1.8], base, top(6), change, size, { at: 6.4, tint: '#7fae7c' }, [11.3])
    )
    edge(k, site, 3, (_, base) => {
      strip(k, [0, 3.1], base, top(4), size.plinth, size.storey)
      k.at(0, 0, 0, 0, () =>
        endWall(k, [3.1, 18.2], base, top(4), change, size, { at: 9.2, tint: '#8fb9d3' }, [5.4, 13.2, 16.6])
      )
    })
  },

  /** The long terrace of three storeys on Vinter Terrace. */
  w59278103(k, site) {
    const y0 = 0.25,
      storey = 3.2,
      top = 10.15,
      terrace = 6.85
    // Brick fronts alternate with an upper storey set back behind a roof terrace.
    const tall: Vec2[] = [
      [-20.12, 1],
      [10, 22],
      [31, 43],
      [52, 61.8],
    ]
    const low: Vec2[] = [
      [1, 10],
      [22, 31],
      [43, 52],
    ]
    edge(k, site, 4, (_, ground) => {
      const base = ground - 0.1
      k.at(20.12, 0, 0, 0, () => {
        for (const [x, X] of tall) {
          plane(k, x, X, base, top, 0, buff)
          k.box((x + X) / 2, top - 0.1, 0.04, X - x, 0.26, 0.12, '#dcd8cc')
          const n = Math.round((X - x) / 5.4)
          for (let i = 0; i < n; i++)
            for (const s of [-1, 1]) {
              const u = x + ((i + 0.5) / n) * (X - x) + s * 0.95
              for (const f of [1, 2]) juliet(k, u, y0 + f * storey + 0.05)
              pane(k, u, y0 + 0.95, s < 0 ? 1.1 : 0.8, 1.25)
            }
        }
        for (const [x, X] of low) {
          plane(k, x, X, base, terrace + 0.35, 0, buff)
          k.box((x + X) / 2, terrace + 0.38, -0.06, X - x, 0.08, 0.3, '#dcd8cc')
          boards(k, x, X, terrace, top, -1.2, 'matte:#ded8c6', '#bdb7a5')
          k.box((x + X) / 2, top - 0.1, -1.16, X - x, 0.26, 0.12, '#dcd8cc')
          for (const s of [-1, 1]) {
            const u = (x + X) / 2 + s * 2.2
            plane(k, u - 0.9, u + 0.9, terrace, terrace + 2.15, -1.18, frameWhite)
            plane(k, u - 0.76, u + 0.76, terrace + 0.1, terrace + 2.02, -1.166, 'glass:#46525e')
          }
          for (let i = 0; i < 4; i++) {
            const u = x + 1.3 + i * 2.1
            juliet(k, u, y0 + storey + 0.05)
            if (i < 3) pane(k, u, y0 + 0.95, 1.1, 1.25)
          }
          deck(
            k,
            [
              [x, 0],
              [X, 0],
              [X, -1.2],
              [x, -1.2],
            ],
            terrace
          )
          for (const [at, turn] of [
            [x, 1],
            [X, -1],
          ])
            k.at(at, 0, turn > 0 ? 0 : -1.2, (turn * Math.PI) / 2, () =>
              plane(k, 0, 1.2, terrace, top, 0, buff)
            )
        }
        // Shared entrances with a canopy on posts, near the south end of each low part
        for (const x of [-6, 8.4, 29.4, 50.4]) {
          const step = k.ground(x, 0.4) - foundationLevel(site)
          k.box(x, step + 1.15, 0.03, 1.5, 2.3, 0.1, 'enamel:#3f83ad')
          for (const s of [-1, 1])
            plane(k, x + s * 0.36 - 0.25, x + s * 0.36 + 0.25, step + 0.8, step + 2.05, 0.095, 'glass:#46525e')
          k.box(x - 0.6, step + 2.72, 0.6, 4, 0.22, 1.3, '#e4dfd0')
          for (const u of [-2.4, 1.2]) k.box(x + u, step + 1.3, 1.1, 0.09, 2.6, 0.09, steel)
        }
        strip(k, [61.8, 64.94], base, top, y0 - 0.2, storey)
        deck(
          k,
          [
            [-19.15, -1.2],
            [63.94, -1.2],
            [55.87, -10.85],
            [-11.83, -10.31],
          ],
          top
        )
        for (const [x, X] of [...tall, [61.8, 64.94]])
          deck(
            k,
            [
              [x, 0],
              [X, 0],
              [X > 64 ? 63.94 : X, -1.2],
              [x < -20 ? -19.15 : x, -1.2],
            ],
            top
          )
        vents(
          k,
          [-8, -4, 6, 16, 20, 27, 37, 41, 48, 55].map((x, i): Vec2 => [x, -4 - (i % 3) * 1.6]),
          top
        )
      })
    })
    const lines = Array.from({ length: 13 }, (_, i) => (i * 64.76) / 12)
    edge(k, site, 2, (_, base) => {
      balconies(k, base, {
        lines,
        storeys: lines.slice(1).map(() => 3),
        plinth: 0.8,
        storey: 3.02,
        depth: 1.8,
        crown: 0.5,
        panels: rhythm(lines, 5),
      })
      for (const [x, X] of [
        [-1.5, 0],
        [64.76, 66.2],
      ])
        plane(k, x, X, base, top, -1.8, buff)
    })
    edge(k, site, 1, (_, base) => {
      strip(k, [0, 3.1], base, top, y0 - 0.2, storey)
      endWall(k, [3.1, 14.15], base, top, 99, { plinth: y0, storey }, { at: 9, tint: '#58a95a' }, [5.4, 12.8])
    })
    edge(k, site, 3, (w, base) =>
      endWall(k, [2.3, w], base, top, 99, { plinth: y0, storey }, undefined, [4.4, 8, 11.6])
    )
  },

  /** Block B, seen from the park. */
  w138152005(k, site) {
    const size = { plinth: 1.2, storey: 3.2 },
      top = roofLevel(size, 6),
      change = 1.2 + 3 * 3.2
    const lines = [0, 1.2, 6.3, 13, 14.3, 20.9, 25.6, 27.12]
    edge(k, site, 9, (_, base) => {
      const frame: Frame = {
        ...size,
        lines,
        storeys: lines.slice(1).map(() => 6),
        depth: 1.45,
        crown: 0.4,
        from: 1.66,
        panels: (b, f) => blockB[f].filter(([x]) => x > lines[b] && x < lines[b + 1]),
      }
      balconies(k, base, frame)
      deck(
        k,
        [
          [1.66, -1.45],
          [27.12, -1.45],
          [27.15, -13.87],
          [1.68, -13.85],
        ],
        top
      )
      deck(
        k,
        [
          [10.73, -13.75],
          [17.81, -13.75],
          [17.81, -16],
          [10.73, -15.98],
        ],
        top + 0.02
      )
      vents(
        k,
        [
          [8, -7],
          [12, -5],
          [16, -9],
          [21, -8],
          [23, -5],
        ],
        top
      )
    })
    edge(k, site, 0, (w, base) => endWall(k, [1.45, w], base, top, change, size, undefined, [3.4, 7.6, 11.6]))
    for (const i of [1, 5])
      edge(k, site, i, (w, base) => rearWall(k, 0, w, base, top, change, { ...size, seed: i }))
    edge(k, site, 2, (w, base) => towerSide(k, w, base, top, size, true))
    edge(k, site, 3, (w, base) => towerFront(k, w, base, top, { ...size, step: groundAt(k, site, 1.75) }))
    edge(k, site, 4, (w, base) => towerSide(k, w, base, top, size, false))
    edge(k, site, 6, (w, base) => endWall(k, [0, w], base, top, change, size, undefined, [2.4, 6, 9.6]))
  },

  /** Substation at the bend of Warren Close. Its roof rises to the north. */
  w964700717(k, site) {
    const [low, high] = [2.4, 3.2]
    // East and west ends, whose tops follow the roof
    for (const [i, a, b] of [
      [0, low, high],
      [2, high, low],
    ])
      edge(k, site, i, (w, base) => {
        k.tri([0, base, 0], [w, base, 0], [w, b, 0], buff)
        k.tri([0, base, 0], [w, b, 0], [0, a, 0], buff)
        for (const [y, h, tint] of [
          [0.02, 0.2, frameWhite],
          [0.15, 0.07, '#4a4d50'],
        ] as const)
          k.box(w / 2, (a + b) / 2 + y, 0.1, w + 0.5, h, 0.24, tint, 0, 0, Math.atan2(b - a, w))
        if (!i) ruled(k, [2.3, 2.9, 0.55, 1.35, 0.03], 'perforated:#c9c8bd', 7, 0.05)
      })
    edge(k, site, 1, (w, base) => {
      plane(k, 0, w, base, high, 0, buff)
      k.box(w / 2, high + 0.02, 0.18, w + 0.3, 0.2, 0.08, frameWhite)
    })
    edge(k, site, 3, (w, base) => {
      plane(k, 0, w, base, low, 0, buff)
      const step = groundAt(k, site, 5.6)
      ruled(k, [4.7, 6.5, step + 0.03, step + 2.1, 0.03], 'perforated:#8b9296', 18, 0.12)
      for (const x of [4.7, 5.6, 6.5]) k.box(x, step + 1.07, 0.04, 0.07, 2.14, 0.05, 'metal:#7e8589')
      k.box(w / 2, low + 0.02, 0.18, w + 0.3, 0.2, 0.08, frameWhite)
    })
    edge(k, site, 0, (w) => {
      const up = (high - low) / w,
        at = (x: number, z: number): [number, number, number] => [x, low + up * x + 0.15, z]
      const roof = 'matte:#55585a'
      k.tri(at(-0.22, 0.22), at(w + 0.22, 0.22), at(w + 0.22, -8.8), roof)
      k.tri(at(-0.22, 0.22), at(w + 0.22, -8.8), at(-0.22, -8.8), roof)
    })
  },

  /** Dark brick store behind 50/60 Station Road, with timber gates. */
  w964700718(k, site) {
    const top = 2.6,
      brick = 'brick:#665d51'
    for (let i = 0; i < 4; i++)
      edge(k, site, i, (w, base) => {
        plane(k, 0, w, base, top, 0, brick)
        k.box(w / 2, top, -0.08, w + 0.04, 0.12, 0.26, '#a9a398')
        if (i !== 1) return
        const step = groundAt(k, site, w / 2)
        for (const s of [-1, 1]) {
          k.box(w / 2 + s * 0.62, step + 1.1, 0.03, 1.2, 2.1, 0.06, 'matte:#6d5b48')
          for (let j = 0; j < 10; j++)
            plane(
              k,
              w / 2 + s * 0.62 - 0.56,
              w / 2 + s * 0.62 + 0.56,
              step + 0.2 + j * 0.2,
              step + 0.23 + j * 0.2,
              0.072,
              '#3f362c'
            )
        }
      })
    k.at(0, 0, 0, 0, () => deck(k, site.points, top + 0.02, 'matte:#6f716c'))
  },
}

// Ground levels. Feet stand on the bare terrain, at 0.
const road = -0.01,
  flagged = -0.014,
  trim = -0.004,
  painted = -0.003,
  // Clears the standard roads that end under these streets, at -0.009
  ending = -0.0065
const charcoal = 'herringbone:#85868c',
  brown = 'herringbone:#cfc4b6',
  flags = 'flags:#e2d2b2',
  granite = 'stone:#d6d5d1',
  yellow = 'marking:#d9b43c',
  white = 'marking:#dcdacf'

/** Points of a line moved to its right, with the corners mitred. */
function beside(line: Vec2[], offset: number | number[]): Vec2[] {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)],
      r = typeof offset === 'number' ? offset : offset[i]
    const n = (u: Vec2, v: Vec2): Vec2 => [(u[1] - v[1]) / length(u, v), (v[0] - u[0]) / length(u, v)]
    const m = i ? n(a, p) : n(p, b),
      e = i < line.length - 1 ? n(p, b) : m,
      fit = r / Math.max(0.5, 1 + m[0] * e[0] + m[1] * e[1])
    return [p[0] + (m[0] + e[0]) * fit, p[1] + (m[1] + e[1]) * fit]
  })
}
/** A band between two offsets to the right of a line. */
function band(k: Kit, line: Vec2[], l: number, r: number, y: number, finish: string) {
  const [p, q] = [beside(line, Math.min(l, r)), beside(line, Math.max(l, r))]
  terrain(k, () =>
    line.slice(1).forEach((_, i) => {
      const [a, b, c, d] = [p[i], q[i], q[i + 1], p[i + 1]].map(([x, z]): [number, number, number] => [x, y, z])
      k.tri(a, b, c, finish)
      k.tri(a, c, d, finish)
    })
  )
}
/** Point at a distance from a on the way to b. */
const towards = (a: Vec2, b: Vec2, by: number): Vec2 => [
  a[0] + ((b[0] - a[0]) * by) / length(a, b),
  a[1] + ((b[1] - a[1]) * by) / length(a, b),
]
/** Smooth corner from a to b, bending towards c. */
const corner = (a: Vec2, c: Vec2, b: Vec2, n = 7): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    return [0, 1].map((j) => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * c[j] + t * t * b[j]) as Vec2
  })
/** Flush granite kerb behind the right side of a line, and yellow lines on the road before it. */
function kerb(k: Kit, line: Vec2[], lines = false) {
  band(k, line, -0.03, 0.3, trim, granite)
  if (lines) for (const r of [-0.24, -0.42]) band(k, line, r - 0.05, r + 0.05, painted, yellow)
}
const outlineOf = (id: string) => region.buildings.find((b) => b.id === id)!.points

// Kerbs. Each runs with the road on its left.
const eastKerb: Vec2[] = [
  ...corner(north(67.5, -5.4), north(67.5, -2.95), north(64.6, -2.95), 4),
  north(5.4, -2.95),
]
const officeKerb: Vec2[] = [
  north(5.4, 2.95),
  ...corner(north(56, 2.95), west(2.95, -2.7), west(11.5, -2.7), 9),
  west(20.5, -2.7),
  ...corner(west(22, -2.6), west(25.5, 0), west(30, 2.75), 5),
  west(122, 2.75),
]
const flatsKerb: Vec2[] = [
  west(122, -2.75),
  west(113.4, -2.75),
  west(112, -4),
  west(111.6, -7.6),
  ...corner(west(4.4, -7.6), west(0.7, -7.6), lane(9, 3), 5),
]
const laneAxis: Vec2[] = [
  lane(9, 0),
  [1171.7, 1186.1],
  [1169.9, 1199.1],
  [1161.3, 1204.4],
  [1154.2, 1207.7],
  [1138.9, 1212.4],
  [1121.2, 1221.3],
  [1118.5, 1232.1],
  [1110, 1236.7],
  [1099.6, 1242.1],
]
// The lane runs close to the halls and the restaurant, so it widens to the other side.
const laneWest = beside(laneAxis, [3, 3, 3, 2.6, 2.8, 3, 2.4, 2.4, 4.4, 4.6]),
  laneEast = beside(laneAxis, [-3, -3, -3, -2.2, -1.6, -1.2, -2, -2, -0.4, -0.3])
const terraceAxis: Vec2[] = [[1065.3, 1110.2], [1092.9, 1162.2], vinter(59.4, 0)]
const terraceEast = beside(terraceAxis, -2.5),
  terraceWest = beside(terraceAxis, 2.5)
const yardLane: Vec2[] = [
  [1254.5, 1122.6],
  [1250.1, 1122.5],
  [1231, 1118],
  [1228, 1119.4],
  [1225.9, 1121.7],
  [1223.9, 1124.6],
  [1222.8, 1127.8],
]
const drive: [Vec2, Vec2] = [
  [1188.6, 1118.82],
  [1210.7, 1124.1],
]

function* paving(k: Kit) {
  const blockA = outlineOf('w59278104'),
    terrace = outlineOf('w59278103'),
    blockC = outlineOf('w59278102'),
    blockB = outlineOf('w138152005')
  // Warren Close, with its parking bays in the same blocks
  pave(
    k,
    [
      ...officeKerb,
      ...flatsKerb,
      lane(9, -3),
      lane(2.6, -3),
      ...corner(north(71.4, -5.4), north(70.4, -5.4), north(70, -5.6), 2),
      ...eastKerb,
    ],
    road,
    charcoal
  )
  yield
  pave(k, [...laneWest, ...[...laneEast].reverse()], road, brown)
  yield
  // Vinter Terrace meets the standard end of the street to its west, so it lies just above that.
  pave(k, [...terraceEast, ...[...terraceWest].reverse()], ending, charcoal)
  pave(k, [west(112, -2.75), west(112, 2.75), west(122, 2.75), west(122, -2.75)], ending, charcoal)
  pave(k, [vinter(12.6, 2.4), vinter(51.8, 2.4), vinter(51.8, 5.2), vinter(12.6, 5.2)], road, charcoal)
  band(k, drive, -2.1, 2.1, road, 'asphalt:#8e8f91')
  yield

  // Flags. East of the northern leg, then its other side with the corner and the north side
  pave(k, [...eastKerb, north(5.4, -5.1), [1202, 1061.8], [1188.9, 1116.1]], flagged, flags)
  const offices = outlineOf('w45826573'),
    twentyTwo = outlineOf('w45675961'),
    fora = outlineOf('w1416318379')
  pave(
    k,
    [
      ...officeKerb,
      west(122, 5.4),
      fora[3],
      fora[0],
      twentyTwo[3],
      twentyTwo[0],
      offices[3],
      offices[0],
      north(56.6, 6.95),
      north(56.6, 5.3),
      north(5.4, 5.3),
    ],
    flagged,
    flags
  )
  yield
  // Service way between the two offices
  pave(k, [twentyTwo[0], offices[3], offices[2], twentyTwo[1]], -0.024, 'asphalt:#a3a29f')
  // Before Block A, round both its ends and beside Vinter Terrace
  pave(
    k,
    [...flatsKerb.slice(1), lane(18, 3), blockA[0], ...blockA.slice(1, 15), west(116, -8)],
    flagged,
    flags
  )
  yield
  pave(
    k,
    [
      west(113.4, -2.75),
      west(119, -2.75),
      [1066.3, 1103.5],
      terraceEast[0],
      vinterNorth(6, -2.5),
      blockA[15],
      blockA[14],
      west(116, -8),
      west(111.6, -7.6),
      west(112, -4),
    ],
    flagged,
    flags
  )
  pave(
    k,
    [vinterNorth(6, -2.5), ...terraceEast.slice(1), terrace[1], terrace[0], terrace[4], blockA[15]],
    flagged,
    flags
  )
  yield
  // Beside Block C and round to the end of Vinter Terrace
  pave(
    k,
    [
      ...[lane(18, 3), ...laneWest.slice(1, 7)],
      terraceWest[2],
      terraceEast[2],
      terrace[1],
      blockC[3],
      blockC[0],
      blockC[1],
      blockA[0],
    ],
    flagged,
    flags
  )
  yield
  // Courtyard round the mapped lawn
  const lawn: Vec2[] = [
    [1134.3, 1186.8],
    [1143.8, 1142.3],
    [1107.2, 1133],
  ]
  pave(
    k,
    [blockA[15], blockA[0], blockC[1], blockC[2], lawn[1], lawn[2], terrace[3], terrace[4]],
    flagged,
    flags
  )
  pave(k, [lawn[1], blockC[2], blockC[3], lawn[0]], flagged, flags)
  pave(k, [lawn[2], lawn[0], blockC[3], terrace[1], terrace[2], terrace[3]], flagged, flags)
  yield
  // Long shallow steps before Block C, drawn as dark nosings in level paving
  const [n, s] = [blockC[2], blockC[3]],
    foot = (t: number): Vec2 => [n[0] + (s[0] - n[0]) * t, n[1] + (s[1] - n[1]) * t]
  for (let i = 1; i < 10; i++)
    band(k, [foot(0.1), foot(0.9 - i * 0.02)], i * 0.5, i * 0.5 + 0.09, trim, 'flags:#5f5d58')
  // The flight between the courtyard and the lane
  for (let i = 0; i < 9; i++) {
    const at = 1.2 + i * 0.45
    band(k, [lane(20.2, 3.4 + at), lane(25.2, 3.4 + at)], -0.045, 0.045, trim, 'flags:#5f5d58')
  }
  yield
  // Round Block B, and between it and the lane behind the offices
  pave(
    k,
    [drive[0], drive[1], [1212.6, 1121.8], [1188.9, 1116.1]].map((p, i) =>
      i < 2 ? beside(drive, -2.1)[i] : p
    ) as Vec2[],
    flagged,
    flags
  )
  pave(
    k,
    [
      ...beside(drive, 2.1).reverse(),
      lane(3, -3),
      lane(21.4, -3),
      blockB[9],
      ...[...blockB.slice(1, 9)].reverse(),
    ],
    flagged,
    flags
  )
  pave(
    k,
    [
      [1212.6, 1121.8],
      [1218.7, 1096.8],
      [1228.4, 1099.1],
      [1224.9, 1113.4],
      [1246.5, 1118.6],
      [1254.5, 1120.5],
      [1254.5, 1129.2],
      [1235.3, 1121.3],
      [1232.4, 1122.9],
      [1227, 1128.5],
      [1226.9, 1140.6],
      [1223, 1144.4],
      [1216.8, 1142.8],
      [1213.3, 1150.9],
      [1211.5, 1145.3],
      [1214.7, 1131.8],
      beside(drive, 2.1)[1],
      beside(drive, -2.1)[1],
    ],
    flagged,
    flags
  )
  // Lower strips close the seams with the forecourt and with the paving of Brookgate and Mill Park.
  band(
    k,
    [
      [1246.5, 1118.6],
      [1254.5, 1120.5],
    ],
    -0.3,
    0.3,
    flagged - 0.004,
    flags
  )
  band(k, [north(5.4, -5.1), [1202, 1061.8], [1201, 1065.9]], -0.4, 0.4, flagged - 0.004, flags)
  band(k, laneEast.slice(3, 7), -0.9, -0.2, -0.03, flags)
  for (const line of [
    [
      [1185, 1052.3],
      [1189, 1053],
      [1194.5, 1054.3],
    ],
    [
      [1200.3, 1055.6],
      [1204.5, 1056.3],
      [1215, 1058.9],
      [1230, 1062.8],
    ],
  ] as Vec2[][])
    band(k, line, -0.3, 0.3, -0.03, flags)
  band(k, [terraceEast[2], terraceWest[2]], -0.4, 0.4, flagged - 0.004, flags)
  band(
    k,
    [
      [1188.5, 1116],
      [1187.4, 1121.4],
    ],
    -0.4,
    0.4,
    -0.03,
    charcoal
  )
  yield
  band(k, yardLane, -2.2, 2.2, -0.005, brown)
  for (const r of [-2.2, 1.95]) band(k, yardLane, r, r + 0.25, 0.001, granite)
  yield
  // Beside and behind the restaurant, and the setts at the mouth of the lane
  pave(
    k,
    [
      [1104.5, 1256.1],
      [1116.3, 1250.3],
      [1118, 1251.6],
      [1106.6, 1256.8],
    ],
    flagged,
    flags
  )
  pave(
    k,
    [
      towards(laneWest[9], laneWest[8], 1.8),
      laneWest[9],
      [1095.2, 1236.7],
      [1089.8, 1236.2],
      [1095.1, 1244.69],
      [1098.1, 1243.2],
      laneEast[9],
      towards(laneEast[9], laneEast[8], 1.8),
    ],
    ending,
    'setts:#a08a72'
  )
  yield
  kerb(k, eastKerb, true)
  kerb(k, officeKerb, true)
  kerb(k, flatsKerb)
  yield
  kerb(k, laneWest)
  kerb(k, [...laneEast.slice(0, 7)].reverse())
  kerb(k, [...terraceEast].reverse())
  kerb(k, terraceWest)
  // Change of paving at the start of the lane and at Station Road
  band(k, [lane(9, 3), lane(9, -3)], -0.2, 0.2, trim, granite)
  band(k, [north(5.4, 2.95), north(5.4, -2.95)], -0.75, 0, trim, 'setts:#a9a59c')
  yield
  // Bays before Block A and beside the fence
  for (const [from, to] of [
    [35.8, 50.4],
    [54, 80.4],
    [84, 111],
  ]) {
    const n = Math.round((to - from) / 2.45)
    for (let i = 0; i <= n; i++) {
      const s = from + ((to - from) * i) / n
      band(k, [west(s, -2.9), west(s, -7.5)], -0.045, 0.045, painted, white)
    }
  }
  for (let s = 14.5; s < 52; s += 6.1) band(k, [vinter(s, 2.7), vinter(s, 5.1)], -0.045, 0.045, painted, white)
  band(k, [vinter(12.6, 2.72), vinter(51.8, 2.72)], -0.045, 0.045, painted + 0.004, white)
}

const galvanised = 'metal:#8b9294',
  stainless = 'metal:#b4b9bb',
  black = 'metal:#2b2e30'
/** Black column with a curved arm and a flat round head, reaching along local +Z. */
function lamp(k: Kit) {
  k.cyl(0, 0.6, 0, 0.085, 0.095, 1.4, black, 10)
  k.cyl(0, 3.4, 0, 0.05, 0.065, 4.6, black, 8)
  const arm: Vec2[] = [
    [5.7, 0],
    [6, 0.12],
    [6.14, 0.42],
    [6.16, 0.85],
  ]
  arm.slice(1).forEach(([y, z], i) => k.rod(0, arm[i][0], arm[i][1], 0, y, z, 0.032, black, 6))
  k.cyl(0, 6.17, 1.1, 0.24, 0.35, 0.1, black, 16)
  k.cyl(0, 6.105, 1.1, 0.29, 0.29, 0.03, '#e4e2d3', 16)
}
/** Name of a street on two short posts, facing local +Z. */
function plate(k: Kit, text: string) {
  for (const s of [-1, 1]) k.box(s * 0.6, 0.36, -0.04, 0.06, 0.9, 0.05, 'metal:#2f3231')
  k.box(0, 0.68, 0, 1.5, 0.24, 0.025, '#eeece4')
  k.sign(0, 0.68, 0.015, 1.46, 0.2, text, '#f0eee6', '#22231f', 0, {
    font: 'Arial,sans-serif',
    weight: 600,
    height: 0.56,
  })
}
/** Ribbed grey store for bins. */
function slatted(k: Kit, outline: Vec2[], height: number) {
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % 4]
    // The outline may run either way, so face each side away from the middle.
    const m = outline.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0])
    const out = (b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0]) < 0
    const [p, q] = out ? [a, b] : [b, a]
    k.at(p[0], 0, p[1], yawOf(p, q), () =>
      ruled(k, [0, length(p, q), -0.1, height, 0], 'perforated:#8d9598', height / 0.13, 0.19)
    )
  })
}

function* furniture(k: Kit) {
  terrain(k, () => {
    for (const [x, z] of bollards) {
      k.cyl(x, 0.48, z, 0.055, 0.055, 1.06, stainless, 10)
      k.cyl(x, 1.02, z, 0.05, 0.057, 0.02, '#d5d8d8', 10)
    }
    for (const [[x, z], yaw] of lamps) k.at(x, 0, z, yaw, () => lamp(k))
  })
  yield
  for (const [i, [centre, yaw, paint]] of cars.entries()) {
    parkedCar(k, {
      way: i < 5 ? 'w1171311809' : 'w27281044',
      segment: 0,
      centre,
      yaw,
      paint,
      scale: 1 - (paint % 3) * 0.058,
      height: paint % 2 ? 1.05 : 0.982,
    })
    yield
  }
  // Guards and round grilles at the trees beside the offices and the lane
  for (const [i, [x, z]] of plan.trees.entries()) {
    if (i > 4 && (i < 9 || i > 12)) continue
    terrain(k, () =>
      k.at(x, 0, z, 0.23, () => {
        k.cyl(0, 0, 0, 0.62, 0.62, 0.02, '#3d3a36', 14)
        if (i > 4) return
        for (const [u, v] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ])
          k.rod(u * 0.27, 0, v * 0.27, u * 0.19, 1.7, v * 0.19, 0.016, black, 4)
        for (const [y, r] of [
          [0.25, 0.27],
          [0.5, 0.26],
          [1.6, 0.2],
        ])
          for (const s of [-1, 1]) {
            k.box(0, y, s * r, 2 * r, 0.035, 0.02, black)
            k.box(s * r, y, 0, 0.02, 0.035, 2 * r, black)
          }
      })
    )
  }
  yield
  for (const [name, outline] of beds) yield* bed(k, name, outline)
  terrain(k, () => {
    for (const outline of stores) {
      slatted(k, outline, 1.5)
    }
    slatted(k, store, 1.6)
  })
  for (const [outline, y] of [
    ...stores.map((s): [Vec2[], number] => [s, 1.5]),
    [store, 1.6] as [Vec2[], number],
  ])
    pave(k, outline, y, 'metal:#7d8588')
  yield

  boardFence(k, plan.walls[0][1], 1.8, '#7d6248')
  // Close boards on the side towards the road
  along(k, [...plan.walls[0][1]].reverse(), 3.66, (w) =>
    ruled(k, [-w / 2, w / 2, 0.16, 1.8, 0.034], 'perforated:#c4a884', w / 0.15, 0.21, true)
  )
  yield
  // Brick and railings across the south side of the courtyard, with the gate open
  for (const [, line] of plan.walls.slice(1, 3)) {
    along(k, line, 3, (w, _, last) => {
      k.box(0, 0.35, 0, w + 0.01, 1, 0.24, buff)
      k.box(0, 0.88, 0, w + 0.01, 0.1, 0.28, '#4d4a46')
      for (let x = 0.09 - w / 2; x < w / 2; x += 0.13) plane(k, x, x + 0.024, 0.93, 1.8, 0.02, galvanised)
      k.box(0, 1.74, 0, w, 0.05, 0.05, galvanised)
      for (const x of last ? [-w / 2, w / 2] : [-w / 2]) k.box(x, 1.32, 0, 0.09, 1.02, 0.09, galvanised)
    })
  }
  const gate: [Vec2, Vec2] = [
    [1130.1, 1207.5],
    [1129.5, 1206],
  ]
  along(k, gate, 3, (w) => {
    for (let x = 0.09 - w / 2; x < w / 2; x += 0.13) plane(k, x, x + 0.024, 0.1, 1.8, 0, galvanised)
    for (const y of [0.12, 1.74]) k.box(0, y, 0, w, 0.05, 0.05, galvanised)
  })
  yield
  // Slatted timber on brick, north of Block C
  along(k, plan.walls[3][1], 2.2, (w, _, last) => {
    k.box(0, 0.35, 0, w + 0.01, 0.9, 0.3, buff)
    for (let y = 0.92; y < 2.6; y += 0.2) k.box(0, y, 0, w, 0.13, 0.04, 'matte:#a5805c')
    for (const x of last ? [-w / 2, w / 2] : [-w / 2]) k.box(x, 1.3, -0.05, 0.1, 2.6, 0.08, 'matte:#8a6a4c')
  })
  along(k, plan.walls[4][1], 4, (w) => {
    k.box(0, 0.65, 0, w, 1.7, 0.24, buff)
    k.box(0, 1.53, 0, w + 0.04, 0.07, 0.32, '#e6e3d8')
  })
  yield
  const yellowBin = 'enamel:#d9a81e'
  rigid(k, k.ground(...grit), () =>
    k.at(grit[0], 0, grit[1], 1.342, () => {
      k.box(0, 0.36, 0, 0.95, 0.68, 0.62, yellowBin)
      k.box(0, 0.78, -0.02, 1.02, 0.18, 0.7, yellowBin)
      k.box(0, 0.68, 0.02, 1, 0.03, 0.68, '#7d6212')
    })
  )
  const [p, , q] = bench
  rigid(k, k.ground(...p), () =>
    k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, 0.852, () => {
      for (const v of [-0.15, 0, 0.15]) k.box(0, 0.45, v, 4.95, 0.06, 0.12, 'matte:#4f4238')
      for (const u of [-2.1, -0.7, 0.7, 2.1]) k.box(u, 0.2, 0, 0.1, 0.44, 0.38, black)
    })
  )
  const names: [Vec2, number, string][] = [
    [north(8.6, 4.8), Math.PI - 0.23, 'WARREN CLOSE'],
    [vinter(3.4, -3.6), -Math.PI / 2 - 0.45, 'VINTER TERRACE'],
    [vinter(56.4, -3.6), 0.45, 'VINTER TERRACE'],
  ]
  terrain(k, () => {
    for (const [[x, z], yaw, text] of names) k.at(x, 0, z, yaw, () => plate(k, text))
  })
}

/** Kerbed planting. Tall grasses and low shrubs, or white hydrangeas by the service box. */
function* bed(k: Kit, name: string, outline: Vec2[]) {
  const brick = name.startsWith('court'),
    rim = brick ? 0.42 : 0.14
  pave(k, outline, rim - 0.05, 'aggregate:#6a584a')
  along(k, [...outline, outline[0]], 4, (w) => {
    if (brick) k.box(0, rim / 2 - 0.06, 0, w + 0.1, rim + 0.12, 0.2, buff)
    else k.box(0, rim / 2 - 0.05, 0, w + 0.05, rim + 0.1, 0.12, granite)
  })
  yield
  const [a, b, c, d] = outline,
    long = length(a, b) > length(b, c),
    [p, q, r, s] = long ? [a, b, c, d] : [b, c, d, a]
  const run = length(p, q),
    deep = length(q, r),
    n = Math.max(2, Math.round(run / 0.95))
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      v = deep < 2 ? [0.32, 0.66][i % 2] : [0.22, 0.75][i % 2]
    const mix = (u: Vec2, w: Vec2): Vec2 => [u[0] + (w[0] - u[0]) * t, u[1] + (w[1] - u[1]) * t]
    const [near, far] = [mix(p, q), mix(s, r)]
    const x = near[0] + (far[0] - near[0]) * v,
      z = near[1] + (far[1] - near[1]) * v
    if (name === 'hydrangeas') shrub(k, x, z, 1 - (i % 2) * 0.25, i % 3 === 1 ? '#3f5f38' : '#cdd5a4')
    else if (i % 5 < 2)
      rigid(k, k.ground(x, z), () =>
        clump(k, [x, rim - 0.06, z], 0.85, 0.7, i % 2 ? '#a9a77a' : '#8fa06c', { seed: i, cards: 10 })
      )
    else shrub(k, x, z, 0.62 + ((i * 3) % 4) * 0.09, ['#5d7f45', '#6f7f4c', '#7a8f52', '#557340'][i % 4])
    if (i % 6 === 5) yield
  }
}

const place: Place = {
  homes,
  *paint(k) {
    yield* paving(k)
    yield* furniture(k)
  },
}
export default place
