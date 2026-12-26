import type { StreetStudy } from '../streetStudies'

// Short inside turn of Gough Way. The front and the garage stand square
// to the next houses, oblique to the footpath around the green. Footprint
// from OSM (Dec 2026), roof slopes from the EA 1 m composite (2022),
// tile TL4055 flown 11 December 2019.
// Garage, colours, openings and clipped garden edge estimated after the
// adjoining houses. Estate photographs in the South Newnham evidence.
// https://www.greatercambridgeplanning.org/media/qmdhk1wj/south-newnham-evidence-base-for-development-policies.pdf#page=65
export default {
  tarmac: true,
  homes: [
    {
      type: 'lowSemi',
      homes: [
        [
          'w176193822',
          'L',
          {
            edge: [7, 1],
            depth: 8.09,
            main: [-0.08, 14.72],
            eaves: 5.18,
            ridge: 6.73,
            heads: [2.15, 4.85],
            wall: 'brick:#995e46',
            cover: 'concrete:#5f544a',
            crest: '#5a5047',
            trim: '#e8e6de',
            gutter: '#dedcd5',
            flatBacks: true,
            thrift: true,
            pipes: 'stack',
            door: 7.52,
            paint: '#375156',
            porch: 'canopy',
            hood: '#e8e6de',
            lower: [
              [0.13, 2.43, 4],
              [0.344, 1.64, 3],
            ],
            upperWindows: [
              [0.126, 2.23, 3],
              [0.33, 1.72, 3],
              [0.529, 1.19, 2],
              [0.72, 1.4, 2],
              [0.886, 1.96, 3],
            ],
            patches: [[0.261, 7.42, 2.64, 5.07, 'board:#e8e6de']],
            front: { eaves: 2.61, garage: true, paint: '#e8e6de' },
            side: { eaves: 2.61, walls: { right: { lower: [[0.68, 1.5, 2, 2.09, 0.78]] } } },
            garden: 'open',
            drive: 'garage',
            paving: 'block',
            // The splayed pavement pulls away by 0.7 m at the gate.
            crossing: 3.5,
            bins: false,
            fences: [['hedge', [1.2, -1.94], [4.63, -3.27], 0.84]],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
