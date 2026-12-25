import type { Feature } from '../../geo'
import { terrain, type Kit } from '../kit'
import { blank, passage, rooms, shell, type Block, type Grid, type Wall } from './churchillCollegeParts'

// Residential courts of Churchill College. Three storeys of studies stand round two
// larger courts and a small paved one, with a link of two storeys over an open walk.
type Way = [at: Block['at'], along: 'u' | 'v']
type Plan = {
  grid: Grid
  /** Ranges, then the brick stair towers that stand out from them. */
  ranges: [at: Block['at'], top: number][]
  towers: Block['at'][]
  /** Stair heads and tanks on the roofs. */
  heads: Block['at'][]
  ways: Way[]
  seed: number
}

export function residence(k: Kit, site: Feature, { grid, ranges, towers, heads, ways, seed }: Plan) {
  const blocks: Block[] = [
    ...ranges.map(([at, top]): Block => ({ at, top, look: 'rooms' })),
    ...towers.map((at): Block => ({ at, top: 9.85, look: 'tower' })),
    ...heads.map((at): Block => ({ at, base: 8.6, top: 9.8, look: 'head' })),
  ]
  const crossed = ({ side, line, from, to, x }: Wall) =>
    ways.flatMap(([[u, v, U, V], along]): [number, number][] => {
      const level = side === 'n' || side === 's'
      if (level !== (along === 'v')) return []
      const [p, q, a, b] = level ? [v, V, u, U] : [u, U, v, V]
      if (Math.min(Math.abs(line - p), Math.abs(line - q)) > 0.25 || a < from - 0.05 || b > to + 0.05) return []
      return [[Math.min(x(a), x(b)), Math.max(x(a), x(b))]]
    })
  let i = 0
  shell(k, site, grid, blocks, (wall, base) => {
    if (wall.look !== 'rooms') return blank(k, wall, base, 0.1)
    if (wall.w < 1.2) return blank(k, wall, base, 0.1)
    rooms(k, wall, base, { seed: seed + 5 * i++, open: crossed(wall) })
  })
  k.at(grid.at[0], 0, grid.at[1], grid.yaw, () => {
    for (const [at, along] of ways) {
      passage(k, at, along, 2.92)
      const [u, v, U, V] = at
      if (k.scope === 'district')
        terrain(k, () =>
          k.convexGround(
            [
              [u, v],
              [u, V],
              [U, V],
              [U, v],
            ],
            -0.018,
            'flags:#aaa69c'
          )
        )
    }
  })
}
