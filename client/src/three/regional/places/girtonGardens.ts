import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'
import { on } from './plans/huntingdon'

// The short gravel forecourt of w171753910 ends behind the existing
// roadside hedge. Take a garden path around its eastern end, keeping
// between the trunk and the hedge and emerging beyond the pole at 24.5 m.
// The route, gravel and planting are estimates within the surveyed gaps.
export default {
  *paint(k) {
    pave(
      k,
      [
        on(13.4, -11.25),
        on(19.7, -10.9),
        on(23.1, -10.3),
        on(24.7, -10.36),
        on(25.45, -9.84),
        on(25.7, -8.49),
        on(27.15, -8.56),
        on(26.94, -10.48),
        on(25.29, -11.79),
        on(22.9, -11.8),
        on(19.8, -12.45),
        on(13.4, -12.8),
      ],
      -0.009,
      'aggregate:#cdb892'
    )
    yield

    // A small curved border sits inside the bend.
    pave(
      k,
      [on(15.3, -13.1), on(18.4, -12.9), on(20.6, -12.7), on(19.9, -13.7), on(17.4, -15.1), on(15.7, -14.95)],
      -0.021,
      'aggregate:#79654c'
    )
    shrub(k, ...on(16.3, -14.1), 1.12, '#577641')
    shrub(k, ...on(17.4, -14.2), 1.35, '#4a6939')
    shrub(k, ...on(18.3, -13.7), 0.95, '#87984d')
    shrub(k, ...on(19.5, -13.4), 0.72, '#73924e')
    yield
  },
} satisfies Place
