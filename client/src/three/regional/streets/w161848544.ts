import type { StreetStudy } from '../streetStudies'

// The small service hut at the south end of the Kingfisher Way terrace.
// OSM w1029413180 at 60b48e4c has no level or height. The estimate for
// its enclosure uses the 2020 ACRA brick and metalwork palette.
// https://www.greatercambridgeplanning.org/media/30wjtk0q/accordia-design-guide.pdf
export default {
  blocks: [
    [
      'w1029413180',
      'store',
      {
        front: 3,
        wall: 'gault:#baa37b',
        door: '#45504b',
        cover: 'felt:#585957',
        street: ['L'],
        eaves: 2.65,
        ridge: 2.65,
      },
    ],
  ],
} satisfies StreetStudy
