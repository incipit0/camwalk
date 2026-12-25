import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Map position for metres along the front of the lock house and out towards the river. */
const lock = (along: number, out: number): Vec2 => [
  250.4 - 0.891 * along - 0.454 * out,
  -963.9 + 0.454 * along - 0.891 * out,
]
/** Garden wall in two runs, with the gateway between them. */
export const garden: [name: string, line: Vec2[]][] = [
  ['garden-left', [lock(-1.6, 0), lock(-1.6, 4.3), lock(4.9, 4.3)]],
  ['garden-right', [lock(6.1, 4.3), lock(13.3, 4.3), lock(13.3, 0)]],
]
export const gateway = [lock(4.9, 4.3), lock(6.1, 4.3)] as const
/** Railing between the footpath of Chesterton Road and the bank. */
export const railing: Vec2[] = [
  [222.8, -1018.2],
  [294.9, -1049.6],
  [308.2, -1053.5],
  [339.2, -1063.7],
  [357, -1068],
]

// Buildings at Jesus Lock and in Carlyle Road and Albert Street with painters of
// their own. The tall
// trees along Chesterton Road stand where the 1 m height survey of
// 11 December 2019 shows their crowns. Their sizes and kinds are estimates.
export default {
  bounds: [220, -1070, 359, -955],
  homes: [
    'w242629373',
    'w136608465',
    'w166456166',
    'w296451640',
    'w296451644',
    'w296451645',
    'w898085573',
    'w367664940',
    'w166456175',
  ],
  trees: [
    [239.6, -1030.2, 16, 13, 'Tilia'],
    [253, -1020, 13, 10],
    [270, -1036, 9, 7, 'Taxus'],
    [292, -1052.2, 15, 12, 'Tilia'],
    [314.6, -1059.3, 14, 11, 'Tilia'],
    [355, -1064.6, 12, 9],
    [365, -1018, 14, 11],
  ],
  walls: [
    ...garden.map(([name, line]): [string, Vec2[], number, number] => [name, line, 0.24, 1.15]),
    ['railing', railing, 0.12, 1.05],
  ],
} satisfies PlacePlan
