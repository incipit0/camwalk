import { useLayoutEffect, useMemo } from 'react'
import { useProjectionCleanup } from './usePhoto'
import * as T from 'three'
import type { Vec2 } from '../geo'
import type { Kit } from './kit'
import { Model } from './Model'
import { usePrepareShader } from './Optics'
import { terrainHeight } from '@camwalk/shared'
import { frontageLevels, Panels } from './MarketPhoto'
import { nightGlow } from './materials'
import { sidneyPhotos } from './sidneyPhotos'
import { length, yawOf } from './streetPlan'
import { bicycle } from './furniture'
import { waterstonesFront } from './WaterstonesFront'

// OSM outlines in street-facing order. Split walls at the actual changes
// of plane, including the two chamfers at the ends of Market Passage.
type Wall = [Vec2, Vec2]
function span([a, b]: Wall, start: number, end: number): Wall {
  const at = (f: number): Vec2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  return [at(start), at(end)]
}
const books: Wall = [
  [212.12, -267.6],
  [217.18, -253.39],
]
const house: Wall = [[208.73, -276.42], books[0]]
const entrance: Wall = [[209.92, -278.92], house[0]]
const sussex: Wall = [[219.04, -283.79], entrance[0]]
const passage: Wall = [
  [178.13, -272.75],
  [196.13, -280.21],
]
const coffee: Wall = [passage[1], [197.59, -281.39]]
const turn: Wall = [coffee[1], [197.99, -282.47]]
const block: Wall = [turn[1], [193.71, -295.89]]
const cafe = span(block, 0, 0.39),
  ryman = span(block, 0.39, 1)
// Split the chamfered doorway, pilaster and two windowed shopfronts.
// Angles of the street-facing and end walls differ by almost a right angle.
const sideWindow = span(passage, 0.72, 1)
const displayWindows = [span(passage, 0, 0.245), span(passage, 0.245, 0.48), span(passage, 0.48, 0.72)]
const upperBays: [Wall, number][] = [
  [coffee, 1],
  [cafe, 2],
  [ryman, 3],
]
const floors = [3.78, 7.11, 10.3]
// The source around each sash is either 120 or 184px wide. Keep the
// openings in the projection and timber meshes registered to the same crop.
const sashHalf = (wall: Wall) => 42 / (wall === coffee ? 120 : 184)
// Work in real distances from the left jamb, positive out towards the pavement.
function level([a, b]: Wall, along: number, out: number): Vec2 {
  const angle = yawOf(a, b)
  return [
    a[0] + along * Math.cos(angle) + out * Math.sin(angle),
    a[1] - along * Math.sin(angle) + out * Math.cos(angle),
  ]
}
const blade = { x: 1.83, base: 2.63, top: 3.56, near: 0.28, far: 1.07 }
const menu = { x: 0.48, z: 0.39, width: 0.564 }
const lakeland: Wall = [block[1], [185.69, -304.73]]
const tea: Wall = [lakeland[1], [180.83, -313.46]]
const bank: Wall = [tea[1], [176.77, -320.73]]
const mill: Wall = [bank[1], [172.57, -328.27]]
const green: Wall = [
  [171.65, -328.45],
  [159.34, -320.77],
]
const corner: Wall = [
  [168.88, -333.98],
  [166.24, -338.51],
]
const greenReturn: Wall = [[150.32, -322.98], corner[0]]
const grocerRow: Wall = [corner[1], [150.55, -362.96]]
const grocerLeft = span(grocerRow, 0, 0.157),
  grocer = span(grocerRow, 0.157, 0.696)
const shoe = span(grocerRow, 0.696, 0.81),
  travel = span(grocerRow, 0.81, 1)
const northern: Wall = [grocerRow[1], [137.67, -388.07]]
const fopp = span(northern, 0, 0.34),
  hobbs = span(northern, 0.34, 0.67),
  barclays = span(northern, 0.67, 1)
const whewell: Wall = [
  [136.59, -393.39],
  [114.61, -425.13],
]

const base = frontageLevels({
  w135595983: [books],
  w135595261: [house, entrance, sussex],
  w1288648590: [passage, coffee, turn, cafe, ryman, sideWindow, ...displayWindows],
  w1288648567: [lakeland],
  w1288648584: [tea],
  w1288648566: [bank],
  w1288648579: [mill],
  w1288648576: [green],
  w166139209: [corner, greenReturn],
  w13864475: [grocerLeft, grocer, shoe, travel, fopp, hobbs, barclays],
  r2214089: [whewell],
})
const menuLevel = () => terrainHeight(...level(cafe, menu.x, menu.z))

export const northSidneyHeight: Record<string, number> = {
  w135595983: 14.7,
  w135595261: 15.65,
  w1288648590: 10.3,
  w1288648567: 13.9,
  w1288648584: 13.6,
  w1288648566: 10.83,
  w1288648579: 10.35,
  w1288648576: 10.35,
  w166139209: 11.65,
  w13864475: 12.3,
}
export function northSidneyFront(id: string, x: number, z: number, yaw: number) {
  const east = Math.sin(yaw),
    south = Math.cos(yaw)
  switch (id) {
    case 'w135595983':
      return east < -0.85 && x < 218
    case 'w135595261':
      return x < 215 && (east < -0.75 || south < -0.8)
    case 'w1288648590':
      return east > 0.56 || south > 0.8
    case 'w1288648576':
      return east > 0.77 || south < -0.8
    case 'w1288648579':
    case 'w1288648566':
    case 'w1288648584':
    case 'w1288648567':
      return east > 0.7 && x > 172
    case 'w166139209':
      return (east > 0.78 && x > 164) || (south > 0.75 && x > 157)
    case 'w13864475':
      return east > 0.81 && x > 141 && z < -339
    case 'r2214089':
      return east > 0.77 && x > 116 && z < -393
    default:
      return false
  }
}

type Plate = { file: string; wall: Wall; height: number; gain: number; paint: (p: Panels) => void }
// Photo coordinates are measured in a 960px wide reference frame.
// Rectify shop windows separately from the wall where they project or
// recede. Split around occluding passers-by and repeat clear glazing.
export const northSidneyPlates: Plate[] = [
  {
    file: 'books',
    wall: books,
    height: 720,
    gain: 1.06,
    paint(p) {
      p.patch(books, 0, 1, 4.27, 7.94, [64, 98, 781, -18, 815, 230, 53, 319])
      p.patch(books, 0, 1, 2.79, 4.27, [53, 319, 815, 230, 825, 344, 46, 394])
      p.patch(books, 0, 0.763, 2.1, 2.79, [46, 394, 640, 360, 643, 405, 42, 430])
      p.patch(books, 0, 0.231, 0, 2.1, [54, 430, 171, 424, 164, 486, 51, 480])
      // Register the unobstructed bookshelves to the projecting oak
      // bays. Stop at the door stiles and keep people out of the panes.
      p.patch(books, 0.233, 0.405, 0.393, 2.324, [209, 416, 292, 415, 291, 505, 206, 507], 0.091)
      p.patch(books, 0.405, 0.571, 0.106, 2.324, [333, 415, 403, 412, 403, 529, 332, 529], 0.091)
      p.patch(books, 0.571, 0.722, 0.393, 2.324, [221, 417, 306, 415, 304, 505, 217, 507], 0.091)
      // Hobsons Passage runs below the right-hand Waterstones sign.
    },
  },
  {
    file: 'book-upper',
    wall: books,
    height: 1446,
    gain: 1.04,
    paint(p) {
      p.patch(books, 0, 1, 7.94, 14.7, [84, 614, 283, 424, 280, 738, 68, 855])
    },
  },
  {
    file: 'sidney-house',
    wall: house,
    height: 1440,
    gain: 1.08,
    paint(p) {
      // Continue the sash rhythm of the open bay beyond the camera frame.
      p.patch(house, 0, 0.404, 4.56, 15.65, [631, 158, 811, 218, 861, 810, 664, 789])
      for (const u of [0.404, 0.702])
        p.patch(house, u, u + 0.298, 4.56, 15.65, [681, 182, 811, 218, 861, 810, 719, 795])
      for (const w of [house, sussex]) {
        p.patch(w, 0, 1, 3.52, 4.56, [692, 804, 959, 823, 959, 902, 705, 879])
        for (let i = 0; i < 3; i++)
          p.patch(w, i / 3, (i + 1) / 3, 0, 3.52, [752, 883, 907, 897, 926, 1190, 762, 1202])
      }
      p.patch(sussex, 0, 1, 4.56, 15.65, [209, 544, 403, 229, 387, 805, 168, 889])
      p.patch(entrance, 0, 1, 4.55, 15.65, [403, 229, 631, 158, 664, 789, 387, 805])
      p.patch(entrance, 0, 1, 1.85, 4.55, [387, 805, 664, 789, 679, 1032, 368, 1052])
      p.patch(entrance, 0, 1, 0, 1.85, [372, 936, 673, 924, 683, 1062, 365, 1071])
    },
  },
  {
    file: 'market-brick',
    wall: passage,
    height: 720,
    gain: 0.89,
    paint(p) {
      // Keep the blind openings in the lane. The street-facing sashes are
      // rectified individually to avoid projecting an old letting board across
      // the stationer's entire first floor.
      for (let i = 0; i < 2; i++) {
        const base = floors[i],
          top = floors[i + 1]
        p.patch(passage, 0.525, 1, base, top, [142, 234, 469, 62, 463, 282, 139, 348])
        p.patch(passage, 0, 0.525, base, top, [140, 117, 301, 3, 304, 147, 136, 230])
        p.patch(turn, 0, 1, base, top, [611, 53, 660, 60, 661, 263, 612, 259])
        for (const [wall, count] of upperBays) {
          for (let col = 0; col < count; col++) {
            const bay = span(wall, col / count, (col + 1) / count)
            p.patch(
              bay,
              0,
              1,
              base,
              top,
              wall === coffee ? [504, 49, 624, 49, 624, 283, 504, 283] : [472, 49, 656, 49, 656, 283, 472, 283]
            )
          }
        }
      }
    },
  },
  {
    file: 'market-passage',
    wall: passage,
    height: 640,
    gain: 2.15,
    paint(p) {
      // Hugh Venables' 1920px corner view, expressed in the shared 960px grid.
      // The door sits behind the two projecting pilasters. The menu board and
      // the double-sided blade each use their own patch in the same draw call.
      p.patch(coffee, 0, 1, 0.045, 2.36, [345, 320, 454, 324, 453, 513, 344, 513], 0.064)
      p.patch(coffee, 0, 1, 2.36, 3.08, [344, 257, 457, 264, 457, 320, 344, 317], 0.223)
      p.patch(turn, 0, 1, 0.055, 2.36, [472, 304, 502, 314, 499, 460, 472, 462], 0.181)
      // Fit separately photographed glass within the frames. Vary roller
      // blind heights and leave a single reflection of the ceiling lights.
      for (const [wall, count] of upperBays) {
        const half = sashHalf(wall)
        for (let i = 0; i < 2; i++) {
          const y = floors[i],
            h = floors[i + 1] - y
          for (let col = 0; col < count; col++) {
            const bay = span(wall, col / count, (col + 1) / count)
            const drop = [0, 21, 8, 39, 12, 31][(i * 3 + col + count) % 6]
            const seat = y + h * 0.11,
              rail = y + h * 0.459
            p.patch(
              bay,
              0.5 - half,
              0.5 + half,
              rail,
              y + h * 0.778,
              [368, drop, 445, drop + 6, 445, 81, 367, 70],
              0.061
            )
            p.patch(
              bay,
              0.5 - half,
              0.5 + half,
              seat,
              rail,
              wall === coffee && i === 0
                ? [368, 73, 445, 85, 441, 163, 365, 152]
                : [367, 76, 445, 86, 443, 132, 366, 123],
              0.061
            )
          }
        }
      }
      for (const wall of [sideWindow, cafe]) {
        p.patch(
          wall,
          0.025,
          wall === sideWindow ? 0.79 : 0.975,
          2.36,
          3.08,
          [3, 266, 236, 259, 237, 313, 3, 319],
          0.222
        )
        p.patch(wall, 0.065, 0.795, 0.24, 2.36, [15, 324, 189, 321, 189, 458, 14, 458], 0.069)
        const pier = span(wall, 0.795, 1)
        p.patch(pier, 0.015, 0.986, 0.068, 2.36, [265, 315, 337, 315, 337, 534, 265, 531], 0.221)
      }
      p.patch(sideWindow, 0.805, 0.974, 2.426, 2.784, [266, 292, 323, 292, 323, 312, 266, 313], 0.24)
      // Pub and theatre direction board around the corner above the fascia.
      p.patch(sideWindow, 0.616, 0.753, 4.01, 6.78, [214, 0, 256, 0, 256, 164, 211, 166], 0.121)
      for (const s of [-1, 1]) {
        p.level = base(cafe)
        const point = (z: number) => level(cafe, blade.x + s * 0.054, z)
        const face: Wall =
          s === 1 ? [point(blade.far), point(blade.near)] : [point(blade.near), point(blade.far)]
        p.patch(face, 0, 1, blade.base, blade.top, [545, 250, 594, 247, 594, 307, 545, 308], 0)
        p.level = menuLevel()
        const side = (x: number) => level(cafe, menu.x + x, menu.z + s * 0.035)
        const h = menu.width * 0.5
        p.patch(
          [side(-h * 0.72 * s), side(h * 0.72 * s)],
          0,
          1,
          0.926,
          1.111,
          [532, 434, 572, 435, 572, 451, 532, 451],
          0
        )
        p.patch([side(-h * s), side(h * s)], 0, 1, 0.173, 0.919, [527, 454, 573, 455, 568, 525, 520, 521], 0)
      }
      p.patch(
        [level(cafe, -0.127, 0.527), level(cafe, 0.161, 0.527)],
        0,
        1,
        0.113,
        0.524,
        [479, 489, 515, 487, 515, 537, 479, 539],
        0
      )
      p.level = base(ryman)
      p.patch(ryman, 0, 1, 0, 3.78, [601, 286, 675, 320, 672, 450, 600, 460])
      // Use the actual shop's window stock behind the rails. Split the
      // glazed run around the projecting courier board on the pavement.
      p.patch(ryman, 0.01, 0.42, 0.21, 2.65, [601, 330, 659, 347, 658, 425, 601, 425], 0.083)
      p.patch(ryman, 0.721, 0.99, 0.21, 2.65, [627, 339, 668, 349, 668, 449, 627, 453], 0.083)
    },
  },
  {
    file: 'stationer',
    wall: ryman,
    height: 641,
    gain: 1.15,
    paint(p) {
      p.patch(ryman, 0.43, 0.715, 0.19, 2.76, [332, 333, 358, 338, 359, 437, 329, 442], 0.084)
    },
  },
  {
    file: 'lakeland',
    wall: lakeland,
    height: 1280,
    gain: 0.8,
    paint(p) {
      p.patch(lakeland, 0, 1, 4.18, 13.9, [155, 222, 580, -46, 610, 640, 96, 708])
      // The old hanging sign is now rendered as a separate solid.
      p.patch(lakeland, 0, 0.14, 4.31, 6.59, [260, 539, 293, 528, 283, 676, 251, 682], 0.059)
      p.patch(lakeland, 0, 1, 2.86, 4.18, [96, 708, 610, 640, 606, 806, 75, 833])
    },
  },
  {
    file: 'lakeland-glass',
    wall: lakeland,
    height: 639,
    gain: 1.6,
    paint(p) {
      p.patch(lakeland, 0, 0.7, 0, 2.86, [702, 288, 834, 268, 831, 456, 707, 431], 0.072)
      p.patch(lakeland, 0.7, 1, 0, 2.86, [831, 269, 903, 262, 890, 460, 827, 460], 0.071)
      // Suspended two-sided sign, projected perpendicular to the glazing.
      const [a, b] = lakeland,
        angle = yawOf(a, b),
        along = length(a, b) * 0.116
      const point = (z: number): Vec2 => [
        a[0] + Math.cos(angle) * along + Math.sin(angle) * z,
        a[1] - Math.sin(angle) * along + Math.cos(angle) * z,
      ]
      const front: Wall = [point(0.225), point(1.135)]
      for (const wall of [front, [front[1], front[0]] as Wall])
        p.patch(wall, 0, 1, 4.612, 5.91, [666, 87, 718, 85, 718, 153, 667, 154])
    },
  },
  {
    file: 'posters',
    wall: tea,
    height: 720,
    gain: 1.13,
    paint(p) {
      p.patch(tea, 0, 0.5, 0, 3.14, [277, 308, 531, 295, 526, 445, 271, 426], 0.06)
      p.patch(tea, 0.003, 0.143, 0.07, 2.846, [286, 325, 322, 320, 323, 399, 283, 401], 0.066)
      p.patch(tea, 0.151, 0.311, 0.07, 2.846, [323, 320, 375, 315, 370, 359, 325, 365], 0.066)
      p.patch(tea, 0.32, 0.49, 0.07, 2.846, [424, 305, 541, 298, 532, 453, 422, 443], 0.066)
    },
  },
  {
    file: 'admiral',
    wall: tea,
    height: 1280,
    gain: 1,
    paint(p) {
      p.patch(tea, 0, 0.5, 0, 4.32, [27, 645, 300, 609, 289, 954, 6, 918])
      p.patch(tea, 0, 1, 4.32, 10.93, [65, 283, 660, -9, 660, 561, 34, 642])
      for (let i = 0; i < 2; i++)
        p.patch(tea, i * 0.5, 0.5 + i * 0.5, 10.93, 13.6, [75, 149, 296, 16, 294, 178, 61, 281])
    },
  },
  {
    file: 'tea',
    wall: tea,
    height: 720,
    gain: 1,
    paint(p) {
      p.patch(tea, 0.5, 1, 0, 4.32, [1, 138, 397, 169, 398, 495, 1, 524])
    },
  },
  {
    file: 'bank',
    wall: bank,
    height: 1280,
    gain: 1.08,
    paint(p) {
      p.patch(bank, 0, 1, 4, 10.83, [126, 161, 806, 183, 893, 760, 44, 759])
      p.patch(bank, 0, 1, 2.95, 4, [44, 759, 893, 760, 889, 880, 16, 883])
      p.patch(bank, 0, 0.262, 0, 2.95, [32, 884, 262, 884, 229, 1221, 0, 1229])
      p.patch(bank, 0.262, 0.666, 0, 2.95, [262, 884, 614, 882, 626, 1206, 230, 1221], 0.24)
      p.patch(bank, 0.666, 1, 0, 2.95, [614, 882, 897, 880, 933, 1193, 626, 1206])
    },
  },
  {
    file: 'wool',
    wall: mill,
    height: 1280,
    gain: 0.94,
    paint(p) {
      p.patch(mill, 0, 1, 4.01, 10.35, [118, 282, 821, 331, 902, 783, 54, 783], 0.102)
      p.patch(mill, 0, 1, 2.46, 4.01, [54, 783, 902, 783, 924, 965, 40, 959], 0.102)
      p.patch(mill, 0, 0.202, 0, 2.46, [40, 959, 197, 959, 176, 1235, 20, 1246], 0.102)
      p.patch(mill, 0.202, 0.421, 0, 2.46, [222, 963, 397, 962, 387, 1141, 208, 1153], 0.102)
      p.patch(mill, 0.421, 0.66, 0, 2.46, [397, 961, 494, 960, 495, 1196, 390, 1213], 0.102)
      p.patch(mill, 0.66, 1, 0, 2.46, [611, 959, 904, 960, 913, 1197, 617, 1207], 0.102)
    },
  },
  {
    file: 'green',
    wall: green,
    height: 1200,
    gain: 0.97,
    paint(p) {
      p.patch(green, 0, 1, 4, 10.35, [566, 235, 851, 307, 843, 590, 574, 571])
      p.patch(green, 0, 1, 2.79, 4, [573, 571, 766, 583, 766, 629, 582, 621])
      for (let i = 0; i < 3; i++)
        p.patch(green, i / 3, (i + 1) / 3, 0, 2.79, [609, 633, 695, 635, 699, 765, 623, 765])
    },
  },

  {
    file: 'grocer-corner',
    wall: corner,
    height: 720,
    gain: 1.03,
    paint(p) {
      p.patch(corner, 0, 1, 4, 11.65, [202, 1, 426, 1, 425, 255, 202, 217])
      p.patch(corner, 0, 1, 0, 4, [197, 219, 425, 257, 418, 409, 191, 409])
      p.patch(greenReturn, 0, 1, 4, 11.65, [4, 1, 199, 1, 199, 215, 4, 246])
      for (let i = 0; i < 3; i++)
        p.patch(greenReturn, i / 3, (i + 1) / 3, 0, 4, [0, 249, 156, 220, 151, 469, 0, 452])
      p.level = base(grocerLeft)
      p.patch(grocerLeft, 0, 1, 4, 12.3, [435, 4, 529, 54, 533, 276, 436, 263])
      p.patch(grocerLeft, 0, 1, 0, 4, [435, 263, 532, 279, 532, 365, 433, 372])
      p.patch(shoe, 0, 1, 4, 12.3, [434, 4, 529, 54, 533, 276, 436, 263])
    },
  },
  {
    file: 'grocer',
    wall: grocer,
    height: 720,
    gain: 1.02,
    paint(p) {
      p.patch(grocer, 0, 1, 4, 12.3, [373, 247, 805, -111, 842, 389, 368, 472])
      p.patch(grocer, 0.178, 0.34, 4.21, 5.23, [506, 393, 536, 388, 536, 437, 506, 439], 0.056)
      p.patch(grocer, 0, 0.254, 0, 4, [362, 472, 444, 458, 440, 546, 363, 554])
      p.patch(grocer, 0.654, 1, 0, 4, [608, 435, 843, 393, 853, 588, 614, 576])
    },
  },
  {
    file: 'grocer-entrance',
    wall: grocer,
    height: 960,
    gain: 0.9,
    paint(p) {
      p.patch(grocer, 0.254, 0.654, 0, 4, [721, 512, 959, 464, 959, 704, 721, 684])
    },
  },
  {
    file: 'travel',
    wall: travel,
    height: 720,
    gain: 1.04,
    paint(p) {
      p.patch(shoe, 0, 1, 0, 4, [2, 175, 294, 194, 289, 507, 2, 552])
      p.patch(travel, 0, 1, 0, 4, [302, 197, 896, 230, 894, 459, 299, 474])
    },
  },
  {
    file: 'blue-boar',
    wall: travel,
    height: 720,
    gain: 1.05,
    paint(p) {
      p.patch(travel, 0, 1, 4, 11.45, [4, -119, 487, 61, 495, 412, 1, 336])
      p.patch(travel, 0, 1, 11.45, 12.3, [4, 303, 488, 385, 491, 422, 3, 367])
      p.patch(fopp, 0, 1, 4, 12.3, [495, 70, 737, 205, 744, 452, 509, 431])
      p.patch(hobbs, 0, 1, 4, 12.3, [740, 209, 867, 285, 882, 469, 751, 456])
      p.patch(barclays, 0, 1, 4, 12.3, [740, 209, 867, 285, 882, 469, 751, 456])
    },
  },
  {
    file: 'fopp',
    wall: fopp,
    height: 720,
    gain: 1.04,
    paint(p) {
      p.patch(fopp, 0, 1, 0, 4, [32, 181, 474, 269, 467, 438, 22, 449])
    },
  },
  {
    file: 'hobbs',
    wall: hobbs,
    height: 720,
    gain: 1.16,
    paint(p) {
      p.patch(hobbs, 0, 1, 0, 2.61, [440, 349, 602, 358, 604, 434, 438, 460])
      p.patch(barclays, 0, 1, 0, 4, [612, 304, 711, 315, 709, 414, 617, 435])
    },
  },
  {
    file: 'trespass',
    wall: hobbs,
    height: 640,
    gain: 1.11,
    paint(p) {
      p.patch(hobbs, 0, 1, 2.61, 4, [474, 228, 647, 268, 647, 314, 474, 300])
      p.patch(fopp, 0.031, 0.424, 0.24, 3.58, [46, 189, 191, 209, 190, 381, 51, 393], 0.06)
    },
  },
  {
    file: 'whewell',
    wall: whewell,
    height: 1442,
    gain: 1.08,
    paint(p) {
      // Northern bays and the gate tower have distinct window spacing and
      // three-dimensional tracery in blocks/r2214089.ts.
      for (let i = 0; i < 3; i++) {
        const section = span(whewell, i / 6, (i + 1) / 6)
        // Crop out the people and road in the oblique view. The ground
        // floor is built in relief where the source is most foreshortened.
        p.patch(section, 0, 1, 4.2, 11.9, [562, 411, 633, 523, 629, 980, 547, 970])
      }
      // The oriel wraps around the corner of Whewell's Court on Sidney
      // Street. Rotate each aspect separately so the tracery follows the bay.
      for (let i = 0; i < 8; i++) {
        const side = (j: number): Vec2 => [
          136.6 + 1.1 * Math.cos((-j * Math.PI) / 4),
          -393.45 + 1.1 * Math.sin((-j * Math.PI) / 4),
        ]
        p.patch([side(i), side(i + 1)], 0, 1, 4, 8.4, [362, 611, 444, 632, 414, 923, 338, 903], 0.02)
        p.patch([side(i), side(i + 1)], 0, 1, 8.4, 12.1, [392, 343, 466, 351, 439, 560, 376, 541], 0.02)
      }
    },
  },
]
export function northSidneyGeometry(plate: Plate) {
  const p = new Panels(960, plate.height, true)
  p.level = base(plate.wall)
  plate.paint(p)
  return p.geometry()
}
function Elevation({ plate }: { plate: Plate }) {
  const ref = usePrepareShader()
  const geometry = useMemo(() => northSidneyGeometry(plate), [plate])
  const material = useMemo(() => {
    const texture = sidneyPhotos.get('/sidney-north/' + plate.file + '.jpg')
    const mat = new T.MeshStandardMaterial({
      map: texture,
      roughness: 0.81,
      color: new T.Color().setScalar(plate.gain),
    })
    // Preserve diffuse stone but let shop glazing pick up the environment.
    mat.onBeforeCompile = (s) => {
      s.uniforms.nightGlow = nightGlow
      s.vertexShader =
        'attribute float localY; varying float elevation;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nelevation=localY;')
      s.fragmentShader =
        'varying float elevation; uniform float nightGlow;\n' +
        s.fragmentShader
          .replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
 float glass=(1.-smoothstep(.05,.24,sampledDiffuseColor.g))*smoothstep(.15,.68,elevation)*(1.-smoothstep(3.05,3.9,elevation));
 roughnessFactor=mix(roughnessFactor,.24,glass);`
          )
          .replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
 totalEmissiveRadiance+=glass*(.23*diffuseColor.rgb+nightGlow*(diffuseColor.rgb+.038)*vec3(1.,.61,.32));`
          )
    }
    return mat
  }, [plate])
  useProjectionCleanup(geometry, material)
  return <mesh ref={ref} geometry={geometry} material={material} receiveShadow />
}
export function NorthSidney() {
  useLayoutEffect(sidneyPhotos.mount, [])
  return (
    <>
      <Model paint={details} />
      <group>
        {northSidneyPlates.map((plate) => (
          <Elevation plate={plate} key={plate.file} />
        ))}
      </group>
    </>
  )
}

const iron = 'metal:#312f2c',
  limestone = 'stone:#d8c7a9',
  ivory = 'stone:#eee4d2',
  walnut = '#412e29'
function details(k: Kit) {
  function at(edge: Wall, paint: (w: number) => void, y = base(edge)) {
    const [a, b] = edge
    k.at(a[0], y, a[1], yawOf(a, b), () => paint(length(a, b)))
  }
  function cap(w: number, y: number, color: string, depth = 0.22) {
    k.box(0.5 * w, y, 0.08, w + 0.025, 0.105, depth, color)
  }
  function sign(x: number, y: number, name: string, bg: string, fg: string, width = 0.83) {
    k.box(x, y, 0.67, 0.094, 0.55, width, bg)
    k.rod(x, y + 0.41, 0.07, x, y + 0.41, 1.19, 0.027, iron)
    for (const z of [0.4, 0.94]) k.rod(x, y + 0.41, z, x, y + 0.23, z, 0.014, iron)
    for (const side of [-1, 1])
      k.sign(x + 0.049 * side, y, 0.67, width, 0.548, name, bg, fg, (side * Math.PI) / 2)
  }
  function sill(x: number, y: number, w: number, col = ivory) {
    k.box(x, y, 0.122, w, 0.082, 0.205, col)
  }
  function balcony(x: number, y: number, w: number) {
    k.box(x, y, 0.238, w, 0.084, 0.45, iron)
    for (let i = 0; i <= 12; i++) {
      const u = x + w * (i / 12 - 0.5)
      k.rod(u, y, 0.45, u, y + 0.76, 0.45, 0.014, iron, 6)
    }
    for (const s of [-1, 1]) {
      const u = x + s * w * 0.5
      k.rod(u, y + 0.76, 0.45, u, y + 0.76, 0.09, 0.024, iron)
    }
    for (const h of [0.18, 0.76]) k.rod(x - w * 0.51, y + h, 0.45, x + w * 0.51, y + h, 0.45, 0.023, iron)
  }
  function pipes(w: number, h: number) {
    k.cyl(0.066, h / 2, 0.16, 0.047, 0.047, h, iron, 9)
    for (let i = 0.43; i < h; i += 2.7) k.cyl(0.066, i, 0.16, 0.066, 0.066, 0.09, iron, 10)
    cap(w, h, iron, 0.29)
  }
  function posts(w: number, positions: number[], height: number, color: string, size = 0.123) {
    for (const u of positions) {
      k.box(w * u, height * 0.5, 0.108, size, height, 0.163, color)
      k.box(w * u, height * 0.068, 0.12, size * 1.35, height * 0.136, 0.211, color)
      k.box(w * u, height - 0.137, 0.12, size * 1.29, 0.19, 0.202, color)
    }
  }
  function bikes(wall: Wall, w: number, count: number) {
    const paint = ['#593933', '#283134', '#586752', '#a78f7a', '#224c6f']
    for (let i = 0; i < count; i++) {
      const x = (w * (i + 0.5)) / count
      const y = terrainHeight(...level(wall, x, 2.27)) - base(wall)
      for (const z of [1.78, 2.83]) k.rod(x, y + 0.05, z, x, y + 0.849, z, 0.032, iron)
      k.rod(x, y + 0.849, 1.78, x, y + 0.849, 2.83, 0.032, iron)
      if (i % 4 !== 1)
        k.at(x + 0.193, y + 0.09, 2.27, (i % 2) * Math.PI + 0.14, () => bicycle(k, paint[i % 5], i % 3 === 0))
    }
  }
  at(books, (w) => {
    pipes(w, 14.7)
    cap(w, 4.25, limestone, 0.46)
    cap(w, 4.02, limestone, 0.26)
    posts(w, [0.02, 0.222], 4, limestone, 0.32)
    waterstonesFront(k, w)
    cap(w, 7.94, limestone)
    for (const u of [0.191, 0.372, 0.59]) balcony(w * u, 4.32, 1.55)
    sign(w * 0.805, 5.36, 'W', '#28272a', '#f9eee3')
  })
  at(entrance, (w) => {
    cap(w, 4.6, limestone, 0.39)
    posts(w, [0.1, 0.89], 4.53, limestone, 0.23)
    balcony(w * 0.5, 4.68, 1.72)
    balcony(w * 0.5, 8.47, 1.37)
  })
  for (const wall of [house, entrance, sussex])
    at(wall, (w) => {
      cap(w, 15.54, iron, 0.6)
      cap(w, 15.31, iron, 0.32)
      for (let x = 0.2; x < w; x += 0.32) k.box(x, 15.24, 0.223, 0.138, 0.226, 0.242, iron)
      cap(w, 11.99, 'stone:#946452')
      if (wall === entrance) return
      k.box(w / 2, 4.02, 0.1, w, 1.03, 0.155, walnut)
      k.sign(w / 2, 4.02, 0.183, w * 0.49, 0.78, 'Britannia', '#562524', '#faf5df')
      cap(w, 4.58, walnut, 0.33)
      posts(w, [0.005, 0.333, 0.667, 0.995], 3.59, walnut)
      for (let j = 0; j < 3; j++) {
        const x = (w * (j + 0.5)) / 3
        for (const y of [4.66, 8.3, 12.06]) sill(x, y, 1.63, limestone)
      }
    })
  at(house, (w) => sign(w * 0.22, 4, 'Britannia', '#7d2118', '#fffaf1'))
  for (const wall of [cafe, passage, turn, coffee, ryman])
    at(wall, (w) => {
      cap(w, 3.786, iron, 0.304)
      cap(w, 10.28, limestone, 0.4)
      cap(w, 7.136, limestone, 0.22)
      if (wall === ryman) {
        k.box(w * 0.5, 0.126, 0.108, w, 0.253, 0.209, '#4f4540')
        k.box(w * 0.5, 2.64, 0.133, w, 0.11, 0.23, '#52251f')
        for (const u of [0.08, 0.21, 0.326, 0.564, 0.776, 0.924]) {
          k.rod(w * u, 2.506, 0.181, w * u, 2.642, 0.13, 0.016, iron)
          k.cyl(w * u, 2.492, 0.182, 0.045, 0.083, 0.072, '!#fff1d2', 10)
        }
        // Stationery displays and rails flank the glazed door.
        const stock = ['#49596e', '#ded3bb', '#6f3031', '#be895a', '#547271', '#c3b890', '#a05038']
        for (const u of [0.199, 0.855]) {
          const left = w * u - 0.77
          for (const x of [w * u - 0.813, w * u + 0.813]) k.box(x, 0.677, 0.147, 0.045, 0.941, 0.136, iron)
          for (let row = 0; row < 3; row++) {
            const y = 0.389 + row * 0.341
            k.box(w * u, y, 0.159, 1.68, 0.042, 0.134, iron)
            for (let j = 0; j < 18; j++) {
              const x = left + j * 0.091,
                h = 0.214 + Math.sin(j * 5 + row) * 0.033
              const color = stock[(j * 3 + row + Math.floor(u * 10)) % stock.length]
              k.box(x, y + h / 2 + 0.02, 0.158, 0.087, h, 0.112, color)
              k.box(x, y + h - 0.03, 0.218, 0.069, 0.031, 0.006, '#e0d8c0')
            }
          }
        }
        for (const [x, width] of [
          [0.216, 0.41],
          [0.858, 0.264],
        ]) {
          for (const pos of [x - 0.5 * width, x + 0.5 * width])
            k.box(w * pos, 1.41, 0.163, 0.039, 2.345, 0.136, iron)
        }
        k.box(w * 0.58, 1.469, 0.149, 0.061, 2.5, 0.092, '#472a26')
        for (const u of [0.461, 0.698]) k.rod(w * u, 0.82, 0.234, w * u, 1.56, 0.234, 0.021, iron)
        k.box(w * 0.5, 3.18, 0.096, w, 1.05, 0.161, '#bb2520')
        k.sign(w * 0.5, 3.18, 0.183, w * 0.48, 0.772, 'Ryman', '#bb2520', '#fffdf1')
        posts(w, [0, 0.43, 0.721, 0.998], 2.65, '#992321', 0.102)
        sign(w * 0.89, 3.32, 'Ryman', '#b82620', '#fff7eb')
      }
    })
  // Frame the photographed sashes with projecting timber, sills and
  // brick returns. The blind bays along Market Passage stay uninterrupted.
  const greenPaint = '#313c32',
    timber = '#e3ded1',
    castIron = 'metal:#282928'
  for (const [wall, count] of upperBays)
    at(wall, (w) => {
      for (let i = 0; i < 2; i++) {
        const y = floors[i],
          h = floors[i + 1] - y
        for (let col = 0; col < count; col++) {
          const x = ((col + 0.5) * w) / count
          const half = (w / count) * sashHalf(wall)
          const bottom = y + 0.11 * h,
            top = y + 0.778 * h
          for (const side of [-1, 1]) {
            k.box(x + side * half, (bottom + top) / 2, 0.09, 0.058, top - bottom, 0.112, timber)
            k.box(
              x + side * (half + 0.058),
              (bottom + top) / 2,
              0.084,
              0.043,
              top - bottom,
              0.094,
              'stone:#c4ac87'
            )
          }
          for (const ym of [bottom, y + 0.459 * h, top]) k.box(x, ym, 0.091, 2 * half, 0.056, 0.079, timber)
          k.box(x, (top + bottom) / 2, 0.086, 0.026, top - bottom, 0.033, timber)
          k.box(x, bottom - 0.044, 0.127, half * 2 + 0.224, 0.082, 0.244, castIron)
        }
      }
    })
  for (const wall of [cafe, passage, turn, coffee])
    at(wall, (w) => {
      // Ground floor is set in dark green joinery, topped with a continuous fascia.
      k.box(w * 0.5, 3.424, 0.106, w + 0.08, 0.709, 0.252, greenPaint)
      for (const y of [3.767, 3.088]) k.box(w / 2, y, 0.19, w + 0.084, 0.052, 0.137, castIron)
      k.box(w * 0.5, 2.718, 0.111, w + 0.035, 0.735, 0.208, greenPaint)
      k.box(w * 0.5, 1.206, 0.013, w + 0.02, 2.412, 0.055, greenPaint)
      if (wall === turn) k.box(w * 0.5, 1.219, 0.084, w, 2.361, 0.171, greenPaint)
      for (const x of [0, w]) {
        k.box(x, 7.05, 0.055, 0.047, 6.43, 0.062, 'stone:#c6ad8b')
        k.box(x, 1.211, 0.139, 0.137, 2.411, 0.244, greenPaint)
        k.box(x, 1.183, 0.266, 0.055, 2.346, 0.019, '#495245')
        k.box(x, 0.176, 0.164, 0.168, 0.283, 0.261, greenPaint)
      }
    })
  for (const wall of [sideWindow, cafe, ...displayWindows])
    at(wall, (w) => {
      const display = displayWindows.includes(wall)
      const left = 0.065 * w,
        right = (display ? 0.93 : 0.795) * w
      k.box((left + right) * 0.5, 0.149, 0.127, right - left, 0.22, 0.226, greenPaint)
      k.box((left + right) * 0.5, 0.264, 0.178, right - left + 0.092, 0.055, 0.221, castIron)
      k.box(left * 0.5, 1.202, 0.123, left, 2.38, 0.196, greenPaint)
      k.box((w + right) * 0.5, 1.202, 0.12, w - right, 2.38, 0.192, greenPaint)
      if (display) {
        k.box((left + right) * 0.5, 1.314, 0.066, right - left, 2.096, 0.029, 'cafeWindow:#cf9768')
        k.box(w / 2, 1.32, 0.144, 0.058, 2.123, 0.106, castIron)
      }
      for (const x of [left, right]) k.box(x, 1.301, 0.153, 0.055, 2.122, 0.17, castIron)
    })
  at(coffee, (w) => {
    k.box(w / 2, 0.061, 0.205, w, 0.085, 0.411, 'stone:#837867')
    k.box(w / 2, 0.156, 0.128, w - 0.2, 0.1, 0.125, castIron)
    for (const x of [0.153, w - 0.153]) k.box(x, 1.211, 0.137, 0.087, 2.401, 0.18, greenPaint)
    k.rod(0.223, 0.831, 0.277, 0.223, 1.248, 0.277, 0.016, 'metal:#b5996c')
    for (const y of [0.831, 1.248]) k.rod(0.223, y, 0.168, 0.223, y, 0.277, 0.014, 'metal:#b5996c')
  })
  at(cafe, () => {
    const { x, base, top, near, far } = blade
    k.box(x, (base + top) / 2, (near + far) / 2, 0.098, top - base, far - near, greenPaint)
    k.box(x, top + 0.075, 0.691, 0.062, 0.042, 1.025, castIron)
    for (const z of [near + 0.18, far - 0.18]) k.rod(x, top - 0.02, z, x, top + 0.087, z, 0.012, castIron)
  })
  at(
    cafe,
    () => {
      k.box(menu.x, 0.548, menu.z, menu.width, 0.76, 0.062, castIron)
      k.cyl(menu.x, 0.918, menu.z, menu.width * 0.5, menu.width * 0.5, 0.062, castIron, 24, Math.PI / 2)
      for (const side of [-1, 1]) {
        const u = menu.x + side * (menu.width / 2 + 0.008)
        for (const z of [-0.15, 0.15]) k.rod(u, 0.082, menu.z + z, u, 0.95, menu.z, 0.015, castIron)
      }
      k.box(0.015, 0.314, 0.343, 0.307, 0.435, 0.362, '#b28f68')
      for (const x of [-0.104, 0.132]) k.box(x, 0.08, 0.341, 0.044, 0.079, 0.312, castIron)
      k.box(0.015, 0.529, 0.343, 0.339, 0.036, 0.392, '#ceb189')
      k.box(0.015, 0.55, 0.343, 0.286, 0.014, 0.327, '#392d23')
      for (let j = 0; j < 16; j++) {
        const x = 0.015 + Math.cos(j * 3.75) * 0.116,
          z = 0.343 + Math.sin(j * 2.97) * 0.137
        k.ball(x, 0.562, z, 0.049, 0.033, 0.041, '#526633')
        k.ball(x, 0.597 + Math.cos(j) * 0.028, z, 0.025, 0.019, 0.025, ['#de4f55', '#f5ddd5', '#e0b14e'][j % 3])
      }
    },
    menuLevel()
  )
  at(lakeland, (w) => {
    pipes(w, 13.9)
    cap(w, 4.18, iron, 0.31)
    cap(w, 4, limestone, 0.26)
    const frame = 'metal:#554d45'
    k.box(0.357 * w, 1.421, 0.091, 0.604 * w, 2.661, 0.026, 'shopWindow:#dda876')
    k.box(0.861 * w, 1.411, 0.086, 0.183 * w, 2.71, 0.026, 'shopWindow:#cfc9ba')
    posts(w, [0.046, 0.669, 0.97], 2.86, frame, 0.22)
    k.box(w * 0.368, 0.154, 0.117, 0.63 * w, 0.221, 0.22, frame)
    k.box(w * 0.5, 2.859, 0.11, w, 0.119, 0.23, frame)
    for (const u of [0.085, 0.323, 0.61]) {
      k.box(w * u, 1.42, 0.121, 0.063, 2.69, 0.076, 'metal:#ba882e')
      k.box(w * u, 2.69, 0.149, 0.103, 0.094, 0.063, '!#ffda92')
    }
    for (const u of [0.825, 0.892]) k.rod(w * u, 0.875, 0.213, w * u, 1.541, 0.213, 0.018, frame)
    for (const u of [0.198, 0.498, 0.819]) for (const y of [4.39, 7.97, 11.26]) sill(w * u, y, 1.52)
    k.box(w * 0.116, 5.262, 0.68, 0.101, 1.298, 0.909, '#47443e')
    k.rod(w * 0.116, 5.993, 0.028, w * 0.116, 5.993, 1.264, 0.032, iron)
    for (const z of [0.33, 1.03]) k.rod(w * 0.116, 5.993, z, w * 0.116, 5.87, z, 0.022, iron)
  })
  at(tea, (w) => {
    pipes(w, 13.6)
    cap(w, 4.31, iron)
    cap(w, 10.91, limestone)
    for (const u of [0.146, 0.36, 0.62, 0.848]) {
      sill(w * u, 4.43, 1.53)
      balcony(w * u, 7.94, 1.28)
    }
    posts(w, [0.012, 0.513, 0.992], 4.32, iron)
    sign(w - 0.25, 3.68, 'T4', '#0a9396', '#fff8ec', 0.62)
  })
  at(bank, (w) => {
    pipes(w, 10.83)
    for (const y of [2.96, 4.01]) cap(w, y, walnut, 0.454)
    posts(w, [0.035, 0.961], 3, walnut, 0.25)
    for (const u of [0.262, 0.666]) k.box(w * u, 1.51, 0.147, 0.087, 2.96, 0.247, walnut)
    for (const u of [0.236, 0.5, 0.767]) for (const y of [4.07, 7.56]) sill(w * u, y, 1.31)
    sign(w - 0.24, 3.48, 'Santander', '#b81824', '#fffefa')
  })
  for (const wall of [mill, green])
    at(wall, (w) => {
      pipes(w, 10.35)
      cap(w, 4.02, iron, 0.434)
      cap(w, 9.96, ivory, 0.4)
      cap(w, 3.055, walnut, 0.308)
      if (wall === mill) {
        posts(w, [0.017, 0.208, 0.945], 3.95, '#25231f', 0.19)
        sign(w * 0.216, 4.88, 'WOOLLEN MILL', '#692523', '#fff6df', 1.05)
        sill(w * 0.308, 6.92, 2)
        sill(w * 0.732, 7.04, 1.39)
      } else {
        posts(w, [0, 0.333, 0.667, 0.996], 3.05, iron)
        k.sign(0.97, 4.61, 0.073, 1.49, 0.212, 'GREEN STREET', '#272526', '#fff7d2')
      }
    })
  for (const wall of [corner, greenReturn, grocerLeft, grocer, shoe, travel, fopp, hobbs, barclays])
    at(wall, (w) => {
      const fascia = [grocer, grocerLeft, greenReturn, corner, travel, barclays].includes(wall) ? ivory : iron
      pipes(w, wall === corner || wall === greenReturn ? 11.65 : 12.3)
      cap(w, 4, fascia, 0.344)
      cap(w, 3.149, fascia)
      if (wall === grocer) {
        for (const u of [0.023, 0.122, 0.205, 0.73, 0.837, 0.945])
          k.box(w * u, 1.55, 0.096, 0.054, 2.96, 0.085, 'metal:#544737')
        for (const u of [0.106, 0.819]) k.box(w * u, 1.561, 0.07, 0.172 * w, 2.948, 0.024, 'shopWindow:#a18e76')
        posts(w, [0.006, 0.251, 0.65, 0.994], 3.827, ivory, 0.365)
        for (let j = 0; j < 7; j++) sill(((j + 0.5) * w) / 7, 8.46, 1.27, iron)
        for (let j = 0.22; j < w; j += 0.57) k.box(j, 12.081, 0.162, 0.141, 0.324, 0.22, 'stone:#867965')
        sign(w * 0.24, 4.875, 'Sainsbury’s', '#b75217', '#fff5df', 1.15)
      } else if (wall === greenReturn) {
        posts(w, [0, 0.333, 0.667, 0.995], 3.28, iron)
      } else {
        posts(w, [0.016, 0.986], 3.2, fascia)
      }
      if (wall === corner) bikes(wall, w, 5)
      if (wall === travel) bikes(wall, w, 6)
      if (wall === hobbs || wall === barclays || wall === fopp)
        for (let i = 0; i < 3; i++) for (const y of [4.105, 8.43]) sill((w * (i + 0.5)) / 3, y, 1.36)
    })
  k.at(136.6, base(whewell), -393.45, 0, () => {
    k.cyl(0, 3.675, 0, 1.16, 0.46, 0.74, limestone, 8)
    k.cyl(-0.31, 1.71, -0.22, 0.34, 0.57, 3.47, limestone, 8)
    for (const y of [4.08, 8.42, 12.13]) k.cyl(0, y, 0, 1.193, 1.176, 0.18, limestone, 8)
    k.cyl(0, 13.64, 0, 0.02, 1.2, 2.98, 'metal:#798896', 8)
    k.rod(0, 15.06, 0, 0, 15.9, 0, 0.034, iron)
  })
}
