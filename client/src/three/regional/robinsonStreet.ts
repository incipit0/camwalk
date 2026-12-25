import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import type { P3 } from './placeParts'
import {
  at,
  back,
  block,
  box,
  brick,
  dark,
  deck,
  end,
  face,
  felt,
  foot,
  front,
  grid,
  hung,
  lattice,
  lead,
  pale,
  pane,
  paver,
  rib,
  runs,
  shade,
  slope,
  tile,
  tiles,
  timber,
  upper,
  upright,
  whole,
} from './robinsonParts'
import { hole, level, pierced, quad } from './wychfieldParts'

// The outer ranges of Robinson College on Herschel Road and Grange Road, and
// the courts behind them. Plans, sections and photographs in the Architects'
// Journal of 5 August 1981, the list entry of 10 November 2022 and the
// college's aerial view agree on the parts. Heights and outlines above the
// ground come from the lidar survey of December 2019. Windows are placed by eye.

const corner: Vec2 = [-840.9, -44.7]
/** The library, the gate and the tower face the corner of the two roads. */
export const library = runs([corner, [-818.4, -63]])[0]
const west: Vec2 = [-849.6, -46.74]
const facet = runs([west, corner])[0]
const flats = runs([[-914.83, -61.18], [-869.5, -51.4], west])
const chapel = runs([
  [-818.9, -63.5],
  [-816.15, -108.3],
])[0]
const offices = runs([
  [-815.1, -121],
  [-812.35, -154.2],
])[0]
const highStreet = runs([
  [-812.2, -161.8],
  [-811.7, -187.3],
  [-823.5, -203.5],
  [-831, -205.3],
])
/** The gate opens between these distances along the front of the library. */
export const gate: Vec2 = [17.4, 22.4]
const depth = 11.6,
  head = 6.3

/** The great windows of the library step up to the middle, one square column at a time. */
function pyramid(k: Kit, x: number, y: number, tops: number[], size: number, out: number) {
  const bar = 0.08,
    glass = 'glass:#3c4c57'
  const l = (i: number) => x + i * size
  k.at(0, 0, out, 0, () => {
    tops.forEach((Y, i) => {
      quad(k, l(i), l(i + 1), y, Y, 0, glass)
      for (const t of [0, 0.5]) quad(k, l(i + t) - bar / 2, l(i + t) + bar / 2, y, Y, 0.05, pale)
    })
    quad(k, l(tops.length) - bar / 2, l(tops.length) + bar / 2, y, tops[tops.length - 1], 0.05, pale)
    const highest = Math.max(...tops)
    for (let Y = y; Y < highest - 0.1; Y += size * 0.8) {
      const first = tops.findIndex((t) => t > Y),
        last = tops.length - [...tops].reverse().findIndex((t) => t > Y)
      quad(k, l(first), l(last), Y - bar / 2, Y + bar / 2, 0.055, pale)
    }
  })
  tops.forEach((Y, i) => k.box(l(i + 0.5), Y + 0.06, out / 2 + 0.05, size + 0.1, 0.14, out + 0.14, pale))
  // The bay returns to the wall at each step.
  const sides: [number, number, number][] = []
  tops.forEach((Y, i) => {
    const before = tops[i - 1] ?? y,
      after = tops[i + 1] ?? y
    if (Y > before) sides.push([l(i), before, Y])
    if (Y > after) sides.push([l(i + 1), after, Y])
  })
  for (const [X, low, high] of sides)
    k.at(X, 0, out / 2, X < x + (tops.length * size) / 2 ? -Math.PI / 2 : Math.PI / 2, () =>
      quad(k, -out / 2, out / 2, low, high, 0, glass)
    )
}

function paintLibrary(k: Kit) {
  const [g, G] = gate,
    middle = 9.75
  front(k, library, 0, [0, G], () => {
    quad(k, 0, g, foot, 8.9, 0, brick)
    quad(k, g, G, foot, deck, 0, brick)
    pierced(
      k,
      [0, G],
      [8.9, 12],
      [3.3, middle, 16.2].map((x) => hole(x, 2, 9.4, 2.61, 0.75)),
      brick
    )
    for (const x of [3.3, middle, 16.2]) {
      grid(k, x - 1, 9.4, [4, 5], 0.5, { z: -0.7, tint: 'glass:#8c989b', bars: pale, tall: 0.52 })
      k.box(x, 9.36, -0.3, 2.1, 0.1, 0.9, pale)
    }
    // A balcony over the arch, with a low brick front.
    pierced(k, [g, G], [head, 8.9], [{ l: g + 0.7, r: G - 0.7, y: 7.1, Y: 8.7, deep: 1.1 }], brick)
    grid(k, g + 0.7, 7.1, [4, 1], (G - g - 1.4) / 4, { z: -1.08, tall: 1.6 })
    pyramid(k, middle - 5.15, 0.2, [2.3, 3.9, 5.5, 7.1, 8.5, 8.5, 7.1, 5.5, 3.9, 2.3], 1.03, 0.85)
    grid(k, 1.2, 1.4, [2, 2], 0.6)
  })
  // Three triangular bays stand on the side towards Herschel Road.
  front(k, facet, 0, [0, facet.length], (w) => {
    quad(k, 0, w, foot, 12, 0, brick)
    for (const x of [1.7, 4.45, 7.2]) {
      const r = 0.95,
        s = r * Math.SQRT2
      for (const t of [-1, 1])
        k.at(x + (t * r) / 2, 0, r / 2, (t * Math.PI) / 4, () => {
          quad(k, -s / 2, s / 2, foot, 0.7, 0, brick)
          grid(k, -s / 2, 0.7, [3, 13], s / 3, { z: 0, bars: pale, bar: 0.05, tall: 0.58 })
        })
      for (const y of [8.24, 8.34]) k.tri([x - r, y, 0], [x, y, r], [x + r, y, 0], pale)
      grid(k, x - 0.5, 9.6, [2, 2], 0.5)
    }
  })
  const a = at(library, G, 0),
    b = at(library, G, depth),
    c: Vec2 = [-847.4, -54.6]
  face(k, c, west, (w) => quad(k, 0, w, deck, 12, 0, brick))
  back(k, library, depth, [-0.4, G], (w) => {
    const [l, r] = [w - 0.4 - g - (G - g), w - 0.4 - g]
    quad(k, r, w, deck, 12, 0, brick)
    quad(k, l, r, head, 12, 0, brick)
    pyramid(k, r - middle - 3.6 + g, deck, [4.6, 5.9, 7.2, 8.4, 8.4, 7.2, 5.9, 4.6], 0.92, 0.7)
    grid(k, r - middle + g - 1.5, 9.5, [4, 3], 0.75, { bars: pale })
  })
  const p = ([x, z]: Vec2, y: number): P3 => [x, y, z]
  const ridge = [p(at(library, 3.6, 5.8), 15), p(at(library, 19.4, 5.8), 15)]
  const eave = [west, corner, a, b, c].map((q) => p(q, 12))
  tiles(k, [eave[1], eave[2], ridge[1], ridge[0]])
  tiles(k, [eave[2], eave[3], ridge[1]])
  tiles(k, [eave[3], eave[4], ridge[0], ridge[1]])
  tiles(k, [eave[4], eave[0], ridge[0]])
  tiles(k, [eave[0], eave[1], ridge[0]])
  // A small terrace is cut out of the roof below the ridge.
  const cut = (u: number, v: number) => p(at(library, u, v), 12.06 + (v * 3) / 5.8)
  tiles(
    k,
    [cut(middle - 1.7, 1.5), cut(middle + 1.7, 1.5), cut(middle + 2.8, 3.8), cut(middle - 2.8, 3.8)],
    dark
  )
  k.rod(...ridge[0], ...ridge[1], 0.12, tile, 5)
  block(
    k,
    [
      [-851.6, -55.6],
      [-851.2, -53.2],
      [-848.6, -52.2],
      [-846.2, -53.2],
      [-845.9, -55.8],
      [-847.6, -57],
    ],
    deck,
    16.6
  )
}

function paintGate(k: Kit) {
  const [g, G] = gate
  const passage = box(library, gate, [0, depth])
  level(k, passage, deck, paver)
  level(k, passage, head, 'matte:#6f4a33', true)
  // The library looks into the passage from the left. The porters' lodge is a timber cabin on the right.
  face(k, at(library, g, 0), at(library, g, depth), (w) => {
    quad(k, 0, w, deck, head, 0, brick)
    grid(k, 1, 3.4, [5, 4], 0.6, { bars: timber })
  })
  face(k, at(library, G, depth), at(library, G, 0), (w) => {
    quad(k, 0, w, deck, head, 0, timber)
    grid(k, 0.8, 3.7, [13, 3], 0.6, { bars: timber, tint: 'glass:#8f8468', tall: 0.8 })
    for (let x = 0.8; x < 8.7; x += 0.6) quad(k, x + 0.08, x + 0.52, deck + 0.2, 3.5, 0.03, 'matte:#744a30')
  })
  front(k, library, 0.3, gate, (w) => {
    // The lattice hangs from the head of the arch like a portcullis and steps down at one side.
    const s = w / 10
    lattice(k, 0, head - 2 * s, [10, 2], s, 0)
    lattice(k, 0, head - 4 * s, [2, 2], s, 0)
  })
  // The tower over the lodge.
  const tower = [at(library, G, 0), at(library, 28.9, 0), at(library, 28.4, 6.6), at(library, G, 6.6)]
  tower.forEach((a, i) =>
    face(k, a, tower[(i + 1) % 4], (w) => {
      if (i) return quad(k, 0, w, foot, 16.5, 0, brick)
      const deep = 0.9
      pierced(
        k,
        [0, w],
        [foot, 16.5],
        [hole(1.35, 1.35, 13.3, 1.35, deep), hole(1.35, 1.35, 10.2, 1.35, deep)],
        brick
      )
      for (const y of [13.3, 10.2]) quad(k, 0.675, 2.025, y, y + 1.35, -deep, dark)
      grid(k, 0.45, 7.2, [1, 3], 0.6)
      grid(k, 0.45, 3.5, [1, 4], 0.6)
    })
  )
  level(k, tower, 16.1, felt)
  block(k, box(library, [25.3, 28.95], [-0.12, 1.7]), 12, 17.9)
  const [x, z] = at(library, 25.8, 3.4)
  k.cyl(x, 18.6, z, 0.04, 0.05, 5, 'metal:#d8dad8', 6)
}

/** The west wall of the chapel swells into Front Court. North to south. */
const swell: Vec2[] = [
  [-825.05, -88.6],
  [-827.4, -84.4],
  [-829, -81.2],
  [-829.7, -78.9],
  [-829.8, -76.7],
  [-828.6, -73.9],
  [-826.35, -71.6],
]
function paintChapel(k: Kit) {
  const { length } = chapel,
    inner = 7.4,
    step = 32,
    narrow = 4.9
  const roof = (v: number): Vec2 => [v, 10 + v * 0.42]
  front(k, chapel, 0, [0, length], (w) => {
    quad(k, 0, w, foot, 10, 0, brick)
    k.box(w / 2, 9.86, 0.22, w, 0.14, 0.16, 'metal:#5b4a42')
    // The glazed gallery of the chapel hangs from the wall, after the 'hen run' of Glasgow School of Art.
    const [l, r, out] = [12, 30, 1]
    k.at(0, 0, out, 0, () => {
      quad(k, l, r, 4.2, 5.1, 0, brick)
      grid(k, l, 5.1, [24, 2], 0.75, { tint: 'glass:#566066', bars: timber, tall: 1.05 })
    })
    for (const x of [l, r])
      k.at(x, 0, out / 2, x === l ? -Math.PI / 2 : Math.PI / 2, () =>
        quad(k, -out / 2, out / 2, 4.2, 7.6, 0, brick)
      )
    k.box((l + r) / 2, 7.75, 0.55, r - l + 0.3, 0.12, 1.4, lead, 0.42)
    k.tri([l, 4.2, 0], [r, 4.2, 0], [r, 4.2, out], shade)
    k.tri([l, 4.2, 0], [r, 4.2, out], [l, 4.2, out], shade)
    for (let x = l + 1.5; x < r; x += 3) k.box(x, 3.95, 0.45, 0.32, 0.5, 0.9, brick)
    // Doors to the bicycle store and timber lattices of several heights.
    for (const [x, y, cols, rows] of [
      [4.2, 0.1, 4, 4],
      [9.6, 0.1, 3, 7],
      [14.6, 0.1, 5, 4],
      [21.6, 0.1, 5, 4],
      [28.2, 0.1, 3, 4],
      [33.4, 0.1, 4, 8],
      [39.4, 0.1, 4, 4],
    ]) {
      quad(k, x, x + cols * 0.55, foot, y + Math.min(rows, 4) * 0.55, 0.03, dark)
      lattice(k, x, y, [cols, rows], 0.55)
    }
    for (const x of [32.6, 36.8, 41.4]) {
      grid(k, x, 7.4, [3, 1], 0.7)
      if (x > 35) grid(k, x, 3.4, [2, 2], 0.7)
    }
    grid(k, 5.4, 7.3, [2, 2], 0.7)
  })
  slope(k, chapel, [2, step], roof(-0.35), roof(inner))
  slope(k, chapel, [step, length], roof(-0.35), roof(narrow))
  back(k, chapel, inner, [2, 8.4], (w) => quad(k, 0, w, deck, roof(inner)[1], 0, brick))
  back(k, chapel, inner, [25.4, step], (w) => {
    quad(k, 0, w, deck, roof(inner)[1], 0, brick)
    // The bronze doors stand in stepped jambs.
    for (let i = 0; i < 4; i++)
      quad(k, 1.2 + i * 0.25, 5.2 - i * 0.25, deck, 6.6 - i * 0.25, 0.32 - i * 0.08, i % 2 ? brick : shade)
    quad(k, 2.2, 4.2, deck, 5.6, 0.33, 'metal:#75603d')
  })
  back(k, chapel, narrow, [step, length], (w) => {
    quad(k, 0, w, deck, roof(narrow)[1], 0, brick)
    for (const x of [1.2, 5, 8.8]) grid(k, x, 7, [3, 2], 0.7)
  })
  end(k, chapel, step, [[narrow, deck], roof(narrow), roof(inner), [inner, deck]], true)
  end(k, chapel, length, [[0, foot], roof(0), roof(narrow), [narrow, foot]], true)
  // The window by John Piper climbs in steps from the middle to both sides.
  const sills = [NaN, 9.7, 8.7, 6.6, 4.8, 3.4, 3.4, 4.2, 5.1, 6.3, 7.5, 8.9, NaN].map((y) => y + deck)
  const glass = [
    'glass:#28304c',
    'glass:#3d3357',
    'glass:#2b3f58',
    'glass:#47406a',
    'glass:#6d6a48',
    'glass:#3a4f5c',
  ]
  const eave = roof(inner)[1],
    lengths = swell.slice(1).map((p, i) => Math.hypot(p[0] - swell[i][0], p[1] - swell[i][1])),
    total = lengths.reduce((a, b) => a + b)
  const along = (t: number): Vec2 => {
    let left = t * total,
      i = 0
    while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++]
    const s = left / lengths[i]
    return [
      swell[i][0] + (swell[i + 1][0] - swell[i][0]) * s,
      swell[i][1] + (swell[i + 1][1] - swell[i][1]) * s,
    ]
  }
  sills.forEach((sill, i) =>
    face(k, along(i / sills.length), along((i + 1) / sills.length), (w) => {
      const y = Number.isNaN(sill) ? eave : Math.min(sill, eave - 0.4)
      quad(k, 0, w, deck, y, 0, brick)
      if (y === eave) return
      const rows = Math.max(1, Math.round((eave - y) / 0.95)),
        tall = (eave - y) / rows
      for (let j = 0; j < rows; j++)
        quad(k, 0, w, y + j * tall, y + (j + 1) * tall, -0.05, glass[(i * 5 + j * 3) % 6])
      for (const x of [0, w]) quad(k, x - 0.05, x + 0.05, y, eave, 0.04, pale)
      for (let j = 0; j <= rows; j++) quad(k, 0, w, y + j * tall - 0.04, y + j * tall + 0.04, 0.04, pale)
      k.box(w / 2, y - 0.05, 0.06, w + 0.08, 0.12, 0.26, pale)
      // The disc of the Light of the World spans two columns.
      if (i !== 8 && i !== 9) return
      const x = i === 8 ? w : 0,
        half = i === 8 ? -1 : 1
      const arc = Array.from(
        { length: 9 },
        (_, j): Vec2 => [
          x + half * 1.15 * Math.sin((j * Math.PI) / 8),
          10.9 - 1.15 * Math.cos((j * Math.PI) / 8),
        ]
      )
      k.at(0, 0, -0.03, 0, () => upright(k, arc, 'glass:#b9a04a'))
    })
  )
  level(k, swell, eave, lead)
}

function paintOffices(k: Kit) {
  const { length } = offices,
    out = -2.5,
    inner = 3,
    walk = 5.4
  // The raised court is open to the road between the two blocks.
  face(k, at(chapel, chapel.length, 0), at(offices, 0, 0), (w) => {
    quad(k, 0, w, foot, deck + 1, 0, brick)
    k.box(w / 2, deck + 1.05, -0.05, w, 0.12, 0.34, shade)
    for (let i = 0; i < 4; i++) {
      quad(k, 0.7 + i * 3, 3.1 + i * 3, foot, 2, 0.03, dark)
      lattice(k, 0.7 + i * 3, 0, [4, 3], 0.6)
    }
  })
  front(k, offices, 0, [0, length], (w) => {
    quad(k, 0, w, foot, 5.95, 0, brick)
    for (let i = 0; i < 7; i++) {
      const x = 3.6 + i * 3.6
      quad(k, x, x + 3, foot, 2.3, 0.03, dark)
      lattice(k, x, 0, [5, 4], 0.6)
    }
    // One long oriel lights the offices over seven bays.
    k.at(0, 0, 0.75, 0, () => grid(k, 3.6, 3.3, [28, 2], 0.9, { bars: timber, tall: 1.1 }))
    for (const y of [3.15, 5.6]) k.box(16.2, y, 0.42, 25.5, 0.3, 0.84, timber)
    for (const x of [3.6, 28.8])
      k.at(x, 0, 0.375, x < 9 ? -Math.PI / 2 : Math.PI / 2, () => quad(k, -0.375, 0.375, 3.2, 5.6, 0, pane))
  })
  front(k, offices, out, [0, length], (w) => {
    quad(k, 0, w, 5.95, 8.7, 0, brick)
    for (let i = 0; i < 8; i++) {
      grid(k, 1.1 + i * 4.1, 6.9, i % 3 === 1 ? [2, 1] : [3, 1], 0.75)
      if (i % 3 === 2) lattice(k, 0.8 + i * 4.1, 6.4, [5, 3], 0.6, 0.3)
    }
  })
  level(k, box(offices, [0, length], [out, 0]), 5.95, 'matte:#8f7a68', true)
  slope(k, offices, [-0.2, length], [out - 0.3, 8.55], [inner, 10.9])
  back(k, offices, inner, [0, length], (w) => {
    quad(k, 0, w, upper, 10.9, 0, hung)
    for (let i = 0; i < 8; i++) grid(k, 1.2 + i * 4, 6.4, [2, 2], 0.8)
  })
  level(k, box(offices, [0, length], [inner, walk]), upper, paver)
  back(k, offices, walk, [0, length], (w) => {
    quad(k, 0, w, deck, upper + 0.95, 0, brick)
    for (let i = 0; i < 9; i++) grid(k, 1 + i * 3.5, 3.6, [2, 2], 0.75)
  })
  const section: Vec2[] = [
    [0, foot],
    [0, 5.95],
    [out, 5.95],
    [out, 8.7],
    [inner, 10.9],
    [inner, upper],
    [walk, upper],
    [walk, foot],
  ]
  end(k, offices, 0, section, false)
  // The corner tower rises to High Court, over the place where the Bin Brook runs through.
  const tower: Vec2[] = [
    [-816.8, -154.1],
    [-810.9, -154.1],
    [-810.6, -162],
    [-816.6, -162],
  ]
  block(k, tower, 5.6, 14)
  level(k, tower, 5.6, 'matte:#8f7a68', true)
  face(k, tower[1], tower[2], () => {
    pierced(k, [0.8, 7], [6.6, 13], [hole(2.6, 2.4, 9.7, 2.3, 1), hole(5.4, 1.4, 6.8, 1.4, 0.2)], brick)
    grid(k, 1.4, 9.7, [3, 2], 0.8, { z: -0.97, tall: 1.15 })
    grid(k, 4.7, 6.8, [2, 2], 0.7, { z: -0.17 })
  })
  const wall: Vec2[] = [at(offices, length, 0), at(highStreet[0], 0, 0)]
  face(k, wall[0], wall[1], (w) => {
    quad(k, 0, w, 2.4, 5.6, -0.02, brick)
    quad(k, 0, w, foot, 2.4, -0.4, dark)
    quad(k, w - 0.6, w, foot, 2.4, 0, brick)
    grid(k, 1, 3.2, [7, 2], 0.8)
  })
}

function paintHighCourt(k: Kit) {
  const out = -1.6,
    inner = 3.9,
    low = 11.3,
    high = 13.5
  highStreet.forEach((r, i) => {
    const reach = (v: number): Vec2 => {
      const [a, b] = whole(r, v)
      return [a, i === 2 ? r.length : b]
    }
    front(k, r, 0, reach(0), (w) => {
      quad(k, 0, w, foot, 6.35, 0, brick)
      if (i < 2) for (let x = 1.2; x < w - 1.8; x += 2.3) grid(k, x, 3.4, [2, 1], 0.75, { tall: 1.05 })
      else {
        // Vans reach the service yard through tall gates on Adams Road.
        quad(k, 1, 6.5, foot, 5, 0.03, dark)
        lattice(k, 1, -0.4, [10, 10], 0.54, 0.1, 'metal:#5d625f')
      }
    })
    front(k, r, out, reach(out), (w) => {
      quad(k, 0, w, 6.35, low, 0, brick)
      const n = Math.max(1, Math.round(w / 4.2)),
        bay = w / n
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5) * bay
        if (i === 1 && j < 2) {
          // Two balconies are cut into the north-east corner.
          quad(k, x - 1.5, x + 1.5, 9.4, low - 0.2, 0.02, dark)
          k.box(x, 9.4, 0.05, 3.1, 0.14, 0.16, shade)
        } else grid(k, x - 0.7, 9.2, [2, 2], 0.7)
        grid(k, x - (j % 2 ? 1.05 : 0.7), 6.9, [j % 2 ? 3 : 2, 1], 0.7)
      }
    })
    const [a, b] = [reach(out), reach(0)]
    level(k, [at(r, a[0], out), at(r, a[1], out), at(r, b[1], 0), at(r, b[0], 0)], 6.35, 'matte:#8f7a68', true)
    const [c, d] = [reach(out - 0.3), reach(inner)]
    const p = (u: number, v: number, y: number): P3 => {
      const [x, z] = at(r, u, v)
      return [x, y, z]
    }
    tiles(k, [
      p(c[0], out - 0.3, low - 0.1),
      p(c[1], out - 0.3, low - 0.1),
      p(d[1], inner, high),
      p(d[0], inner, high),
    ])
    back(k, r, inner, d, (w) => {
      quad(k, 0, w, upper, high, 0, i === 1 ? hung : brick)
      for (let x = 1; x < w - 2; x += 3.6) {
        grid(k, x, upper + 0.1, [2, 2], 0.7, { tall: 1.05 })
        grid(k, x, 10, [2, 1], 0.7)
      }
    })
  })
  const last = highStreet[2]
  end(
    k,
    last,
    last.length,
    [
      [0, foot],
      [0, 6.35],
      [out, 6.35],
      [out, low],
      [inner, high],
      [inner, foot],
    ],
    true
  )
  end(
    k,
    highStreet[0],
    0,
    [
      [0, foot],
      [0, 6.35],
      [out, 6.35],
      [out, low],
      [inner, high],
      [inner, foot],
    ],
    false
  )
  // The music rooms, a polygon with one roof that climbs to a turret.
  const music: Vec2[] = [
    [-839.4, -198.6],
    [-838.3, -194.2],
    [-833.6, -193.2],
    [-831.2, -196.4],
    [-831, -203.4],
    [-834.8, -205.6],
    [-838.2, -203.4],
  ]
  const rise = (x: number) => 11.4 + (x + 839.4) * 0.4
  music.forEach((a, i) => {
    const b = music[(i + 1) % music.length]
    face(k, a, b, (w) =>
      upright(
        k,
        [
          [0, foot],
          [w, foot],
          [w, rise(b[0])],
          [0, rise(a[0])],
        ],
        brick
      )
    )
  })
  for (let i = 2; i < music.length; i++)
    k.tri(...([music[0], music[i - 1], music[i]].map(([x, z]) => [x, rise(x), z]) as [P3, P3, P3]), tile)
  block(
    k,
    [
      [-833.8, -196.2],
      [-831.6, -195.6],
      [-830.4, -197.4],
      [-831.2, -199.6],
      [-833.4, -199.8],
    ],
    12,
    15.6
  )
  // The court itself, open to the garden over a parapet.
  const start = -151
  const court: Vec2[] = [
    [-824.35, start],
    [-816.5, start],
    [-816.2, -162],
    at(highStreet[0], whole(highStreet[0], inner)[1], inner),
    at(highStreet[1], whole(highStreet[1], inner)[1], inner),
    [-838.4, -203.6],
    [-841.6, -185.4],
    [-837.85, -188.24],
    [-822.97, -168.76],
  ]
  level(k, court, upper, paver)
  const parapet: [Vec2, Vec2][] = [
    [
      [-838.4, -203.6],
      [-841.6, -185.4],
    ],
    [
      [-824.35, start],
      [-816.5, start],
    ],
  ]
  parapet.forEach(([a, b], i) =>
    face(k, a, b, (w) => {
      const from = i ? 2.6 : 0
      quad(k, 0, from, deck, upper, 0, brick)
      quad(k, from, w, i ? deck : foot, upper + 1, 0, brick)
      k.box((from + w) / 2, upper + 1.05, -0.05, w - from, 0.12, 0.34, shade)
      if (i) return
      for (let x = 0.6; x < w; x += 2.5) rib(k, x, foot, 5.6)
      quad(k, 3.6, 5.4, foot, 2, 0.03, 'matte:#5a3b2c')
    })
  )
  // A broad flight climbs from Long Court.
  const treads = 8
  for (let i = 0; i < treads; i++)
    k.box(
      -823,
      deck + ((i + 1) * (upper - deck)) / treads / 2,
      start + 5.6 - i * 0.7 - 0.35,
      2.5,
      ((i + 1) * (upper - deck)) / treads,
      0.7,
      paver
    )
}

function paintFlats(k: Kit) {
  const inner = 6.7,
    ledge = 1.25,
    set = 6.2
  const parts: [run: number, from: number, to: number][] = [
    [0, 0, 43.8],
    [1, 1.6, flats[1].length],
  ]
  for (const [i, from, to] of parts) {
    const r = flats[i],
      n = Math.round((to - from) / 3.65),
      bay = (to - from) / n
    front(k, r, 0, [from, to], (w) => {
      // The pattern of tall lights and square windows changes from flat to flat.
      const windows = Array.from({ length: n }, (_, j) => {
        const x = (j + 0.5) * bay
        return (
          [
            [
              [x - 1.05, 1.3, 1, 7],
              [x + 0.4, 1.3, 1, 7],
            ],
            [
              [x - 1.05, 1.4, 3, 2],
              [x - 0.35, 4.3, 2, 1],
            ],
            [
              [x - 1.4, 4.2, 4, 1],
              [x - 0.7, 1.3, 2, 2],
            ],
            [
              [x - 0.35, 3.6, 2, 2],
              [x - 1.05, 1.4, 1, 1],
            ],
          ] as [number, number, number, number][][]
        )[(j * 3 + i + (j >> 2)) % 4]
      }).flat()
      const s = 0.64
      pierced(
        k,
        [0, w],
        [foot, set],
        windows.map(([x, y, c, h]) => ({ l: x, r: x + c * s, y, Y: y + h * s })),
        brick,
        0.16
      )
      for (const [x, y, c, h] of windows) grid(k, x, y, [c, h], s, { z: -0.15 })
      k.box(w / 2, set + 0.05, -0.06, w, 0.14, 0.32, shade)
    })
    level(k, box(r, [from, to], [0, ledge]), set, paver)
    front(k, r, ledge, [from, to], (w) => {
      quad(k, 0, w, set, 8.4, 0, hung)
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5) * bay
        if (j % 5 === 3) {
          // A porch of glass, as on the winter garden of one flat.
          k.at(x, 0, 0.5, 0, () => grid(k, -1.2, set, [4, 3], 0.6, { bars: pale, tall: 0.65 }))
          k.box(x, 8.2, 0.3, 2.6, 0.08, 0.9, pale)
        } else grid(k, x - 0.96, 6.9, [j % 2 ? 3 : 2, 1], 0.64, { tall: 0.8 })
      }
    })
    slope(k, r, [from, to], [ledge - 0.3, 8.25], [3.4, 10.2])
    slope(k, r, [from, to], [inner + 0.2, 8.65], [3.4, 10.2])
    back(k, r, inner, [from, to], (w) => {
      quad(k, 0, w, deck, 8.7, 0, brick)
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5) * bay
        if (j % 2) grid(k, x - 0.9, 6.3, [3, 2], 0.6)
        else {
          // Two flats share each porch, below a wider opening.
          quad(k, x - 0.7, x + 0.7, deck, 4.9, 0.02, dark)
          quad(k, x - 1.5, x + 1.5, 4.9, 5.7, 0.02, dark)
        }
        grid(k, x + 0.9, 3.6, [1, 2], 0.6)
      }
    })
    const section: Vec2[] = [
      [0, foot],
      [0, set],
      [ledge, set],
      [ledge, 8.4],
      [3.4, 10.2],
      [inner, 8.7],
      [inner, foot],
    ]
    end(k, r, from, section, false)
    if (!i) end(k, r, to, section, true)
  }
  // The drive to the car park runs in under the link between the two parts.
  const link: Vec2[] = [at(flats[0], 43.8, 0), at(flats[0], flats[0].length, 0), at(flats[1], 1.6, 0)]
  const behind = [at(flats[1], 1.6, inner), at(flats[0], 43.8, inner)]
  link.slice(1).forEach((b, i) =>
    face(k, link[i], b, (w) => {
      quad(k, 0, w, 2.3, 6.9, 0, brick)
      quad(k, 0, w, foot, 2.3, -0.5, dark)
      grid(k, w / 2 - 0.6, 3.6, [2, 2], 0.6)
    })
  )
  level(k, [...link, ...behind], upper, paver)
  face(k, behind[0], behind[1], (w) => quad(k, 0, w, deck, 6.9, 0, brick))
  // Two bridges cross Herschel Court from the upper walkways.
  for (const u of [12, 46]) {
    const [x, z] = at(flats[0], u, (inner + 11.9) / 2)
    k.at(x, 0, z, Math.atan2(-flats[0].d[1], flats[0].d[0]), () => k.box(0, 5.9, 0, 2.6, 2.1, 5.3, brick))
  }
}

/** Brick paving of Front Court, Long Court and Herschel Court, on top of the car park. */
function paintDeck(k: Kit) {
  level(
    k,
    [
      [-932.4, -75.7],
      [-918.5, -72.7],
      [-916.2, -68.3],
      at(flats[0], 0, 6.7),
      at(flats[1], flats[1].length, 6.7),
      [-847.4, -54.6],
      at(library, gate[0], depth),
      at(library, 28, 6),
      at(chapel, 8, 7.4),
      at(chapel, 32, 4.9),
      at(chapel, chapel.length, 4.9),
      at(chapel, chapel.length, 0),
      at(offices, 0, 0),
      at(offices, 0, 5.4),
      [-816.5, -151],
      [-824.35, -151],
      [-829.12, -89.74],
      [-866.08, -62.73],
      [-932.09, -76.98],
    ],
    deck,
    paver
  )
  const edge: Vec2[] = [
    [-932.4, -75.7],
    [-918.5, -72.7],
    [-916.2, -68.3],
    [-913.4, -67.6],
  ]
  edge.slice(1).forEach((b, i) =>
    face(k, edge[i], b, (w) => {
      quad(k, 0, w, foot, deck + 1, 0, brick)
      k.box(w / 2, deck + 1.05, -0.05, w, 0.12, 0.34, shade)
    })
  )
}

export function* paintStreet(k: Kit) {
  paintDeck(k)
  paintLibrary(k)
  paintGate(k)
  yield
  paintChapel(k)
  paintOffices(k)
  yield
  paintHighCourt(k)
  paintFlats(k)
}
