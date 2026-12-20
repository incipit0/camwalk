import type { Vec2 } from '../../geo'

export const johnsCoping = { top: 0.7265, height: 0.107 }

// © OpenStreetMap contributors, Cambridgeshire extract 16 Dec 2026.
// The regional import omits these fences. See ../../geo/README.md.
// w158914195 joins the First Court east range to the chapel buttress.
const first: Vec2 = [27.98, -449.07]
const buttress: Vec2 = [31.72, -456.52]

// w158914191 surrounds the private yard on the other side of the chapel.
// n1710340817 lies on the straight portion, at the end of w158914070.
const gate: Vec2 = [48.02, -482.83]
const left: Vec2 = [46.38, -479.88]
const right: Vec2 = [50.1, -486.57]
const bearing = Math.atan2(left[1] - right[1], right[0] - left[0])
const at = (x: number): Vec2 => [gate[0] + x * Math.cos(bearing), gate[1] - x * Math.sin(bearing)]
const south: Vec2[] = [
  [35.56, -476.96],
  [37.49, -476.82],
  [38.46, -477.46],
  [39.43, -479.63],
  [42.1, -478.51],
  [43.15, -480.04],
  [44.85, -480.28],
  left,
  at(-2.3),
]
const north: Vec2[] = [
  at(2.3),
  right,
  [48.81, -487.46],
  [48.96, -488.98],
  [47.19, -489.95],
  [47.67, -491],
  [47.51, -492.61],
  [46.13, -493.64],
]

type Part = 'screen' | 'rail' | 'gate' | 'pier'

// Height, depth and the width of the leaves are estimates. Give the piers
// their own footprints so the public apron stays clear on either side.
function span(id: string, part: Part, a: Vec2, b: Vec2, height: number, depth: number) {
  const width = Math.hypot(b[0] - a[0], b[1] - a[1])
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  const centre: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const side = ([x, z]: Vec2, d: number): Vec2 => [x + d * Math.sin(yaw), z + d * Math.cos(yaw)]
  const h = depth / 2
  const points = [side(a, h), side(a, -h), side(b, -h), side(b, h)]
  return { id, tags: {}, points, height, part, centre, width, yaw }
}

function rails(name: string, line: Vec2[]) {
  return line.slice(1).map((p, i) => span('w158914191-' + name + i, 'rail', line[i], p, 2.08, 0.18))
}

export const johnsRails = [
  span('w158914195', 'screen', first, buttress, 3.33, 0.3),
  ...rails('s', south),
  ...rails('n', north),
  span('n1710340817', 'gate', at(-1.9), at(1.9), 2.97, 0.16),
  ...[-2.3, 2.3].map((x, i) => span('w158914191-p' + i, 'pier', at(x - 0.4), at(x + 0.4), 3.44, 0.8)),
]
