import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import type { Elevation } from '../../blocks/types'
import type { Place } from '../placePainters'
import { boardFence, glazed, houseDoor, pitched, sheet, shrub, threshold, walls } from '../placeParts'
import { thicket } from '../ruralParts'
import { gardenFences, shrubRows } from './plans/patemanCourt'

// George Pateman Court: four stepped houses, two rows of back-to-back bungalows
// and one block of flats, built between 1976 and 1982 (council and sale records).
// Outlines: OpenStreetMap. Heights and roof shapes: Environment Agency 1 m lidar,
// 11 December 2019.
// No usable photograph was found. Brick, boarding, windows, doors, porches, garden
// fences and every plant are estimates in the manner of that date.
const brick = 'stock:#e9cfb4',
  boards = 'matte:#4f4034',
  frame = '#5d4c3f',
  coping = 'stone:#d8cfc0'
const window = { frame, sill: 'stone:#b9ad9b' }

/** Stained boards below a window, with a shadow line under each. */
function boarding(k: Kit, x: number, y: number, w: number, h: number) {
  k.box(x, y + h / 2, 0.025, w, h, 0.05, boards)
  for (let v = 0.16; v < h - 0.05; v += 0.17) k.box(x, y + v, 0.052, w, 0.014, 0.006, 'matte:#2f2620')
}

const shell = (k: Kit, { w }: Elevation, base: number, h: number) =>
  k.box(0, (h + base) / 2, -0.1, w + 0.01, h - base, 0.2, brick)

/** Two storeys under a flat roof. The doors open to the north-east court. */
const house = (paint: string, mirror: boolean) => (k: Kit, site: Feature) => {
  const h = 5.5,
    s = mirror ? -1 : 1
  walls(k, site, h, (face, base, i) => {
    const { w } = face
    shell(k, face, base, h - 0.05)
    if (i % 2) {
      k.box(0, h - 0.16, 0.04, w, 0.36, 0.1, boards)
      k.box(0, h + 0.03, -0.05, w, 0.04, 0.32, 'metal:#77787a')
    }
    if (i === 1) {
      const door = s * (w / 2 - 0.95),
        step = threshold(k, site, face, door)
      houseDoor(k, door, step, paint, frame, false)
      k.box(door, step + 2.38, 0.42, 1.5, 0.1, 0.86, boards)
      k.box(-s * 0.75, 2.45, 0.02, 2.2, 0.16, 0.04, boards)
      glazed(k, -s * 0.75, 1.05, 2, 1.3, { ...window, lights: 3 })
      boarding(k, 0, 2.72, w - 0.7, 0.62)
      for (const x of [-1.2, 1.2]) glazed(k, x, 3.4, 1.75, 1.25, { ...window, sill: '' })
    } else if (i === 3) {
      glazed(k, s * 0.95, 0.1, 1.8, 2.1, window)
      glazed(k, -s * 1.35, 1.05, 1.1, 1.15, window)
      for (const x of [-1.2, 1.2]) glazed(k, x, 3.35, 1.6, 1.25, window)
      k.rod(s * (w / 2 - 0.12), 0, 0.07, s * (w / 2 - 0.12), h - 0.35, 0.07, 0.04, 'matte:#2f2f2f', 6)
    } else {
      // Party walls stand 15 cm proud at both ends and above the roof.
      for (const end of [-1, 1])
        k.box(end * (w / 2 + 0.065), (h + base) / 2, -0.12, 0.17, h - base, 0.26, brick)
      k.box(0, h + 0.1, -0.12, w + 0.3, 0.2, 0.26, brick)
      k.box(0, h + 0.22, -0.12, w + 0.34, 0.05, 0.32, coping)
    }
  })
  sheet(
    k,
    site.points.map(([x, z]) => [x, h, z]),
    'matte:#6a6b6b'
  )
}

/** Set out a gabled roof over a four-cornered plan, with its ridge along edge 1. */
function roof(k: Kit, { points }: Feature, eaves: number, ridge: number, finish: string) {
  const [, b, c, d] = points,
    x = points.reduce((sum, p) => sum + p[0], 0) / 4,
    z = points.reduce((sum, p) => sum + p[1], 0) / 4
  k.at(x, 0, z, yawOf(b, c), () =>
    pitched(k, {
      w: length(b, c) / 2,
      d: length(c, d) / 2,
      eaves,
      ridge,
      finish,
      wall: brick,
      over: 0.35,
      verge: 0.2,
      trim: boards,
    })
  )
}

const doors = ['#4d5f4a', '#7a3a30', '#3d5068', '#8a6a35', '#3f3a37', '#5d2f3a']
/** Back-to-back bungalows with a door for each home on both long sides. */
const bungalows = (count: number) => (k: Kit, site: Feature) => {
  const h = 2.72
  walls(k, site, h, (face, base, i) => {
    shell(k, face, base, h)
    if (i % 2 === 0) {
      for (const x of [-face.w / 4, face.w / 4]) glazed(k, x, 1.15, 0.9, 1, window)
      return
    }
    const unit = face.w / count
    for (let n = 0; n < count; n++) {
      const x = (n + 0.5) * unit - face.w / 2,
        door = x + (n % 2 ? 1.65 : -1.65)
      houseDoor(k, door, threshold(k, site, face, door), doors[(n * 2 + i) % doors.length], frame, n % 2 === 0)
      const at = x + (n % 2 ? -0.75 : 0.75)
      glazed(k, at, 0.95, 1.8, 1.3, { ...window, lights: 3 })
      boarding(k, at, 0.2, 1.8, 0.68)
      if (n) k.box(n * unit - face.w / 2, (h + base) / 2, 0.05, 0.22, h - base, 0.12, brick)
    }
  })
  roof(k, site, h, 3.42, 'matte:#65666a')
}

/** Four flats round a central stair. */
function flats(k: Kit, site: Feature) {
  const h = 4.9
  walls(k, site, h, (face, base, i) => {
    shell(k, face, base, h)
    if (i === 1) {
      const step = threshold(k, site, face, 0)
      houseDoor(k, 0, step, '#4d5f4a', frame)
      for (const s of [-1, 1]) k.box(s * 0.95, 1.2 + step / 2, 0.55, 0.12, 2.4 - step, 1.1, brick)
      k.box(0, 2.48, 0.6, 2.2, 0.14, 1.3, boards)
      glazed(k, 0, 3.15, 0.9, 1.3, window)
    }
    if (i % 2)
      for (const x of i === 1 ? [-3.2, 3.2] : [-3.4, -1.2, 1.2, 3.4])
        for (const y of [0.95, 3.25])
          glazed(k, x, y, i === 1 ? 1.9 : 1.5, 1.25, { ...window, lights: i === 1 ? 3 : 2 })
    else for (const y of [1.1, 3.4]) glazed(k, 1.8, y, 0.8, 1.05, { ...window, lights: 1 })
    if (!(i % 2)) return
    k.rod(4.75, 0, 0.07, 4.75, h - 0.1, 0.07, 0.04, 'matte:#2f2f2f', 6)
  })
  roof(k, site, h, 6.62, 'slate:#a68a78')
}

/** A straight path from a door to a point outside, in map coordinates. */
const path = (k: Kit, a: Vec2, b: Vec2, half = 0.6) => {
  const d = length(a, b),
    u = ((b[1] - a[1]) * half) / d,
    v = ((b[0] - a[0]) * half) / d
  terrain(k, () =>
    k.convexGround(
      [
        [a[0] + u, a[1] - v],
        [a[0] - u, a[1] + v],
        [b[0] - u, b[1] + v],
        [b[0] + u, b[1] - v],
      ],
      -0.028,
      'flags:#cfc6b6'
    )
  )
}

const place: Place = {
  *paint(k) {
    // From each door to the mapped paths, by way of a walk along the four houses
    for (const [a, b, half] of [
      [[1108.4, 938.7], [1129.4, 944.9], 0.75],
      [[1129.3, 945.3], [1131, 938], 0.75],
      [
        [1110.3, 942.3],
        [1110.9, 939.8],
      ],
      [
        [1115.1, 944.6],
        [1115.9, 941.3],
      ],
      [
        [1119.7, 946.8],
        [1120.7, 942.7],
      ],
      [
        [1127.4, 950.2],
        [1128.6, 945],
      ],
      [[1136.05, 940.8], [1136.7, 938.6], 1.3],
      [
        [1145.1, 942.9],
        [1145.4, 941.2],
      ],
      [[1137.85, 954.6], [1136.95, 957.3], 1.3],
      [
        [1151, 943.4],
        [1151.4, 942],
      ],
      [
        [1157.5, 941.3],
        [1157.9, 939.2],
      ],
      [[1166.4, 943.4], [1166.9, 941.8], 1.3],
      [
        [1154.5, 953.9],
        [1152.8, 961],
      ],
      [[1163.3, 956], [1161.9, 963.1], 1.3],
      [
        [1172.3, 958.2],
        [1169.6, 964.9],
      ],
    ] as [Vec2, Vec2, number?][])
      path(k, a, b, half)
    yield
    for (const line of shrubRows) {
      thicket(k, [...line].reverse(), 0.6, 0.95, { rough: 0.22, size: 0.5, sprays: 14 })
      yield
    }
    for (const line of gardenFences) boardFence(k, line, 1.5, '#7a6650')
    yield
    for (const [x, z, size, tint] of [
      [1109.6, 953.6, 1, '#6b7f45'],
      [1114.4, 955.6, 0.8, '#7d6f45'],
      [1119, 957.4, 0.9, '#5d7f45'],
      [1124, 958.7, 0.75, '#75824a'],
      [1137.3, 954.9, 0.6, '#6f8148'],
      [1146, 957.4, 1, '#58733f'],
      [1165, 958.2, 0.9, '#6b7f45'],
      [1170.4, 959.6, 1.1, '#5d7f45'],
    ] as const)
      shrub(k, x, z, size, tint)
  },
  homes: {
    w134686541: house('#3d5068', false),
    w134686480: house('#7a3a30', false),
    w134686556: house('#4d5f4a', false),
    w134686526: house('#8a6a35', true),
    w134686510: bungalows(3),
    w134686540: bungalows(4),
    w134686490: flats,
  },
}
export default place
