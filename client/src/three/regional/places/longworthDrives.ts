import type { Place } from '../placePainters'
import { hedge, pave, shrub } from '../placeParts'
import plan, { at, plots } from './plans/longworthDrives'

// Longworth Avenue. The park-facing terrace opens onto the recreation
// path (Chesterton and Ferry Lane appraisal, May 2022, §4.4.26).
// https://www.greatercambridgeplanning.org/media/5zpfllyt/chesterton-ferry-lane-conservation-area-appraisal-final-may-2022.pdf#page=20
// Local particulars describe parking directly before integral garages,
// enclosed gardens, stone paving and shrub borders. The layout, paver
// colours and clipped boundaries for the individual plots are estimates.
// https://media.onthemarket.com/properties/1290018/doc_0_0.pdf
// https://media.onthemarket.com/properties/4113392/457300183/document-0.pdf
// https://media.onthemarket.com/properties/5133440/612585856/document-0.pdf
const place: Place = {
  *paint(k) {
    for (const [i, [, spur, left, right, wall, end]] of plots.entries()) {
      // The park row in w4008109.ts has the rear door at 20% and the
      // 2.36 m garage at 68%, measured from the left on this elevation.
      const p = (s: number, d: number) => at(spur, s, d)
      const garage = left + (right - left) * 0.68
      // The back of each raised footway is at 4.43 m. Tuck the drive
      // slightly underneath, following the bend on the east spur.
      const toe = (s: number) => p(s, spur === 'east' ? Math.min(4.25, 4.316 + 0.177 * s) : 4.25)
      const drive = (inset: number) => [
        p(garage - 1.55 + inset, wall + 0.16),
        p(garage + 1.5 - inset, wall + 0.16),
        toe(garage + 1.36 - inset),
        toe(garage - 1.91 + inset),
      ]
      pave(k, drive(0), -0.027, 'setts:#776b5e')
      pave(k, drive(0.11), -0.014, spur === 'west' ? 'herringbone:#c2a28d' : 'herringbone:#baa48f')
      // A return of flags links the small door to the drive, leaving
      // a garden alongside. Keep the hard surfaces below the footway.
      pave(
        k,
        [
          p(left + 0.18, wall + 0.16),
          p(garage - 1.29, wall + 0.16),
          p(garage - 1.29, wall - 1.9),
          p(left + 0.18, wall - 1.9),
        ],
        -0.032,
        'flags:#c9bfab'
      )
      yield
      const [, line, depth, height] = plan.walls[i]
      const bank = garage - 2.04
      pave(
        k,
        [p(left + 0.15, wall - 2.06), p(bank, wall - 2.06), p(bank, end - 0.43), p(left + 0.15, end - 0.43)],
        -0.035,
        'aggregate:#88765e'
      )
      hedge(k, line, height, depth, height > 0.62 ? '#52723e' : '#657f47')
      const centre = (left + 0.61 + bank) / 2
      shrub(k, ...p(centre, end + 0.06), 0.61, '#899351')
      if (right - left > 5.6) shrub(k, ...p(centre + 0.19, wall - 2.62), 0.84, '#567944')
      yield
    }
  },
}
export default place
