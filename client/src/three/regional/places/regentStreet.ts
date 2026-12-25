import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { bicycle } from '../../furniture'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { arrow, bollard, cycle, signal } from '../madingleyFurniture'
import { bend, beside, blisters, part, project, strip, stripe } from '../madingleyRoad'
import type { Place } from '../placePainters'
import { along, cycleStand } from '../placeParts'
import {
  bin,
  busAndCycle,
  disc,
  flags,
  floor,
  granite,
  lamp,
  lowKerb,
  noEntry,
  offset,
  phoneBox,
  quilt,
  railings,
  sunk,
  tarmac,
  white,
  yellow,
  type Spot,
} from '../regentRoad'
import { brickwork, slats, tablet } from '../youngsCourtParts'
import plan, {
  bins,
  down,
  islands,
  lamps,
  phone,
  posts,
  racks,
  signals,
  terrace,
  toEast,
  toWest,
} from './plans/regentStreet'

// Regent Street from the Downing gates to Park Terrace, the southbound side of
// St Andrew's Street and the paving up to every front between them.
// Photographs on geograph.org.uk: 7135391 (April 2022), 7061696 (2021), 6025067
// (2018), 6964020 (2020), 7199941 (2022), 5708977 (2017). Young's Court and its
// walls: cambridge2000.com, 28 May 2023. Fronts, widths and levels: OpenStreetMap
// and the 1 m survey of the Environment Agency.
// Kerb lines, islands, lamps, signs, signals, bins, hoops and all road paint are
// placed from the photographs, not from a survey. The ground beside Park
// Terrace and the service lane, and its gates, are estimates.
// The feet stay on the ground here, so the kerbs stand only 2 cm above the road.
const pale = 'setts:#e6edf5',
  blocks = 'setts:#b9b6b4',
  yard = 'asphalt:#bab6ad',
  court = 'pavers:#ffc7a6',
  apron = 'flags:#e0dbd0'
const under = -0.041 // Just below the back of a pavement that falls to the shops
const way = (id: string) => region.roads.find((f) => f.id === id)!.points
const at = (points: Vec2[], y: number): Spot[] => points.map(([x, z]) => [x, z, y])

// Kerbs from north to south. The road is on the left of the first two and on
// the right of the others. Each end dips into the kerb of the next street.
const hobson: Vec2[] = [
  [468.6, 159.5],
  [469.3, 160.7],
  [471.45, 164.5],
  [473.5, 168.7],
  [474.05, 169.8],
]
const west: Vec2[] = [
  [490, 196.95],
  [490.6, 197.65],
  [492.6, 200.2],
  [493.9, 203.2],
  [494.9, 207.2],
  [496.6, 212.3],
  [499.8, 218.9],
  [505.7, 229.3],
  [508.1, 234],
  [509.3, 235.7],
  [514.2, 240.7],
  [515.4, 242],
  [515.95, 242.75],
  // Dropped at the crossing, until the kerb of the next street rises
  [516.4, 243.55],
  [517.1, 244.85],
  [517.65, 245.9],
  [517.98, 246.5],
]
const janus: Vec2[] = [
  [473.72, 156.4],
  [474.4, 157.6],
  ...bend([
    476.5, 161.2, 4, 486.8, 174.3, 9, 493.6, 186, 9, 496.6, 192.8, 0, 499.24, 199.44, 2.4, 501.35, 198.1, 0,
  ]),
  [501.95, 197.75],
]
const arms: Vec2[] = [
  [505.3, 202.6],
  ...bend([504.85, 202.9, 0, 502.5, 204.4, 2.7, 505.3, 209.3, 0]),
  [506.5, 211.6],
  [507.3, 213.1],
  [516.5, 230.4],
  [517.6, 232.4],
  [519.4, 235.8],
  [521.1, 239.6],
  [521.75, 240.9],
  [522.41, 242.2],
  [522.92, 243.2],
  [523.2, 243.75],
]
const ends = (line: Vec2[]) => (i: number) => (i && i < line.length - 1 ? (line[i][1] > 243 ? 0 : 1) : sunk)
// The hotel drive crosses this kerb twice, then the cycle links.
const crossed = (i: number) => {
  const z = arms[i][1]
  if (!i || i === arms.length - 1) return sunk
  return (z > 208.5 && z < 212.5) || z > 231.5 ? 0 : 1
}
const inner = (line: Vec2[], side: 1 | -1, lift: (i: number) => number, low = -0.004) =>
  offset(
    line,
    side * 0.135,
    line.map((_, i) => (lift(i) === 1 ? 0.006 : lift(i) === 0 ? low : -0.046))
  )

function road(k: Kit) {
  // One sheet between the kerbs. It tucks under the northbound branch, the end
  // of the street to the north and the mouth of Park Terrace.
  floor(
    k,
    at(
      [
        [473.4, 162.9],
        [476.3, 161],
        ...janus.slice(2),
        ...arms.filter(([, z]) => z < 240),
        [521.5, 240.4],
        [516.2, 243.2],
        ...west.filter(([, z]) => z > 203 && z < 243).reverse(),
        [493.2, 201.5],
        [494.1, 200.9],
        [498, 197.6],
        [489.75, 188.15],
        [483.65, 176.7],
        [476.6, 162],
        [473.6, 163.8],
      ],
      -0.012
    ),
    tarmac
  )
}

function* westSide(k: Kit) {
  // No. 40, the passage beside it and the cycle hoops
  floor(
    k,
    [
      [446.9, 124.5, under],
      [451.8, 133.1, under],
      [453.8, 136.55, under],
      [447.93, 139.99, -0.02],
      [446.1, 136.45, -0.02],
      [446.2, 133.85, -0.02],
      [442.7, 127.05, -0.036],
    ],
    flags
  )
  // A loading bay in small blocks lies flush in front of the church.
  const front: [Vec2, Vec2] = [
    [453.8, 136.55],
    [460.1, 147.45],
  ]
  const wall: [Vec2, Vec2] = [
    [447.93, 139.99],
    [453.7, 151.15],
  ]
  const lines = [100, 5.2, 3.2, 3.06, 0].map((d) =>
    front.map((p, i): Spot => {
      const t = Math.min(1, d / length(p, wall[i]))
      return [
        wall[i][0] + (p[0] - wall[i][0]) * t,
        wall[i][1] + (p[1] - wall[i][1]) * t,
        -0.02 + t * (under + 0.02),
      ]
    })
  )
  quilt(k, lines, [flags, blocks, 'stone:#77746e', flags])
  yield
  // Hobson House and Mandela House
  floor(
    k,
    [
      [460.1, 147.45, under],
      [470.2, 164.85, under],
      [477.33, 179.83, under],
      [483.93, 192.12, under],
      [492.9, 202.3, under],
      [486.3, 206.05, -0.02],
      [469.1, 175.45, -0.02],
      [456.1, 150.95, -0.02],
      [453.7, 151.15, -0.02],
    ],
    flags
  )
  const across = (line: Vec2[]) => [
    inner(line, 1, ends(line)),
    offset(
      line,
      1.62,
      line.map((_, i) => (ends(line)(i) === 1 ? under - 0.001 : -0.046))
    ),
  ]
  quilt(k, across(hobson), flags)
  quilt(
    k,
    across(west.slice(0, 4)).map((l) => l.slice(0, 4)),
    flags
  )
  lowKerb(k, hobson, 1, ends(hobson))
  lowKerb(k, west, 1, ends(west))
  yield
  // From the south end of Mandela House past the crossing. The next pavement
  // falls away from the shops, so a short slope meets its back.
  floor(
    k,
    [
      ...inner(west, 1, ends(west)).slice(2, -3),
      [515, 244.3, -0.009],
      [509.75, 247.1, -0.012],
      [501.5, 231.55, -0.02],
      [502.9, 230.85, -0.02],
      [491.6, 211.45, -0.02],
      [489.8, 212.4, -0.02],
      [486.3, 206.05, -0.02],
      [492.9, 202.3, under],
    ],
    flags
  )
  quilt(
    k,
    [
      inner(west, 1, ends(west)).slice(-4, -1),
      [
        [515, 244.3, -0.009],
        [515.7, 245.6, -0.009],
        [516.25, 246.65, -0.009],
      ],
      [
        [509.75, 247.1, -0.012],
        [510.5, 248.6, -0.012],
        [511.4, 250.25, -0.012],
      ],
    ],
    flags
  )
  floor(
    k,
    [
      ...inner(west, 1, ends(west)).slice(-2, -1),
      [517.9, 246.75, -0.022],
      [516.8, 247.3, -0.022],
      [516.15, 247.26, -0.014],
      [513.2, 249.15, -0.012],
      [511.4, 250.25, -0.012],
      [516.25, 246.65, -0.009],
    ],
    flags
  )
  const foot: Spot[] = [
    [516.15, 247.26, -0.014],
    [516.84, 248.59, -0.014],
    [527.14, 268.49, -0.018],
    [527.83, 269.82, -0.028],
  ]
  quilt(
    k,
    [
      [
        [516.62, 247.01, under],
        [517.31, 248.34, 0.066],
        [527.61, 268.24, 0.066],
        [528.3, 269.57, -0.044],
      ],
      foot,
    ],
    flags
  )
  floor(k, [...foot, [525.8, 272.45, -0.018], [513.2, 249.15, -0.012]], flags)
  // Up to the drive of Downing College
  floor(
    k,
    at(
      [
        [528.3, 269.5],
        [530, 272.5],
        [526.2, 274.6],
        [525.6, 272.3],
        [527.6, 269.4],
      ],
      -0.033
    ),
    flags
  )
}

function* eastSide(k: Kit) {
  // North of Janus House, with the blind passage beside it
  quilt(
    k,
    [
      [
        [458.86, 128.01, 0.066],
        [474.87, 155.61, 0.066],
        [475.55, 157, -0.012],
      ],
      [
        [459.3, 127.7, -0.018],
        [475.33, 155.35, -0.018],
        [476.1, 156.6, -0.014],
      ],
    ],
    flags
  )
  floor(
    k,
    at(
      [
        [459.3, 127.7],
        [475.33, 155.35],
        [476.1, 156.6],
        [480.6, 153.9],
        [473.6, 141.3],
        [473.1, 137.35],
        [463.5, 125.25],
      ],
      -0.018
    ),
    flags
  )
  floor(
    k,
    at(
      [
        [473.05, 137.4],
        [478, 133.5],
        [486.3, 123],
        [488.7, 125],
        [483.7, 131.5],
        [484.7, 133],
        [472.8, 142],
      ],
      -0.026
    ),
    yard
  )
  yield
  floor(
    k,
    [
      ...inner(janus, -1, ends(janus)).slice(1, -1),
      [500.35, 196.95, -0.006],
      [502.6, 194.1, -0.012],
      [487.2, 168.65, -0.02],
      [485.2, 164.1, -0.026],
      [486, 163.6, -0.02],
      [480.6, 153.9, -0.018],
      [476.1, 156.6, -0.014],
      [475.55, 157, -0.012],
    ],
    flags
  )
  quilt(
    k,
    [
      [
        [473.75, 156.45, -0.046],
        [474.6, 157.7, 0.004],
      ],
      [
        [474.87, 155.61, 0.06],
        [475.55, 157, -0.012],
      ],
    ],
    flags
  )
  lowKerb(k, janus, -1, ends(janus))
  yield
  // Park Terrace meets the brick of Entopia, then the forecourt of its wing.
  floor(
    k,
    [
      [500.35, 196.95, -0.006],
      [501.2, 196.55, 0.062],
      [510.3, 189.64, 0.066],
      [502.6, 194.1, -0.012],
    ],
    flags
  )
  quilt(
    k,
    [
      [
        [514.72, 186.29, 0.066],
        [532.92, 172.42, 0.066],
        [534.05, 171.6, under],
      ],
      [
        [514.7, 185.77, -0.018],
        [532.5, 172.1, -0.018],
        [533.65, 171.2, -0.03],
      ],
    ],
    flags
  )
  floor(
    k,
    [
      [514.7, 185.77, -0.018],
      [532.5, 172.1, -0.018],
      [533.65, 171.2, -0.03],
      [530.4, 169, -0.026],
      [513.7, 183.2, -0.02],
    ],
    flags
  )
  yield
  // The lane keeps its mapped surface, with tarmac beside it up to the walls.
  floor(
    k,
    at(
      [
        [487.1, 168.8],
        [484.9, 163.9],
        [497.2, 154.6],
        [507.4, 146.7],
        [506.8, 144.1],
        [514.3, 137.4],
        [519.2, 136.5],
        [523.9, 142.8],
        [538.6, 160.9],
        [540.75, 164.8],
        [538.2, 168.45],
        [534.05, 171.6],
        [530.4, 169],
        [521.2, 158.2],
        [504.7, 170.2],
        [499.6, 161.6],
      ],
      -0.034
    ),
    yard
  )
}

function* hotelSide(k: Kit) {
  // University Arms, with gaps at both ends of its covered drive
  floor(
    k,
    [
      [506.38, 203.6, 0.066],
      [532.4, 183.82, 0.066],
      [532.7, 184.2, 0.05],
      [510.2, 202.4, 0],
    ],
    flags
  )
  const line = inner(arms, -1, crossed, -0.028)
  const cut = arms.findIndex(([, z]) => z > 209),
    next = arms.findIndex(([, z]) => z > 213),
    exit = arms.findIndex(([, z]) => z > 232)
  floor(
    k,
    [
      ...line.slice(1, cut),
      [505.35, 209.1, -0.014],
      [509.1, 208.5, -0.014],
      [511.8, 208.55, -0.014],
      [514, 209.2, -0.014],
      [514.6, 209.2, -0.02],
      [510.2, 202.4, 0],
      [506.38, 203.6, 0.06],
      [504.95, 204.45, -0.012],
    ],
    pale
  )
  // The mapped drive and the path by the wall lie 2 cm down, so the setts end above them.
  floor(
    k,
    [
      [506.7, 211.95, -0.014],
      ...line.slice(next, exit),
      [517.6, 232.4, -0.012],
      [519.2, 235.5, -0.012],
      [524.95, 230.1, -0.012],
      [526.3, 229, -0.012],
      [525.7, 225.5, -0.012],
      [520.5, 228.7, -0.008],
      [511.5, 213.4, -0.008],
      [512.6, 212.6, -0.014],
      [511.3, 211.85, -0.014],
      [509.3, 211.75, -0.014],
    ],
    pale
  )
  quilt(
    k,
    [
      [
        [519.2, 235.5, -0.012],
        [524.95, 230.1, -0.012],
        [526.3, 229, -0.012],
        [526, 226.3, -0.012],
      ],
      [
        [519.35, 235.85, -0.032],
        [525.15, 230.35, -0.032],
        [526.6, 229.1, -0.032],
        [526.3, 226.3, -0.032],
      ],
    ],
    pale
  )
  // Below the inner end of the drive, where its edges turn under the hotel
  floor(
    k,
    at(
      [
        [509, 208.2],
        [514.7, 209],
        [515.8, 210.9],
        [511.4, 213.6],
        [508.9, 212.4],
      ],
      -0.034
    ),
    pale
  )
  yield
  // Corner of Parker's Piece, below the drive and the cycle links. Tarmac fills
  // the points between the links and flags the ground by the hotel.
  floor(
    k,
    at(
      [
        [519.2, 235.6],
        ...line.slice(exit + 1, -4).map(([x, z]): Vec2 => [x, z]),
        [521.7, 240.45],
        [523.3, 243.5],
        [524.6, 242.9],
        [524.9, 242.7],
        [524.3, 241.5],
        [524.3, 230.9],
      ],
      -0.032
    ),
    tarmac
  )
  floor(
    k,
    at(
      [
        [524.3, 230.9],
        [524.3, 241.5],
        [524.9, 242.7],
        [525.57, 244.04],
        [526.5, 245.9],
        [528.6, 245.4],
        [530.4, 240.6],
        [533.5, 238.4],
        [536.2, 232.6],
        [533.9, 230.2],
        [531.1, 231.2],
        [530.1, 232],
        [525.9, 225.8],
        [526.4, 229],
      ],
      -0.032
    ),
    flags
  )
  // The dropped pavement at the crossing, then its raised back
  quilt(
    k,
    [
      [
        [521.65, 240.45, -0.03],
        [521.95, 240.98, -0.006],
        [522.53, 242.14, -0.004],
        [523.04, 243.14, -0.004],
        [523.45, 243.95, -0.022],
      ],
      [
        [522.62, 239.94, -0.03],
        [522.92, 240.47, -0.013],
        [523.5, 241.63, -0.013],
        [524.01, 242.63, -0.013],
        [524.42, 243.44, -0.022],
      ],
      [
        [522.76, 239.87, -0.034],
        [523.06, 240.4, -0.034],
        [523.64, 241.56, -0.034],
        [524.15, 242.56, -0.034],
        [524.55, 243.37, -0.034],
      ],
    ],
    flags
  )
  quilt(
    k,
    [
      [
        [524.42, 242.95, under],
        [525.1, 244.28, 0.066],
        [526.04, 246.12, 0.066],
      ],
      [
        [524.9, 242.7, -0.031],
        [525.57, 244.04, -0.031],
        [526.5, 245.9, -0.031],
      ],
    ],
    flags
  )
  lowKerb(k, arms, -1, crossed)
}

function* youngs(k: Kit) {
  // Footway of Park Terrace to the wall and the south block
  quilt(
    k,
    [
      [
        [538.3, 168.55, -0.044],
        [539.42, 167.52, 0.066],
        [569.12, 144.92, 0.066],
        [571.12, 143.16, 0.066],
      ],
      [
        [537.9, 168, -0.034],
        [539.1, 167.1, -0.018],
        [568.8, 144.5, -0.018],
        [570.7, 142.85, -0.018],
      ],
    ],
    flags
  )
  floor(
    k,
    [
      [537.9, 168, -0.034],
      [539.1, 167.1, -0.018],
      [568.8, 144.5, -0.018],
      [566.4, 144.7, -0.018],
      [563.3, 147.1, -0.018],
      [549.2, 158.4, -0.018],
      [540.7, 164.7, -0.02],
      [540.2, 164.9, -0.02],
    ],
    flags
  )
  // Pale stones lie at the foot of the south block.
  quilt(
    k,
    [
      at(
        [
          [549.45, 158.7],
          [563.35, 147.6],
          [566.7, 144.95],
        ],
        -0.008
      ),
      at(
        [
          [549.25, 158.25],
          [563.1, 147.2],
          [566.4, 144.6],
        ],
        -0.008
      ),
    ],
    'aggregate:#d8d2c4'
  )
  yield
  floor(
    k,
    at(
      [
        [545.1, 156],
        [531.2, 138.1],
        [538.8, 132.3],
        [540.5, 126.7],
        [546.6, 133.9],
        [552.1, 138.3],
        [555.3, 137.2],
        [541.7, 148.1],
        [549.2, 158.3],
        [548, 159.3],
        [540.7, 164.8],
        [538.6, 160.9],
      ],
      -0.012
    ),
    court
  )
  // The tree stands in a pale square, turned with the west range.
  terrain(k, () =>
    k.at(542.3, 0, 139, yawOf([533, 138.2], [540.5, 147.4]), () => {
      const square = (r: number): Vec2[] => [
        [-r, -r],
        [-r, r],
        [r, r],
        [r, -r],
      ]
      k.convexGround(square(1.9), -0.005, 'flags:#efe9dc')
      k.convexGround(square(0.75), 0.001, 'aggregate:#8b7a63')
    })
  )
  floor(
    k,
    at(
      [
        [555.2, 137.2],
        [552.1, 138.2],
        [558.1, 133.9],
        [558.9, 131.9],
        [568.7, 139.2],
        [570.7, 142.85],
        [568.8, 144.5],
        [566.4, 144.7],
        [563.2, 147.1],
      ],
      -0.031
    ),
    apron
  )
  yield
  for (const [name, wall, depth, height] of plan.walls) {
    const kind = name.split('-')[0]
    if (kind === 'brick') brickwork(k, wall, height, depth, true)
    else if (kind === 'gate') slats(k, wall, height)
    else if (kind === 'tablet') tablet(k, wall, height, depth)
    else
      along(k, wall, 3, (w) => {
        k.box(0, 0.12, 0, w + 0.02, 0.36, 0.24, 'portland:#ddd6c6')
        k.at(-w / 2, 0, 0, 0, () => railings(k, w, 0.3, 0.85))
      })
    yield
  }
}

function* markings(k: Kit) {
  const northbound = [...way('w3986748')].reverse() // North to south
  const tidy = (line: Vec2[]) => line.slice(1, -1)
  // Heading south, so the road lies left of the west kerb.
  terrain(k, () => {
    for (const r of [0.3, 0.46]) {
      stripe(
        k,
        tidy(west).filter(([, z]) => z < 242.9),
        -r,
        0.075,
        yellow
      )
      stripe(k, part(northbound, 4, 39.5), 2.95 - r, 0.075, yellow)
      stripe(k, tidy(janus).slice(0, -4), r, 0.075, yellow)
      const kerb = tidy(arms)
      stripe(k, part(kerb, project(kerb, [505.4, 206]), project(kerb, [505, 208.6])), r, 0.075, yellow)
      stripe(k, part(kerb, project(kerb, [507.3, 213.1]), project(kerb, [517.6, 232.4])), r, 0.075, yellow)
    }
  })
  yield
  terrain(k, () => {
    // Middle of the two-way street, then the line that parts the branches
    const middle: Vec2[] = [
      [498.9, 208.4],
      [502.5, 214.3],
      [515, 237.6],
    ]
    stripe(k, middle, 0, 0.11, white, 3, 3)
    stripe(
      k,
      [
        [477.6, 166.5],
        [482.4, 175.8],
      ],
      0,
      0.12,
      white
    )
    stripe(
      k,
      [
        [484.1, 179.3],
        [487.9, 185.9],
      ],
      0,
      0.12,
      white
    )
    stripe(
      k,
      [
        [489.6, 189.3],
        [494.6, 198.6],
        [498.9, 208.4],
      ],
      0,
      0.11,
      white,
      2,
      2
    )
    // Lane edges of the bus gate, where the northbound branch narrows
    stripe(k, part(northbound, 19, 33), -0.55, 0.1, white)
    arrow(k, 497.6, 210.6, down, 1)
    arrow(k, 486.1, 177.2, down + Math.PI, 0)
  })
  yield
  // Red surface of the bus gate, with its cycle symbols
  const lane = part(northbound, 20, 32)
  terrain(k, () => {
    strip(k, lane, -0.45, 2.4, -0.003, -0.003, 'asphalt:#d9705a')
    for (const s of [23.6, 29.4]) {
      const [a, b] = part(northbound, s, s + 0.2)
      const [x, z] = beside([a, b])(0, 1)
      // The symbol is 1 mm thick on paper but needs to clear the red coat.
      k.at(0, 0.003, 0, 0, () => cycle(k, x, z, down))
    }
  })
  yield
  crossing(k)
}

/** Signal crossing on the mapped path in front of the hotel. */
function crossing(k: Kit) {
  const [e, w] = way('w1464035151')
  const u: Vec2 = [(w[0] - e[0]) / length(e, w), (w[1] - e[1]) / length(e, w)] // East to west
  const spot = (across: number, down: number): Vec2 => [
    e[0] + u[0] * across + u[1] * down,
    e[1] + u[1] * across - u[0] * down,
  ]
  // The kerbs of the street lie 2.95 m either side of its axis.
  const axis = way('w44366388')
  const [near, far] = [-1, 1].map((side) => {
    let best = 0
    for (let s = 0; s < 10; s += 0.05) {
      const [x, z] = spot(s, 0)
      const d =
        ((x - axis[0][0]) * (axis[0][1] - axis[1][1]) + (z - axis[0][1]) * (axis[1][0] - axis[0][0])) /
        length(axis[0], axis[1])
      if (side < 0 ? d < -2.95 : d < 2.95) best = s
    }
    return best
  })
  terrain(k, () => {
    for (const side of [-1.5, 1.5])
      for (let s = near + 0.35; s < far - 0.2; s += 0.5) {
        const [x, z] = spot(s, side)
        k.box(x, 0.003, z, 0.11, 0.004, 0.11, white, 0, down)
      }
    // Traffic keeps left, so each stop line covers half of the road.
    const middle = (near + far) / 2
    stripe(k, [spot(near + 0.3, -3.5), spot(middle, -3.5)], 0, 0.2, white)
    stripe(k, [spot(middle, 3.5), spot(far - 0.3, 3.5)], 0, 0.2, white)
    // Blister slabs lie 1 cm proud of the dropped flags, behind each kerb.
    const buff = 'tactile:#d6bd8c'
    k.at(0, -0.002, 0, 0, () => {
      blisters(k, spot(near - 0.17, 1.2), spot(near - 0.17, -1.2), 0.8, buff)
      blisters(k, spot(far + 0.17, -1.2), spot(far + 0.17, 1.2), 0.8, buff)
    })
  })
}

function* furniture(k: Kit) {
  lamps.forEach((side, i) => side.forEach((p) => lamp(k, p, i ? toWest : toEast)))
  for (const p of terrace) lamp(k, p, yawOf([549.3, 158.3], [563.2, 147.2]), 6, 'metal:#9ba0a3')
  yield
  terrain(k, () => {
    signals.forEach((group, i) => group.forEach(([x, z]) => signal(k, x, z, i ? down : down + Math.PI)))
    for (const [x, z] of islands)
      k.at(x, 0, z, down, () => {
        k.box(0, 0.02, 0, 0.9, 0.14, 2.3, granite)
        for (const s of [-1, 1]) k.cyl(0, 0.02, s * 1.05, 0.45, 0.45, 0.14, granite, 14)
        k.box(0, 0.092, 0, 0.62, 0.012, 2.4, 'matte:#8f8b83')
        k.at(0, 0.08, 0, 0, () => bollard(k, 0, 0.7, 0))
      })
  })
  phoneBox(k, phone, toWest)
  for (const p of bins) bin(k, p, down)
  yield
  disc(k, posts[0], down, 'enamel:#c1262c', noEntry)
  disc(k, posts[1], down, 'enamel:#1d58a6', busAndCycle, 'Bus lane', 2.7)
  // Parking plate on the lamp by the church
  terrain(k, () =>
    k.at(lamps[0][0][0], 0, lamps[0][0][1], toEast, () =>
      k.sign(0, 2.35, 0.075, 0.32, 0.42, 'P', '#1d4f93', '#f4f2ea', 0, {
        font: 'Arial,sans-serif',
        height: 0.7,
      })
    )
  )
  const paint = ['#3b4a52', '#7a3a33', '#4d5a45']
  for (const [i, [[x, z], n]] of racks.entries()) {
    terrain(k, () =>
      k.at(x, 0, z, toWest, () => {
        for (let j = 0; j < n; j++) cycleStand(k, j - (n - 1) / 2, 0)
        const bikes = i ? [0.5] : [-2.5, 0.5]
        bikes.forEach((u, j) => k.at(u + 0.2, 0, 0, j ? Math.PI : 0, () => bicycle(k, paint[i * 2 + j], false)))
      })
    )
    yield
  }
}

const place: Place = {
  *paint(k) {
    road(k)
    yield
    yield* westSide(k)
    yield
    yield* eastSide(k)
    yield
    yield* hotelSide(k)
    yield
    yield* youngs(k)
    yield* markings(k)
    yield
    yield* furniture(k)
  },
}
export default place
