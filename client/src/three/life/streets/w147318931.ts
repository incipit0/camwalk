import type { StreetLife } from '../districtRoster'

// St Edmund's College, the gravel court between the Richard Laws and Brian
// Heap buildings. Residents cross to the chapel path or stop to talk.
// Everyone is illustrative.
export default {
  walks: [
    [0, -3.4, 2.5, 18.5, 0.42, 1.18, 1],
    [0, -6.1, 4.5, 17, 1.21, 1.02, 2],
  ],
  stops: [
    [0, -1.55, 9.2, 'chat', 24],
    [0, -1.3, 10.5, 'chat', 200],
  ],
} satisfies StreetLife
