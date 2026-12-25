import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Gonville & Caius Sports Ground Pavilion, by W. M. Fawcett, 1895.
//
// The walls, tiled roofs and the open veranda are a row of the street file w3997876.ts, set
// out on the Environment Agency height survey of 11 December 2019. This file adds what makes
// the front: plastered gables, the clock turret, brackets and balustrade.
//
// History and a photograph of the front, from a paper of March 2018:
// https://capturingcambridge.org/newnham/barton-road/gonville-caius-sports-ground-pavilion/
//
// Estimates: the measures of the woodwork, the doors behind the veranda, and all other sides.
const plaster = 'render:#eceae2'
const white = '#eceae2'
const brown = '#6b4a35'
const lead = 'metal:#8d979b'
// Front wall in map metres, from the viewer's left.
const [x, z, X, Z] = [-576.6, 728.3, -575.7, 709]
/** The veranda between the two wings. */
const [left, right] = [3.9, 15.2]
const bays = 5
const step = (right - left) / bays

/** Plastered gable with a small arched window. */
function gable(k: Kit, l: number, r: number, low: number, top: number, out: number) {
  const mid = (l + r) / 2
  k.tri([l, low, out], [r, low, out], [mid, top, out], plaster)
  k.box(mid, low + 0.02, out, r - l, 0.12, 0.06, white)
  k.box(mid, low + 0.72, out, 0.72, 0.82, 0.05, white)
  k.box(mid, low + 0.68, out + 0.01, 0.54, 0.62, 0.06, 'glass:#2c3a42')
  k.cyl(mid, low + 0.98, out + 0.01, 0.27, 0.27, 0.06, 'glass:#2c3a42', 12, Math.PI / 2)
}
function veranda(k: Kit) {
  for (let i = 0; i <= bays; i++) {
    const at = Math.min(right - 0.09, Math.max(left + 0.09, left + i * step))
    k.box(at, 1.4, 0.02, 0.15, 2.8, 0.15, white)
    for (const s of [-1, 1]) {
      if ((i === 0 && s < 0) || (i === bays && s > 0)) continue
      // Scrolled bracket, as two short struts.
      k.rod(at + s * 0.06, 2.05, 0.02, at + s * 0.32, 2.5, 0.02, 0.035, white, 6)
      k.rod(at + s * 0.32, 2.5, 0.02, at + s * 0.62, 2.66, 0.02, 0.035, white, 6)
    }
    if (i === bays || i === 2) continue
    // The middle bay stays open for the way in.
    const mid = at + step / 2
    k.box(mid, 0.98, 0.02, step - 0.2, 0.08, 0.09, brown)
    k.box(mid, 0.22, 0.02, step - 0.2, 0.07, 0.07, brown)
    for (let j = 0; j < 9; j++) k.box(at + 0.2 + (j * (step - 0.4)) / 8, 0.6, 0.02, 0.05, 0.7, 0.05, brown)
  }
}
/** White turret with a clock towards the field and a small lead cap. */
function turret(k: Kit, at: number, back: number) {
  k.box(at, 6, back, 1, 1.5, 1, white)
  k.box(at, 6.78, back, 1.2, 0.1, 1.2, white)
  k.cyl(at, 7.08, back, 0.06, 0.8, 0.5, lead, 4, 0, Math.PI / 4)
  k.rod(at, 7.3, back, at, 7.9, back, 0.02, brown, 6)
  k.cyl(at, 6.2, back + 0.5, 0.36, 0.36, 0.06, '#2b2d2e', 20, Math.PI / 2)
  k.cyl(at, 6.2, back + 0.515, 0.31, 0.31, 0.06, '#f4f2ea', 20, Math.PI / 2)
  k.box(at, 6.31, back + 0.55, 0.03, 0.22, 0.015, '#2b2d2e')
  k.box(at + 0.07, 6.2, back + 0.55, 0.16, 0.03, 0.015, '#2b2d2e')
}

export default {
  id: 'w209556815',
  name: 'Gonville & Caius Sports Ground Pavilion',
  view: [-559.5, 719.4, -578.2, 718.6, 3],
  extra(k) {
    k.at(x, 0, z, Math.atan2(z - Z, X - x), () => {
      gable(k, 0.04, 3.86, 3.02, 5.33, 0.04)
      gable(k, 15.24, 19.26, 3.02, 5.33, 0.04)
      gable(k, 7.25, 9.95, 3.75, 5.45, -1.36)
      veranda(k)
      turret(k, 8.6, -3.4)
      for (const at of [5.6, 13.4]) {
        k.box(at, 0.45, 1, 1.7, 0.06, 0.42, white)
        k.box(at, 0.75, 0.8, 1.7, 0.3, 0.05, white)
        for (const s of [-0.7, 0.7]) k.box(at + s, 0.21, 1, 0.07, 0.44, 0.4, white)
      }
    })
  },
} satisfies BuildingDetail
