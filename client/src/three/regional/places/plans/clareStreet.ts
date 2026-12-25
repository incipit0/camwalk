import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Grounds of the offices in Castle Park between their two drives.
/** Dark square lamp posts of the drives, with the way they face in radians. */
export const lamps: [x: number, z: number, yaw: number][] = [
  [-331.9, -1115.3, 0.82],
  [-347.6, -1099.3, 0.82],
  [-324.4, -1123.6, 0.82],
  [-309.6, -1130.7, 0.39],
  [-374, -1137.1, -2.22],
  [-353.5, -1164, -2.22],
]
/** Black sign with the numbers of the offices beside the bend of the drive. */
export const pylon: Vec2 = [-306.4, -1122.6]
const post = (name: string, [x, z]: Vec2, half: number): NonNullable<PlacePlan['solids']>[number] => [
  name,
  [
    [x - half, z - half],
    [x + half, z - half],
    [x + half, z + half],
    [x - half, z + half],
  ],
  3,
]

/** Cheeks of the porches, as drawn by officePorch() on the mapped walls. */
const cheeks: [string, [Vec2, Vec2, Vec2, Vec2]][] = [
  ['porch-4-l', [[-350.15, -1104.8], [-349.93, -1105.03], [-348.96, -1104.09], [-349.18, -1103.86]]], // prettier-ignore
  ['porch-4-r', [[-347.94, -1107.09], [-347.72, -1107.32], [-346.75, -1106.38], [-346.97, -1106.15]]], // prettier-ignore
  ['porch-5-l', [[-335.93, -1125.2], [-335.71, -1125.43], [-334.72, -1124.51], [-334.94, -1124.28]]], // prettier-ignore
  ['porch-5-r', [[-333.75, -1127.52], [-333.54, -1127.76], [-332.55, -1126.84], [-332.77, -1126.6]]], // prettier-ignore
  ['porch-6-l', [[-305.2, -1165.24], [-304.92, -1165.09], [-305.58, -1163.91], [-305.86, -1164.06]]], // prettier-ignore
  ['porch-6-r', [[-302.42, -1163.69], [-302.14, -1163.54], [-302.8, -1162.36], [-303.08, -1162.51]]], // prettier-ignore
  ['porch-7-l', [[-296.36, -1140.34], [-296.12, -1140.13], [-297.03, -1139.13], [-297.27, -1139.34]]], // prettier-ignore
  ['porch-7-r', [[-294.01, -1138.2], [-293.77, -1137.99], [-294.67, -1136.99], [-294.91, -1137.2]]], // prettier-ignore
  ['porch-8-l', [[-280.09, -1132.04], [-279.86, -1131.82], [-280.77, -1130.83], [-281.01, -1131.05]]], // prettier-ignore
  ['porch-8-r', [[-277.75, -1129.89], [-277.52, -1129.67], [-278.43, -1128.68], [-278.67, -1128.89]]], // prettier-ignore
  ['porch-9-l', [[-250.15, -1095.22], [-249.89, -1095.02], [-250.71, -1093.95], [-250.96, -1094.14]]], // prettier-ignore
  ['porch-9-r', [[-247.61, -1093.3], [-247.36, -1093.1], [-248.18, -1092.03], [-248.43, -1092.22]]], // prettier-ignore
]

export default {
  bounds: [-376, -1172, -238, -1071],
  homes: ['w242456146'],
  // Positions and crowns from the owner's plan of November 2024, without those which stand
  // on a mapped way or against a wall. Heights are estimates: the winter survey of 2019
  // saw little of the bare crowns. The photographs show tall trees with light feathered
  // foliage, drawn as ash. The kinds are estimates.
  trees: [
    [-298.4, -1121.9, 13, 8, 'Fraxinus'],
    [-313.7, -1122.6, 14, 9, 'Fraxinus'],
    [-333.5, -1119.5, 14, 9, 'Fraxinus'],
    [-339.2, -1111.1, 13, 8, 'Fraxinus'],
    [-328.3, -1123.5, 14, 9, 'Fraxinus'],
    [-344, -1105, 13, 8, 'Fraxinus'],
    [-343, -1091.1, 14, 9, 'Fraxinus'],
    [-361.6, -1083.7, 12, 4.7, 'Betula'],
    [-276, -1153.5, 12, 8, 'Fraxinus'],
    [-273.4, -1161.9, 12, 8, 'Fraxinus'],
    [-281.4, -1161.8, 11, 6, 'Betula'],
    [-261.5, -1141.9, 8, 4.5, 'Betula'],
    [-266.6, -1146.7, 8, 3.6, 'Betula'],
    [-240.4, -1122, 12, 5.6, 'Betula'],
    [-246.7, -1131.8, 13, 5.6, 'Betula'],
    [-250.7, -1137.9, 13, 7, 'Fraxinus'],
    [-256.5, -1146.6, 10, 4.6, 'Betula'],
    [-266.3, -1158.5, 9, 4.6, 'Betula'],
    [-231.4, -1109.5, 11, 7, 'Fraxinus'],
    [-371.2, -1123.1, 14, 11, 'Fraxinus'],
    [-386.3, -1112.6, 13, 10, 'Fraxinus'],
    [-379.6, -1123.7, 13, 10, 'Fraxinus'],
    [-388, -1137.9, 14, 12, 'Fraxinus'],
    [-379.3, -1151.9, 14, 12, 'Fraxinus'],
    [-371.2, -1163.3, 14, 11, 'Fraxinus'],
    [-370.1, -1137.6, 14, 11, 'Fraxinus'],
    [-361.1, -1152.4, 13, 10, 'Fraxinus'],
    [-341.1, -1156.1, 10, 7, 'Fraxinus'],
    [-348.9, -1156.3, 11, 8, 'Fraxinus'],
    [-311.7, -1146.1, 8, 4.4, 'Betula'],
  ],
  solids: [
    ...lamps.map(([x, z], i) => post('lamp-' + i, [x, z], 0.12)),
    post('pylon', pylon, 0.35),
    ...cheeks.map(([name, outline]): NonNullable<PlacePlan['solids']>[number] => [name, outline, 3]),
  ],
} satisfies PlacePlan
