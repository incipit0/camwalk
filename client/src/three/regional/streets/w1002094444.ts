import type { StreetStudy } from '../streetStudies'

// Stanley Court. These two blocks sit on a separate concrete pedestrian arm.
// The spurs w1002094443–4 meet the midpoints of the long south-west walls.
// OpenStreetMap at 60b48e4c, EA 1 m composite 2022 including the second
// roof axis. Estimate dark tiles, brick, glazing and low planted edges.
export default {
  blocks: [
    [
      'w137339598',
      'councilFlats',
      {
        front: 3,
        floors: 2,
        eaves: 5.9,
        ridge: 7.4,
        wall: 'brick:#a46d55',
        cover: 'concrete:#66554b',
        frame: '#e9e6df',
        trim: '#e6e2d9',
        door: '#424d4d',
        canopy: 'slab',
        walls: { 3: ['WwgwW', 'WwDwW'], 1: ['WwwW'], 0: ['.'], 2: ['ss'] },
        fences: [['beds', [1.2, -1.74], [4.83, -1.79], 0.65]],
      },
    ],
    [
      'w137339603',
      'councilFlats',
      {
        front: 3,
        floors: 2,
        eaves: 5.3,
        ridge: 7.3,
        wall: 'brick:#a37156',
        cover: 'concrete:#66554b',
        frame: '#efeae1',
        trim: '#e5e2db',
        door: '#344645',
        canopy: 'slab',
        walls: { 3: ['WwgwW', 'WwDwW'], 1: ['WwwW'], 0: ['ss'], 2: ['.'] },
        fences: [['beds', [8.35, -1.82], [12.62, -1.81], 0.67]],
      },
    ],
  ],
} satisfies StreetStudy
