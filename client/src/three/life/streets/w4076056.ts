import type { StreetLife } from '../districtRoster'

// Thornton Road is lightly used on foot, so only two people are out. They keep
// to the asphalt behind the verge. Their number and pace are estimates.
export default {
  walks: [
    [3, 4.12, 206, 268, 0.3, 1.24, 1],
    [3, -4.12, 300, 392, 1.2, 1.1, 1],
  ],
  stops: [],
} satisfies StreetLife
