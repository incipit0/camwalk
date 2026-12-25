import type { StreetLife } from '../districtRoster'

// Hills Road opposite Charter House and Three Crowns House. Walkers keep behind
// the lamps on the east footway. The west kerb lies further out than the mapped
// width, so a walker placed from the map there would stand in the cycle lane.
export default {
  walks: [
    [1, -5.56, 15, 39, 0.3, 1.35, 1],
    [1, -5.56, 82, 58, 0.6, 1.4, 1],
  ],
  stops: [],
} satisfies StreetLife
