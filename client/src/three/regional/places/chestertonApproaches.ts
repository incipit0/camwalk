import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Estimated ground finishes and links between the OSM ways and the door
// and parking positions in the street studies. The extra paving tucks under
// the footways and the ends of the garden paths.
const level = -0.03
const flags = 'flags:#cfc8ba'
const blocks = 'herringbone:#b9a493'
const drive = 'asphalt:#a5a19a'

export default {
  *paint(k) {
    // Turn to the end house w1381004776 where the path w1381004777
    // stops. Stay clear of the long building opposite.
    pave(
      k,
      [
        [1494.12, -1447.58],
        [1499.121, -1442.523],
        [1498.022, -1441.59],
        [1493.191, -1446.702],
      ],
      level,
      flags
    )
    yield

    // Meadowcroft. The open bay at w135695830 is offset from the end of
    // the garage drive w135695828. Keep its splay off the entrance flags.
    pave(
      k,
      [
        [1629.181, -1413.759],
        [1630.711, -1413.884],
        [1633.331, -1410.865],
        [1631.832, -1410.855],
        [1631.025, -1411.388],
      ],
      level,
      drive
    )

    // Lynfield Lane, w135695835. The double garage faces the elbow of
    // w135673346. A short walk beside the apron reaches the inset door.
    pave(
      k,
      [
        [1694.184, -1395.143],
        [1697.839, -1398.779],
        [1698.919, -1397.745],
        [1703.332, -1402.099],
        [1704.141, -1401.282],
        [1696.277, -1393.14],
      ],
      level,
      blocks
    )
    yield

    // The side arm now clears the corner of w135695831. Its garage
    // opens onto the main lane, beside the return of the pavement.
    // The flags on the opposite side reach w135695839 directly.
    pave(
      k,
      [
        [1690.261, -1379.021],
        [1692.866, -1376.356],
        [1691.645, -1375.163],
        [1688.564, -1377.363],
      ],
      level,
      blocks
    )

    // At w135695827 the drive turns from the lane end between the
    // wing and w135695831.
    pave(
      k,
      [
        [1705.499, -1387.766],
        [1708.68, -1384.497],
        [1707.573, -1383.294],
        [1712.367, -1378.66],
        [1710.521, -1376.749],
        [1705.979, -1381.438],
        [1703.197, -1384.623],
        [1703.143, -1385.495],
      ],
      level,
      blocks
    )
    yield

    // The two single garages at w135695844 and w135695845 meet different
    // angles of the bend. Leave the grass beside each entrance path.
    pave(
      k,
      [
        [1713.962, -1354.023],
        [1716.232, -1351.754],
        [1714.762, -1350.284],
        [1712.97, -1353.031],
      ],
      level,
      blocks
    )
    pave(
      k,
      [
        [1726.062, -1325.923],
        [1728.332, -1323.654],
        [1725.839, -1321.16],
        [1724.88, -1324.741],
      ],
      level,
      blocks
    )
    yield

    // Pepys Court. One path along w853003523, w853003524 and w135673336
    // to the mapped cross path w65696384 leaves the shared lawn intact.
    pave(
      k,
      [
        [1685.096, -1318.144],
        [1698.254, -1306.303],
        [1697.367, -1305.306],
        [1684.208, -1317.14],
      ],
      level,
      blocks
    )
    yield

    // On the opposite side of w24493051 each parking opening at
    // w135685357 has its own short apron up to the back of the pavement.
    pave(
      k,
      [
        [1706.129, -1273.426],
        [1704.021, -1275.284],
        [1704.773, -1276.123],
        [1706.847, -1274.251],
      ],
      level,
      drive
    )
    pave(
      k,
      [
        [1668.528, -1306.59],
        [1666.421, -1308.448],
        [1667.562, -1309.729],
        [1669.635, -1307.857],
      ],
      level,
      drive
    )
  },
} satisfies Place
