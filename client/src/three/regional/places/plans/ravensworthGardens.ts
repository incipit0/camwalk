import type { PlacePlan } from '../../places'

// Two play areas. The council distinguishes the planted eastern one from
// the larger lawn over the underground car park (21 January 2008, §3.1).
// The later dog control plan places the western play area below the path.
// https://democracy.cambridge.gov.uk/Data/Strategy%20and%20Resources%20Scrutiny%20Committee/20080121/Agenda/Agenda%20A.pdf#page=186
// https://democracy.cambridge.gov.uk/documents/s62929/Appendix%20B%20-%20Dog%20Control%20PSPO%20Maps.pdf#page=56
// https://www.cambridge.gov.uk/playgrounds (checked 26 December 2026)
// Keep the paths around w134668658 and w134673968 and the cross-walk
// w134668660 open. Fence lines, gates, planting and equipment are estimates.
export default {
  bounds: [1218, 843, 1327, 922],
  walls: [
    [
      'green-east',
      [
        [1236.7, 865.3],
        [1249, 868.2],
        [1246.9, 877.3],
        [1242.8, 880.8],
        [1233, 878.4],
      ],
      0.085,
      1.17,
    ],
    [
      'green-west',
      [
        [1230, 877.7],
        [1220.4, 875.3],
        [1218.8, 872.7],
        [1221.1, 861.6],
        [1233.7, 864.55],
      ],
      0.085,
      1.17,
    ],
    [
      'small-east',
      [
        [1321.7, 908.5],
        [1324.6, 908],
        [1326, 911],
        [1322, 920.6],
        [1317.9, 920.4],
      ],
      0.085,
      1.04,
    ],
    [
      'small-west',
      [
        [1314.9, 920.4],
        [1312.3, 919.6],
        [1315.6, 915],
        [1317.4, 910.2],
        [1318.7, 909.2],
      ],
      0.085,
      1.04,
    ],
    [
      'seat-lawn',
      [
        [1225.8, 845.2],
        [1225.3, 847.46],
      ],
      0.56,
      0.85,
    ],
    [
      'seat-small',
      [
        [1322.6, 914.04],
        [1323.4, 912.1],
      ],
      0.56,
      0.85,
    ],
    [
      'slide',
      [
        [1239.7, 872],
        [1243.6, 872.9],
      ],
      1.02,
      1.86,
    ],
    [
      'steps-large',
      [
        [1225.3, 868.7],
        [1228.8, 869.5],
      ],
      0.57,
      0.49,
    ],
    [
      'steps-small',
      [
        [1317.2, 916.1],
        [1320.4, 917.3],
      ],
      0.57,
      0.49,
    ],
  ],
} satisfies PlacePlan
