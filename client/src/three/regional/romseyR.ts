import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from './placeParts'

// The Romsey R by Harry Gray and Will Hill, unveiled in December 2018. Two equal
// letters lean together at the top like a tent, each on its own concrete plinth.
// Bronze sleepers lie across steel rails, with the wall showing between them.
// Form: Jo Edkins, https://www.theedkins.co.uk/jo/walks/sculpture.htm, and
//   John Sutton, 28 January 2019, https://www.geograph.org.uk/photo/6035496
// Height and width are scaled from the gable behind. The words cast on the
// sleepers are left out.
const bronze = ['metal:#6f665a', 'metal:#7a6c56', 'metal:#665f56'],
  rail = 'metal:#85837d',
  concrete = 'portland:#cfc9bb'
const tall = 2.58,
  rows = 19,
  gap = 0.042,
  plinth = 0.3

const between = (table: Vec2[], y: number) => {
  let i = 1
  while (i < table.length - 1 && table[i][0] < y) i++
  const [[a, p], [b, q]] = [table[i - 1], table[i]]
  return p + (q - p) * Math.max(0, Math.min(1, (y - a) / (b - a)))
}
// Heights up the letter with distances from its left edge.
const stemLeft: Vec2[] = [
    [0, 0.02],
    [0.13, 0.12],
    [0.3, 0.3],
    [0.55, 0.36],
    [2.2, 0.36],
    [2.32, 0.2],
    [2.58, 0.06],
  ],
  stemRight: Vec2[] = [
    [0, 1.02],
    [0.13, 0.94],
    [0.3, 0.86],
    [0.55, 0.82],
    [2.58, 0.82],
  ],
  legLeft: Vec2[] = [
    [0, 1.66],
    [0.14, 1.5],
    [0.3, 1.4],
    [0.6, 1.27],
    [0.9, 1.12],
    [1.2, 0.86],
  ],
  legRight: Vec2[] = [
    [0, 2.02],
    [0.14, 2.18],
    [0.3, 2.31],
    [0.42, 2.36],
    [0.421, 1.84],
    [0.65, 1.74],
    [0.95, 1.6],
    [1.2, 1.36],
  ]
/** Spans of bronze at one height. */
function spans(y: number): Vec2[] {
  const stem: Vec2 = [between(stemLeft, y), between(stemRight, y)]
  if (y < 1.2) {
    const leg: Vec2 = [between(legLeft, y), between(legRight, y)]
    return y > 0.42 && y < 0.56 ? [stem, leg, [2.1, 2.34]] : [stem, leg]
  }
  // The bowl, between two bars that run on from the stem
  const bend = (r: number, up: number) => r * Math.sqrt(Math.max(0, 1 - ((y - 1.89) / up) ** 2))
  const right = 1.2 + bend(0.78, 0.7)
  if (y < 1.45 || y > 2.33) return [[stem[0], right]]
  return [stem, [1.2 + bend(0.34, 0.45), right]]
}

/** Centre lines of the steel rails. */
const arc = (r: number, up: number) =>
  Array.from({ length: 7 }, (_, i): Vec2 => {
    const a = (i / 6 - 0.5) * Math.PI
    return [1.2 + r * Math.cos(a), 1.89 + up * Math.sin(a)]
  })
const rails: Vec2[][] = [
  [
    [0.47, 0.02],
    [0.47, 2.52],
  ],
  [
    [0.71, 0.02],
    [0.71, 2.52],
  ],
  arc(0.66, 0.6),
  arc(0.46, 0.5),
  [
    [1.78, 0.04],
    [1.55, 0.3],
    [1.4, 0.62],
    [1.24, 0.95],
    [1, 1.25],
  ],
  [
    [1.92, 0.04],
    [1.72, 0.35],
    [1.6, 0.66],
    [1.45, 0.98],
    [1.22, 1.25],
  ],
]

/** One letter. `at` puts a point of its upright plane where the letter leans. */
function letter(k: Kit, at: (x: number, y: number, z: number) => P3, seed: number) {
  const pitch = tall / rows
  for (let i = 0; i < rows; i++) {
    const [low, high] = [i * pitch + gap / 2, (i + 1) * pitch - gap / 2]
    const [a, b, mid] = [low, high, (low + high) / 2].map(spans)
    mid.forEach((span, j) => {
      // Where a stroke starts or ends inside a sleeper, use the shape at its middle.
      const [p, q] = a.length === mid.length && b.length === mid.length ? [a[j], b[j]] : [span, span]
      const [front, back] = [0.03, -0.012].map((z) => [
        at(p[0], low, z),
        at(p[1], low, z),
        at(q[1], high, z),
        at(q[0], high, z),
      ])
      const finish = bronze[(i * 2 + j + seed + 3) % 3]
      sheet(k, front, finish)
      sheet(k, [...back].reverse(), finish)
      front.forEach((_, e) => {
        const f = (e + 1) % 4
        sheet(k, [back[e], back[f], front[f], front[e]], finish)
      })
    })
  }
  for (const line of rails)
    line.slice(1).forEach(([x, y], i) => k.rod(...at(...line[i], -0.035), ...at(x, y, -0.035), 0.024, rail, 4))
}

/** Both letters on their plinths. Local +Z faces the street, and Y starts at the ground. */
export function romseyR(k: Kit) {
  const foot = 0.46,
    head = 0.06,
    lean = Math.asin((foot - head) / tall)
  for (const s of [1, -1]) {
    k.box(0.05, plinth / 2 - 0.1, s * foot, 2.5, plinth + 0.2, 0.44, concrete)
    letter(k, (x, y, z) => [x - 1.15, plinth + y * Math.cos(lean), s * (foot - y * Math.sin(lean)) + z], s)
  }
}
