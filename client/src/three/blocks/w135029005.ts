import type { Kit } from '../kit'
import { doorway, fascia, gabledPier, glazing, pendant, room, run, table } from '../regional/millTenisonShops'
import { terraceShop } from '../regional/millTenisonTerrace'
import type { BuildingDetail } from './types'

// 94 Mill Road. Keith Edkins' view of 25 December 2020 shows the charcoal
// front, gold lettering and a long timber bench behind the window. The
// Christmas transfers are left out.
// https://www.geograph.org.uk/photo/6713631
const char = '#22292c',
  edge = '#4b5559',
  gold = '#d9a45a',
  oak = '#b27a3c'

function bench(k: Kit) {
  k.box(-0.5, 0.94, -0.36, 2.35, 0.075, 0.42, oak)
  for (const x of [-1.6, 0.6]) k.box(x, 0.48, -0.36, 0.06, 0.9, 0.34, '#2c2a28')
  for (const x of [-1.2, -0.5, 0.2]) {
    k.box(x, 0.68, -0.88, 0.34, 0.05, 0.34, '#7a4a2f')
    k.box(x, 0.86, -1.04, 0.34, 0.3, 0.03, '#7a4a2f')
    for (const s of [-1, 1])
      for (const d of [-1, 1]) k.box(x + s * 0.14, 0.34, -0.88 + d * 0.14, 0.026, 0.66, 0.026, '#7a4a2f')
  }
  // Open shelves and the dark serving counter at the back.
  for (const y of [0.55, 1.0, 1.45]) k.box(1.35, y, -0.55, 0.5, 0.03, 0.3, oak)
  for (const s of [-1, 1])
    for (const d of [-1, 1]) k.box(1.35 + s * 0.23, 0.75, -0.55 + d * 0.13, 0.03, 1.46, 0.03, oak)
  for (const [i, x] of [1.2, 1.35, 1.5].entries())
    k.cyl(x, 1.1, -0.55, 0.05, 0.05, 0.17, ['#d8d2c2', '#8d4b35', '#5c6f64'][i], 8)
  k.box(1.6, 0.53, -2.05, 1.9, 1.06, 0.55, '#2e2c2b')
  k.box(1.6, 1.08, -2.05, 1.98, 0.05, 0.62, '#8d6a43')
  k.box(1.9, 1.55, -2.42, 1.2, 0.5, 0.05, '#48443d')
  table(k, -1.4, -1.85)
  for (const x of [-0.9, 0.1, 1.1, 2.1])
    pendant(k, x, -1.1 - (x > 1 ? 0.4 : 0), 2.8, 0.62 + 0.1 * Math.sin(x * 4), '#8a4a34')
}

const model: BuildingDetail = {
  id: 'w135029005',
  name: 'Little Petra',
  aliases: ['94 Mill Road', 'Little Petra Mill Road'],
  view: [1347.95, 435.75, 1343.85, 442.15, 3.4],
  ...terraceShop(
    {
      front: 1,
      single: -1.8,
      triple: 1,
      frame: '#aab6bd',
      dormer: ['#eceae2', '#f4f2ea'],
      curtain: 0.62,
      pipe: -2.86,
      stacks: ['right'],
      pots: [4, 2],
      rear: (site, main) => [main[3], site.points[4], site.points[5], site.points[0]],
      form: 'left',
      rearLights: [
        [
          [-1.4, 0.95, 0.8, 1.25],
          [1.2, 0.95, 1, 1.25],
        ],
        [[0.75, 0.95, 0.8, 1.25]],
      ],
    },
    (k, w) => {
      const l = -w / 2 + 0.2,
        r = w / 2 - 0.2
      room(k, { l: l - 0.05, r: r + 0.05, depth: 2.5, head: 2.86, tint: '#71695b', floor: '#80634a' })
      bench(k)
      fascia(k, l, r, 2.86, 3.33, char, { cornice: '#1b2124' })
      doorway(k, -2.31, 0.98, 2.86, char, { transom: 2.22, kick: 0.5 })
      run(k, [-1.82, 0], [r, 0], (span) => {
        k.box(0, 0.25, -0.04, span, 0.5, 0.17, 'brick:#5b5f69')
        k.box(0, 0.49, 0.02, span, 0.09, 0.2, '#2f4350')
        glazing(k, span, 0.53, 2.86, char, { stile: 0.09, rail: 0.07 })
        for (const x of [-0.35, 1.0]) k.box(x, 0.2, 0.048, 0.24, 0.075, 0.012, '#a9a79f')
      })
      for (const x of [-w / 2, w / 2]) gabledPier(k, x, 0.42, char, edge)
      k.sign(0.02, 3.1, 0.19, 1.95, 0.42, 'Little Petra', 'transparent', gold, 0, {
        font: '"Comic Sans MS","Comic Neue","Trebuchet MS",sans-serif',
        weight: 700,
        height: 0.72,
        border: false,
        pixelsPerMetre: 340,
      })
      k.sign(-2.5, 3.23, 0.19, 0.3, 0.13, '94', 'transparent', gold, 0, {
        font: 'Arial,sans-serif',
        weight: 400,
        border: false,
        pixelsPerMetre: 500,
      })
      k.sign(-2.38, 3.0, 0.19, 0.6, 0.13, 'Est 2019', 'transparent', gold, 0, {
        font: 'Arial,sans-serif',
        weight: 400,
        border: false,
        pixelsPerMetre: 400,
      })
      // Swan-neck lamps over the board.
      for (const x of [-1.3, 0.05, 1.4, 2.55]) {
        k.rod(x, 3.45, 0.2, x, 3.5, 0.4, 0.012, '#15191b', 6)
        k.cyl(x, 3.42, 0.42, 0.03, 0.07, 0.1, '#15191b', 9, -0.5)
      }
    }
  ),
}
export default model
