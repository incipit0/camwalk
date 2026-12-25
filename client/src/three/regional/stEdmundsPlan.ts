import { terrainHeight } from '@camwalk/shared'
import type { Marker, Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'

// Grounds of St Edmund's College (batch w5n8). The mapped paths, lawns and
// building outlines fix the layout. The 2026 college map identifies the car
// park, cycle parking and gardens. Crowns come from the 1 m Environment
// Agency surface model, registered to the outlines within about 70 cm.
// Furniture follows dated photographs, with positions estimated to about 2 m.
// Keep this file data only. The walking grid needs it before the district.
type Span = ReturnType<typeof boundarySpan>
export type Guard = Span & { id: string; height: number }

const guard = (id: string, span: Span, height: number): Guard => ({ ...span, id: 'st-edmunds-' + id, height })
const post = (id: string, [x, z]: Vec2, w: number, height: number) =>
  guard(id, boundarySpan([x - w / 2, z], [x + w / 2, z], 'square'), height)
/** A span centred on a point, with +X turned by yaw as in Kit.at. */
export function turned([x, z]: Vec2, yaw: number, u: number, v = 0): Vec2 {
  return [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)]
}
const slab = (id: string, p: Vec2, yaw: number, w: number, d: number, height: number) =>
  guard(id, boundarySpan(turned(p, yaw, -w / 2), turned(p, yaw, w / 2), d), height)

/** A convex obstacle whose top is an absolute map level, such as a planter on a floor. */
function mass(id: string, points: [Vec2, Vec2, Vec2, Vec2], top: number): Guard {
  const [a, , c] = points
  const centre: Vec2 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]
  return {
    id: 'st-edmunds-' + id,
    tags: {},
    points,
    centre,
    width: 0,
    yaw: 0,
    height: top - terrainHeight(...centre),
  }
}

// Forecourt of the chapel. The four curved treads are shallower than the
// player needs to settle on, so close them like the other college flights.
const chapelFloor = 12.904
const porch: Vec2 = [-606.245, -988.865]
const tread = (t: number): Vec2 => {
  const u = 4.86 * Math.cos(t),
    v = 3.31 * Math.sin(t)
  return [porch[0] + 0.946 * u - 0.324 * v, porch[1] + 0.324 * u + 0.946 * v]
}
const forecourt: Guard[] = [
  ...[0, 1, 2, 3].map((i) => {
    const a = (i * Math.PI) / 8,
      b = ((i + 1) * Math.PI) / 8
    // Pair opposite points of the half-ellipse. The last strip ends at its foot.
    const end: [Vec2, Vec2] =
      i < 3 ? [tread(b), tread(Math.PI - b)] : [tread(b - 0.04), tread(Math.PI - b + 0.04)]
    return mass('chapel-step-' + i, [tread(Math.PI - a), tread(a), ...end], chapelFloor + 0.27)
  }),
  ...(
    [
      [0.54, [-610.53, -994.67], [-611.84, -990.84], [-608.33, -989.58], [-607.23, -992.8]],
      [-0.07, [-611.71, -991.39], [-610.65, -991.03], [-610.84, -990.5], [-611.9, -990.86]],
      [0.48, [-603.07, -991.37], [-603.85, -989.09], [-600.67, -988.81], [-599.8, -990.99]],
      [0.64, [-599.8, -990.99], [-600.67, -988.81], [-595.14, -990.14], [-594.7, -991.87]],
      [0.64, [-599.8, -990.99], [-594.7, -991.87], [-596.85, -992.61], [-599, -993.34]],
      [0.7, [-594.7, -991.87], [-595.14, -990.14], [-593.66, -990.06], [-593.22, -991.36]],
      [0.72, [-593.22, -991.36], [-593.66, -990.06], [-592.86, -990.15], [-592.19, -991.01]],
      [0.71, [-602.47, -988.18], [-601.42, -987.83], [-601.66, -987.15], [-602.7, -987.5]],
      [0.51, [-601.72, -987.6], [-595.05, -988.7], [-595.12, -989.12], [-601.79, -988.01]],
      // The ramp paving has no walking floor of its own. Close it like the steps.
      [0.27, [-601.7, -987.79], [-595.31, -988.87], [-595.23, -990.33], [-600.65, -989.01]],
      [0.22, [-601.46, -987.71], [-599.63, -988.01], [-599.55, -987.54], [-601.38, -987.24]],
      [1.09, [-600.63, -987.79], [-599.7, -987.94], [-599.56, -987.15], [-600.5, -987]],
    ] as [number, Vec2, Vec2, Vec2, Vec2][]
  ).map(([top, ...points], i) => mass('chapel-terrace-' + i, points, chapelFloor + top)),
]

// Walls outside the Maisonettes and Flats outlines. Stubs divide the lawn
// doors, longer walls the garden yards, and piers stiffen the north side.
type Fin = [from: Vec2, to: Vec2, top: number]
const fins: Fin[] = [
  [[-587.27, -1036.2], [-588.21, -1036.53], 16.01],
  [[-588.36, -1031.6], [-589.31, -1031.93], 15.89],
  [[-589.36, -1027], [-590.31, -1027.33], 15.77],
  [[-590.46, -1022.4], [-591.41, -1022.73], 15.65],
  [[-591.66, -1017.8], [-592.61, -1018.13], 15.53],
  [[-579.64, -1038.5], [-577.75, -1037.83], 16.24],
  [[-581.16, -1034.2], [-579.28, -1033.54], 16.24],
  [[-582.26, -1029.6], [-580.38, -1028.94], 16.12],
  [[-583.27, -1025], [-581.36, -1024.38], 16],
  [[-584.37, -1020.4], [-582.46, -1019.78], 15.88],
  [[-585.57, -1015.8], [-583.66, -1015.18], 15.76],
  [[-586.67, -1011.1], [-584.76, -1010.48], 15.64],
  [[-599.84, -1052.84], [-599.75, -1053.12], 18.63],
  [[-597.48, -1052.03], [-597.38, -1052.32], 18.63],
  [[-594.92, -1051.18], [-594.82, -1051.46], 18.63],
  [[-592.36, -1050.31], [-592.26, -1050.6], 18.63],
  [[-589.8, -1049.45], [-589.7, -1049.73], 18.63],
]
const homes = fins.map(([a, b, top], i) => {
  const span = boundarySpan(a, b, 0.22)
  return guard('fin-' + i, span, top - terrainHeight(...span.centre))
})

// Norfolk Building beyond its mapped outline, with absolute tops: the steps
// of doors A and B, the outside stair with its turret, the wing's buttresses,
// the two housings whose undersides hang below head height, then the west bay,
// the lean-to at the north end of the wing and the square corner of the stair
// block.
const norfolk: [number, Vec2, Vec2, Vec2, Vec2][] = [
  [13.56, [-592.24, -990.79], [-590.16, -990.08], [-590.41, -989.34], [-592.49, -990.05]],
  [13.56, [-577.43, -985.72], [-575.35, -985.01], [-575.6, -984.27], [-577.68, -984.98]],
  [17.15, [-546.72, -1016.45], [-544.02, -1015.52], [-544.75, -1013.39], [-547.45, -1014.32]],
  [17.15, [-547.45, -1014.32], [-546.13, -1013.86], [-546.54, -1012.66], [-547.86, -1013.12]],
  [16.14, [-547.86, -1013.12], [-546.54, -1012.66], [-547.02, -1011.26], [-548.34, -1011.72]],
  [19.86, [-544.75, -1013.39], [-546.03, -1013.83], [-546.16, -1013.45], [-544.88, -1013.01]],
  [19.86, [-538.18, -1002.64], [-537.65, -1002.46], [-537.96, -1001.56], [-538.49, -1001.74]],
  [19.86, [-539.16, -999.8], [-538.63, -999.62], [-538.93, -998.72], [-539.46, -998.9]],
  [19.86, [-540.44, -996.07], [-539.91, -995.88], [-540.21, -994.99], [-540.74, -995.17]],
  [19.86, [-541.68, -992.42], [-541.15, -992.24], [-541.46, -991.34], [-541.99, -991.52]],
  [19.86, [-537.47, -1004.72], [-536.94, -1004.54], [-537.18, -1003.83], [-537.71, -1004.01]],
  [19.86, [-536.28, -1008.2], [-535.75, -1008.02], [-535.91, -1007.54], [-536.44, -1007.73]],
  [19.86, [-535.79, -1009.62], [-535.26, -1009.44], [-535.43, -1008.96], [-535.96, -1009.14]],
  [19.86, [-534.59, -1012.82], [-534.1, -1012.65], [-534.27, -1012.14], [-534.77, -1012.31]],
  [19.86, [-547.98, -1006], [-547.41, -1005.8], [-547.72, -1004.9], [-548.29, -1005.1]],
  [19.86, [-548.96, -1003.16], [-548.38, -1002.96], [-548.69, -1002.06], [-549.26, -1002.26]],
  [19.86, [-550.24, -999.42], [-549.66, -999.22], [-549.97, -998.33], [-550.54, -998.52]],
  [19.86, [-551.48, -995.78], [-550.91, -995.58], [-551.21, -994.68], [-551.79, -994.88]],
  [16.46, [-536.49, -1007.58], [-535.78, -1007.34], [-536.53, -1005.16], [-537.24, -1005.41]],
  [16.46, [-534.87, -1012.31], [-534.16, -1012.07], [-534.91, -1009.89], [-535.62, -1010.14]],
  [19.86, [-544.55, -1016.7], [-544.15, -1018], [-543.1, -1019.05], [-544.2, -1015.75]],
  [16.66, [-540.86, -1020.74], [-532.78, -1017.98], [-532.9, -1017.7], [-540.98, -1020.4]],
  [23.86, [-540.8, -988.82], [-539.81, -988.48], [-540.22, -987.3], [-541.21, -987.64]],
]
// Low brick walls of the Laws Building, the jambs of the Heap stair recess,
// the bays of the Laws Building that stand outside its slanted outline, then
// the walled landing at the north-east door of the Heap Building.
const courts: [number, Vec2, Vec2, Vec2, Vec2][] = [
  [14.17, [-610.01, -1039.82], [-609.6, -1039.68], [-613.48, -1028.35], [-613.89, -1028.49]],
  [14.17, [-615.42, -1023.91], [-615.04, -1023.78], [-619.85, -1009.74], [-620.22, -1009.87]],
  [14.17, [-625.62, -1012.14], [-619.72, -1010.12], [-619.85, -1009.74], [-625.75, -1011.77]],
  [20.02, [-643.45, -986.14], [-642.36, -985.77], [-642.49, -985.39], [-643.58, -985.76]],
  [20.02, [-645.49, -980.18], [-644.41, -979.81], [-644.54, -979.43], [-645.62, -979.8]],
  [20.02, [-628.65, -1034.05], [-624.25, -1046.72], [-623.6, -1046.5], [-628.2, -1033.9]],
  [20.02, [-611.36, -1043.82], [-610.82, -1043.66], [-611.16, -1042.5], [-611.75, -1042.7]],
  [20.02, [-622.14, -1046.4], [-621.8, -1047.34], [-621.3, -1047.24], [-621.6, -1046.2]],
  [12.91, [-626.86, -1000.5], [-624.85, -999.81], [-625.5, -997.92], [-627.5, -998.61]],
]
const courtMass = courts.map(([top, ...points], i) => mass('court-' + i, points, top))
const norfolkMass = norfolk.map(([top, ...points], i) => mass('norfolk-' + i, points, top))

// Low brick wall beside the gate between the Flats and the Maisonettes.
export const gateWall: [Vec2, Vec2] = [
  [-587.2, -1040.81],
  [-585.85, -1040.6],
]
// The outside stair (w147318917) serves one private door. Close its flight.
export const stairLine: [Vec2, Vec2] = [
  [-587.8, -1042.2],
  [-586.1, -1047.1],
]

// Tall grey posts with a flat conical hat stand beside the main paths.
export const lamps: Vec2[] = [
  [-623.1, -970.4],
  [-619.3, -980],
  [-619.9, -987.3],
  [-617.7, -1003],
  [-614.4, -1017.4],
  [-609.9, -1030.4],
  [-595, -1023.6],
  [-606.2, -969.2],
  [-589.8, -971.7],
  [-557.4, -961],
  [-528.2, -981.4],
]
/** Older mushroom-headed lamp on the orchard path. */
export const orchardLamp: Vec2 = [-661.6, -1016.6]

// Charcoal path lights, about 1 m high. Three mark the lawn edge of the
// path behind the Norfolk Building in the photograph of autumn 2019.
export const pathLights: Vec2[] = [
  [-616.3, -974.2],
  [-598, -973.2],
  [-585.9, -977.4],
  [-624.8, -964.1],
  [-602.3, -981.7],
  [-611.2, -982.5],
  [-612, -1024.5],
  [-602.5, -1011],
  [-583.7, -1002.7],
  [-577.7, -1000.75],
  [-571.7, -998.9],
  [-551.6, -957.6],
  [-562.4, -964],
  [-616.8, -954.1],
]

export const litterBins: Vec2[] = [
  [-620.3, -991],
  [-583.3, -985.4],
]
export const cameraMast: Vec2 = [-611.9, -1003.1]

// One navy post with two blades at a right angle, from a college photograph
// of 24 May 2024. Its position is estimated. Each entry is one blade.
const fingerpost: Vec2 = [-615.6, -984.3]
export const fingerposts: [Vec2, number, string[]][] = [
  [fingerpost, 1.815, ['Chapel', 'Overflow Carpark']],
  [fingerpost, 0.245, ['Reception', 'The White Cottage', 'Dining Hall']],
]
// Blue and charcoal slab on the planted island, autumn 2019.
export const welcomeSign = { centre: [-550.9, -957.9] as Vec2, yaw: 1.28 }

// Two battered stone piers behind the footway on Mount Pleasant. The tarmac
// reaches both, with an opening of about 4 m or 3.5 pier widths.
const gate: Vec2 = [-519.2, -945.4]
export const gateYaw = Math.atan2(0.991, 0.135)
export const gatePiers = [-2.55, 2.55].map((u) => turned(gate, gateYaw, u))

/**
 * Clipped hedges as [from, to, depth, height]. The first stands between the
 * garden path and the Norfolk Building. The rest run up to the gate piers.
 */
export const hedges: [Vec2, Vec2, number, number][] = [
  [[-586.5, -1000.95], [-570.7, -995.95], 0.62, 1.5],
  [[-516.3, -952.4], [-495.4, -986.3], 1.05, 2.25],
  [[-519.9, -942.2], [-523.4, -934.6], 1.05, 2.25],
  [[-518.5, -948.7], [-516.3, -952.4], 1.05, 2.25],
]

/** Weeping cherry before the Flats, and a hedge between their store doors. */
export const cherry: Vec2 = [-593.6, -1035.6]
export const storeHedge: [Vec2, Vec2] = [
  [-595.8, -1042.25],
  [-593.3, -1041.45],
]
/** Two bollards on the 2026 map, where the car park meets the path at door B. */
export const bollards: Vec2[] = [
  [-578.4, -981.7],
  [-579.1, -980.2],
]

// The straight seat backs onto the retaining wall in the photograph from
// the library. Steel posts and wires stand on its pale coping.
export const gardenWall: Vec2[] = [
  [-627.3, -988.1],
  [-624.6, -988.9],
  [-621.9, -987.9],
  [-620.8, -985.6],
]
export const terraceRail: [Vec2, Vec2] = [
  [-637, -960.35],
  [-631.4, -958.35],
]
const railing = boundarySpan(...terraceRail, 0.12)
const collegeYaw = Math.atan2(-0.324, 0.946)
/** Low timber platform before the boarded wall, and the steel entry post by the doors. */
export const terraceSeat = { centre: [-640.25, -958.4] as Vec2, yaw: collegeYaw, w: 1.35, d: 2.3 }
export const entryPost: Vec2 = [-639.65, -954.75]

// The timber footbridge (w147318878) to the Brian Heap entrance.
export const bridge = { from: [-623.7, -975.3] as Vec2, to: [-629.9, -977.7] as Vec2, half: 0.92 }
const bridgeYaw = Math.atan2(bridge.from[1] - bridge.to[1], bridge.to[0] - bridge.from[0])
const bridgeRun = Math.hypot(bridge.to[0] - bridge.from[0], bridge.to[1] - bridge.from[1])
// Stop short of the crossing path and of the entrance wall.
export const bridgeRails = [-1, 1].map((side): [Vec2, Vec2] => {
  const off = side * (bridge.half + 0.06)
  return [turned(bridge.from, bridgeYaw, 1.05, off), turned(bridge.from, bridgeYaw, bridgeRun - 0.2, off)]
})

// Millennium Garden. Timber posts and lattice panels around the mapped
// terrace (w147318953). Leave the corner bays by the two steps open, and
// the bay where the garden path (w147318912) arrives.
export const pergola: Vec2[] = [
  [-554.9, -997.4],
  [-552.2, -1005.3],
  [-560.2, -1008.1],
  [-563, -999.9],
]
export const pergolaBays = 4
export const lattice = pergola.flatMap((a, side) => {
  const b = pergola[(side + 1) % 4]
  const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  return Array.from({ length: pergolaBays }, (_, i): [Vec2, Vec2] | undefined =>
    (side === 0 && i === 0) || (side === 1 && i === 1) || (side === 3 && i === pergolaBays - 1)
      ? undefined
      : [at(i / pergolaBays), at((i + 1) / pergolaBays)]
  ).filter((s) => !!s)
})

/** Outer posts. Both steps arrive at the first corner, so its beams cantilever. */
export const pergolaPosts = pergola.flatMap((a, side) => {
  const b = pergola[(side + 1) % 4]
  return Array.from({ length: pergolaBays }, (_, i): Vec2 => {
    const t = i / pergolaBays
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  }).slice(side ? 0 : 1)
})

export const pergolaCentre: Vec2 = [(pergola[1][0] + pergola[3][0]) / 2, (pergola[1][1] + pergola[3][1]) / 2]

const garden = Math.atan2(-2.7, 8)
/** Four plank tables between backed benches, then a pub table, as [centre, yaw]. */
export const picnicTables: [Vec2, number][] = [
  [[-559.8, -1005.3], garden],
  [[-556, -1003.4], garden],
  [[-560.2, -1001.6], garden],
  [[-671.4, -996.5], 0.5],
  [[-676.8, -1004.2], -0.7],
]
export const benches: [Vec2, number][] = [
  [[-644.9, -1018.4], -0.33],
  [[-590.2, -979.6], 2.75],
  [[-534.1, -960.4], -1.9],
]
// Placed from a college photograph taken square to the Flats, by fitting the
// camera to three buildings. The net is seen face on, so the table points at
// the Flats. Good to about 1 m, like the yew at their foot.
export const tennisTable = { centre: [-598.5, -1033.7] as Vec2, yaw: 1.24 }
/** Slatted seat around the tree at the west end of the car park. */
export const treeSeat: Vec2 = [-577.7, -975.6]
export const goals: [Vec2, number][] = [
  [[-655.6, -1036.5], 1.24],
  [[-693.4, -1049.5], -1.9],
]

// Bays along the planted island and in the overflow car park. Occupancy
// is illustrative. Paint numbers select from the shared parked cars. The
// overflow pair stand clear of the lane, one nose-in and one reversed in.
const bays: [centre: Vec2, along: Vec2, paint: number][] = [
  [[-561.4, -967.1], [-0.332, 0.943], 0],
  [[-556.7, -965.4], [-0.332, 0.943], 3],
  [[-554.3, -964.6], [0.332, -0.943], 1],
  [[-613.35, -1056.8], [-0.324, 0.946], 2],
  [[-616.2, -1057.8], [0.324, -0.946], 5],
]
export const collegeCars = bays.map(([centre, [u, v], paint], i) => ({
  way: 'st-edmunds',
  segment: i,
  centre,
  yaw: Math.atan2(u, v),
  paint,
  scale: 1 - (paint % 3) * 0.058,
  height: paint % 2 ? 1.05 : 0.982,
}))

/** Close-boarded fence behind the two north cycle shelters. */
export const fence: [Vec2, Vec2] = [
  [-609.6, -1052.5],
  [-627.4, -1058.9],
]

/** Straight gravel walk to the orchard. Its line is estimated. */
export const orchardWalk: [Vec2, Vec2] = [
  [-640.6, -1011.2],
  [-694, -1029.5],
]
/** Clipped yew by the laundry door, 1.6 m wide and 2.6 m high. */
export const yew: Vec2 = [-598.95, -1043.35]

// Position, height and crown radius in metres. The survey separates only
// the top of each crown, so the visible spread is 20 to 40% wider. The bare
// regional survey has no trees here. Nudge a crown only where its trunk would
// stand on a path or in a hedge. Species follow photographs where the crown
// is visible. Add new crowns at the end, because each shape follows its index.
type Tree = [x: number, z: number, height: number, radius: number, genus?: string]
const crowns: Tree[] = [
  // Tall belt behind the drive. A broad beech and two dark conifers stand
  // behind the Flats in the photograph of 19 March 2024.
  [-603.7, -1063.2, 15.5, 4.7],
  [-591.7, -1057.2, 24.5, 4.8],
  [-586.7, -1061.2, 24.7, 4.8],
  [-579.7, -1053.2, 22.6, 4.8, 'Taxus'],
  [-574.7, -1050.2, 21.5, 4.8, 'Taxus'],
  [-581.7, -1071.2, 25.3, 7.3],
  [-574.7, -1074.2, 23.7, 6.8],
  [-567.7, -1044.6, 14.2, 3.9],
  // The poplars. Two photographs of 2019 show an even row here, level with the
  // surveyed 22.3 m crown at its south end. The survey has the others at 17 to
  // 18 m. Their radii are estimates.
  [-558.4, -1038.8, 22, 4.4, 'Populus'],
  [-549.7, -1037.2, 22, 4.4, 'Populus'],
  [-536.6, -1048.4, 18.6, 5.9],
  [-547.6, -1023.9, 22.3, 4.4, 'Populus'],
  [-633.7, -1070.2, 23.6, 9.5],
  [-625.7, -1066.2, 19.3, 6.2],
  [-612.7, -1067, 17, 5.6, 'Taxus'],
  [-616.7, -1071.2, 18, 5.6, 'Taxus'],
  // Courts and chapel lawn.
  [-552.7, -1009.2, 6.1, 2.9],
  [-607.7, -968.2, 13.6, 4.5, 'Taxus'],
  [-620.7, -958.4, 6.9, 4.6],
  [-612.7, -955.2, 7.5, 3.8],
  [-595.7, -955.2, 18.2, 9.5],
  [-588.7, -938.2, 8.9, 6],
  // Trees around the car park and entrance island.
  [-577.7, -975.6, 13.4, 4.9],
  [-578.7, -962.2, 14.2, 7.2],
  [-583.7, -957.2, 13.3, 7.8],
  [-583.7, -948.2, 12.6, 5.2],
  [-570.7, -951.6, 15.2, 4.2],
  [-563.4, -962.9, 14.5, 4.4, 'Taxus'],
  [-558.7, -947.6, 13.8, 5.9],
  [-554.9, -960.7, 8.1, 5.4, 'Taxus'],
  // Lawn towards Mount Pleasant.
  [-538.7, -965.8, 9.7, 4.2],
  [-531.7, -974.2, 12, 6.2],
  [-528.7, -995.2, 4.3, 2.3],
  [-532.7, -954.6, 7.2, 3.4],
  [-523.7, -953, 10.5, 4.7],
  [-515.7, -998.2, 9.3, 7.8],
  // Cherries on the orchard path and the large trees beyond it.
  [-653.7, -1012.6, 8.3, 4.2, 'Prunus'],
  [-664.7, -1015.6, 7.4, 3, 'Prunus'],
  [-692.2, -1026.9, 5.9, 1.9, 'Prunus'],
  [-671.7, -982.2, 12.7, 6.5],
  [-685.7, -980.2, 14.9, 9.1],
  [-676.7, -945.2, 7.7, 3],
  [-691.7, -947.2, 11, 3.4],
  // Belt along the north edge of the field. The pine and cedar of the
  // north-west corner end it. Radii here and below are estimates, because
  // the survey runs neighbouring crowns together.
  [-616.7, -1077.2, 15.7, 6],
  [-626.7, -1083.2, 17.3, 6],
  [-634.7, -1081.2, 19.2, 6.5],
  [-644.7, -1085.2, 15.7, 6],
  [-655.7, -1087.2, 15.9, 6],
  [-650.7, -1091.2, 17.3, 6],
  [-660.7, -1096.2, 15.9, 6],
  [-670.7, -1091.2, 16.1, 4, 'Taxus'],
  [-684.7, -1085.2, 15.7, 5, 'Taxus'],
  [-691.7, -1081.2, 17.7, 3.2, 'Taxus'],
  // Trees over the gate and the hedges beside it.
  [-531.7, -940.2, 12.8, 6.5],
  [-536.7, -935.2, 14.2, 6.5],
  [-537.5, -946.3, 13, 4.5],
  [-523.1, -938.1, 13.3, 5],
  [-513.2, -961.8, 11.4, 4.5],
  [-513.7, -970.2, 9.3, 4.5],
  [-508.7, -996.2, 10.5, 5],
  // Beside the Luzio Building.
  [-649.7, -934.2, 13.3, 5],
  // Lower crowns that fill the columns of the poplars.
  [-557.5, -1038.4, 17, 4.2, 'Populus'],
  [-550.6, -1036.8, 17, 4.2, 'Populus'],
  [-546.7, -1024.3, 17, 4.2, 'Populus'],
]
// Old apple trees on the south side of the orchard path. The survey resolves
// only the first two. The remaining positions are estimates, and the last five
// close round the tables as in the photograph of autumn 2019.
const orchard: Vec2[] = [
  [-671.7, -1010.2],
  [-687.7, -1015.2],
  [-663.4, -1003.4],
  [-679.6, -1010.6],
  [-667.8, -993.2],
  [-681.2, -998.4],
  [-691.7, -997.2],
  [-659.2, -987.5],
  [-674.6, -999.2],
  [-667.6, -998.6],
  [-674.8, -993.4],
  [-680.4, -1004.6],
  [-675.4, -1008],
]
// Metres east along the south front of the Norfolk Building and out from it.
export const norfolkFront = (u: number, out: number): Vec2 => [
  -599 + 0.945 * u - 0.326 * out,
  -993.3 + 0.326 * u + 0.945 * out,
]
export const norfolkDoors = [8.3, 23.9]
// Loose shrubs through the sunken garden, a mixed bed along the south front,
// then the bank across the drive from the wing and one shrub at its wall.
// These last sixteen are placed from the aerial photograph of autumn 2019,
// to about 2 m.
const shrubs: [Vec2, number][] = [
  [[-632.1, -966.6], 2.3],
  [[-630.4, -971.6], 1.9],
  [[-625.7, -984.6], 2.1],
  [[-634.2, -963.2], 1.5],
  [[-628.7, -968.6], 1.3],
  [[-628.4, -973.8], 1.6],
  [[-627.2, -981.4], 1.7],
  [[-623.6, -981.6], 1.2],
  [[-625.4, -987.2], 1.4],
  [[-552.6, -959.6], 1],
  [[-556.3, -959.1], 1.1],
  [[-559.2, -961.6], 0.9],
  [[-561.4, -961.4], 1.2],
  [[-564.3, -964.6], 1],
  ...[2.4, 4.9, 12.2, 14.6, 17, 19.6, 27.6, 30.2, 33, 35.4, 38.4, 41, 44.2, 47.6].map(
    (u, i): [Vec2, number] => [norfolkFront(u, 0.9), 1.3 + ((i * 7) % 5) * 0.22]
  ),
  [[-530, -987.2], 2.1],
  [[-530.2, -990], 2.5],
  [[-527.5, -991], 1.8],
  [[-526.5, -997], 2.4],
  [[-524.6, -995.5], 1.9],
  [[-525, -999.2], 2.6],
  [[-523.4, -1001.2], 2.2],
  [[-522.4, -998.8], 1.7],
  [[-538.4, -994.3], 1.9],
  [[-531.3, -988.5], 1.4],
  [[-528.7, -988.9], 1.6],
  [[-528.8, -992.7], 1.5],
  [[-526, -993.4], 1.7],
  [[-523.8, -997.3], 1.5],
  [[-521.7, -1000.7], 1.8],
  [[-522.6, -1003.2], 1.5],
]

// Regional trees draw from their numeric ID. Keep each one's shape stable
// when another entry is added to the end of its list.
const marker = (n: number, [x, z]: Vec2, height: number, tags: Marker['tags'] = {}): Marker => ({
  id: 'q' + (5208000 + n),
  point: [x, z],
  tags: { height: String(height), ...tags },
})
// The shared tree limits the top spray of a narrow crown, so it ends short of
// its height tag. Return the tag that brings the leaf tips to the surveyed top.
const nominal = (height: number, radius: number) =>
  Math.round(10 * Math.max(height, (height - 0.66 * radius) / 0.754)) / 10
export const collegeTrees: Marker[] = [
  ...crowns.map(([x, z, height, radius, genus], i) =>
    marker(i, [x, z], nominal(height, radius), {
      // The shared tree lifts a measured crown clear of walkers, which would
      // part a smaller one from its trunk.
      ...(height > 5 && { diameter_crown: String(radius * 2) }),
      ...(genus && { genus }),
    })
  ),
  ...orchard.map((p, i) => marker(200 + i, p, 5.6 + (i % 3) * 0.4, { genus: 'Malus' })),
  ...shrubs.map(([p, h], i) => marker(401 + i, p, h)),
]

const spans = (id: string, list: [Vec2, Vec2][], depth: number, height: number) =>
  list.map(([a, b], i) => guard(id + '-' + i, boundarySpan(a, b, depth), height))
export const collegeGuards: Guard[] = [
  ...[...lamps, orchardLamp].map((p, i) => post('lamp-' + i, p, 0.22, 3.9)),
  ...pathLights.map((p, i) => post('light-' + i, p, 0.22, 1.02)),
  ...bollards.map((p, i) => post('bollard-' + i, p, 0.14, 1)),
  ...litterBins.map((p, i) => post('bin-' + i, p, 0.54, 1.08)),
  post('mast', cameraMast, 0.24, 6),
  post('finger', fingerpost, 0.2, 2.5),
  slab('welcome', welcomeSign.centre, welcomeSign.yaw, 1.06, 0.2, 2.1),
  ...gatePiers.map((p, i) => slab('pier-' + i, p, gateYaw, 1.12, 1.12, 1.9)),
  ...hedges.map(([a, b, depth, height], i) => guard('hedge-' + i, boundarySpan(a, b, depth), height)),
  guard('store-hedge', boundarySpan(...storeHedge, 0.8), 1.35),
  ...spans(
    'garden-wall',
    gardenWall.slice(1).map((b, i): [Vec2, Vec2] => [gardenWall[i], b]),
    0.28,
    1.3
  ),
  guard('terrace-rail', railing, 1.12),
  // Kerb stones stand along the garden side of the rail.
  slab('terrace-kerb', turned(railing.centre, railing.yaw, 0, -0.19), railing.yaw, 5.94, 0.28, 0.16),
  slab('terrace-seat', terraceSeat.centre, terraceSeat.yaw, terraceSeat.w, terraceSeat.d, 0.52),
  post('entry-post', entryPost, 0.2, 1.1),
  ...spans('bridge-rail', bridgeRails, 0.1, 1.1),
  ...spans('lattice', lattice, 0.12, 1.08),
  ...[...pergolaPosts, pergolaCentre].map((p, i) => post('pergola-' + i, p, 0.16, 2.45)),
  ...forecourt,
  ...homes,
  ...norfolkMass,
  ...courtMass,
  guard('gate-wall', boundarySpan(...gateWall, 0.24), 1.34),
  guard('stair', boundarySpan(...stairLine, 1.06), 3.7),
  // The backed benches of the plank tables stand further out than the last pub table.
  ...picnicTables.map(([p, yaw], i) =>
    i < 4 ? slab('table-' + i, p, yaw, 1.7, 2.14, 0.93) : slab('table-' + i, p, yaw, 1.8, 1.52, 0.78)
  ),
  ...benches.map(([p, yaw], i) => slab('bench-' + i, p, yaw, 1.6, 0.56, 0.9)),
  slab('tennis', tennisTable.centre, tennisTable.yaw, 2.74, 1.53, 0.92),
  post('tree-seat', treeSeat, 1.9, 0.92),
  post('yew', yew, 1.4, 2.5),
  post('cherry', cherry, 0.6, 2.6),
  ...goals.map(([p, yaw], i) => slab('goal-' + i, p, yaw, 3.6, 0.14, 1.9)),
  guard('fence', boundarySpan(...fence, 0.12), 1.8),
  ...collegeCars.map(({ centre, yaw, scale }, i) =>
    slab('car-' + i, centre, yaw + Math.PI / 2, 4.4 * scale, 1.81, 1.45)
  ),
  // The seat already keeps its own trunk clear.
  ...collegeTrees
    .filter(({ point: [x, z] }) => Math.hypot(x - treeSeat[0], z - treeSeat[1]) > 1)
    .map(({ id, point, tags }) =>
      post(
        'trunk-' + id,
        point,
        Math.min(0.8, 0.2 + Number(tags.height) * 0.026),
        Math.min(2.6, Number(tags.height))
      )
    ),
]
