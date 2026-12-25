import type { PlacePlan } from '../../places'

// OpenStreetMap records these trees without a size, and the shared default is a
// tree of 8 to 15 m. Each row takes the place of the plain one at the same spot.
// Heights and crowns are from the Environment Agency 1 m first return survey of
// December 2019. Trees around the Ray Dolby Centre may have grown since.
export default {
  trees: [
    // J J Thomson Avenue
    [-1781.7, -908.8, 7.4, 5.4, 'Tilia'],
    [-1786.1, -890.5, 7.7, 6, 'Tilia'],
    [-1846.1, -664.9, 7.4, 6.3, 'Tilia'],
    [-1824.1, -697.4, 8.7, 7.1, 'Tilia'],
    [-1833.9, -660.7, 8.6, 6.7, 'Tilia'],
    [-1831.5, -669.9, 7.7, 6.6, 'Tilia'],
    [-1843.7, -675.6, 6.2, 5.3, 'Tilia'],
    [-1829, -679, 8.4, 6.9, 'Tilia'],
    [-1842, -682.1, 8.4, 6.5, 'Tilia'],
    [-1826.6, -688.2, 7.6, 6.1, 'Tilia'],
    [-1837.8, -698.5, 7.1, 6.4, 'Tilia'],
    [-1830.7, -725.7, 8.2, 5.9, 'Tilia'],
    [-1811.6, -746, 8.3, 6.6, 'Tilia'],
    [-1824.3, -749.8, 7.6, 6.5, 'Tilia'],
    [-1809.4, -754.3, 7.7, 6.9, 'Tilia'],
    [-1822.2, -757.8, 6.6, 6.4, 'Tilia'],
    [-1807.2, -762.6, 7.6, 6.7, 'Tilia'],
    [-1820.1, -765.9, 6.8, 6.5, 'Tilia'],
    [-1805, -770.8, 7.8, 6.8, 'Tilia'],
    [-1817.9, -773.9, 8.3, 6.4, 'Tilia'],
    [-1802.8, -779.1, 8, 6.3, 'Tilia'],
    [-1815.8, -782, 8.4, 6.4, 'Tilia'],
    [-1800.7, -787.4, 8.2, 7.4, 'Tilia'],
    [-1813.7, -790, 7.5, 7.1, 'Tilia'],
    [-1798.5, -795.7, 8.8, 6.9, 'Tilia'],
    [-1811.6, -798, 8.2, 6.6, 'Tilia'],
    [-1796.3, -803.9, 7.8, 6.9, 'Tilia'],
    [-1809.4, -806.1, 8, 6.6, 'Tilia'],
    [-1806.3, -819.7, 8.2, 6.7, 'Tilia'],
    [-1791, -824.3, 7.8, 7.2, 'Tilia'],
    [-1804.2, -827.2, 8.3, 6, 'Tilia'],
    [-1801.4, -837.3, 7.3, 5.8, 'Tilia'],
    [-1799.6, -843.5, 7.9, 5.9, 'Tilia'],
    [-1784.6, -848, 7.4, 6.6, 'Tilia'],
    [-1797.5, -851.2, 7.1, 5.4, 'Tilia'],
    [-1780.3, -863, 8.2, 6.5, 'Tilia'],
    [-1792.3, -867.1, 6.4, 5, 'Tilia'],
    [-1775.2, -875.5, 8, 5.3, 'Tilia'],
    [-1788.8, -880.4, 8.2, 6.4, 'Tilia'],
    [-1771.6, -885.3, 7.7, 5.8, 'Tilia'],
    [-1769, -894.8, 7.7, 5.8, 'Tilia'],
    [-1783.5, -900.9, 7.5, 4.6, 'Tilia'],
    [-1764.2, -911.8, 8.8, 6.4, 'Tilia'],
    [-1766.1, -905.5, 7.1, 5.7, 'Tilia'],
    [-1792.4, -817.8, 5.8, 4.6, 'Tilia'],
    // Elsewhere
    [-1783.2, -1064.5, 13.3, 8],
    [-1960, -987, 16.9, 10.4],
    [-1913.1, -907.1, 9.4, 5.7],
    [-1917.8, -882.8, 11.4, 5.2],
    [-1919.6, -866.5, 10.9, 7.5],
    // Nothing stood here in 2019. Sizes of these young trees are estimated. The
    // last but one is in the turning circle at Girton Green, 9 m from the walls.
    [-1835.2, -708.9, 4.6, 2.8, 'Tilia'],
    [-1822.3, -706.4, 4.6, 2.8, 'Tilia'],
    [-1817.1, -723.7, 4.6, 2.8, 'Tilia'],
    [-1896.4, -2967.4, 4.6, 2.8],
    [-1842.6, -2887.6, 4.6, 2.8],
  ],
} satisfies PlacePlan
