import type { PlacePlan } from '../../places'

// The two crescents of lawn between the straight carriageway and the front
// walk. Cambridge City Council, Coleridge works order 2377, 10 April 2025,
// sheets 6–7 and BANCRC plan. Keep the species order by address within
// e12s11. Positions within the strips, crowns and heights are estimates.
// https://www.cambridge.gov.uk/media/ytsagtjp/tree-work-schedule-2377-cambridge-city-council.pdf#page=88
export default {
  bounds: [1696, 1486, 1729, 1570],
  trees: [
    // Western strip, north to south, near the fronts of 28 down to 20.
    [1711.6, 1488, 7.7, 4.3, 'Betula'],
    [1708, 1496.3, 7.2, 4.1, 'Betula'],
    [1708.9, 1505.5, 8.2, 4.8, 'Betula'],
    [1703.9, 1514, 7.4, 4.35, 'Betula'],
    [1704.6, 1525.5, 5, 4.1, 'Malus'],
    [1699, 1543.3, 4.8, 4.46, 'Crataegus'],
    [1700.1, 1555, 7.56, 5.69, 'Prunus'],
    [1697.6, 1564, 6.7, 3.54, 'Betula'],
    // Eastern strip, crab apple, thorn, Japanese cherry and red-barked
    // birch. A fig and golden rain tree stand by the turn to the path.
    [1727.4, 1499.3, 4.7, 4.04, 'Malus'],
    [1724.1, 1505.1, 4.9, 4.32, 'Crataegus'],
    [1725.8, 1511.9, 5.9, 3.91, 'Prunus'],
    [1721.6, 1519.5, 7.2, 3.86, 'Betula'],
    [1719.2, 1540.8, 6.89, 3.72, 'Betula'],
    [1717.6, 1548.1, 3.65, 4.26, 'Ficus'],
    [1713.8, 1554.4, 5.42, 4.48, 'Koelreuteria'],
    [1710.9, 1568, 7.6, 4.19, 'Betula'],
  ],
} satisfies PlacePlan
