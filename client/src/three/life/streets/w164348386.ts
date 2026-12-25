import type { StreetLife } from '../districtRoster'

// The square under the canopy. Segment 4 follows the west wall of the Broers
// Building. Stay between the two rows of columns, clear of the marked route.
export default {
  walks: [
    [4, 5.4, 6, 40, 0.7, 1.22, 1],
    [8, 12.3, 3, 20, 1.6, 1.12, 2],
  ],
  stops: [[4, 6.9, 32, 'chat', 90]],
} satisfies StreetLife
