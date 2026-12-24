import { boundarySpan } from './boundarySpan'

// w132558182 is the private first-floor link between the two Classics
// blocks, over the footway w112683013. The 1 m surface shows a narrow
// cross span about 6.4 m above the 4.13 m ground level. Keep the mapped
// axis, extend into both end walls and estimate the width and soffit.
// Like a covered passage, only the ground path underneath is walkable.
export const classicsLink = {
  ...boundarySpan([-466.91, 379.6], [-460.58, 379.6], 2.26),
  id: 'w132558182',
  low: 7.52,
  high: 10.5,
}
