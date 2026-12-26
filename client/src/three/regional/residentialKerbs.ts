import type { Vec2 } from '../../geo'

// Estimates from the gaps between the buildings and streets in the 16 December
// 2026 map. At each vertex give the offset of the left and right kerb in
// metres, positive to the right in stored order. The footways keep their
// width. An explicit [0, 0] starts a taper at that vertex. An omitted vertex
// leaves the normal short approach to the following junction.
export type KerbFit = {
  kerbs: (Vec2 | undefined)[]
  /** Metres to return to the normal line after the last fitted vertex. */
  fade?: number
  /** Extra bends between two fitted vertices, measured along each original segment. */
  bends?: Record<number, [metres: number, left: number, right: number][]>
}

export const residentialKerbs: Record<string, KerbFit | undefined> = {
  // Lawrence Weaver Road. Allow 1.4 m each side for the red cycle lanes.
  // Keep the mitre at the NIAB entrance, taper into the divided approach
  // at the south end and finish at the flush crossing on Galton Road.
  w155192041: {
    kerbs: [
      [-1.4, 1.4],
      [0, 0],
    ],
    bends: { 0: [[51, -1.4, 1.4]] },
  },
  w656658121: {
    kerbs: [
      [-1.4, 1.4],
      [-1.4, 1.4],
      [-1.4, 1.4],
      [-1.4, 1.4],
      [-1.4, 1.4],
      [-1.4, 1.4],
    ],
  },
  w999743746: {
    kerbs: [
      [-1.4, 1.4],
      [0, 0],
    ],
    bends: { 0: [[16, -1.4, 1.4]] },
  },

  // Bend Ayrton Avenue around the enclosure w1463190785, leaving room
  // for the five gates on the opposite side. Shift the rear lane past
  // the ends of w1463172898 and w1463172892.
  w906215734: {
    kerbs: [
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      [0, 0],
      [0.78, 0],
      [1.17, 0],
      [-1.38, -2.03],
      [-1.98, -4.16],
      [0, 0],
    ],
  },
  w1463190763: {
    kerbs: [undefined, [0, 0], [1.4, 0.6], [1.49, 0.6], [1.7, 1], [2.86, 1.6]],
  },

  // Erasmus Close. Move the single lane east at the bungalow w136867980.
  // The taper at the start also supplies the mouth of the service spur
  // w136869008. Keep the two footways between w136867985 and w430114048.
  w136869005: {
    kerbs: [
      [4.4, 1.8],
      [0.73, -0.95],
    ],
  },

  // Marshall Road. The gable of w172152135 is just 1.59 m from the
  // mapped axis. Keep the 5.8 m width and both pavements. Start after
  // the Hills Road crossing and return before the hedge at w172167281.
  w4235902: {
    kerbs: [
      [0, 0],
      [0, 0],
    ],
    bends: {
      0: [
        [11, 0, 0],
        [23, 2.89, 2.89],
        [42, 2.89, 2.89],
        [66, 0, 0],
      ],
    },
  },

  // Kingfisher Way. The 273 m straight runs in from beyond this study.
  // Only narrow the east side in e5s11, from the hut at w1029413180
  // past the terrace w161800982 and the corner house w161800991.
  w161848544: {
    kerbs: [
      [0, 0],
      [0, -2.3],
    ],
    bends: {
      0: [
        [181.6, 0, 0],
        [186, 0, -1.45],
      ],
    },
    fade: 16,
  },
  // Other arm of Longworth Avenue. Preserve the verge by the green and
  // make room on the left for the four doors w803111682 to w131412546.
  w1442546021: { kerbs: [undefined, [0, 0], [1.1, 0]] },

  // The Wellbrook Way link passes between w925188066 and w486142318.
  // Give both sets of flags room as the lane narrows from 5.4 to 4.6 m.
  w4076053: {
    kerbs: [
      [-0.15, -0.65],
      [2.42, 1.12],
    ],
  },

  // Keep the first 9 m of the Randal Way spur at the boundary unchanged.
  // Move both kerbs towards the field between the flats w860344379
  // and the cycleway w777140726.
  w656658119: {
    kerbs: [
      [0, 0],
      [-1.5, -1.5],
    ],
    bends: {
      0: [
        [9, 0, 0],
        [20, -1.6, -1.6],
      ],
    },
  },

  // Lynfield Lane. Between w135695839 and w135695831 the garage walls
  // are only 5.5 m apart. Allow one car through at the narrowest point.
  // On the second arm open out past w135695845 and w135695824.
  w135673346: {
    kerbs: [
      [-0.41, -3.37],
      [-0.22, -2.91],
      [0.96, -1.27],
    ],
  },
  w135673339: {
    kerbs: [
      [1.7, -0.72],
      [0, 0],
    ],
    bends: {
      0: [
        [20, 1.4, -0.76],
        [26, 0, -0.8],
        [29.15, 0, -0.83],
        [32.25, 0, 0],
      ],
    },
  },

  // Clear the corner of w135685361 at Ransome Close and follow the bend
  // by w131311016 at New Court, keeping its tagged 5 m width.
  w65696397: {
    kerbs: [
      [0, 0],
      [2.75, 1.23],
      [0, 0],
    ],
    bends: { 1: [[24, 0, 0]] },
  },
  w4008106: {
    kerbs: [undefined, undefined, undefined, [0, 0], [0, 0]],
    bends: {
      3: [
        [7.3, -1.2, -1.2],
        [17, 0, 0],
      ],
    },
  },

  // Lady Jane Court. Clear the opposing garage row w172294564 and the
  // entrance steps of w177325027. At Magnolia Close give way to the
  // corner of w172265165 without reaching the hedge at w176973573.
  w4235906: {
    kerbs: [
      [0, 0],
      [0.56, -1.75],
      [0, -0.95],
    ],
    bends: { 0: [[6, 0, 0]] },
  },
  w4235903: {
    kerbs: [
      [0, 0],
      [2.2, -0.08],
      [1.12, 0],
      [0, 0],
    ],
  },

  // Ravensworth Gardens. Keep the long terrace at its original width
  // to the last 4.6 m. Thread the two turns between w134670096 and the
  // pair w134670101 and w134670102. Leave room beside w134668655 to the west.
  w4235438: { kerbs: [undefined, [-1, -3.58], [1.36, -1.35], [2.74, 0.14], [0, 0]] },
  w4235439: {
    kerbs: [
      [0, -1.32],
      [0, -1.05],
      [0, -1.1],
    ],
  },

  // Burlton Road. The doors of w1460179581 and its neighbours are as
  // close as 2.84 m. Keep the left kerb and the four garage fronts fixed.
  // Open the lane back out on the approach to Yeoman Drive.
  w155192006: {
    kerbs: [
      [0, -1.6],
      [0, -1.6],
    ],
  },

  // Gildenhowe. Leave the full 1.48 m of flags at the chamfered corner
  // of w993665363, returning to the line of the drives opposite.
  w585442405: {
    kerbs: [
      [2.05, 0.68],
      [0.88, 0],
    ],
  },

  // Wentworth Road. Ease the left kerb past w1419723490 and w162304969.
  // Leave the path of w161719133 opposite in place, then bring the right
  // pavement in to clear the long flank of w1549994556.
  w4076082: {
    kerbs: [
      [0, 0],
      [1.88, 0],
      [1.2, 0],
      [0, 0],
    ],
    bends: {
      2: [
        [14, 0.88, 0],
        [27, 0.58, -0.78],
        [42.5, 0.23, -1],
      ],
    },
  },

  // Marion Close. The flank of w1421973108 stands on the right and
  // w162141746 on the left farther along. Let the carriageway cross
  // between them, keeping both 1.48 m pavements.
  w4076080: {
    kerbs: [
      [0, 0],
      [-0.15, -1.9],
      [2.25, 0.4],
    ],
  },

  // Halifax Road. Keep the tarmac clear of the bay of w158280924 and
  // the opposite end wall of w158286345, returning to the existing edges
  // before the long row. Ease the inside kerb around the two short turns
  // to keep the outer course from folding over itself beside w161764283.
  w4076089: {
    kerbs: [
      [2.7, -1.83],
      [0, 0],
      [1.4, 0],
      [1.4, 0],
    ],
    bends: { 0: [[82, 0, 0]] },
  },
  w1424631447: {
    kerbs: [
      [1.4, 0],
      [2.02, -0.65],
      [1.37, -1.22],
    ],
  },

  // St Stephen’s Place. Carry the right pavement past the gables of
  // w190736503 and w190736501, sharing both kerbs at the split.
  w4076100: {
    kerbs: [
      [-0.75, -1.68],
      [-0.75, -1.8],
    ],
  },
  w953822581: {
    kerbs: [
      [-0.75, -1.8],
      [0, 0],
    ],
  },

  // Jenyns Drive. The last 20 m run 1.6 m from w1564422415, with the parallel
  // footpath w1434317724 5.54 m to the left. Start the taper at the bend 7.4 m
  // before the junction to keep both 1.8 m pavements clear of the doors.
  w1493422832: {
    kerbs: [undefined, undefined, undefined, undefined, [0, 0], [-1.7, -3.05], [-1.7, -3.05]],
  },

  // Elsworth Place runs 1.9 m from the gable of w172139895 and 7.6 m
  // from w174448439 opposite. Fit both 1.48 m footways between those
  // walls. Return to the mapped line before the first garage apron.
  w4196839: {
    kerbs: [
      [0, 0],
      [-1.8, -2.35],
      [-1.8, -2.62],
      [0, 0],
    ],
  },

  // Longworth Avenue. The eight fronts from w131412552 to w803111675
  // are 2.73–3.41 m from the line. Taper only once inside e10n9, then
  // widen the 5.05 m carriageway on the short return to w4008116.
  w1576149901: {
    kerbs: [
      [0, 0],
      [-0.4, -1.25],
    ],
    bends: {
      0: [
        [12.9, 0, 0],
        [13.7, 0, -0.24],
        [16, -0.6, -1.18],
        [19.7, -1.07, -1.92],
      ],
    },
  },

  // Grebe Court. The single right pavement passes w137335457. Both walks
  // continue on the other arm, where the bend must clear w137335467.
  w24746129: {
    kerbs: [
      [0, -2.1],
      [0, 0],
    ],
  },
  w24768267: {
    kerbs: [
      [0, 0],
      [2.95, 1.3],
      [1.45, 0],
    ],
  },
}
