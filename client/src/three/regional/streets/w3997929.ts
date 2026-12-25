import type { HomeOptions } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Clarkson Road: the houses facing the Centre for Mathematical Sciences, those round
// the corner in Wilberforce Road and those behind Madingley Road, all in large gardens.
//
// Measured: eaves, ridges, hips and the lower parts, from the Environment Agency 1 m
// height survey flown on 11 December 2019. The outlines of w153056172 and w169842492
// are larger than the buildings, so their main blocks follow the survey.
// Seen from the air, about 2003 to 2010 (cullinanstudio.com/project-cms): brown hipped
// roofs, one of orange tiles, buff, white and pink walls along Clarkson Road, and timber
// framing in one gable to the north.
//
// Estimates: windows, doors, porches, chimneys, gardens and all colours not named above.
const buff = 'gault:#cdb88c',
  red = 'brick:#94604c',
  brown = 'plain:#5b473b',
  white = 'render:#e9e5d8'
const villa: HomeOptions = {
  roof: 'hip',
  stack: 'far',
  stackWall: red,
  pots: 3,
  garden: 'hedge',
  drive: 'side',
  paving: 'gravel',
  screen: false,
  thrift: true,
  flatBacks: true,
}
// Behind Madingley Road only trees and lawn lie between the house and the pavement.
const deep: HomeOptions = { road: 'w33721886', garden: 'none', drive: 'none' }
const five: HomeOptions = {
  lower: [
    [0.1, 1.5, 2],
    [0.29, 1.5, 2],
    [0.71, 1.5, 2],
    [0.9, 1.5, 2],
  ],
  upperWindows: [
    [0.1, 1.35, 2],
    [0.29, 1.35, 2],
    [0.5, 0.9, 1],
    [0.71, 1.35, 2],
    [0.9, 1.35, 2],
  ],
}
const four: HomeOptions = {
  lower: [
    [0.13, 1.6, 3],
    [0.82, 1.9, 3],
  ],
  upperWindows: [
    [0.13, 1.4, 2],
    [0.5, 0.9, 1],
    [0.82, 1.6, 3],
  ],
}

export default {
  homes: [
    {
      ...villa,
      ...four,
      type: 'detached',
      edge: 1,
      bay: false,
      homes: [
        ['w58712219', 'C', { eaves: 5.8, ridge: 7.6, wall: buff, cover: brown, porch: 'hood' }],
        ['w58704140', 'C', { ...five, eaves: 6, ridge: 8.2, wall: 'render:#e3c9b8', cover: brown }],
        [
          'w58712220',
          'C',
          {
            ...five,
            eaves: 5.9,
            ridge: 8.4,
            main: [0, 17],
            side: [2.6, 4.2, 'lean'],
            wall: buff,
            cover: brown,
            stack: 'door',
            // The road bends in front of it
            footway: 4.95,
          },
        ],
        ['w113148071', 'C', { eaves: 6.1, ridge: 8.9, wall: white, cover: brown, porch: 'arch' }],
        [
          'w113148060',
          'C',
          { ...five, eaves: 6.1, ridge: 8.3, wall: white, cover: 'plain:#66503f', fill: true, side: 2.6 },
        ],
        [
          'w113148072',
          'C',
          {
            ...five,
            eaves: 6.2,
            ridge: 8.3,
            wall: buff,
            cover: 'plain:#a25b3f',
            crest: '#a25b3f',
            stack: 'both',
            porch: 'hood',
          },
        ],
        [
          'w113148066',
          'C',
          { eaves: 6.2, ridge: 8.1, wall: buff, cover: 'slate:#6b6d70', stack: 'none', porch: 'canopy' },
        ],
      ],
    },
    // Two gabled wings at the corner of Wilberforce Road
    {
      ...villa,
      ...four,
      type: 'gabledDetached',
      roof: 'gable',
      edge: 1,
      eaves: 5.7,
      ridge: 8.2,
      bay: false,
      wall: red,
      cover: brown,
      gables: [
        { wide: 4.6, at: 0.14, top: 8.1, wall: white },
        { wide: 4.6, at: 0.86, top: 8.1, wall: white },
      ],
      homes: [['w153058581', 'C']],
    },
    {
      ...villa,
      ...four,
      type: 'infill',
      road: 'w3997927',
      stack: 'none',
      homes: [
        // Flat roof
        [
          'w153058576',
          'L',
          {
            edge: 2,
            roof: 'gable',
            eaves: 5.6,
            ridge: 5.6,
            cover: 'felt',
            wall: buff,
            upper: 'board:#8b8f8d',
            split: 2.8,
          },
        ],
        [
          'w153058575',
          'C',
          { ...five, edge: 2, eaves: 6.1, ridge: 8.6, wall: buff, cover: brown, stack: 'both' },
        ],
        [
          'w153056170',
          'C',
          { ...five, edge: 0, roof: 'gable', eaves: 6.2, ridge: 7.7, wall: buff, cover: 'concrete:#5d4a40' },
        ],
        [
          'w153056172',
          'C',
          {
            edge: 2,
            main: [7, 18.4],
            depth: 16,
            ridges: 'across',
            eaves: 5.6,
            ridge: 8.2,
            side: false,
            rear: false,
            wall: red,
            cover: brown,
          },
        ],
      ],
    },
    {
      ...villa,
      ...deep,
      ...four,
      type: 'detached',
      bay: false,
      homes: [
        [
          'w169842492',
          'C',
          {
            edge: [1, 5],
            main: [0, 12.4],
            depth: 8.2,
            eaves: 5.6,
            ridge: 8.2,
            rear: 5.4,
            // The way in is beside the low front part
            side: { eaves: 3, walls: { front: { door: 0.36, lower: [[0.72, 1.5, 2]] } } },
            doorStyle: 'none',
            stack: 'door',
            wall: buff,
            cover: brown,
          },
        ],
        ['w169842515', 'C', { ...five, edge: 3, eaves: 5.5, ridge: 8.1, wall: white, cover: brown }],
        [
          'w169842508',
          'C',
          {
            edge: [1, 5],
            door: 13.35,
            lower: [
              [0.13, 1.6, 3],
              [0.88, 1.9, 3],
            ],
            eaves: 5.9,
            ridge: 8.6,
            front: [5.9, 7.9, 'hip'],
            wall: red,
            cover: brown,
          },
        ],
      ],
    },
    // Large gabled house with timber framing
    {
      ...villa,
      ...deep,
      ...four,
      type: 'infill',
      roof: 'gable',
      edge: [5, 9],
      door: 4.9,
      eaves: 7.1,
      ridge: 10.6,
      wall: red,
      upper: 'render:#e8e0cc',
      split: 3.1,
      cover: 'plain:#69493a',
      front: { eaves: 7.1, ridge: 9.7, roof: 'gable', timber: '#3d3029' },
      stack: 'both',
      homes: [['w169842504', 'C']],
    },
    // Single-storey house round a garden court
    {
      ...villa,
      ...deep,
      ...five,
      type: 'lowBungalow',
      roof: 'gable',
      edge: 3,
      eaves: 3.4,
      ridge: 3.4,
      depth: 6.3,
      rear: 3.4,
      cover: 'felt',
      wall: 'brick:#b58a74',
      upperWindows: [],
      stack: 'none',
      homes: [['w205453424', 'C']],
    },
    {
      ...villa,
      ...deep,
      type: 'infill',
      roof: 'gable',
      ridges: 'across',
      edge: 1,
      eaves: 5.6,
      ridge: 7.1,
      stack: 'none',
      doorStyle: 'none',
      wall: buff,
      cover: brown,
      lower: [[0.5, 2.6]],
      upperWindows: [[0.5, 1.6, 3]],
      homes: [['w169842493', 'C']],
    },
  ],
} satisfies StreetStudy
