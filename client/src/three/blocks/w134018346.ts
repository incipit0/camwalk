import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { room } from '../regional/homeFronts'
import { cornerShop as edges } from '../regional/millVineryEdges'
import { bush, laurel } from '../regional/newnhamPlanting'
import {
  archRing,
  box,
  coat,
  eavesBoard,
  groundAt,
  hole,
  inPlan,
  light,
  paintRoofs,
  pitched,
  placeOn,
  shaded,
  sheet,
  sheetOf,
  wall,
  type Place,
} from '../regional/vineryWork'
import type { BuildingDetail } from './types'

// 49 Vinery Road, on the corner of St Philip's Road. A house and corner shop
// in yellow gault brick. A baker traded here in 1911 and 1913. The shopfront
// survives without lettering.
// https://capturingcambridge.org/romsey/vinery-road/49-vinery-road/ (undated, on the site since September 2021)
// https://www.geograph.org.uk/photo/6298548 (17 October 2019, the front and the plain ridge from the west)
// Roofs from the Environment Agency 1 m LiDAR flown on 11 December 2019. The
// first photograph covers the St Philip's Road front from the shop to the
// corner. It shows only the edge of a second shop window and of a sash on
// Vinery Road. The rest of that side and the rear are estimates.
const brick = 'gault:#ab9d80',
  slates = 'slate:#696c71',
  stone = '#e9e8e3',
  white = '#efeeea',
  blue = '#3b444e',
  leadwork = '#777d83'
const wide = 6.65,
  deep = 9.93,
  rear = 14.55,
  wing = 4.05
const eaves = 5.72,
  ridge = 8.7
const main = pitched({
  u: [0, wide],
  v: [0, deep],
  along: 'u',
  eaves,
  ridge,
  out: 0.2,
  verge: 0.07,
  cover: slates,
  crest: '#5b5d61',
})
/** The rear wing slopes gently from the west wall to the yard. */
const lean = {
  ring: box([-0.06, wing + 0.16], [deep - 1.1, rear + 0.08]),
  planes: [[-0.2, 0, 6.32] as [number, number, number]],
  cover: slates,
}
const fasciaFoot = 2.62,
  fasciaTop = 3.08

/** Sliding sash in a stone surround. Two lights share a mullion with a cap. */
function stoneSash(k: Kit, x: number, low: number, high: number, w: number, lights: 1 | 2, z: number) {
  const post = 0.17,
    each = lights === 2 ? (w - post) / 2 : w
  for (let i = 0; i < lights; i++) {
    const at = x + (i - (lights - 1) / 2) * (each + post)
    const mid = (low + high) / 2,
      glass = 'glass:#9aa0a1'
    // Pale blinds behind the glass. The top sash stands in front.
    light(k, at, [low, mid + 0.02], each, z, { frame: white, glass })
    light(k, at, [mid - 0.02, high], each, z + 0.03, { frame: white, glass })
  }
  if (lights === 2) {
    k.box(x, (low + high) / 2, 0.0, post, high - low, 0.13, stone)
    for (const [y, h, out] of [
      [high - 0.06, 0.07, 0.05],
      [high - 0.13, 0.04, 0.025],
      [low + 0.05, 0.1, 0.03],
    ])
      k.box(x, y, 0.02, post + out, h, 0.13 + out, stone)
  }
  k.box(x, high + 0.13, 0.012, w + 0.3, 0.27, 0.05, stone)
  k.box(x, low - 0.055, 0.045, w + 0.26, 0.11, 0.2, stone)
}

// White timber shopfront between two panelled pilasters.
function shopfront(k: Kit, x: number, w: number, ground: number, z: number) {
  const pilaster = 0.21,
    sill = 0.86,
    head = fasciaFoot - 0.05
  const inner = w - 2 * pilaster
  for (const s of [-1, 1]) {
    const at = x + s * (w / 2 - pilaster / 2)
    k.box(at, (ground + fasciaFoot) / 2 - 0.05, 0.025, pilaster, fasciaFoot - ground + 0.1, 0.07, white)
    const strip = (y0: number, y1: number, half = 0.062) => {
      sheet(k, at - half, at + half, y0, y1, 0.0615, '#c9c9c5')
      sheet(k, at - half + 0.012, at + half - 0.006, y0 + 0.012, y1 - 0.006, 0.0625, white)
    }
    strip(1.28, 2.3)
    // Beaded blocks above and below the panel, flutes at the foot.
    for (const y of [1.17, 2.41]) {
      k.box(at, y + 0.075, 0.066, pilaster, 0.016, 0.014, stone)
      k.box(at, y - 0.075, 0.066, pilaster, 0.016, 0.014, stone)
      for (let i = -1; i < 2; i++) k.box(at + i * 0.045, y, 0.062, 0.022, 0.022, 0.012, '#d5d5d1')
    }
    for (let i = -2; i < 3; i++)
      sheet(k, at + i * 0.032 - 0.007, at + i * 0.032 + 0.007, 0.45, 1.05, 0.0615, '#c6c6c2')
  }
  const frame = 0.055
  // Curtains drawn across both panes show through the glass as soft folds.
  const folds = 34
  for (let i = 0; i < folds; i++) {
    const from = x - inner / 2 + (i * inner) / folds
    sheet(
      k,
      from,
      from + inner / folds,
      sill,
      head,
      z,
      ['glass:#6f6964', 'glass:#5d5853', 'glass:#665f5a'][i % 3]
    )
  }
  for (const s of [-1, 1])
    k.box(x + (s * (inner - frame)) / 2, (sill + head) / 2, z + 0.045, frame, head - sill, 0.09, white)
  for (const y of [sill + 0.03, head - 0.03]) k.box(x, y, z + 0.045, inner, 0.06, 0.09, white)
  k.box(x, (sill + head) / 2, z + 0.045, 0.05, head - sill, 0.08, white)
  k.box(x, sill - 0.07, 0.03, inner + 0.02, 0.15, 0.14, white)
  k.box(x, sill - 0.01, 0.06, inner, 0.035, 0.2, stone)
}

/** Deep splayed fascia under a moulded cornice and a lead top, along one front. */
function fascia(k: Kit, from: number, to: number, open: [start: boolean, end: boolean]) {
  const low = 0.13,
    high = 0.3
  const a: Vec2 = [from + (open[0] ? 0.16 : -low), from + (open[0] ? 0 : -high)],
    b: Vec2 = [to - (open[1] ? 0.16 : -low), to - (open[1] ? 0 : -high)]
  const quad = (p: [number, number, number][], tint: string) => {
    k.tri(p[0], p[1], p[2], tint)
    k.tri(p[0], p[2], p[3], tint)
  }
  quad(
    [
      [a[0], fasciaFoot, low],
      [b[0], fasciaFoot, low],
      [b[1], fasciaTop, high],
      [a[1], fasciaTop, high],
    ],
    white
  )
  quad(
    [
      [a[0], fasciaFoot, 0],
      [b[0], fasciaFoot, 0],
      [b[0], fasciaFoot, low],
      [a[0], fasciaFoot, low],
    ],
    '#d9d9d5'
  )
  if (open[0])
    quad(
      [
        [a[0], fasciaFoot, 0],
        [a[0], fasciaFoot, low],
        [a[1], fasciaTop, high],
        [a[1], fasciaTop, 0],
      ],
      '#deded9'
    )
  if (open[1])
    quad(
      [
        [b[0], fasciaFoot, low],
        [b[0], fasciaFoot, 0],
        [b[1], fasciaTop, 0],
        [b[1], fasciaTop, high],
      ],
      '#deded9'
    )
  const bead = (y: number, h: number, out: number, tint: string) => {
    const l = a[1] - (open[0] ? 0.02 : 0) - (open[0] ? 0 : out - high),
      r = b[1] + (open[1] ? 0.02 : 0) + (open[1] ? 0 : out - high)
    k.box((l + r) / 2, y + h / 2, out / 2, r - l, h, out, tint)
  }
  k.box((a[0] + b[0]) / 2, fasciaFoot + 0.012, low / 2 + 0.014, b[0] - a[0], 0.024, low + 0.03, stone)
  bead(fasciaTop, 0.035, 0.325, white)
  bead(fasciaTop + 0.035, 0.03, 0.35, stone)
  bead(fasciaTop + 0.065, 0.035, 0.375, white)
  // Lead slope back to the brickwork.
  const [l, r] = [a[1] - (open[0] ? 0.05 : 0.1), b[1] + (open[1] ? 0.05 : 0.1)]
  const y = fasciaTop + 0.1
  quad(
    [
      [l, y, 0.4],
      [r, y, 0.4],
      [open[1] ? r : to, y + 0.1, 0.0],
      [open[0] ? l : from, y + 0.1, 0.0],
    ],
    leadwork
  )
  k.box((l + r) / 2, y - 0.012, 0.2, r - l, 0.03, 0.41, leadwork)
}

function shopDoor(k: Kit, x: number, step: number, w: number, z: number) {
  const top = fasciaFoot,
    leafTop = step + 2.03
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 - 0.035), (step + top) / 2, z + 0.05, 0.07, top - step, 0.1, blue)
  k.box(x, leafTop + 0.035, z + 0.05, w - 0.1, 0.07, 0.1, blue)
  sheet(k, x - w / 2 + 0.06, x + w / 2 - 0.06, leafTop + 0.06, top, z + 0.02, 'glass:#39424b')
  const l = w - 0.14
  k.box(x, (step + leafTop) / 2, z + 0.022, l, leafTop - step, 0.045, blue)
  const front = z + 0.046
  sheet(k, x - l / 2 + 0.09, x + l / 2 - 0.09, step + 0.82, leafTop - 0.1, front, 'glass:#3f4a4c')
  k.box(x, step + 0.8, front + 0.012, l - 0.12, 0.045, 0.03, '#46505a')
  // Panel with a scrolled head.
  sheet(k, x - l / 2 + 0.1, x + l / 2 - 0.1, step + 0.12, step + 0.7, front, '#2f373f')
  sheet(k, x - l / 2 + 0.115, x + l / 2 - 0.115, step + 0.135, step + 0.62, front + 0.003, blue)
  for (const s of [-1, 1]) k.ball(x + s * 0.13, step + 0.63, front, 0.12, 0.035, 0.012, blue)
  k.cyl(x - l / 2 + 0.05, step + 0.98, front + 0.03, 0.026, 0.026, 0.05, 'metal:#b9b29d', 8, Math.PI / 2)
  k.box(x, step - 0.06, 0.02, w + 0.02, 0.12, 0.62, 'stone:#a39b8e')
}

// Openings of the St Philip's Road front, from the west corner.
const shop: Vec2 = [3.67, 2.52],
  entry: Vec2 = [5.99, 0.86]
function south(k: Kit, place: Place) {
  const paint = coat(brick)
  const step = groundAt(place, entry[0], -0.25) + 0.1
  const ground = groundAt(place, shop[0], -0.2)
  wall(
    k,
    place,
    [0, 0],
    [wide, 0],
    {
      paint: () => paint,
      top: eaves,
      holes: [
        hole(shop[0], shop[1] - 0.42, 0.79, fasciaFoot, 0.1),
        hole(entry[0], entry[1], step, fasciaFoot, 0.42),
        hole(shop[0], 1.2, 3.44, 4.94, 0.1),
      ],
    },
    () => {
      shopfront(k, shop[0], shop[1], ground - 0.05, -0.1)
      shopDoor(k, entry[0], step, entry[1], -0.42)
      stoneSash(k, shop[0], 3.44, 4.94, 1.2, 2, -0.1)
      fascia(k, shop[0] - shop[1] / 2 - 0.17, wide, [true, false])
      dogtooth(k, wide)
      // Swan lamp under the fascia, by the door.
      const x = entry[0] + 0.3
      k.cyl(x, fasciaFoot - 0.08, 0.07, 0.012, 0.012, 0.16, '#e6e6e2', 6)
      k.cyl(x, fasciaFoot - 0.17, 0.07, 0.035, 0.11, 0.05, '#e6e6e2', 12)
      k.cyl(x, fasciaFoot - 0.28, 0.07, 0.05, 0.045, 0.17, 'glass:#c9cfcd', 10)
      k.sign(5.93, 3.55, 0.022, 1.16, 0.17, 'ST PHILIP’S ROAD', '#dedbd0', '#1f2123', 0, {
        font: 'Georgia,"Times New Roman",serif',
        weight: 700,
        height: 0.68,
        tracking: 0.03,
        pixelsPerMetre: 420,
      })
      k.box(5.93, 3.55, 0.008, 1.18, 0.19, 0.02, '#cfccc2')
    }
  )
}
/** A course of bricks laid cornerwise below the gutter. */
function dogtooth(k: Kit, w: number) {
  const tint = coat(brick).tint
  const n = Math.round(w / 0.152)
  for (let i = 0; i < n; i++)
    k.box(((i + 0.5) * w) / n, eaves - 0.27, 0.0, 0.104, 0.075, 0.104, tint, 0, Math.PI / 4)
  k.box(w / 2, eaves - 0.2, 0.03, w, 0.07, 0.08, tint)
}

const vineryDoor = 6.35
function east(k: Kit, place: Place) {
  const paint = coat(brick)
  const ground = groundAt(place, wide + 0.2, 1.4)
  const step = groundAt(place, wide + 0.4, vineryDoor) + 0.12
  const under = main.planes
  const holes = [
    hole(1.5, 2.0, 0.79, fasciaFoot, 0.1),
    hole(1.5, 1.2, 3.44, 4.94, 0.1),
    hole(4.6, 0.95, 0.95, 2.5, 0.1),
    hole(8.2, 0.95, 0.95, 2.5, 0.1),
    hole(vineryDoor, 0.95, step, step + 2.42, 0.12),
    hole(4.95, 0.9, 3.44, 4.94, 0.1),
    hole(8.2, 0.9, 3.44, 4.94, 0.1),
  ]
  wall(k, place, [wide, 0], [wide, deep], { paint: () => paint, under, holes }, () => {
    shopfront(k, 1.5, 2.42, ground - 0.05, -0.1)
    fascia(k, 0, 2.88, [false, true])
    stoneSash(k, 1.5, 3.44, 4.94, 1.2, 2, -0.1)
    for (const [x, low, high, w] of [
      [4.6, 0.95, 2.5, 0.95],
      [8.2, 0.95, 2.5, 0.95],
      [4.95, 3.44, 4.94, 0.9],
      [8.2, 3.44, 4.94, 0.9],
    ])
      stoneSash(k, x, low, high, w, 1, -0.1)
    // House door with a plain fanlight.
    const w = 0.95,
      z = -0.12
    for (const s of [-1, 1])
      k.box(vineryDoor + s * (w / 2 - 0.03), step + 1.21, z + 0.045, 0.06, 2.42, 0.09, white)
    for (const y of [2.03, 2.39]) k.box(vineryDoor, step + y, z + 0.045, w - 0.12, 0.06, 0.09, white)
    sheet(k, vineryDoor - 0.42, vineryDoor + 0.42, step + 2.05, step + 2.38, z + 0.02, room(3))
    k.box(vineryDoor, step + 1, z + 0.022, 0.84, 2, 0.045, blue)
    for (const s of [-1, 1])
      for (const [a, b] of [
        [0.2, 0.82],
        [1.0, 1.84],
      ]) {
        const c = vineryDoor + s * 0.19
        sheet(k, c - 0.13, c + 0.13, step + a, step + b, z + 0.046, '#2f373f')
        sheet(k, c - 0.112, c + 0.112, step + a + 0.02, step + b - 0.012, z + 0.049, blue)
      }
    k.box(vineryDoor, step + 2.56, 0.012, w + 0.3, 0.27, 0.05, stone)
    k.box(vineryDoor, step - 0.06, 0.1, w + 0.2, 0.12, 0.42, 'stone:#a39b8e')
  })
}

function rest(k: Kit, place: Place) {
  const paint = () => shaded(coat(brick), 0.94)
  const w = (p: Vec2, q: Vec2, style: Parameters<typeof wall>[4], more?: () => void) =>
    wall(k, place, p, q, style, more)
  const win = (x: number, low: number, high: number, wide: number) => () =>
    stoneSash(k, x, low, high, wide, 1, -0.1)
  // The yard side of the main house and of the wing.
  w(
    [wide, deep],
    [wing, deep],
    { paint, top: eaves, holes: [hole(1.3, 0.9, 3.6, 4.9, 0.1)] },
    win(1.3, 3.6, 4.9, 0.9)
  )
  w(
    [wing, deep],
    [wing, rear],
    { paint, top: 5.5, holes: [hole(2.4, 0.9, 3.5, 4.7, 0.1), hole(2.4, 1.1, 1, 2.3, 0.1)] },
    () => {
      win(2.4, 3.5, 4.7, 0.9)()
      win(2.4, 1, 2.3, 1.1)()
    }
  )
  w(
    [wing, rear],
    [0, rear],
    { paint, under: lean.planes, holes: [hole(2, 0.8, 3.6, 4.7, 0.1)] },
    win(2, 3.6, 4.7, 0.8)
  )
  w([0, rear], [0, deep], { paint, top: 6.32 }, () => {
    // The wing stands a little over the eaves and dies into the slope behind them.
    const x = rear - deep
    sheetOf(
      k,
      [
        [x, eaves],
        [x + 1.02, 6.32],
        [x, 6.32],
      ],
      0,
      paint(),
      0
    )
  })
  w([0, deep], [0, 0], { paint, under: main.planes })
  const board = { board: '#e8e6df', gutter: '#33373a', high: 0.13, soffit: 0.18 }
  eavesBoard(k, [-0.07, -0.2], [wide + 0.07, -0.2], eaves - 0.1, board)
  eavesBoard(k, [wide + 0.07, deep + 0.2], [wing, deep + 0.2], eaves - 0.1, board)
  eavesBoard(k, [wing + 0.16, deep + 0.1], [wing + 0.16, rear + 0.08], 5.48, board)
  k.cyl(0.12, 2.75, 0.08, 0.04, 0.04, 5.5, '#33373a', 8)
  // White verges on both gables.
  const slope = (ridge - eaves) / (deep / 2),
    half = deep / 2 + 0.2,
    turn = Math.atan(slope),
    run = Math.hypot(half, half * slope)
  for (const u of [-0.075, wide + 0.075])
    for (const s of [-1, 1])
      k.box(
        u,
        ridge - (half * slope) / 2 - 0.1,
        -(deep / 2) + (s * half) / 2,
        0.04,
        0.17,
        run,
        '#e8e6df',
        s * turn
      )
}

// Hooped iron edging round the narrow bed, with the shrub at the west end.
function garden(k: Kit) {
  const iron = 'metal:#24282a'
  const hoops = (a: Vec2, b: Vec2) => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at(a[0], 0, -a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
      const n = Math.max(2, Math.round(long / 0.13)),
        gap = long / n
      for (let i = 0; i <= n; i++) k.cyl(i * gap, 0.2, 0, 0.006, 0.006, 0.44, iron, 5)
      for (let i = 0; i + 2 <= n; i++)
        archRing(k, (i + 1) * gap, 0.42, gap, iron, { deep: 0.012, thick: 0.012, z: (i % 2) * 0.012, sides: 6 })
      for (const y of [0.1, 0.3]) k.box(long / 2, y, 0, long, 0.012, 0.012, iron)
    })
  }
  const { u, v } = edges.edging,
    front = v[0] + 0.02
  hoops([u[0], front], [u[1], front])
  const beds = (u: Vec2, v: Vec2, tint: string) =>
    k.convexGround(
      box(u, v).map(([x, y]): Vec2 => [x, -y]),
      -0.012,
      tint
    )
  beds([0, 5.5], [-0.42, 0], 'aggregate:#a79a83')
  beds([5.5, wide], [-0.46, 0], 'flags:#b7b0a2')
  // Slabs from the pavement to the shop window and the house door.
  beds([wide, wide + 3.35], [-0.3, 2.9], 'flags:#b7b0a2')
  beds([wide, wide + 3.35], [vineryDoor - 0.6, vineryDoor + 0.6], 'flags:#b7b0a2')
  let n = 11
  const random = (scale = 1) => {
    n = (n * 16807) % 2147483647
    return (n / 2147483647) * scale
  }
  bush(k, random, 1.0, 0.24, 0.9, 1.5, laurel)
  bush(k, random, 1.75, 0.24, 0.62, 0.8, laurel)
}

const corner: BuildingDetail = {
  id: 'w134018346',
  name: '49 Vinery Road, the former corner shop',
  view: [2340.6, 645.6, 2334, 641, 2.9],
  wall: brick,
  roof: slates,
  eaves,
  mass(k, b) {
    const place = placeOn(k, b, ...edges.front(b.points))
    inPlan(k, place, () => {
      paintRoofs(k, place, [main, lean], 0.08)
      south(k, place)
      east(k, place)
      rest(k, place)
      if (place.inStreet) terrain(k, () => garden(k))
    })
    return true
  },
}
export default corner
