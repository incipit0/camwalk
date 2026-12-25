import type { StreetStudy } from '../streetStudies'

// St Anthony's Walk. The row on the south side took the place of the almshouses
// of St Anthony and St Eloy.
//
// Measured: heights and the single slope, highest at the walk, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
// Seen: mottled brown brick, white doors in pairs, small square windows beside
// them and narrow ones above, in a view of about 2018.
// https://capturingcambridge.org/newtown/st-anthony-street/ss-anthony-and-eligius-almshouses-st-anthony-street/
// Estimates: the number of homes, the back, and all of the three outbuildings
// on the north side.
export default {
  homes: [
    {
      type: 'infill',
      mono: 'front',
      eaves: 2.5,
      ridge: 4.75,
      wall: 'brick:#8f7867',
      cover: 'concrete:#54504c',
      trim: '#54504c',
      gutter: '#2f3132',
      glazing: 'plain',
      doorStyle: 'half',
      paint: '#eceae4',
      lower: [[0.42, 0.75, 1, 2, 0.65]],
      upperWindows: [[0.3, 0.55, 1, 4.2, 1.1]],
      garden: 'paved',
      footway: 1.55,
      homes: [['w172026912', 'RLRLRL', { edge: 2 }]],
    },
    {
      type: 'garage',
      wall: 'gault:#ab9a76',
      cover: 'slate:#66686c',
      eaves: 2.5,
      ridge: 3.6,
      ridges: 'across',
      paint: '#31455c',
      homes: [
        ['w172029713', 'C', { edge: 0 }],
        ['w172029679', 'C', { edge: 0, ridge: 4.4 }],
        ['w172029683', 'C', { edge: 0, eaves: 3, ridge: 4.4, ridges: 'along' }],
      ],
    },
  ],
} satisfies StreetStudy
