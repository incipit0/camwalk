import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { tuft } from '../ruralParts'

// The swales and little bridges between the homes of Florey Terrace.
// Alison Brooks Architects, 25 August 2023, and Stephen Platt's evaluation,
// 1 June 2024, p 55. The shifts of the OSM path from one side to the other and
// the door pairs set the beds out. Widths, deck boards and plants estimated.
// https://alisonbrooksarchitects.com/knights-park-reconnaisance-eddington-cambridge/
// https://www.thinkhouse.org.uk/site/assets/files/3030/cqp0824.pdf#page=55
// The boards and drainage margins stay at walking level. Only soft leaves
// rise above the paving, clear of both the path and the house thresholds.
type Walk = {
  left: number
  right: number
  path: number
  apron: number
  north: number
  south: number
  bridges: [centre: number, wide: number][]
}
const walks: Walk[] = [
  {
    left: -72.55,
    right: -37,
    path: 45.88,
    apron: 52.11,
    north: 47.4,
    south: 51.09,
    bridges: [
      [-69, 2.7],
      [-57.54, 4.65],
      [-44.84, 4.65],
    ],
  },
  {
    left: 33.6,
    right: 79.3,
    path: 52.62,
    apron: 45.87,
    north: 47.1,
    south: 50.85,
    bridges: [
      [41.22, 4.77],
      [56.45, 4.77],
      [71.7, 4.77],
    ],
  },
]

// From the intersection of Aston Terrace with Milne Avenue. U runs along
// the terraces, and V down the avenue to the south-east.
const along = Math.sin(0.661),
  across = Math.cos(0.661)
function point(u: number, v: number): Vec2 {
  return [-2065.1 + along * u + across * v, -1938.7 - across * u + along * v]
}
function panel(k: Kit, l: number, r: number, n: number, s: number, y: number, finish: string) {
  k.convexGround([point(l, n), point(l, s), point(r, s), point(r, n)], y, finish)
}

const leaf = ['#778343', '#a5a054', '#768540', '#849451', '#a49652']
function bed(k: Kit, l: number, r: number, n: number, s: number) {
  panel(k, l, r, n, s, -0.009, 'aggregate:#a59d83')
  panel(k, l + 0.14, r - 0.14, n + 0.2, s - 0.2, -0.003, 'grass:#76834a')
  // A darker strip of sedges lies in the bottom of the shallow channel.
  const v = (n + s) / 2
  panel(k, l + 0.18, r - 0.18, v - 0.53, v + 0.53, 0.002, 'grass:#586c41')
  const count = Math.max(2, Math.floor((r - l) * 2.15))
  for (let j = 0; j < count; j++) {
    const u = l + 0.48 + ((r - l - 0.96) * j) / (count - 1)
    for (let row = -2; row <= 2; row++) {
      const a = j * 2.39 + row * 4.28
      const [x, z] = point(u + 0.103 * Math.sin(a), v + row * 0.555 + 0.137 * Math.cos(a))
      const h = 0.54 + 0.16 * Math.sin(a * 2.14) - 0.106 * Math.abs(row)
      tuft(k, x, z, h, leaf[(j + 2 + row) % leaf.length])
    }
  }
}

const boards = ['wood:#99846c', 'wood:#aa9179', 'wood:#a18c75', 'wood:#a99279']
function crossing(k: Kit, l: number, r: number, n: number, s: number) {
  panel(k, l, r, n, s, -0.005, 'wood:#53493f')
  const count = 22
  const at = (i: number) => n + ((s - n) * i) / count
  for (let i = 0; i < count; i++)
    panel(k, l + 0.077, r - 0.077, at(i) + 0.009, at(i + 1) - 0.009, 0.008, boards[i % boards.length])
  for (const x of [l, r - 0.067]) panel(k, x, x + 0.067, n, s, 0.014, 'wood:#806c55')
}

export default {
  *paint(k) {
    for (const { left, right, path, apron, north, south, bridges } of walks) {
      terrain(k, () =>
        panel(k, left, right, Math.min(path, apron), Math.max(path, apron), -0.026, 'flags:#d5c8b4')
      )
      let start = left
      for (const [centre, wide] of bridges) {
        const l = centre - wide / 2,
          r = centre + wide / 2
        terrain(k, () => {
          bed(k, start, l, north, south)
          crossing(k, l, r, north, south)
        })
        start = r
        yield
      }
      terrain(k, () => bed(k, start, right, north, south))
      yield
    }
  },
} satisfies Place
