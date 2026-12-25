import type { StreetLife } from '../districtRoster'

// Sidgwick Avenue beside Selwyn College. Walkers keep to the straight
// lengths of footway along the college wall and garden fence and stop short
// of Grange Road. Beside the fence there is room for one at a time. The
// photographer faces the end of the Hall range.
export default {
  walks: [
    [0, -3.88, 9.4, 63.2, 0.37, 1.21, 1],
    [0, 3.86, 13.7, 57.9, 1.12, 1.33, 1],
    [2, -3.7, 6.8, 42.6, 1.51, 1.15, 1],
    [2, 3.84, 58.7, 87.4, 0.68, 1.15, 2],
  ],
  stops: [
    [0, 3.91, 66.3, 'photo', -73],
    [2, -4.02, 60.2, 'chat', 19],
    [2, -3.71, 61.58, 'chat', 197],
  ],
} satisfies StreetLife
