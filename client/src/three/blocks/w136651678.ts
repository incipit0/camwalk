import type { Kit } from '../kit'
import { facing } from '../regional/castleHillParts'
import { pane } from '../regional/groveParts'
import { inscription } from '../regional/millLettering'
import type { BuildingDetail } from './types'

// Carpenters Arms, 182 to 186 Victoria Road, at the corner of French's Road. The walls
// and roofs with their heights are in regional/streets/w386808585.ts.
//
// Seen: photographs of April 2017 (pintsandpubs.wordpress.com) and September 2023
// (designmynight.com). Green boards under the eaves, black fascia with white
// capitals, compass and hammers in white over it, a porch in the angle of the two
// parts, black foot of the walls, hanging sign and lantern at the corner. The hygiene
// inspection of 17 May 2025 shows the pub open under this name.
// Sizes are read by eye against the doors. The side to French's Road is an estimate.
const green = '#1f5a46',
  black = '#15181c',
  white = '#ece9e0',
  iron = '#26282a'

/** Black foot, green board under the eaves. */
const dressed = (k: Kit, w: number, top = 5.5) => {
  k.box(0, 0.24, 0.02, w, 0.62, 0.05, black)
  k.box(0, top - 0.17, 0.04, w, 0.3, 0.08, green)
}
const line = (k: Kit, x: number, y: number, long: number, turn: number) =>
  k.box(x, y, 0.04, long, 0.07, 0.03, white, 0, 0, turn)

export default {
  id: 'w136651678',
  name: 'Carpenters Arms',
  view: [-229.5, -1293.5, -221, -1305, 3.1],
  extra(k, { points: P }) {
    for (const i of [15, 0]) facing(k, P[i], P[i + 1] ?? P[0], (w) => dressed(k, w))
    for (const i of [13, 14]) facing(k, P[i], P[i + 1], (w) => k.box(0, 0.24, 0.02, w, 0.62, 0.05, black))
    // Board with the name over both halves of the long front.
    facing(k, P[2], P[3], (w) => {
      dressed(k, w)
      k.box(0.35, 3.1, 0.07, w - 0.7, 0.42, 0.1, black)
      inscription(k, w / 2 - 1.14, 3.1, 0.13, 0.3, 'CARPENTERS', white)
    })
    facing(k, P[3], P[4], (w) => {
      dressed(k, w)
      k.box(-0.3, 3.1, 0.07, w - 0.6, 0.42, 0.1, black)
      inscription(k, -w / 2 + 0.72, 3.1, 0.13, 0.3, 'ARMS', white)
      // Compass over crossed hammers.
      const x = 0.75
      line(k, x - 0.2, 4.2, 1.05, 1.18)
      line(k, x + 0.2, 4.2, 1.05, -1.18)
      line(k, x, 4.12, 1.15, 0.5)
      line(k, x, 4.12, 1.15, -0.5)
      for (const side of [-1, 1]) k.box(x + side * 0.5, 4.4, 0.04, 0.12, 0.34, 0.04, white, 0, 0, side * 0.5)
    })
    // Lantern and hanging sign on the splayed corner.
    facing(k, P[15], P[0], () => {
      k.box(0, 4.55, 0.5, 0.05, 0.05, 1, iron)
      k.box(0, 3.95, 0.6, 0.06, 0.95, 0.75, green)
      for (const side of [-1, 1]) k.box(side * 0.035, 3.95, 0.6, 0.012, 0.6, 0.5, white)
      k.box(0, 4.62, 0.95, 0.09, 0.09, 0.09, iron)
    })
    facing(k, P[0], P[1], (w) => {
      k.box(w / 2 - 0.35, 3.3, 0.2, 0.05, 0.05, 0.4, iron)
      k.box(w / 2 - 0.35, 3, 0.38, 0.22, 0.4, 0.22, 'glass:#d9d2b4')
      k.box(w / 2 - 0.35, 3.23, 0.38, 0.28, 0.08, 0.28, iron)
      // Barred opening of the cellar.
      pane(k, -0.45, 0.45, 0.06, 0.4, 0.055, '#0c0d0e')
      for (let i = -3; i < 4; i++) k.box(i * 0.13, 0.23, 0.07, 0.025, 0.34, 0.025, '#6b6e70')
    })
  },
} satisfies BuildingDetail
