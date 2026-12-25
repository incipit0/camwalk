import type { Kit } from '../kit'
import { broadTree } from './castleEndTrees'
import { hobartTrees, hobartWay } from './hobartEdges'

// Crowns of the trees on Hobart Road. Their places and trunks are in
// hobartEdges.ts, where walkers find them before the street is drawn.
const leaf = ['#6f8a55', '#5f7a49', '#7f9863', '#8ba073'],
  bark = '#726a5e'

/** Trees along one mapped segment of the road. */
export function paintHobartTrees(k: Kit, way: string, index: number) {
  if (way !== hobartWay || index !== 1) return
  for (const { at, h, r, clear, girth } of hobartTrees)
    broadTree(k, {
      at,
      h,
      r,
      clear,
      girth,
      tints: leaf,
      bark,
      // The large ones fork into two or three steep boughs over head height.
      stems: h > 10 ? 3 : 2,
      limbs: h > 10 ? 20 : 11,
      sprays: h > 10 ? 80 : 46,
      size: 0.3 + h * 0.05,
    })
}
