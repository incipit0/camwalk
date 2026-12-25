import type { PlacePlan } from '../../places'

type Vec2 = [number, number]

/** Middle of the main gates, and the turn that points local +Z at the street. */
export const gate: Vec2 = [242.6, 471.8]
export const toStreet = -0.849
/** Spear railings to the street, on each side of the gates. */
export const railings: Vec2[][] = [
  [
    [227.3, 453.7],
    [240.4, 469.3],
  ],
  [
    [244.8, 474.3],
    [254.1, 486.5],
  ],
]
/** Stone piers of the drive. */
export const drivePiers: Vec2[] = [
  [222.8, 449.2],
  [227, 453.4],
]
export const driveTurn = 0.783
/** Clipped yew: line, then height. */
export const yews: [Vec2[], number][] = [
  [
    [
      [228.4, 453],
      [240, 466.9],
    ],
    1.8,
  ],
  [
    [
      [230.8, 453.5],
      [234.3, 457.5],
      [239.3, 454.4],
    ],
    1.9,
  ],
  [
    [
      [248.7, 460.7],
      [244.1, 451.6],
      [270.4, 438.4],
    ],
    1.4,
  ],
  [
    [
      [253.1, 470.6],
      [257.7, 479.8],
      [283.7, 466.8],
    ],
    1.4,
  ],
]
/** Distance along the avenue from its first bend, then metres to the right. */
const avenue = (s: number, r: number): Vec2 => [
  +(249.4 + 0.8906 * s + 0.4548 * r).toFixed(2),
  +(466.6 - 0.4548 * s + 0.8906 * r).toFixed(2),
]
export const lanterns: Vec2[] = [4, 15, 26].flatMap((s) => [avenue(s, -3.95), avenue(s, 3.95)])
export const balls: Vec2[] = [2.6, 8.5, 17.5, 28].flatMap((s) => [avenue(s, -3.3), avenue(s, 3.3)])
export const bench: Vec2 = [230.5, 458.7]

const box = ([x, z]: Vec2, w: number, d: number, yaw: number): [Vec2, Vec2, Vec2, Vec2] => {
  const at = (u: number, v: number): Vec2 => [
    x + u * Math.cos(yaw) + v * Math.sin(yaw),
    z - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  return [at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)]
}
// In the frame of the gates: piers, fixed side panels, then the leaves folded back.
const across = (u: number, v: number): Vec2 => [
  gate[0] + u * Math.cos(toStreet) + v * Math.sin(toStreet),
  gate[1] - u * Math.sin(toStreet) + v * Math.cos(toStreet),
]
type Solid = [name: string, outline: ReturnType<typeof box>, height: number]

export default {
  bounds: [217, 402, 291, 489],
  homes: ['w134022562'],
  ways: ['w134022546', 'w134022550'],
  trees: [
    [250.9, 459.4, 12, 6],
    [256.7, 456.5, 13, 6],
    [262.5, 453.6, 13, 6],
    [268.4, 450.7, 12, 6],
    [273.7, 448, 11, 5],
    [255.5, 469.6, 12, 6],
    [261.4, 466.7, 13, 6],
    [267.2, 463.8, 13, 6],
    [273, 460.9, 12, 6],
    [278.4, 458.2, 11, 5],
    [231.2, 456.2, 9, 6],
    [236.3, 462.4, 9, 6],
    [248.8, 476, 9, 5],
  ],
  walls: [
    ...railings.map((line, i): [string, Vec2[], number, number] => ['railings-' + i, line, 0.3, 1.4]),
    ...yews.map(([line, height], i): [string, Vec2[], number, number] => ['yew-' + i, line, 1.1, height]),
    ...[-1, 1].flatMap((s): [string, Vec2[], number, number][] => [
      ['screen' + s, [across(s * 2.3, 0), across(s * 1.6, 0)], 0.12, 2.9],
      ['leaf' + s, [across(s * 1.6, 0), across(s * 1.75, -1.55)], 0.1, 2.8],
    ]),
  ],
  solids: [
    ...[-2.8, 2.8].map((u): Solid => ['gate' + u, box(across(u, 0), 1.05, 1.05, toStreet), 3.6]),
    ...drivePiers.map((p, i): Solid => ['drive-' + i, box(p, 0.95, 0.95, driveTurn), 2.6]),
    ...balls.map((p, i): Solid => ['ball-' + i, box(p, 0.5, 0.5, 0.47), 0.6]),
    ...lanterns.map((p, i): Solid => ['lantern-' + i, box(p, 0.24, 0.24, 0.47), 4]),
    ['bench', box(bench, 1.7, 0.6, toStreet), 0.9],
  ],
} satisfies PlacePlan
