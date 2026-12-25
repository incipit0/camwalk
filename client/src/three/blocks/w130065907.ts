import { facing } from '../regional/castleHillParts'
import { hipped, pane, sash } from '../regional/groveParts'
import type { BuildingDetail } from './types'

// Huntingdon Road Surgery, built about 1910 as a house called Rolleston. The practice
// gives this address beside its news of 16 October 2026:
//   https://www.huntingdonroadsurgery.nhs.uk/
// Walls and roof with their sources: regional/streets/w4195886.ts. The study of
// 2009 also names a hipped dormer in the middle. Its size is an estimate.
export default {
  id: 'w130065907',
  name: 'Huntingdon Road Surgery',
  view: [-499, -1130, -505.35, -1123.65, 3.4],
  extra(k, { points: P }) {
    facing(k, P[5], P[6], () => {
      const face = -1.75,
        back = -4.6
      k.box(0, 7.55, (face + back) / 2, 1.9, 1.3, face - back, '#8f8a80')
      pane(k, -0.95, 0.95, 6.95, 8.2, face + 0.01, '#f1efe8')
      sash(k, 0, 7.15, 1.6, 0.92, face + 0.02, { cols: 6, rows: 3, rail: false, paint: '#f1efe8' })
      hipped(k, [-1.1, back - 0.6, 1.1, face + 0.15], [8.2, 8.95], 'slate:#ffa993', {
        ends: [1.1, 1.1],
        along: false,
        trim: '#efece3',
      })
    })
  },
} satisfies BuildingDetail
