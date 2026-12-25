import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length } from '../streetPlan'
import { band } from './groveJudgeParts'
import { hedge, shrub } from './placeParts'
import { railings } from './trumpingtonFronts'

// The green strip between Brookside and Trumpington Road.
const mud = 'aggregate:#6f5f49',
  water = 'water:#33483f'
const between = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** Level strip in pieces of about 4 m, so that the ground never cuts through a long one. */
function lay(k: Kit, line: Vec2[], width: number, y: number, finish: string) {
  line.slice(1).forEach((b, i) => {
    const n = Math.ceil(length(line[i], b) / 4),
      points = Array.from({ length: n + 1 }, (_, j) => between(line[i], b, j / n))
    band(k, points, width, y, finish)
  })
}
/** The brook between muddy edges, with tufts of sedge on alternate banks. */
export function* stream(k: Kit, runs: [line: Vec2[], wide: number][]) {
  let bank = 1
  for (const [line, wide] of runs) {
    lay(k, line, wide + 0.6, -0.032, mud)
    lay(k, line, wide, -0.022, water)
    yield
    for (const [i, b] of line.slice(1).entries()) {
      const a = line[i],
        d = length(a, b),
        n = Math.max(1, Math.round(d / 5.5)),
        side: Vec2 = [(b[1] - a[1]) / d, (a[0] - b[0]) / d]
      for (let j = 0; j < n; j++) {
        bank = -bank
        const [x, z] = between(a, b, (j + 0.5) / n),
          out = bank * (wide / 2 + 0.25)
        shrub(k, x + side[0] * out, z + side[1] * out, 0.5 + ((j * 3 + i) % 4) * 0.09, '#86904f')
      }
      yield
    }
  }
}
/** Iron railings along the road, with loose bushes or a dense screen behind them. */
export function* fringe(k: Kit, a: Vec2, b: Vec2, dense: boolean) {
  const n = Math.ceil(length(a, b) / 10),
    tints = ['#56763f', '#6b8a4a', '#45643b']
  for (let i = 0; i < n; i++) {
    const [p, q] = [between(a, b, i / n), between(a, b, (i + 1) / n)]
    railings(k, [p, q], { high: 1.15, gap: 0.32 })
    if (dense) {
      const back = ([x, z]: Vec2): Vec2 => [x - 0.95, z]
      hedge(k, [back(between(p, q, 0.04)), back(between(p, q, 0.95))], 1.25 + (i % 3) * 0.22, 1.1, tints[0])
    }
    const [x, z] = between(p, q, 0.35)
    shrub(k, x - (dense ? 1.7 : 0.9), z, (dense ? 1.3 : 0.85) + ((i * 7) % 5) * 0.14, tints[(i + 1) % 3])
    yield
  }
}
