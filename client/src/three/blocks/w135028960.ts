import type { Kit } from '../kit'
import {
  doorway,
  fascia,
  gabledPier,
  glazing,
  panel,
  quad,
  run,
  room,
  threshold,
} from '../regional/millTenisonShops'
import { terraceShop } from '../regional/millTenisonTerrace'
import type { BuildingDetail } from './types'

// 90 Mill Road. Bright red joinery, drawn red curtains and a door set back
// beside an angled window. Views of December 2009, December 2020 and the
// June 2021 watercolour agree on the arrangement.
// https://www.geograph.org.uk/photo/6713632
// https://www.geograph.org.uk/photo/1632836
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=73
const scarlet = 'enamel:#b3202b',
  deep = '#7f1820',
  cloth = ['#8f2733', '#7c1f2b', '#99303b']
const door: [number, number] = [-2.18, -0.98],
  corner = -0.96

/** Heavy curtains drawn right across, just inside the glass. */
function curtains(k: Kit, w: number) {
  const n = Math.round(w / 0.085)
  for (let i = 0; i < n; i++) {
    const a = (i / n - 0.5) * w,
      b = ((i + 1) / n - 0.5) * w
    const u = -0.13 + (i % 2 ? 0.035 : 0),
      v = -0.13 + (i % 2 ? 0 : 0.035)
    quad(k, [a, 0.5, u], [b, 0.5, v], [b, 2.8, v], [a, 2.8, u], cloth[(i * 7) % 3])
  }
}

const model: BuildingDetail = {
  id: 'w135028960',
  name: 'Bacchanalia',
  aliases: ['90 Mill Road', 'Bacchanalia Mill Road'],
  view: [1337.5, 429.15, 1333.5, 435.5, 3.4],
  ...terraceShop(
    {
      front: 1,
      single: -2,
      triple: 0.9,
      frame: '#30363a',
      dormer: ['#2b2e31', '#2e3134'],
      stacks: ['right'],
      pots: [5, 1],
      rear: (site, main) => [main[3], main[2], site.points[4], site.points[0]],
      form: 'gable',
      rearLights: [
        [
          [-1.5, 0.95, 0.9, 1.25],
          [1.3, 0.95, 0.9, 1.25],
        ],
      ],
    },
    (k, w) => {
      const l = -w / 2 + 0.2,
        r = w / 2 - 0.34
      room(k, { l, r: r + 0.05, depth: 1.4, head: 2.84, tint: '#3c2a28' })
      const front = (span: number) => {
        curtains(k, span)
        k.box(0, 0.19, -0.05, span, 0.38, 0.14, '#23211f')
        k.box(0, 0.42, 0.02, span + 0.06, 0.13, 0.2, scarlet)
        glazing(k, span, 0.48, 2.84, scarlet, { stile: 0.06, rail: 0.06 })
      }
      run(k, [corner, 0], [r, 0], front)
      run(k, door, [corner, 0], front)
      // The slender posts are picked out in white.
      for (const x of [corner, 0.83]) k.cyl(x, 1.66, 0.045, 0.028, 0.028, 2.36, '#efebe2', 8)
      k.cyl(door[0], 1.4, door[1] + 0.05, 0.035, 0.035, 2.8, '#efebe2', 8)
      const [bx, bz] = door
      threshold(k, l, corner, 0.01)
      quad(k, [l, 0.03, 0.03], [corner, 0.03, 0.03], [bx, 0.03, bz], [l, 0.03, bz], '#7d4a3e')
      quad(k, [l, 2.8, 0.03], [l, 2.8, bz], [bx, 2.8, bz], [corner, 2.8, 0.03], '#6b2a2c')
      k.at(l + 0.01, 0, bz / 2, Math.PI / 2, () => {
        panel(k, 0, 1.4, 0, -bz, 2.8, '#4b3c33')
        for (const [x, y, s] of [
          [-0.2, 2.1, 0.3],
          [0.15, 1.55, 0.36],
          [-0.12, 0.95, 0.28],
        ])
          panel(k, x, y, 0.004, s, s * 1.2, '#6d5236')
      })
      doorway(k, (l + bx) / 2, bx - l, 2.8, deep, {
        leaf: 'enamel:#9c1c27',
        solid: true,
        transom: 2.3,
        z: bz + 0.04,
        hand: 1,
        glass: '#241c1c',
      })
      fascia(k, l, r, 2.84, 3.33, scarlet)
      gabledPier(k, w / 2 - 0.17, 0.4, scarlet, deep)
      k.sign(-0.05, 3.08, 0.19, 2.1, 0.4, 'Bacchanalia', 'transparent', '#f6efe4', 0, {
        font: 'Georgia,"Times New Roman",serif',
        weight: 400,
        height: 0.8,
        border: false,
        pixelsPerMetre: 340,
      })
      // Alarm box and the off-licence board on the party wall.
      k.box(-0.62, 4.32, 0.05, 0.18, 0.28, 0.09, '#dfe3e4')
      k.box(-2.72, 3.95, 0.5, 0.09, 0.62, 0.72, '#2b2b2a')
      for (const s of [-1, 1])
        k.sign(
          -2.72 + s * 0.048,
          3.95,
          0.5,
          0.66,
          0.56,
          'OFF LICENCE',
          '#e8e5da',
          '#2f2f2d',
          (s * Math.PI) / 2,
          {
            font: 'Arial,sans-serif',
            weight: 700,
            height: 0.22,
            pixelsPerMetre: 300,
          }
        )
    }
  ),
}
export default model
