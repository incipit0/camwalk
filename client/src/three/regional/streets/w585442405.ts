import type { StreetStudy } from '../streetStudies'

// West arm of Gildenhowe. Hill’s spring/summer 2023 release, pp 8–9,
// shows the angular pale metal heads, recessed entries and dark garage doors.
// https://theicon-eddington.co.uk/wp-content/uploads/32806-Hill-Knights-Park-Newsletter-Spring-Summer-2023.pdf
// https://search.savills.com/je/en/property-detail/gbcarscas260266
// Three levels on the map. The sloping zinc crown is represented as a
// mansard. No EA height here. The bend, door handing and tints are estimates.
// The row continues on the same section with w1127507062–63 to the north.
export default {
  homes: [
    {
      type: 'cubeTown',
      edge: 0,
      depth: 11.65,
      eaves: 6.45,
      ridge: 9.95,
      floors: 2,
      knee: [2.75, 1.1],
      ridgeAt: 4.25,
      cover: 'zinc:#8b8680',
      parapet: 0,
      wall: 'brick:#c2b7a3',
      trim: '#746a5c',
      frame: '#4b433b',
      dormerWall: 'zinc:#c2bdb1',
      dormers: [
        [0.27, 2.3, 2, 8.94, 2],
        [0.72, 2.65, 2, 8.94, 2],
      ],
      door: 3.85,
      doorStyle: 'tall',
      paint: '#51463d',
      lower: [
        [0.2, 2.25, 2],
        [0.758, 2.9, 0],
      ],
      upperWindows: [
        [0.25, 2.55, 2],
        [0.72, 2.8, 2],
      ],
      heads: [2.57, 5.85],
      tall: [2.43, 2.15],
      patches: [[0.435, 1.67, 0, 2.86, 'zinc:#605346']],
      walls: {
        rear: {
          lower: [
            [0.33, 3.74, 3, 2.55, 2.42],
            [0.79, 1.72, 2],
          ],
          upper: [
            [0.24, 2.3, 2],
            [0.76, 2.3, 2],
          ],
        },
      },
      juliet: 'bars',
      flatBacks: true,
      drive: 'full',
      garden: 'paved',
      paving: 'block',
      homes: [
        ['w1127507056', 'R', { wall: 'brick:#bdb39f' }],
        ['w1127507057', 'L'],
        ['w1127507058', 'R'],
        ['w1127507059', 'L', { paint: '#4b4540' }],
        ['w1127507060', 'R'],
        ['w1127507061', 'L'],
      ],
    },
  ],
} satisfies StreetStudy
