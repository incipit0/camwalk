import type { PlacePlan } from '../../places'

// Gough Way and the gardens from Purbeck Road to Cavendish Avenue.
// Environment Agency 2022 1 m composite, TL4055 and TL4555.
// Flight P_10771, 11 December 2019. Gaps between first and last returns help
// separate foliage from roofs. Crown peaks give approximate stem positions.
// Heights use the local 90th percentile above bare ground. Unless noted,
// diameters follow 16 radial cuts at half height. Species and later changes
// are unknown.
// https://environment.data.gov.uk/dataset/df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb
export default {
  trees: [
    // Gough Way, Penarth Place and the north side of Stukeley Close
    [-1592, 475.8, 11.1, 7],
    [-1555.4, 522.9, 10.8, 8],
    [-1535.5, 389.4, 9.1, 8],
    [-1530.8, 329.5, 9.9, 8.8],
    [-1415.6, 498.9, 16.7, 11],
    // Gough Way w3997858. A tall crown above grass verge w432924688
    // and four smaller groups in the gardens by the cycle links.
    // Estimate widths from the area of adjoining cells over 2.5 m high
    // with returns over 1.5 m apart. Narrow the last crown to fit between
    // the cycleway and the drive.
    // https://www.greatercambridgeplanning.org/media/qmdhk1wj/south-newnham-evidence-base-for-development-policies.pdf#page=77
    [-1523.7, 464.7, 10.4, 8],
    [-1504.9, 458.6, 4.5, 4.3],
    [-1499.2, 465.5, 5.2, 6.3],
    [-1488.7, 484.6, 8.3, 3.9],
    [-1483.6, 468, 5.9, 2.4],
    // Boundary Court and Hartington Grove
    [1592.9, 1779.5, 16.7, 12],
    // The March 2012 Hills Road appraisal also notes a large tree on this corner.
    // https://www.greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf#page=43
    [1419.3, 1934.5, 17.1, 15],
    [1470.9, 1878, 16.9, 10],
    [1483.1, 1905.4, 15.9, 8],
    [1486.6, 1888.4, 13.1, 11],
    // Purbeck Road and the gardens near Rathmore Close
    [1241.9, 1843.2, 16.8, 11],
    [1268.3, 1865, 11.9, 10.4],
    [1562.7, 1853.7, 13.1, 8],
    [1521.5, 1824.4, 13.9, 6],
    [1602.8, 1814.8, 11.7, 10.4],
    // Gardens off Blinco Grove, near Comar Mews and Baldock Way
    [1738, 1944.9, 14.4, 8],
    [1800, 1945.7, 11.2, 9.8],
    [1879.2, 2007.1, 12.1, 8],
    [1899.9, 1916.7, 15.8, 14],
    // Lady Jane Court and the north side of Cavendish Avenue
    [1526.1, 2143.8, 19.9, 16],
    [1548.8, 2087.4, 13.4, 11.8],
    [1557.3, 2138.7, 22.2, 14],
    [1608, 2081.1, 18.7, 16],
    [1631, 2079.8, 16.3, 10],
    [1658, 2080.6, 14.1, 10],
    [1798.3, 2070.8, 14.9, 12],
    [1834.6, 2095.8, 16.6, 13],
  ],
} satisfies PlacePlan
