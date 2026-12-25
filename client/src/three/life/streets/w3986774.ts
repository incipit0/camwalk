import type { StreetLife } from '../districtRoster'

// Jesus Lane by the Chimney. Keep the church gate, the Westcott House gate and
// the arrival opposite it clear. One person waits at the signal crossing.
export default {
  walks: [
    [0, 3.7, 12.6, 41.2, 0.41, 1.21, 1],
    [1, 3.68, 4.1, 25.3, 1.27, 1.34, 1],
    [1, -3.72, 8.4, 28.9, 0.86, 1.12, 1],
    [2, 3.74, 12.2, 36.1, 1.63, 1.27, 1],
  ],
  stops: [
    [1, -3.58, 34.4, 'wait', 90],
    [2, 3.82, 4.7, 'photo', -118],
  ],
} satisfies StreetLife
