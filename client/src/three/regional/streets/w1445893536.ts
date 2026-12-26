import type { StreetStudy } from '../streetStudies'

// Museum of Technology, north yard. The mapped path goes between the chimney
// and Print Shop. Historic England 1006896, amended 10 August 2026, and the
// museum's November 2021 site map distinguish these buildings from the engine
// rooms to the west. The matching block modules supply the bespoke joinery.
// https://historicengland.org.uk/listing/the-list/list-entry/1006896
// https://static1.squarespace.com/static/55e06b36e4b02100a41a0c92/t/618a883e2141806e92451c25/1636468812554/Introduction%2Bto%2BMuseum.pdf#page=4
// EA 1 m composite (2022) gives 9–11.3 m for the tall range and 3.5–4.7 m
// for the L. Other heights, small service buildings, colours and kiosk position
// estimated. No change to the west ranges, the chimney itself or public access.
export default {
  blocks: [
    // Pedestal under the existing shaft and the corner of the boiler extension.
    [
      'w115606600',
      'store',
      {
        front: 3,
        wall: 'gault:#bca782',
        cover: 'slate:#595953',
        eaves: 4.81,
        ridge: 7.15,
        overhang: 0.12,
        trim: '#6d5f55',
        street: ['.'],
        bars: [
          { at: [0, 5.47, 0, 5.86], roof: 'flat', eaves: 4.81, ridge: 4.81, cover: 'felt:#746e64' },
          { at: [3.98, 9.42, 5.27, 11.25], roof: 'gable', ridges: 'across', eaves: 5.65, ridge: 7.15 },
        ],
      },
    ],
    // The enclosed timber tipping bay has a much longer, shallower roof slope.
    [
      'w115606606',
      'store',
      {
        front: 3,
        wall: 'gault:#c2aa84',
        eaves: 9,
        ridge: 11.3,
        trim: '#514a42',
        street: ['.'],
        cover: 'slate:#505459',
        overhang: 0.18,
        bars: [
          { at: [-2.7, 17.56, 9.85, 15.3], roof: 'gable', eaves: 9.68, ridge: 11.3 },
          { at: [-2.7, 17.56, 0, 9.86], roof: 'mono', eaves: 8.34, ridge: 9.68, cover: 'zinc:#656565' },
        ],
      },
    ],
    // Disinfector. The little red kiosk stands in the elbow, clear of the steps.
    [
      'w24493058',
      'store',
      {
        front: 3,
        wall: 'gault:#c7af83',
        eaves: 3.5,
        ridge: 4.7,
        roof: 'gable',
        street: ['.'],
        trim: '#5a564f',
        cover: 'slate:#535658',
        overhang: 0.17,
        bars: [{ at: [-0.2, 11.2, 0, 5.3] }, { at: [-0.2, 4.84, 0, 8.7] }],
        add: [
          {
            at: [8.2, 9.14, 5.45, 6.39],
            overhang: 0,
            eaves: 2.23,
            wall: 'board:#a32a20',
            trim: '#91271f',
            street: ['.'],
          },
        ],
      },
    ],
    // Small works on the upper apron. Their uses and the rear lights are uncertain.
    [
      'w115607835',
      'store',
      {
        front: 3,
        wall: 'gault:#b9a17d',
        eaves: 3.05,
        ridge: 4.25,
        roof: 'gable',
        cover: 'slate:#5d5f62',
        trim: '#423d38',
        door: '#41544c',
        garageDoor: '#34443f',
        walls: { 3: ['Gw'], 2: ['s'], 1: ['ww'] },
        glazing: 'bars',
        sizes: { G: [2.35, 2.46, 0] },
      },
    ],
    [
      'w115607111',
      'store',
      {
        front: 2,
        wall: 'brick:#935d43',
        eaves: 3.4,
        ridge: 4.7,
        roof: 'gable',
        cover: 'slate:#5b5d61',
        trim: '#d2c9ba',
        garageDoor: '#534f46',
        walls: { 2: ['Gd'], 1: ['s'], 0: ['ww'], 3: ['w'] },
        glazing: 'bars',
        sizes: { G: [2.7, 2.78, 0] },
      },
    ],
    [
      'w1445893531',
      'store',
      {
        front: 3,
        wall: 'plank:#524b40',
        eaves: 2.4,
        ridge: 3.1,
        roof: 'gable',
        cover: 'felt:#4e4b46',
        trim: '#443d36',
        door: '#495546',
        walls: { 3: ['Ls'] },
      },
    ],
  ],
} satisfies StreetStudy
