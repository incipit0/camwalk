import { facing } from '../regional/castleHillParts'
import { inscription } from '../regional/millLettering'
import type { BuildingDetail } from './types'

// Meghna, 205 Victoria Road, at the corner of Clare Street. Until about 2000 the
// Blackamoor's Head. The walls and roofs with their heights are in
// regional/streets/w386808585.ts.
//
// Seen: yellow painted brick, dark red boards under the windows, brown frames and a
// long dark sign in a photograph of January 2022 on useyourlocal.com and at the edge of
// an agent's photograph of number 207. The hygiene inspection of 15 October 2025 shows it
// open under this name: https://ratings.food.gov.uk/business/1473054/meghna-cambridge
// The rhythm of the side windows and the sizes of the signs are estimates.
const board = '#2a1a1b',
  red = '#a3262a',
  maroon = '#6a2422',
  ivory = '#f0e6cf'

export default {
  id: 'w136023188',
  name: 'Meghna',
  view: [-300.5, -1273.5, -308.2, -1261, 2.9],
  extra(k, { points: P }) {
    facing(k, P[9], P[10], (w) => {
      k.box(-0.35, 2.92, 0.07, w - 1.5, 0.62, 0.12, board)
      inscription(k, -0.35, 2.95, 0.14, 0.36, 'MEGHNA', ivory)
      for (const side of [-1, 1]) k.box(side * (w / 2 - 1.13), 0.42, 0.03, 1.5, 0.78, 0.05, maroon)
      // Small sign which stands out over the pavement.
      k.box(w / 2 - 0.3, 3.05, 0.4, 0.09, 0.62, 0.62, red)
    })
    facing(k, P[8], P[9], (w) => {
      const x = w / 2 - 4.6
      k.box(x, 2.95, 0.07, 5.6, 0.6, 0.12, board)
      k.box(x - 1.9, 2.95, 0.08, 1.8, 0.6, 0.12, red)
      inscription(k, x + 0.9, 2.95, 0.14, 0.32, 'MEGHNA', ivory)
      k.box(0, 0.42, 0.025, w - 0.1, 0.78, 0.04, maroon)
    })
  },
} satisfies BuildingDetail
