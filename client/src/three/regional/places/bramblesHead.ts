import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The Brambles. Estimate a block drive from the end of OSM w4076058.
// Splay it to meet the narrow gate of w171764952 and the wider apron of w171764969.
export default {
  paint(k) {
    pave(
      k,
      [
        [-1698.71, -2352.27],
        [-1697.55, -2354.37],
        [-1695.14, -2356.76],
        [-1693.64, -2358.79],
        [-1686.18, -2355],
        [-1687.09, -2353.39],
        [-1687.67, -2353.71],
        [-1689.09, -2351.11],
        [-1692.9, -2352.92],
        [-1694.6, -2352.63],
        [-1696.08, -2350.82],
      ],
      -0.021,
      'herringbone:#b9a493'
    )
  },
} satisfies Place
