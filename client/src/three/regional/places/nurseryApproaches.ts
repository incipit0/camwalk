import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The two houses behind the bend share a gap onto Nursery Walk. The
// third opens onto the service spur. Meet the paths in w136314359
// underneath their ends. Keep the cycle approaches at the flats separate.
// OSM outlines and mapped ways at 60b48e4c. Routes between them, colours
// and private surfacing are estimates. No new public route through the site.
const pavers = 'herringbone:#b9a493'
const flags = 'flags:#bbb7ad'
const apron = 'pavement:#cbc5b9'

export default {
  *paint(k) {
    // The tee meets both gardens before turning between the gable ends.
    pave(
      k,
      [
        [-578.52, -1741.58],
        [-578.97, -1742.47],
        [-576.24, -1743.95],
        [-570.5, -1744.92],
        [-564.62, -1752.35],
        [-563.45, -1751.69],
        [-569.12, -1744.53],
        [-567.88, -1739.23],
        [-566.07, -1736.53],
        [-565.99, -1734.93],
        [-566.99, -1734.94],
        [-567.17, -1736.04],
        [-569.21, -1738.72],
        [-570.34, -1743.54],
        [-575.88, -1742.61],
      ],
      -0.026,
      pavers
    )
    yield
    pave(
      k,
      [
        [-548.34, -1727.24],
        [-548.72, -1728.34],
        [-544.03, -1729.87],
        [-543.61, -1728.58],
        [-547.4, -1727.56],
      ],
      -0.026,
      pavers
    )
    yield
    // Nursery Walk has a pavement only on the opposite side. Finish
    // w161828234's forecourt at the kerb, then fit the neighbouring
    // doorstep (w161828236) into the narrow space around the bend.
    pave(
      k,
      [
        [-544.03, -1740.82],
        [-543.52, -1742.06],
        [-553.98, -1746.32],
        [-554.49, -1745.08],
      ],
      -0.014,
      apron
    )
    yield
    pave(
      k,
      [
        [-561.67, -1749.51],
        [-561.31, -1750.36],
        [-562.34, -1751],
        [-562.77, -1749.98],
      ],
      -0.014,
      apron
    )
    yield
    // Approach the long timber store from the end of the short spur.
    pave(
      k,
      [
        [-578.07, -1705.52],
        [-577.3, -1705.2],
        [-580.6, -1696.7],
        [-582.15, -1697.32],
        [-578.89, -1705.75],
        [-578.16, -1706.73],
        [-577.24, -1706.85],
        [-577.55, -1705.75],
      ],
      -0.024,
      flags
    )
    yield
    // The second store is at the end of the passage between the flats.
    pave(
      k,
      [
        [-556.5, -1678.2],
        [-555.3, -1681.3],
        [-550.53, -1691.79],
        [-546.09, -1704.08],
        [-544.71, -1703.54],
        [-549.23, -1691.27],
        [-554.95, -1677.63],
      ],
      -0.024,
      flags
    )
  },
} satisfies Place
