import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Estimated aprons where the driveways face a bend or meet another drive.
// Use the mapped walls, footway edges and ends of the garden paving. Keep
// the pieces below both the drives and the public walking surfaces.
export default {
  *paint(k) {
    // Flamsteed Road stops beside a diagonal footpath, w172834896. Carry the
    // drive at w172506991 round to the road end and all four garage doors
    // of w1058191915, leaving the route to the Scout Hut clear.
    pave(
      k,
      [
        [1644, 1542.94],
        [1649.1, 1542.15],
        [1652.02, 1542.84],
        [1655.42, 1542.4],
        [1655.42, 1553.98],
        [1653.38, 1553.96],
        [1644.15, 1545.24],
        [1643.64, 1545.78],
      ],
      -0.032,
      'asphalt:#b5b0a6'
    )
    yield

    // Bancroft Close. The west drive w170446897 and the flagstones at
    // w430040670 approach the same corner of w1023388916 at right angles.
    // A single splayed end keeps the two strips from crossing each other.
    pave(
      k,
      [
        [1693.41, 1582.81],
        [1694.56, 1582.71],
        [1694.68, 1583.73],
        [1695.15, 1584.15],
        [1694.98, 1585.01],
        [1694.1, 1584.85],
        [1693.91, 1585.77],
        [1693.66, 1585.8],
      ],
      -0.032,
      'asphalt:#e6dfd0'
    )
    // Only the western edge of w170446896 needs to reach round the bend.
    // Its other edge already meets the cycleway into Derby Road.
    pave(
      k,
      [
        [1704.83, 1586.72],
        [1704.98, 1585.86],
        [1705.47, 1585.95],
        [1705.4, 1586.82],
      ],
      -0.032,
      'flags:#cfc8ba'
    )
    // On the other side of the cycleway, the short path from w430040650
    // meets the same edge obliquely. Taper the last flag to that edge.
    pave(
      k,
      [
        [1709.83, 1591.65],
        [1709.03, 1591.22],
        [1709.26, 1592.48],
        [1709.35, 1592.53],
      ],
      -0.032,
      'flags:#cfc8ba'
    )
    yield

    // w173283047 and w173283056 share one entrance angled east to the
    // pavement at the top of Derby Road (w1262963992).
    pave(
      k,
      [
        [1743.19, 1616.47],
        [1746.56, 1615.47],
        [1750.5, 1619.27],
        [1750.03, 1619.94],
        [1747.94, 1618.67],
        [1745.5, 1619.13],
        [1743.21, 1617.21],
      ],
      -0.04,
      'herringbone:#b9a493'
    )
  },
} satisfies Place
