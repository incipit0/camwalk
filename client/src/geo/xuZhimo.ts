import type { Vec2 } from './index'

// OSM node 7344664781 is the stone, separate from the loop around the
// memorial garden (way 1053163073). The arrival is on the bridge side.
export const xuZhimo = {
  name: 'Xu Zhimo memorial',
  view: [-252.74, 35.77] as Vec2,
  pos: [-252.14, 32.72] as Vec2,
  // The low inscription must clear the avatar's hat in the shoulder view.
  pitch: -0.5,
  // The engraved face points along local +Z. All dimensions are in metres.
  yaw: 2.85,
  width: 1.78,
  depth: 1.03,
  height: 1.17,
  board: { x: 1.56, z: -0.42, width: 0.67, height: 0.47, depth: 0.12 },
  aliases: [
    'Xu Zhimo',
    'Zhimo',
    'Xu Zhi Mo',
    'Xu Zhimo stone',
    'Xu Zhimo’s stone',
    'Xu Zhimo memorial stone',
    'Second Farewell to Cambridge',
    'A Second Farewell to Cambridge',
    'Saying Goodbye to Cambridge Again',
    '徐志摩',
    '徐志摩诗碑',
    '徐志摩詩碑',
    '徐志摩纪念碑',
    '徐志摩紀念碑',
    '再别康桥',
    '再別康橋',
  ],
}

// The east edge of the loop looks across the mosaic towards the bench.
export const xuGardenSite = {
  name: 'Xu Zhimo memorial garden',
  pos: [-260.05, 39.42] as Vec2,
  view: [-262.72, 39.42] as Vec2,
  pitch: -0.31,
  aliases: ['Xu Zhimo garden', '徐志摩花园', '徐志摩花園', '徐志摩紀念花園', '徐志摩纪念花园'],
}

export const xuFence: [Vec2, Vec2] = [
  [-251.052, 34.878],
  [-252.149, 39.435],
]
export const xuBench: Vec2 = [-266.31, 39.42]

// Rounded footprints shared by the Rapier barriers, walking grid and
// teleport probes. Keep the narrow garden path open past the board.
function footprint(
  x: number,
  z: number,
  { width, depth, height }: Pick<typeof xuZhimo, 'width' | 'depth' | 'height'>
) {
  const { view, yaw } = xuZhimo
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const span = width - depth
  const steps = Math.max(2, Math.ceil(span / depth))
  return Array.from({ length: steps + 1 }, (_, i) => {
    const u = x + span * (i / steps - 0.5)
    return {
      pos: [view[0] + u * c + z * s, view[1] - u * s + z * c] as Vec2,
      r: depth / 2,
      h: height,
    }
  })
}

export const xuZhimoObstacles = [
  ...footprint(0, 0, xuZhimo),
  ...footprint(xuZhimo.board.x, xuZhimo.board.z, xuZhimo.board),
]

// The ends of the curved seat turn towards the middle of the garden.
export const xuBenchObstacles = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((dz) => ({
  pos: [xuBench[0] + 0.34 * (dz / 1.135) ** 2, xuBench[1] + dz] as Vec2,
  r: 0.25,
  h: 0.485,
}))
