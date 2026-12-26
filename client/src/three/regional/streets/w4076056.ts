import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Thornton Road, Girton. From Girton Road to the houses in thorntonSemis and
// thorntonHomes. Outlines and party walls from OpenStreetMap, read 26 Dec 2026.
// Roof ranges from the EA 1 m regional survey. The interwar pairs share the
// depth of the unextended half, or the 8.2 m of the next pairs along the road.
// The verge in places/thorntonVerges ends at 6.2 m. Keep the boundary just
// behind it, except for the short taper opposite the Girton Road junction.
// Building type and gardens follow Keith Edkins, 10 August 2009, documented
// in places/thorntonSemis.ts, https://www.geograph.org.uk/photo/1436633
// Door sides, bays, materials, rear additions and the missing heights at
// the bend and within the rows are estimates. The kerb cuts help locate drives.
// Low timber palings interrupt the walls and privet on both sides of the
// straight. See thorntonPalings for the August 2014 view and garden survey.
const earth = 'brick:#935f49'
const russet = 'plain:#754939'
const ivory = 'render:#e6dfce'
const cocoa = 'brick:#845f4d'
const front = { footway: 6.45, gardenWall: earth, flatBacks: true } satisfies HomeChange
const square = {
  ...front,
  edge: 3,
  depth: 8.2,
  wall: earth,
  sides: earth,
  upper: earth,
  quoins: false,
  stackWall: earth,
  cover: russet,
  garden: 'wall',
  bay: { shape: 'square', wide: 2.85, at: 0.71, out: 0.73, apron: 'board:#ebe8de', gable: 'board:#ece9dd' },
  upperWindows: [[0.2, 1.15, 2]],
  door: 1.45,
} satisfies HomeChange
const tile = {
  ...front,
  edge: 1,
  depth: 8.2,
  garden: 'hedge',
  stackWall: earth,
  cover: 'plain:#65463b',
  bay: { shape: 'square', wide: 2.82, at: 0.71, out: 0.72, top: 'flat' },
  upperWindows: [[0.21, 1.2, 2]],
  porch: 'arch',
  door: 1.4,
} satisfies HomeChange

export default {
  // The kerbside cars stood here in a 1 m lidar survey, all on the
  // even side. One across a wide drive is left out. Paint is illustrative.
  parking: [
    [3, 235.9, 2.2, 1],
    [3, 270.7, 2.2, 4],
    [3, 276.4, 2.2, 0],
    [3, 347.4, 2.2, 2],
    [3, 353, 2.2, 5],
  ],
  homes: [
    // First bend. Both houses right on the corner face Girton Road.
    {
      type: 'detached',
      ...front,
      eaves: 5.55,
      ridge: 7.55,
      wall: earth,
      cover: 'plain:#6a4d41',
      homes: [
        [
          'w1368809154',
          'L',
          {
            edge: 3,
            depth: 9.4,
            side: { eaves: 2.7, garage: true },
            garden: 'open',
            drive: 'none',
            bay: false,
            porch: 'recess',
            lower: [
              [0.41, 1.75, 3],
              [0.79, 1.8, 3],
            ],
            upperWindows: [
              [0.17, 1.2, 2],
              [0.45, 1.5, 2],
              [0.79, 1.9, 3],
            ],
          },
        ],
        [
          'w171767443',
          'C',
          {
            edge: 1,
            depth: 8.6,
            eaves: 5.7,
            side: { eaves: 2.65, garage: true },
            garden: 'privet',
            drive: 'full',
            paving: 'gravel',
            bay: { twin: true, at: 0.8 },
            upperWindows: [
              [0.2, 1.75, 3],
              [0.5, 1, 2],
              [0.8, 1.75, 3],
            ],
            stack: 'both',
            paint: '#3a594f',
          },
        ],
        [
          'w171767437',
          'R',
          {
            edge: 11,
            eaves: 4.9,
            ridge: 6.9,
            depth: 8.1,
            roof: 'gable',
            rear: [
              [4.4, 3.3],
              [11.2, 2.95],
            ],
            side: 2.6,
            wall: 'render:#ddd3ba',
            garden: 'hedge',
            drive: 'front',
            paving: 'concrete',
            // The verge narrows around the bend. The drive meets the next
            // house's path at the back edge of the tapering footway.
            crossing: 5.56,
            porch: 'lean',
            paint: '#824835',
          },
        ],
      ],
    },
    // Shared with the pair of outlines at the start of the straight.
    {
      type: 'baySemi',
      ...front,
      edge: 1,
      depth: 8.6,
      eaves: 5.2,
      ridge: 8.2,
      cover: 'plain:#584a41',
      wall: 'brick:#8d5b47',
      upper: 'render:#e1d9c7',
      garden: 'wall',
      homes: [['w1368809157', 'R', { paving: 'gravel', rear: 2.65 }]],
    },
    // Odd side. Switch from square gabled bays to plain tile-hung ones and back.
    {
      type: 'gabletSemi',
      ...square,
      eaves: 5.85,
      ridge: 8.1,
      cover: 'plain:#69473a',
      homes: [
        // Continue the paths over the last 0.4 m of verge at the bend.
        [
          'w1368846474',
          'L',
          {
            garden: 'hedge',
            drive: 'none',
            crossing: 6.01,
            paving: 'concrete',
            rear: [2.6, 3.35],
            paint: '#5a4438',
          },
        ],
        ['w171767393', 'R', { paving: 'block', crossing: 6.04, porch: 'hood', paint: '#41585c' }],
      ],
    },
    {
      type: 'gabletSemi',
      ...square,
      eaves: 6.1,
      ridge: 8.3,
      depth: 8.55,
      homes: [
        ['w1368846470', 'L', { rear: [2.6, 3.2], garden: 'open', paving: 'tarmac', paint: '#242e38' }],
        ['w171767416', 'R', { rear: 2.9, upper: ivory, garden: 'privet', paving: 'gravel', paint: '#822f27' }],
      ],
    },
    {
      type: 'tiledSemi',
      ...tile,
      edge: 3,
      eaves: 5.75,
      ridge: 8.15,
      depth: 7.8,
      homes: [
        ['w171767400', 'L', { edge: 5, rear: 2.65, garden: 'wall', drive: 'front', paint: '#f1ece4' }],
        ['w1368846466', 'R', { paving: 'concrete', bay: { apron: 'render:#e9e4d9' }, paint: '#3d4652' }],
      ],
    },
    {
      type: 'gabletSemi',
      ...square,
      eaves: 5.85,
      ridge: 8.2,
      depth: 8.1,
      wall: cocoa,
      upper: cocoa,
      homes: [
        ['w1368846461', 'L', { garden: 'hedge', paving: 'block', paint: '#314957' }],
        ['w171767391', 'R', { garden: 'open', paving: 'gravel', drive: 'front', paint: '#485840' }],
      ],
    },
    {
      type: 'baySemi',
      ...front,
      edge: 3,
      depth: 8.3,
      eaves: 5.45,
      ridge: 8.3,
      cover: 'plain:#684c3e',
      upper: ivory,
      bay: { at: 0.72, wide: 2.9, apron: 'tile:#89513e' },
      door: 1.6,
      homes: [
        ['w1368846460', 'L', { rear: [2.7, 3.6, 'hip'], drive: 'front', garden: 'wall', paint: '#58322e' }],
        [
          'w171767446',
          'R',
          {
            rear: { eaves: 2.6, glazed: true },
            garden: 'hedge',
            paving: 'gravel',
            porch: 'gable',
            paint: '#365144',
          },
        ],
      ],
    },
    {
      type: 'tiledSemi',
      ...tile,
      edge: 3,
      eaves: 5.45,
      ridge: 8.15,
      wall: cocoa,
      bay: { shape: 'square', at: 0.71, top: 'flat', apron: 'tile:#774636' },
      homes: [
        [
          'w1368846457',
          'L',
          { roof: 'gable', loft: ['light'], drive: 'front', garden: 'privet', paint: '#4d4740' },
        ],
        ['w171767412', 'R', { garden: 'wall', paving: 'block', paint: '#3f5661' }],
      ],
    },
    {
      type: 'gabletSemi',
      ...square,
      eaves: 5.65,
      ridge: 8.05,
      cover: 'plain:#56443a',
      homes: [
        [
          'w1368846452',
          'L',
          {
            drive: 'front',
            paving: 'concrete',
            garden: 'picket',
            divider: 'hedge',
            rear: [
              [2.4, [5, 6.2, 'hip']],
              [3, 2.7],
            ],
            paint: '#844337',
          },
        ],
        [
          'w171767409',
          'R',
          { garden: 'open', drive: 'full', rear: [2.6, 3.4], upper: ivory, paint: '#2c3643' },
        ],
      ],
    },
    {
      type: 'tiledSemi',
      ...tile,
      edge: 3,
      eaves: 5.5,
      ridge: 7.9,
      homes: [
        [
          'w1368846447',
          'L',
          {
            edge: 7,
            rear: [
              [3.25, 2.75],
              [2, 2.45],
            ],
            garden: 'wall',
            paving: 'gravel',
            porch: 'hood',
            paint: '#3d6556',
          },
        ],
        ['w171767401', 'R', { garden: 'hedge', drive: 'none', rear: [2.6, 3.45], paint: '#33485e' }],
      ],
    },
    // The outline with a workshop-sized rear wing fits the detached one
    // shown at No 35. Its gable, blue-grey door and the side drive follow
    // the undated RAH sales brochure, consulted 26 December 2026.
    // https://alto2-live.s3.amazonaws.com/LIBBrc2QFTr1GA5MGOIsOxYcJeg/xfnrP-ePUKEGHkydjjNIuLF7Xu4/Brochure/%5B0%5D/UpkuCwdH0ECOE6LkH1rQDw.pdf
    {
      type: 'gabletSemi',
      ...square,
      edge: 5,
      eaves: 5.6,
      ridge: 7.3,
      band: 'brick:#b8774e',
      bandAt: [2.78],
      bay: { ...square.bay, gable: 'board:#aabbbc' },
      porch: 'recess',
      doorStyle: 'half',
      sideLight: true,
      drive: 'side',
      garden: 'beds',
      paving: 'gravel',
      rear: [
        [2.65, 2.95],
        [6, 2.6],
      ],
      homes: [['w171767422', 'L', { paint: '#8da4ae' }]],
    },
    // The longer roofs behind this group are split at the mapped return walls.
    {
      type: 'tallBaySemi',
      ...front,
      depth: 8.3,
      eaves: 5.55,
      ridge: 7.65,
      wall: ivory,
      cover: 'plain:#694638',
      bay: { wide: 2.75, at: 0.71 },
      homes: [
        [
          'w1368815464',
          'L',
          {
            edge: 6,
            garden: 'wall',
            drive: 'none',
            wall: cocoa,
            rear: [
              [3.2, [5, 6.35, 'hip']],
              [2.5, 2.7],
            ],
            paint: '#515755',
          },
        ],
        [
          'w171767445',
          'R',
          {
            edge: 5,
            wall: cocoa,
            garden: 'open',
            drive: 'full',
            paving: 'block',
            rear: [
              [1.9, 2.95],
              [3.2, 2.5],
            ],
            paint: '#273945',
          },
        ],
      ],
    },
    {
      type: 'detached',
      ...front,
      edge: 3,
      eaves: 5.9,
      ridge: 7.95,
      depth: 9.5,
      wall: earth,
      door: 1.6,
      bay: { shape: 'square', wide: 3.2, at: 0.71, top: 'hip' },
      homes: [
        ['w171767439', 'L', { upper: ivory, drive: 'front', garden: 'wall', paint: '#6e3130' }],
        ['w171767436', 'R', { porch: 'arch', garden: 'hedge', paving: 'gravel', paint: '#456255' }],
      ],
    },
    {
      type: 'gabletSemi',
      ...square,
      eaves: 5.9,
      ridge: 8.3,
      depth: 9.7,
      homes: [
        ['w1368815458', 'L', { drive: 'front', garden: 'picket', divider: 'fence', paint: '#25454d' }],
        [
          'w171767403',
          'R',
          { edge: 5, garden: 'open', drive: 'full', rear: [2.75, 3.5, 'hip'], paint: '#51403b' },
        ],
      ],
    },
    // Meet the exposed half roof of No 51 at station 197.82. Its painter
    // uses 5.3 / 8.5 m and an 8.2 m range with a white boarded gable.
    // Carry the absolute heights over from its floor at 16.107 m. The
    // colours allow for the raw brick and tile scans in thorntonHouse.
    {
      type: 'gabletSemi',
      ...square,
      levels: [21.407, 24.607],
      roof: ['hip', 'gable'],
      overhang: 0.35,
      wall: 'brick:#7c4b30',
      upper: 'brick:#7c4b30',
      sides: 'brick:#7c4b30',
      stackWall: 'brick:#7c4b30',
      cover: 'plain:#443124',
      crest: '#543a2a',
      homes: [
        [
          'w1368815456',
          'L',
          {
            door: 2.45,
            bay: { at: 0.74 },
            upperWindows: [
              [0.18, 1.15, 2],
              [0.39, 0.7, 1],
            ],
            porch: 'hood',
            drive: 'front',
            garden: 'hedge',
            paving: 'block',
            paint: '#723832',
          },
        ],
      ],
    },
    // Even side, from the bend. At this side of the road the first house
    // of a pair is on the right as seen from the pavement.
    {
      type: 'gabletSemi',
      ...square,
      eaves: 5.55,
      ridge: 7.9,
      cover: 'plain:#69463b',
      homes: [
        ['w430417205', 'R', { rear: [2.55, 3.15], garden: 'privet', paving: 'block', paint: '#495866' }],
        [
          'w171767451',
          'L',
          {
            rear: [
              [1, 2.9],
              [5.1, 2.65],
            ],
            garden: 'wall',
            drive: 'front',
            paint: '#4c392d',
          },
        ],
      ],
    },
    {
      type: 'tiledSemi',
      ...tile,
      edge: 3,
      eaves: 5.5,
      ridge: 7.95,
      homes: [
        [
          'w171767431',
          'R',
          {
            rear: [
              [3.8, [5.1, 6.2, 'hip']],
              [3.9, 2.6],
            ],
            drive: 'front',
            garden: 'picket',
            divider: 'hedge',
            paving: 'gravel',
            paint: '#ece9dd',
          },
        ],
        [
          'w430417206',
          'L',
          {
            rear: [
              [3.2, 2.9],
              [2.6, 2.55],
            ],
            garden: 'wall',
            paving: 'concrete',
            paint: '#506a63',
          },
        ],
      ],
    },
    {
      type: 'baySemi',
      ...front,
      edge: 1,
      depth: 8.35,
      eaves: 5.7,
      ridge: 8,
      upper: 'render:#e8e2d3',
      cover: 'plain:#70503c',
      homes: [
        ['w171767440', 'R', { garden: 'open', drive: 'full', paving: 'block', paint: '#303d51' }],
        ['w430417207', 'L', { garden: 'hedge', drive: 'front', rear: [2.6, 3.6, 'hip'], paint: '#703b32' }],
      ],
    },
    {
      type: 'gabletSemi',
      ...square,
      edge: 1,
      eaves: 5.65,
      ridge: 7.8,
      homes: [
        ['w171767438', 'R', { garden: 'wall', drive: 'side', rear: [2.5, 3.3], paint: '#3b5a54' }],
        [
          'w430417208',
          'L',
          {
            edge: 3,
            garden: 'picket',
            rear: [
              [0.7, 2.85],
              [2.65, 2.55],
            ],
            paint: '#f0eae2',
          },
        ],
      ],
    },
    {
      type: 'tiledSemi',
      ...tile,
      eaves: 5.4,
      ridge: 8.05,
      cover: 'plain:#52443e',
      homes: [
        [
          'w171767448',
          'R',
          {
            roof: 'gable',
            rear: [2.7, 3.5],
            drive: 'front',
            garden: 'open',
            paving: 'gravel',
            paint: '#633028',
          },
        ],
        ['w430417209', 'L', { rear: 2.85, porch: 'glazed', garden: 'wall', paint: '#3e534b' }],
      ],
    },
    {
      type: 'detached',
      ...front,
      edge: 1,
      eaves: 5.55,
      ridge: 7.55,
      depth: 8.8,
      cover: 'plain:#68483b',
      bay: { shape: 'square', wide: 2.95, at: 0.72, top: 'hip' },
      door: 1.55,
      homes: [
        [
          'w171767441',
          'R',
          { garden: 'wall', drive: 'side', wall: earth, porch: 'arch', rear: [2.6, 3.5], paint: '#405563' },
        ],
        [
          'w171767449',
          'L',
          {
            garden: 'hedge',
            drive: 'front',
            paving: 'block',
            rear: [
              [4.4, [5.1, 6.2, 'hip']],
              [3.6, 2.7],
            ],
            paint: '#48604d',
          },
        ],
        ['w171767394', 'R', { wall: cocoa, porch: 'glazed', garden: 'privet', rear: 2.85, paint: '#963f37' }],
        [
          'w171767425',
          'L',
          { garden: 'wall', drive: 'front', bay: { shape: 'bow' }, rear: [2.7, 3.4], paint: '#e9e7dd' },
        ],
      ],
    },
    {
      type: 'gabletSemi',
      ...square,
      edge: 1,
      eaves: 5.8,
      ridge: 8.3,
      wall: cocoa,
      upper: cocoa,
      homes: [
        [
          'w171767399',
          'R',
          {
            garden: 'picket',
            divider: 'hedge',
            drive: 'side',
            rear: [
              [3.6, 2.9],
              [3.1, 2.5],
            ],
            paint: '#274948',
          },
        ],
        [
          'w430417210',
          'L',
          { garden: 'open', drive: 'front', paving: 'gravel', porch: 'hood', rear: 2.65, paint: '#374658' },
        ],
      ],
    },
    {
      type: 'detached',
      ...front,
      edge: 1,
      eaves: 6.05,
      ridge: 8.6,
      depth: 9.1,
      wall: earth,
      upper: ivory,
      homes: [
        [
          'w171767444',
          'R',
          {
            garden: 'privet',
            drive: 'front',
            bay: { storeys: 2, at: 0.71, wide: 3 },
            upperWindows: [[0.2, 1.1, 2]],
            rear: [2.75, 3.55],
            paint: '#7b3431',
          },
        ],
      ],
    },
    {
      type: 'tiledSemi',
      ...tile,
      eaves: 5.65,
      ridge: 8,
      homes: [
        ['w430417211', 'R', { garden: 'wall', drive: 'none', porch: 'hood', paint: '#3c505a' }],
        [
          'w171767423',
          'L',
          {
            edge: 3,
            garden: 'hedge',
            drive: 'front',
            rear: [
              [4.6, 2.9],
              [5.6, 2.45],
            ],
            paving: 'concrete',
            paint: '#2a453d',
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
