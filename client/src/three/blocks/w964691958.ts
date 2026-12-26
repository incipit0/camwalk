import { walls } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// The centre occupies the eastern end of the ground floor.
// OSM 16 Dec 2026 puts n8923299536 here and the three shop units
// n13401830128, n13401830129 and n10840402771 farther west. The apartments,
// shop windows, doors and roof are shared with regional/streets/w1080793158.
// Yellow fascia in Cambridge Sustainable Food's 2024 booklet p.14
// https://static1.squarespace.com/static/5c5c4471d86cc957ecc9094d/t/65e9ef7ff57c243093cca4f3/1709830033389/35531%2BGold%2BSustainable%2BFood%2BBrochure%2BWEB.pdf#page=14
// Glazed entrance at right https://www.castleschool.info/attachments/download.asp?file=2622&type=pdf#page=3 (2024).
// The number of glazed panels, breadth of the yellow strip and cabinet
// are estimated. Leave the other three shop fronts unlettered.

const yellow = '#e8bc3f'
const ink = '#31373a'
const model: BuildingDetail = {
  id: 'w964691958',
  name: 'Akeman Community Centre',
  view: [-66.3, -1696.42, -66.77, -1687.24, 3.05],
  extra(k, building, eaves) {
    walls(k, building, eaves, ({ w }, _base, i) => {
      if (i !== 1) return
      const bay = w / 12,
        door = -2.5 * bay
      // A folded fascia with a dark drip, continuous above the recessed
      // window heads. The glazed doors sit behind the two taller jambs.
      k.box(-3.5 * bay, 3.02, 0.081, 5 * bay - 0.05, 0.52, 0.15, yellow)
      k.box(-3.5 * bay, 3.293, 0.091, 5 * bay, 0.04, 0.19, ink)
      k.sign(-4.45 * bay, 3.02, 0.169, 7.65, 0.5, 'AKEMAN COMMUNITY CENTRE', 'transparent', ink, 0, {
        border: false,
        font: 'Arial,sans-serif',
        height: 0.77,
        weight: 700,
        tracking: 0.055,
      })
      for (const index of [-6, -5, -4, -3, -2, -1]) k.box(index * bay, 1.45, 0.041, 0.115, 2.65, 0.1, yellow)
      for (const index of [-5.5, -4.5, -3.5, -1.5]) {
        k.box(index * bay, 0.19, 0.039, bay - 0.12, 0.17, 0.1, yellow)
        k.box(index * bay, 2.19, 0.037, bay - 0.12, 0.083, 0.1, yellow)
      }
      // Complete the other leaf of the entrance and its pull handle.
      k.box(door, 2.415, 0.038, 2.21, 0.115, 0.11, yellow)
      for (const side of [-1, 1]) {
        k.box(door + side * 1.052, 1.21, 0.028, 0.1, 2.42, 0.12, yellow)
        k.box(door + side * 0.046, 1.05, 0.008, 0.085, 2.02, 0.066, yellow)
        k.box(door + side * 0.112, 1.04, 0.074, 0.037, 0.52, 0.05, 'metal:#c4c7c2')
      }
      k.box(door, 0.12, 0.014, 2.08, 0.24, 0.07, yellow)
      k.box(door, 2.056, 0.014, 2.08, 0.1, 0.07, yellow)
      // Four small papers behind the notice case, no invented events.
      const x = door + 1.27
      k.box(x, 1.5, 0.076, 0.34, 0.78, 0.12, ink)
      for (const side of [-1, 1])
        for (const h of [1.35, 1.66]) {
          k.box(x + side * 0.074, h, 0.142, 0.13, 0.25, 0.015, h > 1.5 ? '#efe7c9' : '#c4d5c8')
          k.box(x + side * 0.074, h + 0.067, 0.153, 0.095, 0.025, 0.01, '#4a6672')
        }
    })
  },
}
export default model
