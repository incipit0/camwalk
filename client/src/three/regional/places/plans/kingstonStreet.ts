import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Metres south along Kingston Street, then west of its axis. The axis starts at Hooper Street. */
export const at = (s: number, o: number): Vec2 => [
  1550.8 - 0.2677 * s - 0.9635 * o,
  329.4 + 0.9635 * s - 0.2677 * o,
]
type Solid = NonNullable<PlacePlan['solids']>[number]
type Wall = NonNullable<PlacePlan['walls']>[number]
const block = (name: string, [s, S]: Vec2, [o, O]: Vec2, height: number): Solid => [
  name,
  [at(s, o), at(S, o), at(S, O), at(s, O)],
  height,
]

/** Low walls at the back of the west pavement: from, to, height and offset. */
export const gardens: [from: number, to: number, height: number][] = [
  [165.6, 169, 0.5],
  [156.1, 159, 0.55],
  [149.5, 152.9, 0.5],
  [134.2, 137.6, 0.52],
  [130.8, 134, 0.6],
  [116.3, 119.2, 0.55],
  [104.9, 107.9, 0.5],
  [99.8, 102.7, 0.5],
]
export const frontLine = 4.72
/** Walls between the deep gardens. */
export const partings = [159, 154.5, 149.4, 144.3, 134.1]
/** Bay windows: station of the middle and offset of the wall. */
export const bays: Vec2[] = [
  [160.6, 8.2],
  [157.5, 8.1],
  [151.5, 8.02],
  [146, 7.93],
  [142.9, 7.83],
  [136.4, 7.7],
  [132.35, 7.62],
  [120.65, 6.48],
  [117.65, 6.44],
  [109.65, 6.32],
  [106.35, 6.26],
  [101.2, 6.19],
  [96.05, 6.11],
]
export const cars: [s: number, paint: number][] = [
  [152.2, 1],
  [139.4, 4],
  [121.6, 6],
  [110.4, 2],
  [97, 0],
]
export const poles: Vec2[] = [
  [168.45, -2.72],
  [107, -3.1],
]
export const lamps = [134, 91.3]
/** Beer garden wall of the public house. */
export const yard: Vec2[] = [
  [169.3, 5.95],
  [169.3, 4.9],
  [188.2, 4.9],
  [188.2, 5.8],
]
export const planter = { s: [201, 203.4] as Vec2, o: [4.55, 5.6] as Vec2 }
export const cabinets: [s: number, o: number, size: number][] = [
  [194.3, 5.35, 1.35],
  [196.2, 5.4, 1.1],
]
/** Cycle stands, clear of the side door. */
export const stands = [197.3, 199.6, 200.35]
/** Tall lean-to between the public house and its yard. */
export const leanTo = { s: [188.2, 191.2] as Vec2, o: [5.82, 8.5] as Vec2 }

export default {
  bounds: [1486, 406, 1534, 541],
  homes: [
    'w134123967',
    'w134123969',
    'w134123970',
    'w134123972',
    'w134123974',
    'w134123976',
    'w134123982',
    'w134123983',
    'w134123990',
    'w134123991',
    'w134123994',
    'w134123998',
    'w134123999',
    'w134124000',
    'w134124001',
    'w134124002',
    'w134125329',
    'w134128557',
    'w134128566',
    'w134949670',
    'w1183801536',
    'w135009400',
    'w328949522',
  ],
  walls: [
    ...gardens.map(([from, to, high], i): Wall => ['front-' + i, [at(from, 4.72), at(to, 4.72)], 0.24, high]),
    ...partings.map((s, i): Wall => ['side-' + i, [at(s, 4.9), at(s, 7.6)], 0.22, 0.6]),
    ['yard', yard.map(([s, o]) => at(s, o)), 0.24, 2],
    ['alley', [at(152.6, -3.25), at(153.45, -3.2)], 0.1, 1.8],
    ['side-gate-31', [at(90.1, 6.1), at(92.5, 6.4)], 0.1, 1.9],
    ['side-gate-29', [at(84.1, 5.9), at(85.05, 5.95)], 0.1, 1.9],
    ['side-gate-36', [at(85.3, -4), at(87.35, -4)], 0.1, 2.1],
    ['yard-east', [at(183.2, -11.6), at(190.1, -11.6)], 0.12, 1.9],
  ],
  solids: [
    ...bays.map(([s, o], i) => block('bay-' + i, [s - 1.1, s + 1.1], [o - 0.66, o], 2.8)),
    ...cars.map(([s], i) => block('car-' + i, [s - 2.1, s + 2.1], [1.08, 2.88], 1.4)),
    ...poles.map(([s, o], i) => block('pole-' + i, [s - 0.15, s + 0.15], [o - 0.15, o + 0.15], 3)),
    ...lamps.map((s, i) => block('lamp-' + i, [s - 0.12, s + 0.12], [4.12, 4.36], 3)),
    ...cabinets.map(([s, o, w], i) => block('cabinet-' + i, [s - w / 2, s + w / 2], [o - 0.32, o + 0.32], 1.2)),
    ...stands.map((s, i) => block('stand-' + i, [s - 0.25, s + 0.25], [4.5, 5.6], 1)),
    block('lean-to', leanTo.s, leanTo.o, 4),
    block('planter', planter.s, planter.o, 0.8),
    block('gable', [92.95, 96.65], [-10.7, -3.62], 6),
    block('outhouse', [169.05, 175.1], [6.2, 13.2], 4),
    block('privet', [144.5, 146.1], [5, 6.8], 2),
    block('bins-14', [151.2, 152.5], [-3.3, -2.6], 1.1),
    block('bins-23', [108.3, 110.3], [5, 5.6], 1.1),
    block('bins-29', [95.6, 97.2], [4.9, 5.45], 1.1),
    block('car-yard', [184.4, 186.3], [-9.3, -5], 1.4),
  ],
} satisfies PlacePlan
