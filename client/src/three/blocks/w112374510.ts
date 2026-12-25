import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { cheek, flatRoof, pane, shelf } from '../regional/lasdunRange'
import { walls } from '../regional/placeParts'
import { hole, pierced, type Hole } from '../regional/wychfieldParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Gatehouse Court, porters' lodge and main entrance of Fitzwilliam College,
// Allies and Morrison, 2002 to 2004. Fronts, bays, entrance, shield and lantern:
// the architects' photographs, Geograph 614332 (17 November 2007) and 732987
// (21 March 2008), Cambridge 2000 (24 May 2004) and the photographic survey of
// 6 April 2016. Piers and garden walk: the architects' ground plan. Parapets:
// 1 m lidar, December 2019. The lidar misses the lantern, so its height comes
// from the photographs. The rear wing repeats the bays seen on the front.
// Estimates: openings on its north and west sides, and the depth of the boxes.
// https://www.alliesandmorrison.com/projects/gatehouse-court-and-auditorium-fitzwilliam-college
// https://www.geograph.org.uk/photo/732987
// https://www.cambridge2000.com/cambridge2000/html/2004/P52415035.html
const brick = 'stock:#8a7b78',
  cream = 'portland:#efe9de',
  lime = 'portland:#f8f5f0',
  joint = 'portland:#d3ccbe',
  zinc = 'metal:#868d94',
  coping = 'metal:#6f767b',
  lining = '#dcdccf',
  fir = ['#7f4c30', '#75452b', '#885535', '#7a482d'],
  warm = '#7b4b31',
  dark = '#2b2d2f'
const panes = ['glass:#50616e', 'glass:#5d6f7a', 'glass:#465763']
const bands = [2.88, 5.66],
  band = 0.13,
  deep = 0.45
const front = 8.8,
  rear = 8.25

type Box = { wide?: number; board?: number; plate?: number; flip?: boolean; head: number }
/** Zinc window box and fir shutter over a stone sill, in the recess that starts at `l`. */
function bay(
  k: Kit,
  l: number,
  y: number,
  seed: number,
  { wide = 1.85, board = 0.77, plate = 0.6, flip, head }: Box
) {
  const x = flip ? l + board : l,
    X = x + wide,
    f = flip ? l : X,
    Y = y + 2,
    z = -0.05,
    back = -deep
  pane(k, x, X, Y, head, back, cream)
  for (let i = 0; i < 8; i++)
    pane(
      k,
      f,
      f + board,
      y + ((head - y) * i) / 8,
      y + ((head - y) * (i + 1)) / 8,
      back,
      fir[(i * 3 + seed) % 4]
    )
  // A deep frame, with the glass at its back
  const [a, b, c, d] = [flip ? x + 0.07 : x + plate, flip ? X - plate : X - 0.07, y + 0.08, Y - 0.15]
  pane(k, x, a, y, Y, z, zinc)
  pane(k, b, X, y, Y, z, zinc)
  pane(k, a, b, y, c, z, zinc)
  pane(k, a, b, d, Y, z, zinc)
  const inner = back + 0.06
  cheek(k, a, c, d, z, inner, 1, lining)
  cheek(k, b, c, d, z, inner, -1, lining)
  shelf(k, a, b, c, z, inner, 1, lining)
  shelf(k, a, b, d, z, inner, -1, lining)
  pane(k, a, b, c, d, inner, panes[seed % 3])
  if (seed % 5 < 2) {
    const w = (b - a) * (seed % 2 ? 0.3 : 0.45)
    pane(k, seed % 2 ? b - w : a, seed % 2 ? b : a + w, c, d, inner + 0.02, 'glass:#c4c2b6')
  }
  cheek(k, flip ? x : X, y, Y, z, back, flip ? -1 : 1, zinc)
  shelf(k, x, X, Y, z, back, 1, zinc)
}

/** Openings from the lower sill to the beam, for bays that start at each `l`. */
const recess = (l: number, w: number, head: number): Hole => ({ l, r: l + w, y: 2.42, Y: head, deep })

/** Everything within one recess: stone below the sill, then two floors. */
function stack(k: Kit, l: number, seed: number, box: Box) {
  const w = (box.wide ?? 1.85) + (box.board ?? 0.77)
  pane(k, l, l + w, 2.42, bands[0], -deep, cream)
  bay(k, l, bands[0] + band, seed, { ...box, head: bands[1] })
  bay(k, l, bands[1] + band, seed + 3, box)
}

/** Tall slit with one light at each floor. */
function slit(k: Kit, l: number, w: number, head: number, side = 0) {
  pane(k, l, l + w, 2.42, head, -deep, cream)
  for (const [y, Y] of [
    [bands[0] + band, bands[1] - 0.4],
    [bands[1] + band, head - 0.4],
  ]) {
    pane(k, l + 0.05, l + w - side, y, Y, -deep + 0.03, zinc)
    pane(k, l + 0.1, l + w - side - 0.05, y + 0.06, Y - 0.06, -deep + 0.045, panes[1])
    if (side) pane(k, l + w - side, l + w, y, Y, -deep + 0.03, fir[1])
  }
}

/** Low window with louvred fir shutters on its left. */
function low(k: Kit, l: number, r: number, y: number, Y: number) {
  pane(k, l, r, y, Y, -0.22, dark)
  pane(k, l + 0.5, r - 0.05, y + 0.05, Y - 0.05, -0.2, panes[2])
  k.box(l + 0.47, (y + Y) / 2, -0.17, 0.06, Y - y, 0.1, warm)
  for (let i = 0; i < 7; i++)
    pane(
      k,
      l + 0.04,
      l + 0.44,
      y + ((Y - y) * (i + 0.2)) / 7,
      y + ((Y - y) * (i + 0.75)) / 7,
      -0.14,
      fir[i % 4]
    )
}

/** Stone sill courses, from one end of a wall to the other. */
function courses(k: Kit, l: number, r: number) {
  for (const y of bands)
    k.box((l + r) / 2, y + band / 2, (0.015 - deep) / 2, r - l + 0.03, band, deep + 0.015, cream)
}
/** Metal coping, and the inner face of the parapet above the roof. */
function parapet(k: Kit, w: number, top: number, roof: number) {
  k.box(0, top + 0.035, -0.17, w + 0.08, 0.07, 0.42, coping)
  k.at(0, 0, -0.36, Math.PI, () => pane(k, -w / 2, w / 2, roof, top, 0, brick))
}

const [slotL, slotR, slotBack] = [12.45, 14.95, -2.5]

/** College arms in low relief, with the motto on a scroll below. */
function shield(k: Kit, x: number, y: number, z: number) {
  const pale = 'portland:#e4ddce',
    cut = 'portland:#cfc6b4'
  const ring: Vec2[] = [
    [-0.42, 0.5],
    [-0.42, -0.08],
    [-0.33, -0.32],
    [0, -0.55],
    [0.33, -0.32],
    [0.42, -0.08],
    [0.42, 0.5],
  ]
  k.at(x, y, z, 0, () => {
    for (let i = 1; i < ring.length - 1; i++)
      k.tri([...ring[0], 0.09], [...ring[i], 0.09], [...ring[i + 1], 0.09], pale)
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]
      k.tri([...a, 0], [...b, 0], [...b, 0.09], cut)
      k.tri([...a, 0], [...b, 0.09], [...a, 0.09], cut)
    })
    // Four quarters above, lozenges below
    k.box(0, 0.29, 0.1, 0.1, 0.4, 0.05, pale)
    k.box(0, 0.3, 0.1, 0.8, 0.07, 0.05, pale)
    for (const u of [-0.23, 0.23]) for (const v of [0.18, 0.42]) k.box(u, v, 0.1, 0.25, 0.1, 0.03, cut)
    for (const [u, v] of [
      [-0.27, -0.06],
      [0, -0.06],
      [0.27, -0.06],
      [-0.135, -0.25],
      [0.135, -0.25],
    ]) {
      k.tri([u - 0.1, v, 0.105], [u, v - 0.15, 0.105], [u + 0.1, v, 0.105], cut)
      k.tri([u - 0.1, v, 0.105], [u + 0.1, v, 0.105], [u, v + 0.15, 0.105], cut)
    }
    for (let i = 0; i < 6; i++) {
      const a = -2.55 + i * 0.39
      k.box(0.6 * Math.cos(a), 0.02 + 0.6 * Math.sin(a), 0.06, 0.26, 0.15, 0.12, pale, 0, 0, a + Math.PI / 2)
    }
  })
}

/** Limestone wall of the lodge and the tall entrance beside it. X runs from the west corner. */
function entrance(k: Kit, foot: (x: number, z: number) => number) {
  const l = 6.5,
    z = -0.7,
    r = slotL,
    head = 8.2,
    base = foot(9, 0) - 0.3
  cheek(k, l, base, head, 0, z, 1, brick)
  shelf(k, l, r, head, 0, z, -1, coping)
  // Stone, from the head of the lodge window up
  const window = { l: l + 0.06, m: l + 0.6, r: l + 1.85, y: 2.85, Y: 7.35 }
  pane(k, l, r, window.Y, head, z, lime)
  pane(k, window.r, r, 2.25, window.Y, z, lime)
  pane(k, l, window.r, 2.25, window.y, z, lime)
  for (let i = 0; i < 9; i++) {
    const y = 2.9 + i * 0.62,
      from = y < window.Y ? window.r : l
    if (i) pane(k, from, r, y - 0.004, y + 0.004, z + 0.004, joint)
    for (let x = l + 2.6 + (i % 2) * 0.75; x < r - 0.2; x += 1.5)
      pane(k, x - 0.004, x + 0.004, y, Math.min(head, y + 0.62), z + 0.004, joint)
  }
  const back = z - 0.2
  cheek(k, window.r, window.y, window.Y, z, back, -1, lime)
  shelf(k, l, window.r, window.Y, z, back, -1, lime)
  shelf(k, l, window.r, window.y, z, back, 1, lime)
  pane(k, l, window.m, window.y, window.Y, back + 0.05, zinc)
  pane(k, window.m, window.r, window.y, window.Y, back, panes[0])
  for (const y of [window.y + 0.03, 5.02, window.Y - 0.03])
    k.box((window.m + window.r) / 2, y, back + 0.04, window.r - window.m, 0.07, 0.08, zinc)
  // Vertical blinds on the lower floor
  for (let i = 0; i < 9; i++)
    pane(
      k,
      window.m + 0.05 + i * 0.13,
      window.m + 0.11 + i * 0.13,
      window.y + 0.06,
      4.6,
      back + 0.01,
      'glass:#cfd2ca'
    )
  shield(k, 10.85, 3.75, z)
  // Lodge window between a louvre, a pale panel and the last stone pier
  shelf(k, l, r, 2.25, z, z - 0.25, -1, coping)
  const low = z - 0.25
  pane(k, l, l + 0.55, base, 2.25, low, dark)
  for (let i = 0; i < 11; i++)
    pane(k, l + 0.05, l + 0.5, 0.05 + i * 0.2, 0.17 + i * 0.2, low + 0.03, 'metal:#5b6063')
  pane(k, l + 0.55, l + 1.85, base, 2.25, low + 0.12, 'metal:#b9bec0')
  pane(k, l + 1.85, r - 0.35, base, 0.28, low + 0.04, lime)
  pane(k, l + 1.85, r - 0.35, 0.28, 2.25, low, 'glass:#33393b')
  pane(k, l + 1.85, r - 0.35, 0.28, 0.75, low + 0.012, 'glass:#8e9c9a')
  for (const [x, w] of [
    [l + 1.88, 0.07],
    [l + 2.14, 0.22],
    [l + 5.05, 0.22],
    [l + 5.22, 0.12],
  ])
    k.box(x, 1.26, low + 0.05, w, 1.98, w > 0.2 ? 0.02 : 0.1, w > 0.2 ? 'matte:#c0ae86' : 'metal:#b9bec0')
  k.box(l + 3.7, 2.2, low + 0.05, 3.7, 0.08, 0.1, 'metal:#b9bec0')
  pane(k, r - 0.35, r, base, 2.25, z, lime)
  cheek(k, r - 0.35, base, 2.25, z, low, -1, lime)
  // Both sides of the entrance
  cheek(k, r, base, 8.35, z, slotBack, 1, lime)
  cheek(k, r, head, 8.35, 0, z, 1, brick)
  cheek(k, slotR, base, 8.35, 0, slotBack, -1, brick)
  for (const y of bands) k.box(slotR - 0.007, y + band / 2, slotBack / 2, 0.02, band, -slotBack, cream)
  k.tri(
    [r, foot(r, 0), 0.02],
    [slotR, foot(slotR, 0), 0.02],
    [slotR, foot(slotR, -2.5), slotBack],
    'flags:#c4bba6'
  )
  k.tri(
    [r, foot(r, 0), 0.02],
    [slotR, foot(slotR, -2.5), slotBack],
    [r, foot(r, -2.5), slotBack],
    'flags:#c4bba6'
  )
  // Fir screen: doors, then a light at each floor under a deep boarded panel
  k.at(0, 0, slotBack, 0, () => {
    const g = foot(13.7, -2.5),
      side = slotR - 0.55
    pane(k, r, slotR, g - 0.2, 6.95, 0, '#77503a')
    for (const [y, Y] of [
      [g + 0.04, g + 2.05],
      [g + 2.12, g + 2.5],
      [2.6, 4.55],
      [4.95, 6.85],
    ])
      pane(k, r + 0.08, side, y, Y, 0.012, 'glass:#4d5a5c')
    for (const y of [2.42, 4.75]) k.box((r + side) / 2, y, 0.05, side - r, 0.36, 0.1, warm)
    k.box(side + 0.04, (g + 6.9) / 2, 0.05, 0.08, 6.9 - g, 0.1, warm)
    k.box((r + side) / 2, g + 2.08, 0.05, side - r, 0.08, 0.1, warm)
    for (const y of [3.05, 6.35]) k.box((r + side) / 2, y, 0.03, side - r, 0.05, 0.05, dark)
    for (const x of [r + 0.05, r + 0.68, r + 0.76, side - 0.06])
      k.box(x, g + 1.03, 0.05, 0.09, 2.06, 0.09, warm)
    k.box(r + 1.33, g + 0.12, 0.05, 1.1, 0.24, 0.07, warm)
    k.box(r + 0.92, g + 1.1, 0.13, 0.035, 0.9, 0.035, 'metal:#c0c2c0')
    // Vertical boards above and at the side
    for (let i = 0; i < 13; i++)
      pane(k, r + (i * 2.5) / 13, r + ((i + 1) * 2.5) / 13, 6.93, 8.2, 0.06, fir[(i * 5) % 4])
    for (let i = 0; i < 3; i++)
      pane(k, side + 0.08 + i * 0.157, side + 0.237 + i * 0.157, g, 6.93, 0.06, fir[(i * 3) % 4])
    k.box((r + slotR) / 2, 8.27, -0.05, slotR - r, 0.16, 0.26, coping)
  })
}

/** Glass lantern above the entrance, open to the sky on every side. */
function lantern(k: Kit, roof: number) {
  const [l, r, back, fore, top] = [slotL - 0.08, slotR + 0.08, -5.5, -1, 12.4],
    glass = 'plateGlass:#cfe6de',
    edge = 'metal:#c3ccca'
  const x = (l + r) / 2,
    z = (back + fore) / 2
  k.box(x, top, z, r - l + 0.06, 0.1, fore - back + 0.06, 'metal:#737c7f')
  shelf(k, l, r, top - 0.06, fore, back, -1, '#d3ddd8')
  pane(k, l, r, roof, top, fore, glass)
  k.at(x, 0, back, Math.PI, () => pane(k, (l - r) / 2, (r - l) / 2, roof, top, 0, glass))
  cheek(k, l, roof, top, fore, back, -1, glass)
  cheek(k, r, roof, top, fore, back, 1, glass)
  // The far sides show through the near ones.
  cheek(k, l + 0.01, roof, top, fore, back, 1, glass)
  cheek(k, r - 0.01, roof, top, fore, back, -1, glass)
  pane(k, l, r, roof, top, back + 0.01, glass)
  for (const [u, v] of [
    [l, fore],
    [r, fore],
    [l, back],
    [r, back],
  ])
    k.box(u, (roof + top) / 2, v, 0.07, top - roof, 0.07, edge)
  // Pale fins stand inside the west side.
  for (let i = 0; i < 5; i++)
    k.box(l + 0.29, (roof + top) / 2, fore - 0.45 - i * 0.88, 0.54, top - roof - 0.1, 0.05, '#cfe3da')
  k.box(r, (roof + top) / 2, z, 0.04, top - roof, 0.04, edge)
}

const model: BuildingDetail = {
  id: 'w112374510',
  name: 'Gatehouse Court, Fitzwilliam College',
  aliases: ['Fitzwilliam College main entrance'],
  view: [-877, -1122.5, -868, -1144.5, 4],
  wall: brick,
  eaves: front,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 8) return false
    const level = foundationLevel(site)
    const foot = (x: number, z: number) => (k.scope === 'building' ? 0 : k.ground(x, z) - level - 0.02)
    walls(k, site, front, ({ w }, base, i) => {
      const top = i > 1 && i < 5 ? rear : front,
        head = top === rear ? 7.85 : 8.2
      parapet(k, w, top, top - 0.5)
      k.at(-w / 2, 0, 0, 0, () => {
        const wall = (l: number, r: number, holes: Hole[] = []) => {
          pierced(k, [l, r], [base, top], holes, brick)
          courses(k, l, r)
        }
        if (i === 7) {
          wall(0, 6.5, [recess(3.4, 2.62, head), { ...hole(1.3, 1.2, 0.1, 1.4), deep: 0.22 }])
          stack(k, 3.4, 1, { head })
          low(k, 0.7, 1.9, 0.1, 1.5)
          pane(k, 6.5, slotR, head, top, 0, brick)
          shelf(k, slotL, slotR, head, 0, -0.35, -1, brick)
          const starts = Array.from({ length: 7 }, (_, j) => 15.35 + j * 3)
          wall(slotR, w, [
            ...starts.map((l) => recess(l, 2.62, head)),
            ...starts.map((l) => ({ l: l + 1.4, r: l + 2.7, y: 0.15, Y: 1.6, deep: 0.22 })),
            recess(36.35, 0.6, head),
          ])
          starts.forEach((l, j) => {
            stack(k, l, j * 2 + 2, { head })
            low(k, l + 1.4, l + 2.7, 0.15, 1.6)
          })
          slit(k, 36.35, 0.6, head)
          entrance(k, foot)
          lantern(k, 8.3)
          // The roof stops round the entrance.
          const local = p.map(([x, z]): Vec2 => {
            const [u, v] = [x - p[7][0], z - p[7][1]],
              d = length(p[7], p[0]),
              [c, s] = [(p[0][0] - p[7][0]) / d, (p[0][1] - p[7][1]) / d]
            return [u * c + v * s, v * c - u * s]
          })
          flatRoof(
            k,
            [
              [slotL, 0],
              [slotL, slotBack],
              [slotR, slotBack],
              [slotR, 0],
              local[0],
              local[1],
              local[2],
              local[5],
              local[6],
              local[7],
            ],
            8.3
          )
          flatRoof(k, [local[2], local[3], local[4], local[5]], 7.75)
        } else if (i === 0) {
          // East end, from the street corner
          wall(0, w, [
            recess(0.35, 2.25, head),
            recess(9.4, 0.45, head),
            { l: 0.45, r: 1.2, y: 0.25, Y: 1.7, deep: 0.22 },
          ])
          stack(k, 0.35, 4, { wide: 1.6, board: 0.65, plate: 0.07, flip: true, head })
          slit(k, 9.4, 0.45, head)
          low(k, 0.45, 1.2, 0.25, 1.7)
        } else if (i === 6) {
          wall(0, w, [recess(10.3, 2.8, head), recess(6.5, 1, head)])
          stack(k, 10.3, 5, { wide: 1.9, board: 0.9, plate: 0.07, head })
          slit(k, 6.5, 1, head, 0.22)
        } else if (i === 1 || i === 2) {
          // Garden sides stand over a walk behind brick columns.
          const count = i === 1 ? 8 : 6,
            from = i === 1 ? 0.35 : 1.6,
            starts = Array.from({ length: count }, (_, j) => from + j * 3)
          const hall = i === 1 ? [{ l: 24.6, r: w - 0.1, y: base, Y: 2.3, deep: 0.3 }] : []
          wall(0, w, [
            ...starts.map((l) => recess(l, 2.62, head)),
            ...starts.map((l) => ({ l, r: l + 2.55, y: base, Y: 2.2, deep: 0.36 })),
            ...hall,
          ])
          starts.forEach((l, j) => stack(k, l, j * 2 + i, { head }))
          const [l, r] = [from - 0.05, from + count * 3 - 0.4],
            back = -2.1
          pane(k, l, r, base, 2.2, back, brick)
          shelf(k, l, r, 2.2, -0.36, back, -1, 'matte:#a39d92')
          cheek(k, l, base, 2.2, -0.36, back, 1, brick)
          cheek(k, r, base, 2.2, -0.36, back, -1, brick)
          k.tri([l, foot(l, 0), 0.02], [r, foot(r, 0), 0.02], [r, foot(r, 0), back], 'flags:#c4bba6')
          k.tri([l, foot(l, 0), 0.02], [r, foot(r, 0), back], [l, foot(l, 0), back], 'flags:#c4bba6')
          starts.forEach((l, j) => {
            const y = foot(l, 0) + 0.45
            pane(k, l + 0.5, l + 2, y, 2.05, back + 0.015, j % 3 === 1 ? warm : dark)
            if (j % 3 !== 1) pane(k, l + 0.56, l + 1.94, y + 0.06, 1.99, back + 0.03, panes[2])
          })
          for (const { l, r } of hall) {
            pane(k, l, r, base, 2.3, -0.3, warm)
            for (const x of [l + 0.1, l + 1.2])
              pane(k, x, x + 1, foot(x, 0) + 0.1, 2.15, -0.285, 'glass:#4d5a5c')
          }
        } else if (i === 3) {
          // North end of the rear wing
          const upper = [1.6, 7.6]
          wall(
            0,
            w,
            upper.map((l) => recess(l, 0.95, head))
          )
          for (const l of upper) slit(k, l, 0.95, head, 0.2)
        } else if (i === 4) {
          // New Court covers the middle of this side.
          wall(0, w, [recess(13.4, 2.62, head), recess(16.4, 2.62, head)])
          for (const [j, l] of [13.4, 16.4].entries()) stack(k, l, j * 2 + 1, { head })
        } else wall(0, w)
      })
    })
    // Upper wall of the front range, above the roof of the rear wing
    const [a, b] = [p[2], p[5]]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const w = length(a, b)
      pane(k, -w / 2, w / 2, 7.75, front, 0, brick)
      parapet(k, w, front, 8.3)
    })
    return true
  },
}
export default model
