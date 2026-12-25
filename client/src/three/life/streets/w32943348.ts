import type { StreetLife } from '../districtRoster'

// The shared path past the Cavendish, from Madingley Road to The Green.
// Everyone keeps to the lime side, on the left, which leaves two metres for
// cycles and the planting by the door free. Numbers and pace are estimates.
export default {
  walks: [
    [2, -0.95, 8, 46, 0.9, 1.34, 1],
    [3, -0.95, 6, 54, 0.4, 1.28, 1],
    [3, -0.95, 138, 88, 1.3, 1.2, 1],
  ],
  stops: [
    [3, -1.05, 68.4, 'chat', 20],
    [3, -0.9, 69.7, 'chat', 200],
  ],
} satisfies StreetLife
