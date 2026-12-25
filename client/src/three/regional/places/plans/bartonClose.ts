import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Garden wall of 75 Barton Road round the corner with Grantchester Road, open at the gate. */
export const cornerWall: Vec2[][] = [
  [
    [-1187, 722.8],
    [-1152.3, 736],
    [-1153.9, 746.8],
  ],
  [
    [-1154.4, 749.9],
    [-1156.1, 761.4],
  ],
]
/** Hedges behind the cycleway: 42 Barton Road with a gap at its path, then the corner with Barton Close. */
export const hedges: Vec2[][] = [
  [
    [-1105.4, 733.2],
    [-1086, 739.8],
  ],
  [
    [-1083.2, 740.8],
    [-1076.6, 743],
  ],
  [
    [-1021.3, 727],
    [-1025.3, 757.4],
    [-1023.6, 759.6],
    [-1000.2, 763.7],
  ],
]
/** Two sides of the teal paling at the door of 51. */
export const paling: Vec2[] = [
  [-986.4, 788.2],
  [-990, 787.6],
]

export default {
  bounds: [-1189, 720, -984, 796],
  homes: ['w176009012', 'w176008987', 'w192932271', 'w192932272'],
  walls: [
    ...cornerWall.map((line, i): NonNullable<PlacePlan['walls']>[number] => ['corner' + i, line, 0.3, 1.25]),
    ...hedges.map((line, i): NonNullable<PlacePlan['walls']>[number] => ['hedge' + i, line, 0.8, 1.5]),
  ],
  // Heights and crowns from the first echo of the survey of December 2019. Some trunks stand
  // up to 6 m from the highest leaves, clear of the carriageway, the cycleway and the drives.
  trees: [
    // Barton Road, north side from the west.
    [-1197, 697.8, 14, 8.5],
    [-1189, 701.4, 14.2, 9],
    [-1182.5, 704, 13.7, 11],
    [-1177, 699.5, 12, 9],
    [-1171, 708.8, 14.3, 9.5],
    [-1168.5, 701, 14.8, 10],
    [-1160.5, 713, 13.2, 9.5],
    [-1156, 706.8, 15.8, 11.5],
    [-1148.5, 704.5, 14.5, 9],
    [-1142.5, 719, 15.2, 10.5],
    [-1121.5, 726, 13.1, 6.8],
    [-1108.5, 725.5, 14.2, 10],
    [-1096.5, 741.3, 11.4, 6],
    [-1089, 745.6, 11.3, 5],
    [-1067, 752.3, 11.1, 7],
    [-1052.6, 750.8, 14.7, 10.5],
    [-1045, 761, 10.2, 7],
    [-1022, 759.6, 12.3, 8],
    [-1017, 759.6, 15.1, 7],
    [-1005.7, 769.2, 11, 6.5],
    [-993.8, 771.4, 11.1, 7],
    [-968.5, 778.8, 13.5, 8],
    [-981.5, 766, 8.8, 6],
    // Gardens on that side and in the close.
    [-1049.5, 717.5, 11.8, 7],
    [-1037, 692, 8, 6],
    [-1033, 699.5, 7.8, 6],
    [-1021, 742.5, 14, 5.8],
    [-988, 728, 14.9, 8.5],
    [-989, 710.5, 8.6, 7],
    // The green inside the loop.
    [-1015.5, 658.5, 9.8, 9],
    [-1019.5, 669, 7.8, 8],
    [-1015.5, 676.5, 9.5, 8],
    [-1016.5, 685, 8.5, 8],
    // Front gardens on the south side.
    [-1139.5, 756.5, 10, 9.5],
    [-1141, 769.5, 10.9, 10],
    [-1132, 751, 10.4, 7],
    [-1114.7, 755.5, 11.4, 7.8],
    [-1107, 756.6, 12.3, 8.5],
    [-1088.5, 768, 14.2, 7.5],
    [-1022.5, 781.4, 7.8, 5.5],
    // A blue spruce. The narrow evergreen form is the nearest to it.
    [-994.5, 790.2, 9.6, 5.5, 'Cupressus nootkatensis'],
    // The two at the corner and the row before 2 and 2A Grantchester Road.
    [-1173, 731, 14.8, 10],
    [-1160.5, 736.5, 12, 7.5],
    [-1185, 728, 10.8, 8],
    [-1157.8, 751.8, 6.4, 6, 'Magnolia'],
    [-1161, 769.6, 13.4, 8.5, 'Tilia'],
    [-1163, 781.5, 11.8, 7, 'Tilia'],
    [-1165.8, 789, 12.4, 6.8, 'Tilia'],
  ],
} satisfies PlacePlan
