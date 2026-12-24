import type { StreetLife } from '../districtRoster'

// Sidgwick Avenue. Stop short of the drive, leave a clear gap at
// the main approach and keep the pairs on the broadest paving.
export default {
  walks: [
    [0, -3.91, 4.38, 31.57, 0.48, 1.18, 1],
    [0, 3.84, 6.65, 29.36, 1.02, 1.35, 1],
    [1, 3.9, 7.81, 44.3, 1.41, 1.25, 1],
    [1, 3.89, 49.71, 84.93, 0.27, 1.39, 1],
    [1, -3.88, 21.7, 80.3, 1.72, 1.16, 2],
    [2, 3.93, 4.3, 49.12, 0.77, 1.25, 1],
    [2, -3.85, 6.3, 58.55, 1.24, 1.36, 1],
  ],
  stops: [
    [1, -4.26, 5.74, 'chat', 17],
    [1, -3.94, 7.12, 'chat', 196],
    [1, 4.12, 47.6, 'photo', -87],
  ],
} satisfies StreetLife
