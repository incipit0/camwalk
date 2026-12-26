import type { StreetStudy } from '../streetStudies'

// Past the path from Bancroft Close, the two end houses face the Derby
// Road turning head, not the cycleway. The two attached neighbours are
// outside e12s11. Use the EA 1 m eaves and ridges on this side only.
// Cambridge City Council, Coleridge tree profile, table 3, checked
// 26 December 2026. Broad garden plots with very little tree cover.
// https://www.cambridge.gov.uk/media/lsdbw4xc/tree-data-ward-profile-coleridge.pdf
// https://www.camcycle.org.uk/campaigning/subgroups/obstructions/south/
// Low tiled gables, casements, brickwork and garden layouts are estimates.
// The drives converge before the turning head. Continue the same block
// finish over the junction and the shared apron in places/rustatApproaches.
export default {
  homes: [
    {
      type: 'lowSemi',
      road: 'w1262963992',
      edge: 3,
      eaves: 5.3,
      ridge: 6.7,
      depth: 6.05,
      wall: 'brick:#af835f',
      cover: 'concrete:#604e44',
      porch: 'canopy',
      paint: '#3d505e',
      drive: 'front',
      paving: 'block',
      garden: 'open',
      plot: 5.8,
      flatBacks: true,
      homes: [['w173283047', 'L']],
    },
    {
      type: 'lowSemi',
      road: 'w1262963992',
      edge: 0,
      eaves: 4.8,
      ridge: 6.9,
      depth: 6.05,
      wall: 'brick:#aa805e',
      cover: 'concrete:#634f45',
      porch: 'hood',
      paint: '#624640',
      garden: 'open',
      drive: 'front',
      paving: 'block',
      plot: 4.9,
      flatBacks: true,
      homes: [['w173283056', 'R']],
    },
  ],
} satisfies StreetStudy
