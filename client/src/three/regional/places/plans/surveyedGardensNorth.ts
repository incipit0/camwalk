import type { PlacePlan } from '../../places'

// Girton, Huntingdon Road and the streets and grounds towards Garden Walk.
// Environment Agency 2022 1 m composite, TL4055 and TL4060.
// Flight P_10771, 11 December 2019. Gaps between first and last returns help
// separate foliage from roofs. Crown peaks give approximate stem positions.
// Heights use the local 90th percentile above bare ground. For single peaks
// use 16 radial cuts at half height to estimate the spread. For clusters,
// use the area of connected cells over 2.5 m high with returns over 1.5 m
// apart. Split at distinct peaks and narrow the crowns to fit the available
// space. Species, precise stems and later changes are unknown.
// https://environment.data.gov.uk/dataset/df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb
export default {
  trees: [
    // Girton Road, including the taller pair behind the houses
    [-2148.3, -2792, 14.7, 8],
    [-2133.1, -2831.6, 15.8, 10],
    [-2115.6, -2747, 18.6, 16],
    [-2098.6, -2812.6, 20.1, 12],
    [-2060.7, -2775.4, 23.2, 16],
    // Thornton Road w4076056. Six clusters on the first straight, inside
    // the garden boundaries on both sides. Skip returns over paved drives.
    [-2022.4, -2816.1, 5, 4.6],
    [-2002.3, -2819.8, 9.2, 7],
    [-1956.3, -2765.1, 7.1, 5.6],
    [-1946.5, -2777.2, 4.7, 4.2],
    [-1929, -2763.8, 6.5, 4.8],
    [-1896, -2738.2, 10.6, 5.6],
    // Gardens off Thornton Close and Thornton Way
    [-1634.1, -2362.9, 18, 13],
    [-1507.6, -2618.4, 11.5, 10.2],
    [-1457.5, -2655, 12, 8],
    [-1404.5, -2583.4, 12.9, 11.4],
    [-1615.2, -2704.6, 14.2, 10],
    [-1602.5, -2693.2, 13.6, 10],
    [-1560.8, -2750, 14.6, 6],
    [-1506.8, -2679.4, 12.5, 10],
    // Huntingdon Road front gardens near Howes Place
    [-1468.7, -1921.9, 12.2, 10],
    [-1394.2, -1902.7, 16, 12],
    [-1370.7, -1882.1, 15.2, 11],
    [-1356.9, -1874.7, 17.9, 6.4],
    [-1337.5, -1856.1, 17.9, 9],
    [-1282, -1802.4, 12.4, 11],
    // Woodlark Road, Eachard Road and the gardens beyond Sherlock Close
    [-935.5, -1946.5, 14.2, 8],
    [-955.8, -1765, 13.7, 12],
    [-883.8, -1866, 10.9, 8],
    [-977.1, -1651.5, 11.9, 10.4],
    [-844.6, -2042.9, 13.5, 8],
    // Carisbrooke Road, Windsor Road and Warwick Road
    [-592.1, -2121.6, 14.1, 12.4],
    [-611.8, -2132.2, 16.5, 6],
    [-718.6, -2038.3, 16, 10],
    [-628.6, -1967.6, 18.3, 16],
    // Lingholme Close and the north end of Oxford Road
    [-535.3, -1904.9, 9.9, 8.8],
    [-433.1, -1941.9, 10.6, 9.4],
    [-664, -1884.6, 13, 10],
    // Oxford Road, Richmond Road and the yards behind
    [-943.5, -1532.5, 10.1, 8.8],
    [-831.7, -1591.3, 14.7, 9],
    [-794, -1648.2, 9.6, 8],
    [-876.7, -1524.6, 14.4, 8],
    [-731.5, -1698.4, 11, 9.8],
    [-656.1, -1640.2, 16.6, 12],
    [-614.2, -1740.1, 10, 8.8],
    // Histon Road Recreation Ground. The June 2021 audit records strips
    // of broadleaf woodland and two mature tree lines. Estimate stems in
    // the clusters around the western entrance and along w215394705.
    // Keep the drain w1274911635 and the paths on each bank open.
    // https://www.cambridge.gov.uk/media/9597/biodiversity-audit.pdf#page=196
    [-664.4, -1615.6, 10.1, 10.5],
    [-655, -1602.2, 12.8, 8],
    [-652, -1609.1, 9.1, 7.5],
    [-646.4, -1603.3, 11.4, 8.9],
    [-656.3, -1577.7, 11.6, 7.8],
    [-652.4, -1586.4, 14.7, 5.4],
    [-647.3, -1581.3, 10.8, 7.6],
    [-644.5, -1590.9, 12.4, 7.2],
    // Stop short of play area w372030248 and the proposed access path.
    [-631.4, -1611, 12.1, 9.4],
    [-624.2, -1606.7, 12.5, 7.2],
    [-620.6, -1600.8, 10.6, 7],
    [-616.7, -1610.9, 14.2, 9.8],
    [-615, -1594.1, 7.3, 6],
    [-622, -1578.6, 11, 8],
    [-613.6, -1582, 8.7, 6.8],
    // Ascension Parish Burial Ground. Two small clusters, one beside the
    // crossing of w403327892 and w403327893 and one near the lodge hedge.
    // They may include shrubs. The larger trees are in ascensionGround.
    [-1189.6, -1502.6, 5.5, 4.2],
    [-1170.4, -1506.1, 6, 5.3],
    // All Souls Lane, Huntingdon Road and Halifax Road
    [-1112.3, -1542.4, 10.5, 8],
    [-1096.2, -1547.9, 18.9, 10],
    [-980.4, -1501.6, 13.8, 12],
    [-779.7, -1520.8, 15.2, 12],
    // The gardens behind Linden Close
    [-407.2, -1524.9, 16.4, 10],
    [-382.5, -1550.2, 14.4, 7],
    [-370.3, -1557.9, 14.5, 10],
    [-340.5, -1549, 13, 11.4],
    // Small crowns between Westfield Lane and the backs of the
    // Huntingdon Road houses, opposite St Christopher's Avenue. Here
    // use the centres of six clusters in TL4055 where first and last
    // returns differ by over 1.5 m. Estimate each spread from the area
    // of those cells over 2.5 m above the ground. These may be groups
    // of shrubs. Exact stems and garden boundaries are unknown.
    [-729.2, -1390.1, 3.8, 3],
    [-721.9, -1385.6, 3, 3.4],
    [-728.8, -1370.4, 6.1, 5.4],
    [-718.3, -1374.3, 5.8, 3.2],
    [-714.9, -1368, 4.4, 4.6],
    [-708.3, -1362.8, 4.6, 3.2],
    // French’s Road, Harvey Goodwin Gardens and Erasmus Close
    [-192.6, -1574.7, 13.9, 12.2],
    [-142.2, -1553.2, 13.8, 11],
    [-130, -1626.9, 15.4, 10],
    [-65.9, -1630, 17.9, 15],
    [-48.6, -1844.7, 14.2, 12.6],
    [-27.6, -1809, 13.9, 8],
    // Akeman Street w4076006. One cluster on the grass by the Histon
    // Road crossing and two taller ones behind the hedge near the bend.
    [-382.3, -1774.3, 4.6, 3.5],
    [-323.8, -1764.2, 9.2, 7],
    [-302.6, -1760.2, 12.9, 10.8],
    // Akeman Street near Stretten Avenue
    [-85.5, -1713.7, 11.6, 10.2],
    // Harvey Goodwin Avenue, Garden Walk and Stretten Avenue
    [-112.3, -1583.4, 18.6, 12],
    [46.2, -1525.7, 13.1, 10],
    [37, -1554, 12.7, 8],
    [42.3, -1634.9, 12.8, 10],
    [27.3, -1838.4, 13.8, 8],
  ],
} satisfies PlacePlan
