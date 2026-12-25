import { rigid, type Kit } from '../kit'
import { broadTree } from './castleEndTrees'
import { verge, verges, type Verge } from './vergePlan'

const byWay = new Map<string, Verge[]>()
for (const v of verges) byWay.set(v.way, [...(byWay.get(v.way) ?? []), v])

/** Grass on the footway of one mapped segment. The surface rises 24 mm for each metre from the kerb. */
export function paintVerges(k: Kit, id: string, index: number) {
  for (const { segment, side, from, to, at, birch } of byWay.get(id) ?? []) {
    if (segment !== index) continue
    const on = (along: number, behind: number): [number, number, number] => {
      const [x, z] = at(along, behind)
      return [x, 0.042 + behind * 0.0243, z]
    }
    // Rounded at both ends, where feet cut the corner.
    const near = [on(from + 0.08, verge.near), on(to - 0.08, verge.near)],
      far = [on(from + 0.3, verge.far), on(to - 0.3, verge.far)],
      ends = [on(from, 0.5), on(to, 0.5)]
    const ring = [near[0], near[1], ends[1], far[1], far[0], ends[0]]
    if (side < 0) ring.reverse()
    for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i], ring[i - 1], 'grass:#93a86a')
    if (!birch) continue
    const girth = 0.05 + birch.height * 0.006,
      clear = 2.3
    broadTree(k, {
      at: birch.at,
      h: birch.height,
      clear,
      r: birch.height * 0.31,
      girth,
      tints: ['#a3b56c', '#8fa45c', '#b5c27c'],
      bark: '#d3d0c6',
      limbs: 12,
      sprays: 48,
      size: 0.42,
      weep: 0.45,
      stems: 2,
    })
    // Dark breaks in the white bark, closer together towards the ground.
    const [x, z] = birch.at
    rigid(k, k.ground(x, z), () => {
      for (const [y, h, out] of [
        [0.1, 0.24, 1.72],
        [0.62, 0.05, 1.12],
        [0.94, 0.03, 1.11],
        [1.38, 0.04, 1.1],
        [1.96, 0.03, 1.08],
      ])
        k.cyl(x, y, z, girth * out, girth * out, h, '#6f6a60', 9)
    })
  }
}
