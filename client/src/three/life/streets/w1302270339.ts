import type { StreetLife } from '../districtRoster'

// The Green, from the avenue to West Hub. Walkers keep to either side of the
// mapped line on the open paving. Numbers and pace are estimates.
export default {
  walks: [
    [0, 1.5, 1, 12, 0.3, 1.22, 1],
    [1, -1.55, 1.5, 13, 1.2, 1.3, 1],
  ],
  stops: [
    [0, -1.75, 5.2, 'chat', 20],
    [0, -1.6, 6.5, 'chat', 200],
  ],
} satisfies StreetLife
