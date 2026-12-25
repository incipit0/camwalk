import type { StreetStudy } from '../streetStudies'

// Gresham Road: a row of four lock-up garages beside the sports ground. The outline comes from the map
// and the roof, 2.1 m high, from the Environment Agency 1 m height survey of 11 December 2019. Which
// side has the doors, their number and all colours are estimates.
//
// Gresham Court, rooms of Hughes Hall of 2016 by R H Partnership. Photographs on the practice's site
// show red brick, steep tiled roofs over the ends at the road, grey zinc boxes, dormers and chimney
// caps, four storeys with glazed links beside the cricket ground, pale sills and the old gault wall
// with its gates along the road, which the place harveyRoad draws. The survey gives the roofs. Windows facing the court are estimates.
const court = {
  wall: 'brick:#8c5c4a',
  cover: 'plain:#7b5446',
  crest: '#7b5446',
  trim: '#4d5256',
  gutter: '#4d5256',
  frame: '#54595d',
  sill: '#ddd7c8',
  lintel: 'brick:#8c5c4a',
  slab: '#54595d',
  door: '#54595d',
} as const
export default {
  blocks: [
    [
      'w1044451727',
      'store',
      {
        front: 2,
        eaves: 2.1,
        roof: 'flat',
        wall: 'gault:#a2946f',
        garageDoor: '#5f6f63',
        trim: '#d8d4c8',
        walls: { 2: ['GGGG'], 0: ['.'], 1: ['.'], 3: ['.'] },
      },
    ],
    [
      'w474859746',
      'studentRooms',
      {
        ...court,
        front: 7,
        floors: 4,
        eaves: 12,
        ridge: 12.8,
        roof: 'flat',
        parapet: 0.35,
        panel: 'zinc:#7a8085',
        bands: [],
        bars: [
          // The two ranges towards the road, two storeys under a steep roof with rooms in it.
          { at: [-4.9, 7.9, -0.2, 22.8], roof: 'gable', ridges: 'across', eaves: 6.6, ridge: 12.8 },
          { at: [-36.2, -23.2, 7.9, 23.9], roof: 'gable', ridges: 'across', eaves: 6.6, ridge: 12.8 },
          // Four storeys beside the cricket ground.
          { at: [-5, 8.1, 22.8, 36.1], roof: 'flat', eaves: 12 },
          { at: [-36.3, -23.2, 23.9, 33.9], roof: 'flat', eaves: 12 },
          { at: [-23.6, -4.6, 22.2, 34.2], roof: 'flat', eaves: 12 },
        ],
        dormers: [3.1, 1.7, 1.5],
        dormerWall: 'zinc:#7a8085',
        usual: ['PwP'],
        walls: {
          7: ['...', '.w.', '.w.', '.w.'],
          1: ['...', '.w.', '.w.', '.w.'],
          10: ['X'],
          12: ['X'],
          11: ['XPwPPwPX', 'XPwPPwPX', 'XPwPPwPX', 'XXXXXXXX'],
          4: ['......', '......', 'PwPwPw', 'PwPDPw'],
        },
        add: [{ type: 'oriel', at: [5, 8.8, -0.7, 3.2], above: 3.3, eaves: 8.9, floors: 2 }],
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
