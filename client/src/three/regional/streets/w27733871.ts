import type { StreetStudy } from '../streetStudies'

// Bungalows beside the footpath from Mowbray Road to Hulatt Road, about 190 m
// beyond the walk. The Environment Agency height survey flown on 11 December
// 2019 gives one low gabled roof over the whole row. No photograph shows them,
// so the brick, tiles and windows follow the estate further south
// (geograph.org.uk/photo/6674518). The outline has four recesses along each
// side, so the row is drawn as four homes with a door in or beside each recess.
const lower: [number, number, number][] = [[0.62, 1.8, 3]]
const walls = { front: { door: 0.15, lower } }

export default {
  homes: [
    {
      type: 'lowBungalow',
      edge: [29, 13],
      // The ridge stands close behind the recesses. One slope runs down from it
      // over the parts in front, which reach out by different amounts.
      eaves: 4.05,
      ridge: 4.5,
      ridgeAt: 1.4,
      rearEaves: 3,
      depth: 5.3,
      rear: [2.3, 3],
      porch: 'none',
      homes: [
        [
          'w174291176',
          'LLLL',
          {
            at: [8.2, 16.4, 24.4],
            each: {
              0: { front: { eaves: 2.6, ridge: 4.05, roof: 'lean', walls } },
              1: { front: { eaves: 2.6, ridge: 4.05, roof: 'lean', walls } },
              // This recess is deep enough for the door of its own.
              2: { front: { eaves: 3.2, ridge: 4.05, roof: 'lean', walls: { front: { lower } } } },
              3: { front: { eaves: 3.05, ridge: 4.05, roof: 'lean', walls } },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
