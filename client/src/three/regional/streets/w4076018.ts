import type { StreetStudy } from '../streetStudies'

// Hale Avenue. Cambridge City Council (26 June 2012, p.136) places it
// in the early twentieth-century semi-detached circuit. The small
// buildings south of the road have very different plans from that pair.
// https://democracy.cambridge.gov.uk/documents/g712/Public%20reports%20pack%2026th-Jun-2012%2016.00%20Environment%20Scrutiny%20Committee.pdf?T=10#page=144
// OSM 16 Dec 2026, EA regional height ranges. Bay form, drives, gates,
// lamp and infill finishes are estimates. The corner pairs at the east
// end continue the Stretten Avenue frontage and are in w4076011.
// At the north gates allow 35 cm to reach w1443812096. Opposite,
// the flags extend 2.52 m beyond the beds to w128363766. The small
// ungated forecourt next to it meets the same footway.
const crossing = 4.93
const buff = 'gault:#c4b189'
const brown = 'plain:#604b42'
export default {
  tarmac: true,
  posts: [[1, 1, 45, 'lamp']],
  homes: [
    // The garage and the projecting side wing share a wall. The garage
    // height sample of 4.6–6.3 m likely includes that house. Estimate one storey.
    {
      type: 'paleSemi',
      crossing,
      edge: 7,
      eaves: 6,
      ridge: 7.6,
      depth: 9.15,
      wall: buff,
      cover: brown,
      side: [5.4, 6.1, 'hip'],
      garden: 'hedge',
      drive: 'none',
      bay: { wide: 2.15, top: 'hip' },
      homes: [['w175585506', 'R', { paint: '#3a4b4b' }]],
    },
    {
      type: 'garage',
      crossing,
      edge: 3,
      eaves: 2.45,
      ridge: 3.1,
      cover: brown,
      wall: buff,
      garden: 'open',
      drive: 'full',
      paving: 'concrete',
      homes: [['w1443811413', 'C', { paint: '#48575b' }]],
    },
    {
      type: 'quoinedSemi',
      crossing,
      edge: 3,
      eaves: 6.1,
      ridge: 8.05,
      depth: 7.4,
      cover: brown,
      wall: buff,
      bay: { shape: 'canted', top: 'hip', lights: 3 },
      drive: 'front',
      homes: [
        ['w175719315', 'L', { garden: 'wall', paint: '#424f41', paving: 'block' }],
        ['w175585507', 'R', { garden: 'privet', paint: '#6b3e31', paving: 'gravel', loft: ['box'] }],
      ],
    },
    // The south-side outline has a 1.2 m step at the left. The door
    // belongs in the recessed part. Keep its path and planted border
    // clear of the second little footprint which OSM calls a bungalow.
    {
      type: 'lowBungalow',
      crossing: 2.76,
      edge: [3, 5],
      eaves: 3.2,
      ridge: 4.4,
      depth: 6.95,
      wall: 'brick:#a67357',
      front: [2.85, 3.8, 'gable'],
      rear: 2.6,
      cover: 'concrete:#60554d',
      porch: 'hood',
      lower: [[0.77, 2.7, 4]],
      garden: 'beds',
      plot: 3.5,
      drive: 'none',
      paving: 'flags',
      homes: [['w169347577', 'C', { paint: '#354946' }]],
    },
    // Just 4.8 by 2.7 m. Treat as a low ancillary room, no house number.
    {
      type: 'lowBungalow',
      footway: 5.37,
      edge: 1,
      eaves: 2.4,
      ridge: 2.95,
      wall: 'brick:#a47661',
      cover: 'concrete:#5e5143',
      lower: [[0.68, 1.4, 2]],
      porch: 'none',
      garden: 'paved',
      drive: 'none',
      homes: [['w1068307411', 'L']],
    },
  ],
} satisfies StreetStudy
