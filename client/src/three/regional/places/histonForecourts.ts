import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { pave } from '../placeParts'
import type { Place } from '../placePainters'

// Histon Road. Parking outlines and capacities from the local OSM extract
// used for 60b48e4c. Service lanes, paths and shop corners determine the
// aprons. Individual markings, which parts were resurfaced, drainage runs
// and every paving finish are estimates. Keep every surface below the
// mapped ways (-.021) and leave the existing kerbs and navigation intact.
const tar = 'asphalt:#9d9d9a',
  service = 'asphalt:#a8a7a1',
  flags = 'flags:#c6bdae'
const block = 'herringbone:#aa816c',
  white = 'marking:#e3dfcd',
  slab = 'pavement:#c3bcae'
const base = -0.039,
  floor = -0.033,
  paint = -0.026

// Measure along an actual shop wall or aisle and out at right angles.
function along([x, z]: Vec2, [X, Z]: Vec2) {
  const length = Math.hypot(X - x, Z - z),
    dx = (X - x) / length,
    dz = (Z - z) / length
  return (u: number, r: number): Vec2 => [x + u * dx - r * dz, z + u * dz + r * dx]
}
type Line = ReturnType<typeof along>
function panel(
  k: Kit,
  line: Line,
  left: number,
  right: number,
  near: number,
  far: number,
  finish: string,
  height = floor
) {
  pave(k, [line(left, near), line(right, near), line(right, far), line(left, far)], height, finish)
}

// White dividers and short head marks only. The through route remains
// open between facing rows, even where the footway crosses the car park.
function bays(k: Kit, line: Line, at: number, count: number, pitch: number, head: number, end: number) {
  const direction = Math.sign(end - head)
  for (let j = 0; j <= count; j++) {
    const u = at + j * pitch
    panel(k, line, u - 0.044, u + 0.044, head, end, white, paint)
    if (j < count) panel(k, line, u + 0.044, u + pitch - 0.044, head, head + direction * 0.082, white, paint)
  }
}

// Flush steel channel across the fall at the bottom of a workshop ramp.
function drain(k: Kit, line: Line, left: number, right: number, out: number) {
  panel(k, line, left, right, out - 0.092, out + 0.092, 'grate:#515657', paint)
  for (let u = left + 0.12; u < right - 0.05; u += 1.12)
    panel(k, line, u - 0.026, u + 0.026, out - 0.092, out + 0.092, 'metal:#8d8e84', -0.023)
}

// 175–191. The 5 February 2014 drawings show the street parade and the
// service access. OSM has 12 spaces east of the one-way aisle w4076105.
// https://democracy.cambridge.gov.uk/documents/g1108/Public%20reports%20pack%2005th-Feb-2014%2009.30%20Planning.pdf?T=10#page=39
function* parade(k: Kit) {
  const aisle = along([-402.2, -1800.8], [-395.5, -1849.5])
  // w119566077, from the turn off Windsor Road to the grocery. The
  // southern edge follows the block crossing up to the first bay.
  pave(
    k,
    [
      [-404.72, -1801.01],
      [-402.2, -1800.8],
      [-396.16, -1803.35],
      [-392.22, -1830.7],
      [-390.16, -1843.25],
      [-398.8, -1838.88],
    ],
    base,
    tar
  )
  bays(k, aisle, 4.31, 12, 2.79, 5.54, 1.94)
  // Join every storefront to the aisle, including the narrow strip
  // beyond the last parking bay at the pharmacy and takeaway.
  pave(
    k,
    [
      [-408.1, -1802.3],
      [-404.8, -1818.3],
      [-400.9, -1841.1],
      [-397.9, -1854.6],
      [-394.3, -1854.9],
      [-395.5, -1849.5],
      [-402.2, -1800.8],
    ],
    floor,
    service
  )
  pave(
    k,
    [
      [-408.1, -1802.3],
      [-404.8, -1818.3],
      [-400.9, -1841.1],
      [-397.9, -1854.6],
      [-396.33, -1854.25],
      [-399.13, -1840.79],
      [-402.32, -1817.77],
      [-405.12, -1801.62],
    ],
    -0.028,
    flags
  )
  // Footway links across the verge at both ends of the parking strip.
  pave(
    k,
    [
      [-406.5, -1795.1],
      [-402.2, -1800.8],
      [-396.16, -1803.35],
      [-397, -1795.2],
      [-401, -1793.3],
    ],
    -0.035,
    block
  )
  pave(
    k,
    [
      [-398.8, -1838.88],
      [-390.16, -1843.25],
      [-388.7, -1843.3],
      [-387.2, -1850.2],
      [-395.5, -1849.5],
    ],
    -0.035,
    flags
  )
  yield
  // Windsor Road return and the two loading shutters. The south side
  // of this yard closes at the pedestrian way w1204501395.
  pave(
    k,
    [
      [-448, -1818.2],
      [-449.8, -1807.9],
      [-446.5, -1803.6],
      [-431.8, -1801.5],
      [-431, -1806.8],
      [-423.4, -1806.5],
      [-424, -1801.6],
      [-419.9, -1800.6],
      [-419.3, -1803.6],
      [-411.3, -1802],
      [-411.2, -1802.9],
      [-408.1, -1802.3],
      [-402.2, -1800.8],
      [-406.5, -1795.1],
      [-450, -1802.1],
      [-454, -1803.7],
      [-452.2, -1826],
      [-450.8, -1825.9],
      [-451.8, -1818.9],
    ],
    -0.037,
    service
  )
  pave(
    k,
    [
      [-408.1, -1802.3],
      [-405.12, -1801.62],
      [-407.61, -1796.21],
      [-412.48, -1797.03],
      [-411.28, -1802.02],
    ],
    -0.026,
    block
  )
  const receiving = along([-446.5, -1803.6], [-431.8, -1801.5])
  panel(k, receiving, 2.11, 10.84, 0, 1.96, slab)
  drain(k, receiving, 2.11, 10.84, 1.84)
  yield
  // w209026277 behind the stores. The western drive curves away
  // towards the back of the housing, outside this apron.
  pave(
    k,
    [
      [-453.75, -1826.31],
      [-452.18, -1826.02],
      [-450.83, -1825.93],
      [-444.48, -1825.09],
      [-442.74, -1836.33],
      [-426.65, -1834.73],
      [-424.15, -1852.44],
      [-421.19, -1851.86],
      [-419.84, -1858.82],
      [-419.68, -1860.42],
      [-419.75, -1861.02],
      [-449.03, -1866.37],
      [-449.78, -1861.23],
    ],
    base,
    tar
  )
  bays(k, along([-449.03, -1866.37], [-449.78, -1861.23]), 3.12, 9, 2.58, -0.54, -5.13)
}

// 171–173 on the splay and the adjoining narrower shop windows to the
// south. The OSM retail plot w4076134 reaches both public footways. The
// diagonal band keeps the entrance clear to the corner of Windsor Road.
// https://www.volunteercambs.org.uk/o/EACH-East-Anglias-Childrens-Hospices/activities/Charity-Shop-Retail-Volunteer---EACH-Histon-Road/130992
function corner(k: Kit) {
  const face = along([-414.4, -1767.9], [-412.5, -1777.6])
  pave(
    k,
    [
      [-416.5, -1758.6],
      [-414.4, -1767.9],
      [-412.5, -1777.6],
      [-414.1, -1780.5],
      [-425.6, -1783.1],
      [-425.7, -1787.9],
      [-404.7, -1784.4],
      [-402.4, -1783.8],
      [-399.2, -1780.2],
      [-399.9, -1774.3],
      [-403.7, -1756.05],
      [-412.5, -1757.8],
    ],
    base,
    tar
  )
  pave(
    k,
    [
      [-416.5, -1758.6],
      [-414.4, -1767.9],
      [-412.5, -1777.6],
      [-414.1, -1780.5],
      [-425.6, -1783.1],
      [-425.65, -1786.13],
      [-412.62, -1783.41],
      [-409.16, -1778.21],
      [-413.37, -1758.07],
    ],
    floor,
    flags
  )
  pave(
    k,
    [
      [-412.5, -1777.6],
      [-414.1, -1780.5],
      [-406.41, -1784.69],
      [-402.4, -1783.8],
      [-399.2, -1780.2],
      [-399.84, -1774.7],
      [-409.18, -1778.25],
    ],
    -0.028,
    block
  )
  bays(k, face, -8.51, 5, 2.64, 3.62, 8.32)
  panel(k, face, 5.68, 8.41, 2.96, 12.4, flags)
  drain(k, face, -8.64, 5.1, 3.25)
}

// 157. Section 1.1 puts the customer parking behind the filling station
// to the east, with more beside the south access. OSM gives capacities of
// 46 and 35 respectively. The layout of individual stalls is inferred.
// https://democracy.cambridge.gov.uk/documents/s25343/140505S73%20-%20Aldi%20planning%20report.pdf#page=1
function* supermarkets(k: Kit) {
  const front = along([-455.3, -1704.2], [-442.7, -1759.9])
  // w29207955. Customer approach w126289979 meets the service lane
  // between the two rows, south of the turn for the top of the car park.
  pave(
    k,
    [
      [-454.14, -1704.55],
      [-436.72, -1699.53],
      [-427.33, -1737.69],
      [-412.6, -1735.04],
      [-408.72, -1751.56],
      [-413.73, -1752.79],
      [-412.5, -1757.8],
      [-416.5, -1758.6],
      [-440.76, -1762.98],
    ],
    base,
    tar
  )
  pave(
    k,
    [
      [-455.3, -1704.2],
      [-442.7, -1759.9],
      [-439.17, -1759.09],
      [-451.57, -1703.37],
    ],
    -0.028,
    flags
  )
  panel(k, front, 0.32, 56.94, 3.46, 3.66, 'stone:#ded5c1', -0.024)
  // Keep a wide opening by the entrance canopies. The walking strip
  // turns towards the mapped footway along the north side of the kiosk.
  panel(k, front, 20.68, 36.18, 3.73, 6.02, block)
  panel(k, front, 34.02, 36.18, 6.02, 9.45, flags)
  bays(k, front, 1.23, 7, 2.66, 3.98, 8.76)
  bays(k, front, 36.86, 6, 2.56, 3.98, 8.76)
  bays(k, front, 0.97, 14, 2.63, 18.83, 14.04)
  yield
  // North return. Keep the back of the spaces short of w126289951.
  bays(k, front, 41.46, 4, 2.7, 18.83, 14.04)
  bays(k, front, 41.46, 4, 2.7, 19.06, 23.79)
  bays(k, front, 41.46, 4, 2.7, 33.83, 29.1)
  const end = along(front(0, 0), front(0, 1))
  bays(k, end, 2.34, 7, 2.68, -59.84, -55.38)
  yield
  // w29207870. The two southbound arms split the lower parking area
  // into three parts. Follow the inside of the curved flags from the
  // link w1586842670 to w1586842674, leaving the verge beyond them.
  const south = along([-503.6, -1713.6], [-455.3, -1704.2])
  pave(
    k,
    [
      [-504.48, -1698.54],
      [-501.69, -1697.68],
      [-502.92, -1693.06],
      [-487.43, -1685.79],
      [-480.63, -1682.79],
      [-480.73, -1682.26],
      [-477.15, -1680.75],
      [-471.92, -1680.75],
      [-469.97, -1681.99],
      [-467.52, -1684.44],
      [-464.56, -1690.35],
      [-462.55, -1693.98],
      [-465.61, -1695.21],
      [-462.46, -1705.15],
      [-501.05, -1712.93],
    ],
    base,
    service
  )
  pave(
    k,
    [
      [-503.6, -1713.6],
      [-455.3, -1704.2],
      [-451.57, -1703.37],
      [-456.31, -1700.2],
      south(41.54, 3.92),
      south(41.54, 1.67),
      south(0, 1.67),
    ],
    -0.028,
    flags
  )
  panel(k, south, 0.04, 41.36, 1.49, 1.64, 'stone:#e1d6c2', -0.024)
  bays(k, south, 3.09, 15, 2.5, 1.92, 6.03)
  const across = along(south(0, 0), south(0, 1))
  bays(k, across, 10.42, 3, 2.72, -5.61, -10.2)
  bays(k, across, 11.01, 4, 2.53, -21.34, -16.79)
  bays(k, across, 11.01, 4, 2.53, -21.62, -26.2)
  bays(k, across, 11.98, 5, 2.46, -36.62, -31.91)
  bays(k, across, 11.98, 2, 2.46, -36.83, -41.21)
  yield
  // The narrow unmarked way round the corner joins the two lots.
  pave(
    k,
    [
      south(40.57, 1.78),
      [-451.57, -1703.37],
      [-448.5, -1701.5],
      [-454.3, -1701.5],
      [-458.9, -1699],
      [-462.1, -1692.87],
      [-465.61, -1695.21],
    ],
    -0.036,
    service
  )
  // Kiosk and the three short lanes through the filling station. They
  // remain continuous over the apron. No pumps or barriers are inferred.
  pave(
    k,
    [
      [-427.33, -1737.69],
      [-409.4, -1736.1],
      [-417.3, -1692.6],
      [-419.6, -1690.8],
      [-423.6, -1690.5],
      [-429.34, -1692.54],
      [-436.08, -1696.49],
      [-436.72, -1699.53],
    ],
    -0.037,
    service
  )
  // The separate lengths of flags end square at the bends beside the
  // two service crossings. Continue the paving below each open joint.
  pave(
    k,
    [
      [-463.9, -1690],
      [-464.66, -1690.32],
      [-464.59, -1690.44],
    ],
    -0.03,
    'pavement:#dbd6cb'
  )
  pave(
    k,
    [
      [-438.1, -1696.8],
      [-437.8, -1697.56],
      [-437.64, -1697.48],
    ],
    -0.03,
    'pavement:#dbd6cb'
  )
  const kiosk = along([-428.3, -1728], [-413.2, -1725.3])
  panel(k, kiosk, 0, 15.29, 0, 1.42, flags)
  panel(k, kiosk, 0.03, 15.21, 1.24, 1.41, 'stone:#e5d4ab', paint)
  drain(k, kiosk, 0.23, 14.92, 1.59)
}

// Wide fitting bays at 166–180, separated from the pavements of 162
// and the pair of showrooms at the north end. The six shutter thresholds
// determine the joints across the concrete apron. Its outer edge follows
// the long straight part of w969940783, clear of the Histon Road kerb.
// https://www.htsestates.co.uk/property/histon-road
// https://democracy.cambridge.gov.uk/documents/g2776/Public%20reports%20pack%2005th-Aug-2015%2010.00%20Planning.pdf?T=10#page=164
function workshop(k: Kit) {
  const face = along([-394.9, -1697.5], [-402.7, -1657.7])
  pave(
    k,
    [
      [-399, -1711.5],
      [-401.1, -1699],
      [-394.9, -1697.5],
      [-402.7, -1657.7],
      [-408.3, -1658.8],
      [-409.4, -1653.1],
      [-412.3, -1651.5],
      [-404, -1697.8],
      [-401.43, -1711.96],
    ],
    base,
    tar
  )
  pave(
    k,
    [
      [-399, -1711.5],
      [-401.1, -1699],
      [-394.9, -1697.5],
      face(0.28, 6.68),
      [-403.87, -1698.48],
      [-401.28, -1711.86],
    ],
    floor,
    flags
  )
  panel(k, face, 0.31, 27.54, 0, 4.74, slab)
  for (let j = 0; j <= 6; j++) {
    const u = 0.48 + j * 4.52
    panel(k, face, u - 0.025, u + 0.025, 0.025, 4.74, 'asphalt:#777771', paint)
    panel(k, face, u - 0.048, u + 0.048, 5.31, 6.74, white, paint)
  }
  drain(k, face, 0.42, 27.58, 4.9)
  panel(k, face, 27.74, 40.55, 0, 2.19, block)
  panel(k, face, 28.07, 30.16, 2.19, 8.48, flags)
  panel(k, face, 31.7, 33.64, 2.19, 8.37, flags)
  bays(k, face, 34.39, 2, 2.65, 2.51, 7.09)
  pave(
    k,
    [
      [-408.3, -1658.8],
      [-409.4, -1653.1],
      [-412.3, -1651.5],
      [-411.03, -1658.98],
    ],
    floor,
    flags
  )
}

// 143. OSM w116970452 is the compact customer car park immediately
// south of reception. The concrete returns follow the indents in the
// workshop and the service access w116970450 along its southern edge.
// https://www.kwik-fit.com/locate-a-centre/cambridge-histon-road
// https://www.michelin.co.uk/auto/dealer-locator/cambridge/ynxheob-kwik-fit-cambridge-histon-road
function tyreCentre(k: Kit) {
  const face = along([-451.6, -1600.6], [-444, -1618.2])
  pave(
    k,
    [
      [-483.2, -1617.6],
      [-475.1, -1614.1],
      [-473.9, -1616.6],
      [-464.7, -1612.7],
      [-466.7, -1607.1],
      [-451.6, -1600.6],
      [-444, -1618.2],
      [-436.1, -1616],
      [-434.4, -1622.6],
      [-441.4, -1624.6],
      [-440.4, -1626.4],
      [-428.82, -1624.02],
      [-434.1, -1590.7],
      [-441.8, -1592],
      [-484.41, -1611.37],
    ],
    base,
    tar
  )
  // Reception stands at an angle to w141699670. Run the flags to the
  // back of the public walk at both ends of the window.
  const reception = along([-436.1, -1616], [-434.4, -1622.6])
  pave(k, [reception(0.05, 0), reception(6.64, 0), reception(6.64, 5.28), reception(0.05, 5.78)], floor, flags)
  panel(k, reception, 0.16, 6.49, 1.99, 2.15, block, paint)
  const lot = along([-436.64, -1600.4], [-434.26, -1615.04])
  pave(
    k,
    [
      [-448.93, -1602.59],
      [-436.64, -1600.4],
      [-434.26, -1615.04],
      [-443.42, -1616.49],
    ],
    -0.036,
    service
  )
  bays(k, lot, 1.01, 4, 2.79, -0.44, -5.01)
  panel(k, face, 0.05, 18.96, 0, 3.12, slab)
  for (let j = 0; j < 4; j++) {
    const u = (j + 0.5) * 4.79
    panel(k, face, u - 1.93, u + 1.93, 0.1, 0.24, 'metal:#656864', paint)
    for (const s of [-1, 1]) panel(k, face, u + 2.07 * s - 0.05, u + 2.07 * s + 0.05, 0.53, 2.96, white, paint)
  }
  drain(k, face, 0.21, 18.91, 3.26)
  const side = along([-466.7, -1607.1], [-451.6, -1600.6])
  panel(k, side, 0, 16.38, 0, 1.92, slab)
  drain(k, side, 0.25, 16.16, 2.07)
}

export default {
  *paint(k) {
    yield* parade(k)
    yield
    corner(k)
    yield
    yield* supermarkets(k)
    yield
    workshop(k)
    yield
    tyreCentre(k)
  },
} satisfies Place
