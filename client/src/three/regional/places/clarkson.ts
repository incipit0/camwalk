import type { Feature, Vec2 } from '../../../geo'
import { rigid, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { finish, path } from '../adamsRoadParts'
import type { Place } from '../placePainters'
import { boardFence, gardenWall, glazed, hedge, pave, sheet, shrub, walls, type P3 } from '../placeParts'
import plan, { annexe, screen } from './plans/clarkson'

// Clarkson Close, Cockcroft Place and the school grounds between Clarkson Road, Grange Road and the Old
// Field of Trinity College: hedges, drives, terraces and the house of 1958 at the corner of the close.
//
// Seen: the hedge, the grass and the trees along Clarkson Road, 2012, 2022 and 2026:
//   https://www.geograph.org.uk/photo/2851735 https://www.geograph.org.uk/photo/7058818
//   https://www.geograph.org.uk/photo/8297971
//   The lawns, fences and paths of Cockcroft Place, about 2025: https://www.rightmove.co.uk/properties/174693254
//   3 Clarkson Road by Trevor Dannatt, 1958, listed grade II, October 2021 and undated:
//   https://commons.wikimedia.org/wiki/File:3_Clarkson_Road,_Cambridge.jpg
//   https://www.modernism-in-metroland.co.uk/clarkson-road.html
//   https://britishlistedbuildings.co.uk/101390957-3-clarkson-road-cambridge-newnham-ward
// Measured: trees, tall hedges and the outbuildings, height survey of 11 December 2019.
// Estimates: heights and gaps of the other hedges, every drive, the shrubs, the chimney and the garden
// sides of the house of 1958, which the photographs do not show.
const gravel = 'aggregate:#c2ad8a',
  tarmac = 'asphalt:#a9a6a0',
  flags = 'flags:#cbc4b5',
  under = -0.034
const boards = finish('plank:#8d877e'),
  brown = finish('plank:#77604f'),
  blocks = finish('painted:#414957'),
  white = finish('painted:#e4e1d8'),
  lead = 'matte:#6d7072',
  dark = '#3a3430',
  pale = '#d9d3c6'

const drives: [finish: string, outline: Vec2[]][] = [
  // 3 Clarkson Road
  [
    gravel,
    [
      [-902.8, -547.7],
      [-897.2, -546.6],
      [-898.3, -538],
      [-901.6, -532.4],
      [-912.4, -533.9],
      [-921, -532.6],
      [-921.6, -536.2],
      [-914, -536.8],
      [-909.2, -537.9],
      [-906, -539.8],
      [-904.1, -542.6],
      [-903.2, -546],
    ],
  ],
  // West side of the close
  [
    tarmac,
    [
      [-937, -522.2],
      [-937.8, -517.8],
      [-951.7, -515.4],
      [-950.9, -520.4],
    ],
  ],
  [
    gravel,
    [
      [-939.7, -507.4],
      [-940.7, -501.6],
      [-953.1, -499.4],
      [-951.8, -505.8],
    ],
  ],
  // Forecourt of the new house at the end
  [
    gravel,
    [
      [-936.6, -486.4],
      [-940.4, -488],
      [-944, -488.8],
      [-954, -487.4],
      [-956.1, -480],
      [-957.4, -473.9],
      [-953.6, -472.9],
      [-952, -478.4],
      [-945.8, -476.8],
    ],
  ],
  [
    gravel,
    [
      [-929, -483.8],
      [-923, -482.5],
      [-923.5, -471.1],
      [-929, -471.9],
    ],
  ],
  [
    gravel,
    [
      [-913.3, -480.5],
      [-909.9, -479.7],
      [-909.4, -469.5],
      [-912.8, -470],
    ],
  ],
  // Along the flats beside the cars
  [
    tarmac,
    [
      [-896, -448.5],
      [-894, -478.5],
      [-889.7, -478.6],
      [-891, -448.5],
    ],
  ],
  [
    tarmac,
    [
      [-893.4, -486.4],
      [-892.8, -496.6],
      [-886.8, -496.8],
      [-887.4, -486.6],
    ],
  ],
]
const paths: [line: Vec2[], wide: number][] = [
  // Doors of the stairs to the path across the lawn
  [
    [
      [-876, -497.3],
      [-872.4, -497.1],
    ],
    1.7,
  ],
  [
    [
      [-879.2, -473.3],
      [-875.2, -473.1],
    ],
    1.7,
  ],
  [
    [
      [-880.2, -455.7],
      [-876.9, -455.6],
    ],
    1.7,
  ],
  [
    [
      [-881.6, -439.6],
      [-881.5, -441.2],
    ],
    1.7,
  ],
  [
    [
      [-893.9, -436.8],
      [-894.2, -441.7],
    ],
    1.7,
  ],
  [
    [
      [-809.7, -475.7],
      [-811.3, -475.8],
    ],
    1.7,
  ],
  [
    [
      [-809.8, -459.7],
      [-813.3, -459.9],
    ],
    1.7,
  ],
  // Byron House
  [
    [
      [-798.8, -445.6],
      [-801.6, -434.4],
      [-811.5, -432.6],
    ],
    1.8,
  ],
  [
    [
      [-817.8, -446.1],
      [-818.1, -448.5],
    ],
    2,
  ],
]

/** The house of 1958: boards over painted blocks, under a flat roof. */
function house(k: Kit, site: Feature) {
  const split = 2.5,
    top = 5.75,
    back = -0.22
  walls(k, site, top, ({ w }, base, i) => {
    k.box(0, (base + split) / 2, back - 0.1, w - 0.44, split - base, 0.2, blocks)
    k.box(0, (split + top) / 2, -0.1, w, top - split, 0.2, i ? boards : brown)
    k.box(0, top + 0.04, -0.08, w + 0.08, 0.1, 0.28, lead)
    // Joints of the boards
    const n = Math.round(w / 0.42)
    for (let j = 1; j < n; j++) {
      const x = (j / n - 0.5) * w
      sheet(
        k,
        [
          [x - 0.012, split, 0.006],
          [x + 0.012, split, 0.006],
          [x + 0.012, top, 0.006],
          [x - 0.012, top, 0.006],
        ],
        '#5f5b55'
      )
    }
    const at = (t: number) => (t - 0.5) * w
    const low = (paint: () => void) => k.at(0, 0, back, 0, paint)
    const plain = { frame: pale, sill: '' }
    if (i === 1) {
      // Entrance front, from its east end
      low(() => {
        glazed(k, at(0.085), 0.85, 0.55, 1.35, { ...plain, lights: 1 })
        k.box(at(0.4), 1.12, 0.03, 1.15, 2.3, 0.08, dark)
        for (let y = 0.2; y < 2.2; y += 0.2) k.box(at(0.4), y, 0.08, 1.05, 0.05, 0.04, '#5a524b')
        glazed(k, at(0.49), 1.05, 0.3, 1.1, { frame: dark, sill: '', lights: 1 })
      })
      glazed(k, at(0.285), split + 0.42, 0.22, 2.15, { frame: dark, sill: '', lights: 1 })
      glazed(k, at(0.46), split + 1.55, 1.5, 0.8, { frame: dark, sill: '', lights: 1, transom: 0.5 })
      glazed(k, at(0.885), split + 0.5, 2.96, 0.9, { frame: dark, sill: '', lights: 2 })
    } else if (i === 0) {
      for (const t of [0.44, 0.73])
        glazed(k, at(t), split + 0.2, 0.85, 2.45, { ...plain, lights: 1, transom: 0.2 })
    } else if (i === 2) {
      // The strip runs on round the corner
      glazed(k, at(0.13), split + 0.5, 2, 0.9, { frame: dark, sill: '', lights: 1 })
      low(() => glazed(k, at(0.6), 0.15, 3, 2.15, { ...plain, lights: 3 }))
    } else {
      low(() => {
        glazed(k, at(0.3), 0.15, 5, 2.15, { ...plain, lights: 5 })
        glazed(k, at(0.78), 0.85, 2.4, 1.4, { ...plain, lights: 3 })
      })
      for (const t of [0.17, 0.5, 0.83]) glazed(k, at(t), split + 0.7, 2.6, 1.6, { ...plain, lights: 3 })
    }
  })
  const flat = (ring: Vec2[], y: number): P3[] => ring.map(([x, z]) => [x, y, z])
  sheet(k, flat(site.points, top + 0.03), lead)
  // The upper floor oversails the blocks
  sheet(k, flat([...site.points].reverse(), split), boards)
  k.box(-917.2, top + 1.05, -526.5, 0.8, 2.2, 0.8, white, 0, 0.17)
  // Sides of the blocks, from the east round to the south, which another building covers
  const covered: Record<string, number[]> = {
    link: [2, 3],
    'link-south': [0],
    'annexe-north': [3],
    'annexe-south': [1],
  }
  for (const [name, ring, high] of annexe)
    walls(
      k,
      site,
      high,
      ({ w }, base, i) => {
        if (covered[name]?.includes(i)) return
        k.box(0, high - 0.14, 0.02, w + 0.06, 0.32, 0.12, lead)
        if (name.startsWith('annexe')) {
          k.box(0, (base + high - 0.3) / 2, -0.06, w, high - 0.3 - base, 0.12, boards)
          // Towards the garden
          if (i === 2 && name !== 'annexe-north')
            glazed(k, 0, 0.15, 3.2, 2.1, { frame: pale, sill: '', lights: 4 })
          return
        }
        k.box(0, (base + 0.12) / 2, -0.05, w, 0.12 - base, 0.1, blocks)
        glazed(k, 0, 0.12, w - 0.1, high - 0.42, {
          frame: pale,
          sill: '',
          lights: Math.max(2, Math.round(w / 0.85)),
        })
      },
      ring
    )
  for (const [, ring, high] of annexe) sheet(k, flat(ring, high), lead)
}

const greens = ['#5d7f45', '#6d8a4a', '#4f7140']
const straw = ['#c6b768', '#d0c37c', '#b3a75c']
/** Evergreens along the foot of a wall, or pale grasses. */
const beds: [from: Vec2, to: Vec2, n: number, size?: number, tints?: string[]][] = [
  [[-876.2, -487], [-876, -490], 3],
  [[-879.8, -463.6], [-879.6, -466.4], 3],
  [[-880, -478], [-879.6, -476], 2],
  [[-868.8, -534], [-862.4, -533.8], 5],
  [[-845.4, -487], [-842, -486.4], 3],
  [[-796, -468], [-795, -477], 6],
  [[-801, -511], [-800.2, -523], 7],
  [[-845.6, -451.6], [-822, -448.4], 11],
  [[-874.5, -491.6], [-874.2, -495.1], 4],
  [[-877.6, -467.8], [-877.4, -471], 4],
  [[-878.5, -451.2], [-878.5, -453.8], 3],
  // Beside the door and the drive of 3 Clarkson Road
  [[-916.6, -532.4], [-920.6, -533], 3, 1.25],
  [[-896.9, -542.4], [-897.4, -538.2], 5, 0.65, straw],
  [[-898.4, -536], [-900.4, -532.6], 4, 0.65, straw],
]

const place: Place = {
  homes: { w113148068: house },
  *paint(k) {
    for (const [tint, outline] of drives) {
      pave(k, outline, under, tint)
      yield
    }
    // Two mapped ribbons end here at an angle. This squares off the tarmac before the gravel.
    pave(
      k,
      [
        [-937.4, -487.7],
        [-943.2, -488.7],
        [-943.6, -486.6],
        [-937.8, -485.6],
      ],
      under + 0.004,
      tarmac
    )
    path(
      k,
      [
        [-939.4, -489.1],
        [-950, -491.6],
        [-963.6, -494.2],
        [-972.6, -491],
        [-974.2, -483.6],
      ],
      2.8,
      under,
      gravel
    )
    yield
    for (const [line, wide] of paths) path(k, line, wide, under, flags)
    yield
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'fence') boardFence(k, line, height, '#87725a')
      else if (kind === 'white') gardenWall(k, line, height, white, white, depth)
      else hedge(k, line, height, depth, kind === 'beech' ? '#7f8f4a' : '#6a9150')
      yield
    }
    // House number, and the low block in front of the door
    const [a, b] = screen[1]
    rigid(k, k.ground(...b), () =>
      k.at(b[0], 0, b[1], yawOf(a, b), () => {
        k.sign(-0.35, 0.82, 0.125, 0.22, 0.32, '3', 'transparent', '#26282a')
        k.box(0.2, 0.16, 0.9, 2.6, 0.4, 0.35, white)
      })
    )
    yield
    for (const [[x, z], [X, Z], n, size = 0.62, tints = greens] of beds) {
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1)
        shrub(k, x + (X - x) * t, z + (Z - z) * t, size + ((i * 5) % 4) * 0.12, tints[i % 3])
      }
      yield
    }
  },
}
export default place
