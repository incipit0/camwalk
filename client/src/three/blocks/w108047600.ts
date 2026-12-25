import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Drama studio of Anglia Ruskin University at the closed end of Covent Garden, built
// in 1906 as the hall of St Barnabas Church and later the Cambridge Drama Centre.
// Walls and roofs are a row in regional/streets/w3241007.ts. Here is the arch round
// the street doors, after views down the street.
// https://capturingcambridge.org/mill-road-area/covent-garden/covent-garden-hall
// https://www.geograph.org.uk/photo/6426583
const brick = 'brick:#94604c',
  green = '#2f5a43'

export default {
  id: 'w108047600',
  name: 'Anglia Ruskin Drama Studio',
  aliases: ['Covent Garden Drama Studio', 'Covent Garden Hall', 'Cambridge Drama Centre'],
  view: [1117.2, 470.6, 1110.3, 481.6, 2.4],
  extra(k, { points }) {
    const [a, b] = [points[3], points[4]]
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const x = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2,
        spring = 2.45,
        [inner, outer] = [0.93, 1.27]
      const on = (r: number, i: number): [number, number, number] => {
        const t = (i * Math.PI) / 10
        return [x + r * Math.cos(t), spring + r * Math.sin(t), 0.1]
      }
      for (const s of [-1, 1])
        k.box(x + (s * (inner + outer)) / 2, spring / 2, 0.05, outer - inner, spring, 0.1, brick)
      // Two leaves of three panels below a boarded head.
      for (const s of [-1, 1]) {
        k.box(x + s * 0.46, spring / 2 + 0.03, 0.03, 0.9, spring - 0.06, 0.06, green)
        for (const [y, h] of [
          [0.55, 0.7],
          [1.35, 0.6],
          [2.02, 0.5],
        ])
          k.box(x + s * 0.46, y, 0.066, 0.62, h, 0.014, '#284d3a')
      }
      k.box(x, 0.04, 0.12, 2.1, 0.08, 0.24, 'stone:#b8b1a2')
      for (let i = 0; i < 10; i++) {
        k.tri(on(inner, i), on(outer, i), on(outer, i + 1), brick)
        k.tri(on(inner, i), on(outer, i + 1), on(inner, i + 1), brick)
        const [p, q] = [on(inner, i), on(inner, i + 1)]
        k.tri([x, spring, 0.06], [p[0], p[1], 0.06], [q[0], q[1], 0.06], green)
      }
    })
  },
} satisfies BuildingDetail
