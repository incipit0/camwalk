import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Eddington, S1. Distances along Milne Avenue from the Ridgeway and back
// towards Dobb Way. The cycle tracks and garden walls turn separately.
export function at(u: number, v: number): Vec2 {
  return [-2219.7 + u * 0.785 - v * 0.6195, -2232.5 + u * 0.6195 + v * 0.785]
}

// 21/04036/REM, August 2022, §§10.70–71 and landscape plan. The two
// planted verges flank the straight part of Milne. The avenue then gives
// way to small groups on the lawn between the path and the cycle track.
// https://democracy.cambridge.gov.uk/documents/s60021/21.04036.REM-EddingtonS1S2-JDCC-Report.pdf
// https://democracy.cambridge.gov.uk/documents/s60042/Eddington%20S1S2%20drawing%20Pack%201.pdf
// Tree locations, growth and individual plot boundaries are estimates.
const planting = [
  [22, -5.55, 5.4, 3.2],
  [40, -5.6, 5.2, 3],
  [69, -5.7, 5.8, 3.5],
  [95, -5.6, 5.3, 3.1],
  [127, -5.45, 5.7, 3.3],
  [155, -5.35, 5.4, 3.2],
  [167, -5.2, 5.6, 3.3],
  [26, 6, 5.7, 3.3],
  [46, 5.8, 5.4, 3.1],
  [62, 5.5, 5.3, 3],
  [78, 5.3, 5.6, 3.2],
  [93, 5.2, 5.2, 3],
  [115, 5.28, 5.3, 3],
  [132, 5.42, 5.7, 3.2],
  [153, 5.55, 5.3, 3.1],
  [166, 5.62, 5.5, 3.2],
  // Cross paths through the middle of S1.
  [96, -31.5, 4.4, 3.2],
  [116.7, -32.1, 5.2, 3.8],
  [124.2, -31.9, 4.9, 3.6],
  [79, -31.4, 4.8, 3.3],
  [160, -31.8, 4.7, 3.1],
  [146, -31.9, 4.6, 3.2],
  // At the bend, the footpath weaves diagonally between the groups.
  [201, 13, 5.5, 3.8],
  [203, 19, 4.7, 3.6],
  [216, 22, 5, 4],
  [220, 26, 5.4, 3.9],
  [200.5, 35, 6.2, 4.5],
  [207.5, 38.5, 5.1, 3.6],
  [211.8, 42.4, 5.5, 4.2],
  [201.5, 53.1, 6.3, 4.6],
  [205, 58.6, 4.7, 3.8],
  [221, 61.6, 5.4, 4.2],
  [219.7, 71, 5.7, 3.7],
  [202, 74, 5.4, 3.8],
]

type Fence = NonNullable<PlacePlan['walls']>[number]

// Follow the changes of width from the gable-end houses to the wider
// pairs. Leave a gate beside each screen and keep the paths behind clear.
function backs(name: string, line: number, plots: Vec2[]): Fence[] {
  const row: Fence[] = []
  plots.forEach(([u, v], i) => {
    row.push([name + '-side-' + i, [at(u, v), at(u, line)], 0.1, 1.64])
    if (i > 0) row.push([name + '-back-' + i, [at(plots[i - 1][0] + 1.45, line), at(u, line)], 0.1, 1.64])
  })
  return row
}

export default {
  bounds: [-2213, -2244, -2025, -2046],
  trees: planting.map(([u, v, h, d]): [number, number, number, number] => [...at(u, v), h, d]),
  walls: [
    ...backs('ridgeway', -28.7, [
      [19.5, -22.4],
      [26.4, -21.7],
      [33.5, -22.4],
      [40.6, -21.9],
      [47.6, -22.6],
      [52.5, -23.7],
    ]),
    ...backs('west', -29.2, [
      [63.55, -23.8],
      [68.1, -23],
      [75, -22.4],
      [82.2, -23],
      [89.2, -22.6],
      [96.3, -23.3],
      [103.3, -22.8],
      [110.3, -23.4],
      [115.3, -24.5],
    ]),
    ...backs('east', -29.5, [
      [125, -24.5],
      [129.9, -23.5],
      [136.9, -22.9],
      [144, -23.5],
      [151, -22.9],
      [158.1, -23.5],
      [165.1, -22.9],
      [172.3, -23.5],
      [176.3, -24.4],
    ]),
    ...backs('park', -30, [
      [186.2, -25.1],
      [190.9, -25],
      [195.8, -24.2],
      [202.8, -23.5],
      [209.9, -24],
      [216.9, -23.5],
      [224, -24],
    ]),
    ...backs('court', 26.8, [
      [105.2, 21.1],
      [110.2, 21.2],
      [115.1, 21.2],
      [121.9, 19.6],
      [128.7, 20.1],
      [135.5, 19.6],
      [142.3, 20.1],
      [149.1, 19.6],
      [155.9, 20],
      [162.7, 19.6],
      [169.4, 21.1],
      [174.3, 21.1],
      [179.2, 21.1],
      [184.1, 21.1],
    ]),
  ],
} satisfies PlacePlan
