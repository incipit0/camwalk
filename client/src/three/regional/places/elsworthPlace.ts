import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Elsworth Place. Use the five projecting pairs of garage fronts on
// w172139890 and w172139885 in the 16 December 2026 OSM extract. The
// particulars for nos 2 and 6 are cited in streets/w4196839.ts. Estimate
// the limits of the forecourt and the finishes of the individual drives.
export default {
  *paint(k) {
    // At the western pair of bays, the back of the 1.48 m footway
    // passes within half a metre of the corner. Follow both bends.
    pave(
      k,
      [
        [1362.8, 1768.5],
        [1368.7, 1766.3],
        [1367.54, 1762.89],
        [1364.68, 1764.3],
        [1362.58, 1767.87],
      ],
      -0.029,
      'pavers:#b3aaa0'
    )
    pave(
      k,
      [
        [1374, 1764.6],
        [1378.9, 1762.8],
        [1377.34, 1758.18],
        [1372.57, 1760.46],
      ],
      -0.029,
      'herringbone:#ac9381'
    )
    yield
    // The lane ends at (1402.1, 1752.6). Continue the hard standing
    // between its south pavement and the six eastern paths. Leave a
    // triangular lawn in the angle with the west range.
    pave(
      k,
      [
        [1386.19, 1765.25],
        [1408.8, 1756.64],
        [1415.73, 1756.54],
        [1417.87, 1755.72],
        [1417.6, 1755.03],
        [1404.28, 1755.03],
        [1403.49, 1756.58],
        [1400.2, 1757.79],
        [1394.6, 1758.16],
        [1390.28, 1757.46],
        [1385.09, 1762.4],
      ],
      -0.034,
      'asphalt:#99948f'
    )
    yield
    // Keep the door flags above the edges of the drives.
    pave(
      k,
      [
        [1390.2, 1767.9],
        [1395.2, 1766],
        [1393.76, 1762.23],
        [1388.69, 1764.14],
      ],
      -0.023,
      'herringbone:#af9787'
    )
    pave(
      k,
      [
        [1400.2, 1763.7],
        [1405.9, 1761.5],
        [1404.61, 1758.11],
        [1398.9, 1760.28],
      ],
      -0.023,
      'pavers:#b3aaa0'
    )
    pave(
      k,
      [
        [1410, 1759.8],
        [1416.1, 1757.5],
        [1415.49, 1755.96],
        [1408.75, 1756.51],
      ],
      -0.023,
      'herringbone:#b59882'
    )
  },
} satisfies Place
