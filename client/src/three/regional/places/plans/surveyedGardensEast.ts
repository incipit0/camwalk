import type { PlacePlan } from '../../places'

// Chesterton and Riverside. The two crowns behind the churchyard wall
// are drawn narrower where they meet beside St Andrew’s Road.
// Environment Agency 2022 1 m composite, TL4555.
// Flight P_10771, 11 December 2019. Gaps between first and last returns help
// separate foliage from roofs. Crown peaks give approximate stem positions.
// Heights use the local 90th percentile above bare ground. Unless noted,
// diameters follow 16 radial cuts at half height. Species and later changes
// are unknown.
// https://environment.data.gov.uk/dataset/df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb
export default {
  trees: [
    // Grounds off Chapel Street, Church Street and Lynfield Lane
    [1560.2, -1451.3, 14.2, 12],
    [1547.9, -1406.6, 14.6, 12],
    [1515.4, -1391.5, 12, 9],
    [1528.9, -1405.2, 13.7, 10],
    [1626.5, -1425.3, 12.6, 8],
    [1642.8, -1400.8, 17.7, 13],
    [1690.6, -1426.4, 14.3, 12.6],
    // Inside the wall of St Andrew’s churchyard, along St Andrew’s Road
    [1538.6, -1295.8, 16, 9.5],
    [1545.4, -1288.6, 16.9, 10],
    // Longworth Avenue and Whytford Close
    [1443.3, -1253.6, 14.9, 8],
    [1478.3, -1218.5, 11.2, 6],
    [1478.7, -1196.5, 13.2, 7],
    [1385.6, -1060.2, 13.5, 10],
    [1420.2, -1080.2, 12.6, 10],
    [1424.8, -1102.1, 11.9, 8],
    // Regatta Court, from Oyster Row along Stanley Road w1113762770.
    // The May 2012 council assessment notes the garden trees at site 468.
    // https://www.cambridge.gov.uk/media/2623/technical-appendix-annex15-part1-table.pdf#page=6
    // Estimate spreads from the area of connected cells over 2.5 m high
    // with returns over 1.5 m apart. Split at distinct peaks and narrow
    // the crowns beside the flats. Keep stems behind the hedge and clear
    // of paths w137334532 and w137334536.
    [1944.1, -1098.7, 13.7, 7],
    [1938, -1093.9, 14.2, 7.6],
    [1928.3, -1092.4, 13.1, 8.6],
    [1920.2, -1101.4, 7.5, 6],
    [1912.9, -1107.9, 9.9, 8],
    [1906.6, -1114.8, 7.8, 5.4],
    [1897.8, -1121.1, 7.3, 6.4],
    // The smaller group beside drive w120447074, towards w137334541
    [1890.4, -1128.2, 6.9, 6],
    [1892.5, -1134.2, 6.5, 5.5],
    [1898.3, -1139.3, 9.6, 7.5],
    // Mariner’s Way and the river gardens
    [1321.4, -921, 12.8, 9],
    [1395.8, -830.8, 12.6, 10],
    // The back gardens off River Lane
    [1605.7, -752.5, 14.8, 11],
    [1628.1, -734.9, 14.5, 10],
  ],
} satisfies PlacePlan
