import type { StreetLife } from '../districtRoster'

// Coton Path. Walkers keep to the hedge side, on the right, and leave the
// middle for cycles and the ramp and gate openings clear.
export default {
  walks: [
    [0, 1.88, 7, 31, 0.4, 1.31, 1],
    [1, 1.84, 14.5, 1.5, 1.3, 1.24, 1],
  ],
  stops: [[0, 1.9, 40, 'chat', 200]],
} satisfies StreetLife
