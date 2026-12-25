import { hedgerow } from '../cotonHedge'
import type { Place } from '../placePainters'
import { boardFence } from '../placeParts'
import { sapling } from '../ruralParts'
import { boards, edge, under, young } from './plans/eddingtonTrees'

// The two young rows of Eddington Avenue, the old trees west of it, and the
// boarded fence of the plot at the junction. Photographs: 3 June and
// 20 December 2016, 15 September 2017 and 2 March 2026,
// https://www.geograph.org.uk/photo/5151263 https://www.geograph.org.uk/photo/5230722
// https://www.geograph.org.uk/photo/5537885 https://www.geograph.org.uk/photo/8268530
// Positions and heights: Environment Agency 1 m lidar, about 2019. The dense
// undergrowth follows its 2 to 6 m returns. Leaf shapes, and the two rows south
// of (-1914, -1909), are estimated.
const place: Place = {
  at: [-1845, -2080],
  reach: 130,
  *paint(k) {
    hedgerow(
      k,
      edge.map(([x, z], i) => [x, z, 3.7 + ((i * 5) % 4) * 0.35, 3])
    )
    yield
    for (const [i, tree] of [...under, ...young].entries()) {
      sapling(k, ...tree, i < under.length && i % 3 ? ['#7f9d62', '#8faa70', '#6f8f58'] : undefined)
      if (i % 8 === 7) yield
    }
    boardFence(k, boards, 1.8, '#a5865c')
  },
}
export default place
