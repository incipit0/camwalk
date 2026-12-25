import type { WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Barton Close, a loop of brick houses of the 1930s behind the hedges of Barton Road.
//
// Measured: eaves, ridges, hips and low garages, from the Environment Agency 1 m height
// survey flown on 11 December 2019.
//
// Seen: 1 Barton Close from the corner, with its black boarded fence under a beech hedge,
// https://www.geograph.org.uk/photo/6829486 (no date noted).
// Described: the same house in the report on application 26/00797/FUL (2026), with
// brown-red plain tiles, white frames, roof lights and off-street parking, and the
// close as detached houses in brick under hipped roofs of pantiles.
// https://democracy.cambridge.gov.uk/documents/s72988/26-00797-FUL%201%20Barton%20Close%20Committee%20final.pdf
//
// Estimates: doors and windows of all five, and the colours of the four in the loop.
// No photograph of these was found.
const brick = 'brick:#935d4a'
/** Long wall towards the sun. */
const south: WallPlan = {
  lower: [
    [0.16, 1.8, 4],
    [0.5, 1.2, 2],
    [0.84, 2.2, 5],
  ],
  upper: [
    [0.16, 1.7, 4],
    [0.5, 0.9, 2],
    [0.84, 1.7, 4],
  ],
}

export default {
  homes: [
    {
      type: 'detached',
      wall: brick,
      upper: brick,
      cover: 'pantile:#7b4a3a',
      crest: '#7b4a3a',
      trim: '#ebe8de',
      gutter: '#e4e2da',
      stackWall: brick,
      frame: '#eeece4',
      glazing: 'bars',
      roof: 'hip',
      eaves: 5.7,
      overhang: 0.4,
      bay: false,
      tall: [1.35, 1.2],
      flatBacks: true,
      porch: 'hood',
      doorStyle: 'panel',
      garden: 'hedge',
      drive: 'side',
      paving: 'gravel',
      bins: false,
      homes: [
        [
          'w175664023',
          'C',
          {
            edge: 0,
            cover: 'plain:#66473c',
            crest: '#66473c',
            eaves: 6.1,
            ridge: 8.2,
            depth: 7.6,
            roof: ['gable', 'hip'],
            door: 8.4,
            paint: '#2d3b38',
            lower: [
              [0.13, 2, 4],
              [0.32, 1.2, 2],
              [0.62, 1.2, 2],
              [0.85, 2, 4],
            ],
            // A tall window lights the stair.
            upperWindows: [
              [0.13, 1.7, 3],
              [0.31, 1.2, 2],
              [0.455, 1, 2, 5.1, 2.3],
              [0.63, 1.2, 2],
              [0.85, 1.7, 3],
            ],
            walls: {
              left: {
                lower: [[0.5, 2.6, 5]],
                upper: [[0.5, 1.8, 4]],
              },
            },
            loft: ['lights'],
            roofLights: [0.2, 0.52, 0.77],
            stack: 'door',
            stackIn: 1.6,
            flank: 'hedge',
            drive: 'none',
            // Black boards in front of the hedge, round the corner with Barton Road.
            fences: [
              ['hedge', [-11, -5.5], [0, -5.5], 1.7],
              ['hedge', [-11, -5.5], [-11, 2], 1.7],
              ['hedge', [-11, 2], [-9.4, 9], 1.7],
              ['fence', [-11.6, -6.1], [6, -6.1], 1, '#2a2c2d'],
              ['fence', [-11.6, -6.1], [-11.6, 2.1], 1, '#2a2c2d'],
              ['fence', [-11.6, 2.1], [-10, 9], 1, '#2a2c2d'],
            ],
          },
        ],
        [
          'w175664020',
          'R',
          {
            edge: 0,
            main: [0, 9.3],
            depth: 12.1,
            door: 5.3,
            ridges: 'across',
            ridge: 7.2,
            side: { eaves: 2.4, garage: true },
            walls: { left: south },
            paint: '#2f4a3e',
            lower: [[0.82, 2, 4]],
            upperWindows: [
              [0.4, 1.1, 2],
              [0.82, 1.8, 4],
            ],
          },
        ],
        [
          'w175664013',
          'R',
          {
            edge: 4,
            ridge: 7,
            door: 6.2,
            rear: [5.7, 6.9, 'hip'],
            paint: '#5b2f2b',
            lower: [
              [0.13, 1.8, 4],
              [0.61, 1.2, 2],
              [0.86, 1.8, 4],
            ],
            upperWindows: [
              [0.13, 1.7, 3],
              [0.38, 0.9, 2],
              [0.61, 1.2, 2],
              [0.86, 1.7, 3],
            ],
          },
        ],
        [
          'w175664012',
          'R',
          {
            edge: 4,
            ridges: 'across',
            ridge: 7.1,
            side: 2.8,
            door: 6.47,
            paint: '#e3e0d5',
            walls: { right: south },
          },
        ],
        [
          'w175664015',
          'L',
          {
            edge: 2,
            ridges: 'across',
            ridge: 8,
            eaves: 5.8,
            paint: '#2d3b38',
            drive: 'front',
            walls: { right: south },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
