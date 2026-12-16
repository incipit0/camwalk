import type { Vec2 } from '../geo'
import { bicycle } from './furniture'
import type { Kit } from './kit'

// Include the short crosswalks to the Gate of Honour and the Old Schools.
export const passageWays = new Set<string>(['w3993019', 'w28344989', 'w135762324'])

// Sections through the surveyed passage, west to east. The edges follow the
// walls independently of the centreline, especially at the Senate House steps.
// https://www.greatercambridgeplanning.org/media/1543/historic-core-appraisal-2016-senate-house-passage.pdf
// https://www.geograph.org.uk/photo/3982434
// https://www.cai.cam.ac.uk/sites/default/files/hero-images/Senate%20House%20Passage.JPG
type Section = [x: number, centre: number, north: number, south: number]
const sections: Section[] = [
  [-81.32, -176.4, -179.6, -172.43],
  [-78.8, -176.5, -179.66, -172.62],
  [-51.72, -177.56, -180.5, -174.48],
  [-44.46, -177.85, -180.82, -174.99],
  [-39.02, -178.06, -181.11, -175.37],
  [-37.02, -178.14, -181.22, -174.56],
  [-35.63, -178.2, -181.31, -174.66],
  [-32.43, -178.32, -181.46, -174.87],
  [-30.51, -178.45, -181.57, -175.01],
  [-24.97, -178.81, -181.91, -175.42],
  [-23.33, -178.91, -182.01, -176.55],
  [-17.21, -179.26, -182.4, -176.97],
  [-9.37, -179.66, -182.97, -177.52],
  [-4.62, -179.91, -183.2, -177.84],
  [5.82, -180.44, -183.64, -178.57],
  [9.71, -180.65, -183.65, -178.84],
  [16.39, -180.99, -183.67, -178.98],
]

type Point = [number, number, number]
const flags = 'flags:#c9c2b5'
const iron = 'metal:#26282b'

function paving(k: Kit) {
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1],
      b = sections[i]
    // Keep the coursing continuous through changes of width. Lift the
    // outer cobbles slightly and dish the two rows of setts by each wall.
    function strip(
      left: (s: Section) => number,
      right: (s: Section) => number,
      finish: string,
      low = 0.009,
      high = low
    ) {
      const p: Point[] = [
        [a[0], low, left(a)],
        [a[0], high, right(a)],
        [b[0], high, right(b)],
        [b[0], low, left(b)],
      ]
      const uv = p.map(([x, , z], j): Vec2 => {
        const s = j < 2 ? a : b
        const offset = z - s[1]
        if (finish === flags) return [offset * 0.82, x * 0.75]
        if (finish.startsWith('flint')) return [offset * 1.35, x * 1.62]
        return [x * 1.28, (z - s[offset < 0 ? 2 : 3]) * 1.65]
      })
      k.tri(p[0], p[1], p[2], finish, [uv[0], uv[1], uv[2]])
      k.tri(p[0], p[2], p[3], finish, [uv[0], uv[2], uv[3]])
    }
    // Full-width flagging between the gates, and at the narrow east end.
    if ((a[0] >= -35.63 && b[0] <= -30.51) || a[0] >= -4.62) {
      strip(
        (s) => s[2],
        (s) => s[3],
        flags
      )
      continue
    }
    const edge = (side: number) => (s: Section) => s[1] + side * 1.06
    strip(edge(-1), edge(1), flags)
    for (const side of [-1, 1]) {
      const wall = (d: number) => (s: Section) => s[side < 0 ? 2 : 3] - side * d
      strip(edge(side), wall(0.52), 'flint:#b4a89a', 0.009, 0.001)
      strip(wall(0.52), wall(0.43), 'cobble:#e7dfd3', 0.001, -0.014)
      strip(wall(0.43), wall(0.34), 'cobble:#e7dfd3', -0.014, 0.001)
      strip(wall(0.34), wall(0), 'flint:#9a9286', 0.001, 0.026)
    }
  }
}

// The two square lanterns on cast iron standards flanking the Old Schools.
// https://historicengland.org.uk/listing/the-list/list-entry/1331809
// https://s3.britishlistedbuildings.co.uk/lbimg/101/331/809/101331809-328955-800.jpg
function gasLamp(k: Kit) {
  k.cyl(0, 0.39, 0, 0.124, 0.149, 0.79, iron)
  k.cyl(0, 1.89, 0, 0.049, 0.078, 2.23, iron)
  for (const y of [0.065, 0.759, 0.823, 2.86, 2.91, 2.99]) {
    const r = y < 0.8 ? 0.149 : y < 1 ? 0.106 : 0.069
    k.cyl(0, y, 0, r, r, 0.043, iron)
  }
  k.cyl(0, 3.083, 0, 0.038, 0.067, 0.17, iron)
  k.cyl(0, 3.26, 0, 0.019, 0.031, 0.23, iron)
  for (let j = 0; j < 4; j++)
    k.at(0, 0, 0, (j * Math.PI) / 2, () => {
      k.rod(0, 3.15, 0, 0.157, 3.285, 0, 0.01, iron)
      k.rod(0.157, 3.285, 0, 0.111, 3.377, 0, 0.01, iron)
      k.rod(0.108, 3.359, 0.108, 0.225, 3.856, 0.225, 0.015, iron)
      k.ball(0.222, 3.878, 0.222, 0.019, 0.044, 0.019, iron)
    })
  k.box(0, 3.372, 0, 0.238, 0.044, 0.238, iron)
  k.cyl(0, 3.61, 0, 0.308, 0.141, 0.456, '!#efe5ce', 4, 0, Math.PI / 4)
  k.box(0, 3.845, 0, 0.465, 0.044, 0.465, iron)
  k.cyl(0, 3.916, 0, 0.099, 0.333, 0.108, iron, 4, 0, Math.PI / 4)
  k.cyl(0, 4.011, 0, 0.072, 0.108, 0.094, iron)
  k.cyl(0, 4.095, 0, 0.016, 0.104, 0.106, iron)
  k.ball(0, 4.161, 0, 0.037, 0.053, 0.037, iron)
}

const lamps: Vec2[] = [
  [-39.63, -176.41],
  [-25.18, -177.42],
]
const bollards = [-1, 1, 2.33].map((side): Vec2 => [-79.67, -176.47 + side * 1.17])

// Cycles parked parallel to the two walls, clear of the stone walk.
// https://media.voicemap.me/uploads/sound_bite_image/image/56437/original/Senate_house_passage-2_finale_1748528858.jpeg
const cycles: [x: number, z: number, angle: number, frame: string, basket?: boolean][] = [
  [-78.13, -173.31, -1.486, '#a64c3f'],
  [-75.8, -173.56, 1.81, '#424f61'],
  [-72.21, -173.75, 1.68, '#302e2a'],
  [-66.3, -179.52, 1.63, '#435962'],
  [-63.98, -179.61, -1.49, '#33413a'],
  [-59.64, -179.73, 1.58, '#7d4834', true],
  [-57.26, -174.69, -1.44, '#5c5652'],
  [-48.88, -175.32, 1.57, '#474b61'],
  [-42.77, -175.8, -1.59, '#954c3c'],
  [-14.95, -177.76, 1.71, '#264c63'],
]

export const passageFurniture: { pos: Vec2; r: number; h: number }[] = [
  ...lamps.map((pos) => ({ pos, r: 0.149, h: 4.2 })),
  ...bollards.map((pos) => ({ pos, r: 0.097, h: 0.91 })),
]
// The bicycle's wheels lie along local Z. Rotate points along that axis
// using the same yaw as the model, including bikes facing west.
for (const [x, z, angle] of cycles)
  for (const d of [-0.68, -0.34, 0, 0.34, 0.68])
    passageFurniture.push({
      pos: [x + d * Math.sin(angle), z + d * Math.cos(angle)],
      r: 0.22,
      h: 1.11,
    })

export function senatePassage(k: Kit) {
  paving(k)
  for (const [x, z] of lamps) k.at(x, 0, z, 0.069, () => gasLamp(k))

  // Twin red bands on the chamfered oak posts at the Trinity Lane mouth.
  // https://www.colourmydays.com/travel/trinity-lane-and-senate-house-passage-cambridge/
  for (const [x, z] of bollards)
    k.at(x, 0, z, 0.039, () => {
      const oak = '#77624a'
      k.box(0, 0.418, 0, 0.162, 0.843, 0.162, oak)
      k.cyl(0, 0.872, 0, 0.008, 0.114, 0.07, oak, 4, 0, Math.PI / 4)
      for (const y of [0.628, 0.699]) k.box(0, y, 0, 0.165, 0.031, 0.165, '#bb3c37')
    })

  for (const [x, z, angle, frame, basket = false] of cycles)
    k.at(x, 0.012, z, angle, () => bicycle(k, frame, basket))
}
