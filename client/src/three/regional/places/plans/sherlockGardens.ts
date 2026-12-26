import type { PlacePlan } from '../../places'

// Front garden of Sherlock Court, private parking area behind and the
// lawn within the paths at Sherlock Close. The paths and lawn retain
// their OSM surfaces. Tree positions, sizes and species are estimates.
// See the painter for sources and the street files for doors and gates.
export default {
  bounds: [-1043, -1692, -972, -1614],
  trees: [
    [-1040.33, -1648.37, 7.3, 4.7],
    [-1045.68, -1642.74, 5.6, 3.9, 'Prunus'],
    [-1052.6, -1633.53, 7.8, 4.6],
    // Leave the centre of w198204475 as open grass.
    [-998.69, -1666.29, 5.4, 3.8, 'Prunus'],
    [-987.46, -1659.44, 7.8, 4.3, 'Betula'],
    [-976.26, -1669.62, 5.1, 4.2],
    [-981.16, -1685.53, 5.9, 4.7],
    [-979.47, -1690.64, 4.8, 3.2, 'Prunus'],
  ],
} satisfies PlacePlan
