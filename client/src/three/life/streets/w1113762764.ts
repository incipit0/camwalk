import type { StreetLife } from '../districtRoster'

// Gwydir Street. Follow each footway between junctions. Leave the
// garden gate centre lines open for players approaching a front door.
export default {
  walks: [
    [1, -3.68, 5.2, 37.8, 0.23, 1.26, 1],
    [1, -3.68, 52.1, 88.4, 1.34, 1.05, 1],
    [1, 3.69, 13.3, 79.6, 0.45, 1.13, 1],
    [2, 3.69, 5.3, 53.2, 1.81, 1.28, 1],
    [2, -3.68, 11.8, 47.2, 0.39, 1.25, 1],
  ],
  stops: [
    [1, -4, 44.5, 'chat', 18],
    [1, -3.66, 45.74, 'chat', 195],
  ],
} satisfies StreetLife
