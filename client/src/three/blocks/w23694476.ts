import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  apron,
  bust,
  cartouche,
  carved,
  ear,
  hollow,
  ketton,
  mask,
  mottled,
  spandrel,
  valley,
  type Arms,
} from '../regional/magdaleneCarving'
import {
  coping,
  cut,
  dormerRoof,
  downpipe,
  dress,
  footing,
  frame,
  lead,
  lights,
  pitch,
  plate,
  quoins,
  rect,
  stack,
  wall,
  weathered,
  white,
  type Dormer,
  type Lights,
  type Point,
} from '../regional/magdaleneRiver'
import { walkHeight } from '../walkHeight'
import type { BuildingDetail } from './types'

// The Pepys Building, Magdalene College, c. 1670–1703. The court front is
// Ketton ashlar and every other face is brick. The description, room heights
// and the plan follow the Royal Commission survey and photographs.
// https://www.british-history.ac.uk/rchme/cambs/pp137-147
// https://historicengland.org.uk/listing/the-list/list-entry/1332183
// https://commons.wikimedia.org/wiki/File:Pepys_Library,_Magdalene_College_2024-03-14_(1).jpg
// https://commons.wikimedia.org/wiki/File:Pepys_Library,_Magdalene_College_2024-03-14_(3).jpg
// https://commons.wikimedia.org/wiki/File:Cambridge_-_Magdalene_College_-_1722.jpg
// https://commons.wikimedia.org/wiki/File:Bright%27s_Building_in_Magdalene_College,_Cambridge_-_geograph.org.uk_-_3904022.jpg
// https://www.geograph.org.uk/photo/5633827
// https://www.geograph.org.uk/photo/6453659
// Scaled from the photographs: storey heights ±0.2 m, openings ±0.3 m.
// The rear between the stair towers is largely hidden and is an estimate.
const brick = 'stock:#d6d4ce',
  band = 'stock:#b0aaa2',
  cove = 'plaster:#efe5cd'
const tile = 'slate:#c99f85',
  redTile = 'slate:#e6ac8c',
  rose = 'portland:#dfc3ad'
const sides = [-1, 1]
const motto = { font: 'Georgia,serif', weight: 500, height: 0.8, border: false, pixelsPerMetre: 420 }

// Roof planes pass through the wall face at `eaves`. Heights are above
// the arcade, which is level with the path across the court.
const slope = { eaves: 7.42, rise: 1.187 }
const ridge = 12.3,
  parapet = 0.2
const centre = 8.3,
  face = -0.18,
  back = -3.9
const spring = 2.02
const arches = [
  { x: -6.06, r: 1.02, rise: 1 },
  { x: -3.52, r: 1.02, rise: 1 },
  { x: 0, r: 1.24, rise: 1.07 },
  { x: 3.52, r: 1.02, rise: 1 },
  { x: 6.06, r: 1.02, rise: 1 },
]
type Arch = (typeof arches)[number]
const curve = ({ x, r, rise }: Arch, out = 0, n = 18): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n)
    return [x + (r + out) * Math.cos(a), spring + (rise + out) * Math.sin(a)]
  })

const cross = (x: number, sill: number, w: number, h: number, head: Lights['head'] = 'plain'): Lights => ({
  x,
  sill,
  w,
  h,
  n: 2,
  transom: 0.54,
  glazing: 'casement',
  head,
})
const pair = (x: number, sill: number, w: number, h: number, n = 2): Lights => ({
  x,
  sill,
  w,
  h,
  n,
  glazing: 'lead',
})

function arcade(k: Kit) {
  const wallBack = face - 0.55
  for (const arch of arches) {
    const inner = curve(arch),
      outer = curve(arch, 0.21),
      lip = curve(arch, 0.27)
    for (let i = 1; i < inner.length; i++) {
      const [a, b] = [inner[i - 1], inner[i]],
        [c, d] = [outer[i - 1], outer[i]]
      const z = face + 0.05
      // Soffit, moulded face and outer fillet of the archivolt.
      k.tri([...a, wallBack], [...b, z], [...a, z], ketton)
      k.tri([...a, wallBack], [...b, wallBack], [...b, z], ketton)
      k.tri([...a, z], [...d, z], [...c, z], dress)
      k.tri([...a, z], [...b, z], [...d, z], dress)
      const [e, f] = [lip[i - 1], lip[i]]
      const run = Math.hypot(f[0] - e[0], f[1] - e[1]),
        turn = Math.atan2(f[1] - e[1], f[0] - e[0])
      k.box((c[0] + d[0]) / 2, (c[1] + d[1]) / 2, face + 0.05, run + 0.02, 0.07, 0.13, weathered, 0, 0, turn)
      const [g, h] = [curve(arch, 0.1)[i - 1], curve(arch, 0.1)[i]]
      k.box(
        (g[0] + h[0]) / 2,
        (g[1] + h[1]) / 2,
        z,
        Math.hypot(h[0] - g[0], h[1] - g[1]) + 0.01,
        0.025,
        0.04,
        ketton,
        0,
        0,
        turn
      )
    }
  }
  // Columns carry each pair. Half-round responds close the ends.
  const column = (x: number, r: number) => {
    const z = (face + wallBack) / 2
    k.box(x, 0.14, z, r * 2.75, 0.28, 0.58, dress)
    k.cyl(x, 0.33, z, r * 1.2, r * 1.32, 0.1, dress, 16)
    k.cyl(x, 0.41, z, r * 1.08, r * 1.14, 0.07, dress, 16)
    k.cyl(x, 1.08, z, r * 0.88, r, 1.3, rose, 16)
    k.cyl(x, 1.76, z, r * 0.98, r * 0.94, 0.07, dress, 16)
    k.cyl(x, 1.84, z, r * 1.3, r * 1.02, 0.09, dress, 16)
    k.box(x, spring - 0.06, z, r * 2.85, 0.13, 0.64, dress)
  }
  for (const s of sides) {
    column(s * 4.79, 0.21)
    column(s * 7.13, 0.16)
    column(s * 2.45, 0.16)
    column(s * 1.31, 0.16)
  }
  // The covered walk behind: flags, a lime-washed wall and two stairs.
  const inside = '#fbf0d8',
    dim = '#5b5145'
  k.box(0, -0.02, (face + back) / 2, centre * 2, 0.14, face - back, 'flags:#cbbd9f')
  k.box(0, 3.42, (wallBack + back) / 2, centre * 2, 0.1, wallBack - back, inside)
  const doors = [-6.55, 6.55]
  plate(
    k,
    rect(-centre, 0, centre, 3.4),
    doors.map((x) => rect(x - 0.95, 0.02, x + 0.95, 2.75)),
    inside,
    back
  )
  k.box(0, 0.11, back + 0.02, centre * 2, 0.16, 0.04, '#d5c9b2')
  for (const s of sides) {
    k.at(s * centre, 0, 0, (-s * Math.PI) / 2, () =>
      plate(k, rect(s > 0 ? back : -wallBack, 0, s > 0 ? wallBack : -back, 3.4), [], inside, 0)
    )
    const x = s * 6.55
    k.box(x, 1.6, -7.02, 2.1, 3.3, 0.1, dim)
    for (const t of sides) k.box(x + t * 1.02, 1.6, (back - 7.04) / 2, 0.1, 3.3, 6.96 + back, dim)
    for (let i = 0; i < 9; i++) k.box(x, 0.1 + i * 0.17, back - 0.45 - i * 0.28, 1.86, 0.2, 0.32, '#7d5c48')
    const rail = x - s * 0.62
    k.box(rail, 0.72, back - 0.25, 0.13, 1.35, 0.13, white)
    k.box(rail, 1.95, back - 1.55, 0.09, 0.1, 3.05, white, 0.52)
    for (let i = 0; i < 8; i++) k.box(rail, 0.78 + i * 0.17, back - 0.5 - i * 0.28, 0.045, 0.95, 0.045, white)
    // White bench against the wall.
    const seat = s < 0 ? -4.55 : 3.6
    k.box(seat, 0.47, back + 0.36, 1.35, 0.06, 0.42, white)
    k.box(seat, 0.9, back + 0.15, 1.35, 0.09, 0.05, white)
    k.box(seat, 0.72, back + 0.15, 1.35, 0.05, 0.04, white)
    for (const t of sides) {
      k.box(seat + t * 0.62, 0.5, back + 0.15, 0.06, 0.88, 0.06, white)
      k.box(seat + t * 0.62, 0.26, back + 0.53, 0.06, 0.42, 0.06, white)
    }
  }
}

function balustrade(k: Kit) {
  const z = face - 0.1
  k.box(0, 9.47, z, 15.4, 0.14, 0.4, ketton)
  k.box(0, 10.02, z, 15.4, 0.13, 0.36, dress)
  k.box(0, 10.11, z, 15.44, 0.06, 0.44, weathered)
  const dies = [-7.55, -4.75, -1.86, 0, 1.86, 4.75, 7.55]
  dies.forEach((x, i) => {
    k.box(x, 9.75, z, 0.33, 0.44, 0.36, ketton)
    k.box(x, 9.75, z + 0.185, 0.2, 0.32, 0.02, dress)
    if (!i) return
    const left = dies[i - 1] + 0.165,
      width = x - 0.165 - left,
      n = Math.round(width / 0.3)
    for (let j = 0; j < n; j++) {
      const u = left + (width * (j + 0.5)) / n
      k.box(u, 9.57, z, 0.15, 0.06, 0.15, dress)
      k.cyl(u, 9.69, z, 0.082, 0.05, 0.18, dress, 8)
      k.cyl(u, 9.84, z, 0.043, 0.082, 0.13, dress, 8)
      k.cyl(u, 9.92, z, 0.07, 0.043, 0.06, dress, 8)
      k.box(u, 9.945, z, 0.14, 0.03, 0.14, dress)
    }
  })
}

// Giant order either side of the middle bay.
function order(k: Kit) {
  for (const s of sides) {
    const x = s * 1.86
    const block = (y: number, h: number, w: number, d: number, tint = dress) =>
      k.box(x, y, face + d / 2 - 0.03, w, h, d + 0.06, tint)
    block(0.1, 0.6, 1, 0.44, weathered)
    block(0.47, 0.14, 0.9, 0.36)
    block(1.95, 3.1, 0.77, 0.25)
    block(3.42, 0.1, 0.88, 0.31)
    block(3.58, 0.24, 0.77, 0.25)
    block(3.79, 0.14, 0.92, 0.34)
    block(3.9, 0.1, 1.06, 0.42, weathered)
    block(4.03, 0.16, 0.98, 0.38, weathered)
    block(4.62, 1.04, 0.72, 0.27)
    k.box(x, 4.62, face + 0.272, 0.52, 0.8, 0.02, rose)
    block(5.2, 0.14, 0.88, 0.35, weathered)
    block(5.33, 0.12, 0.98, 0.4, weathered)
    block(5.46, 0.14, 0.64, 0.24)
    block(7.02, 3, 0.5, 0.17)
    block(8.55, 0.08, 0.58, 0.22)
    for (const t of sides) k.cyl(x + t * 0.26, 8.7, face + 0.12, 0.13, 0.13, 0.22, carved, 14, Math.PI / 2)
    block(8.72, 0.12, 0.52, 0.2, carved)
    block(8.83, 0.08, 0.6, 0.24)
    block(9.02, 0.3, 0.52, 0.2)
  }
}

function pediment(k: Kit, x: number, kind: 'point' | 'round') {
  const base = 6.98,
    half = kind === 'round' ? 1.08 : 0.92,
    rise = kind === 'round' ? 0.82 : 0.72
  const z = face
  k.box(x, base - 0.18, z + 0.04, half * 1.7, 0.2, 0.12, ketton)
  k.box(x, base, z + 0.13, half * 2, 0.14, 0.34, dress)
  const n = kind === 'round' ? 14 : 2
  const edge = Array.from({ length: n + 1 }, (_, i): Vec2 => {
    if (kind === 'point') return [x + half * (i - 1), base + 0.06 + (i === 1 ? rise : 0)]
    const a = Math.PI * (1 - i / n)
    return [x + half * Math.cos(a), base + 0.06 + rise * Math.sin(a)]
  })
  plate(k, edge, [], ketton, z + 0.05)
  for (let i = 1; i <= n; i++) {
    const [a, b] = edge[i - 1],
      [c, d] = edge[i]
    const run = Math.hypot(c - a, d - b) + 0.05,
      turn = Math.atan2(d - b, c - a)
    const [u, v] = [(a + c) / 2, (b + d) / 2]
    k.box(u, v, z + 0.13, run, 0.11, 0.34, dress, 0, 0, turn)
    k.box(
      u - 0.075 * Math.sin(turn),
      v + 0.075 * Math.cos(turn),
      z + 0.16,
      run + 0.03,
      0.05,
      0.42,
      weathered,
      0,
      0,
      turn
    )
  }
}

function centreFront(k: Kit, base: number) {
  const upper = arches.map((a): Lights => ({ ...cross(a.x, 4.5, 1.18, 1.72), jamb: 0.15 }))
  const top = arches.map((a) => pair(a.x, 8, 0.9, 0.78))
  const [a, b, c, d, e] = arches.map((arch) => curve(arch))
  const floor = 0.05
  const opening = (...arcs: Vec2[][]): Vec2[] => {
    const ring = arcs.flat()
    return [[ring[0][0], floor], ...ring, [ring[ring.length - 1][0], floor]]
  }
  plate(
    k,
    rect(-centre - 1.2, base, centre + 1.2, 9.2),
    [opening(a, b), opening(c), opening(d, e), ...upper.map(cut), ...top.map(cut)],
    ketton,
    face
  )
  k.at(0, 0, face, 0, () => {
    // White blinds are drawn behind the library windows in most photographs.
    for (const o of upper) lights(k, { ...o, pane: 'glass:#aeb8bf' })
    for (const o of top) lights(k, o)
  })
  const busy = (x: number, y: number) =>
    arches.some((a) => Math.abs(x - a.x) < (y < 4.45 || y > 6.3 ? 1.15 : 0.82)) ||
    Math.abs(Math.abs(x) - 1.86) < 0.5
  mottled(k, [-7.6, 3.75, 7.6, 7.3], face + 0.007, (x, y) => !busy(x, y))
  mottled(k, [-7.6, 7.55, 7.6, 8.8], face + 0.007, (x, y) => !busy(x, y) || (y > 8.1 && !busy(x, 5)))
  arcade(k)
  order(k)
  // Moulded band at the first floor, breaking into the inscription.
  const span = centre - 2.2
  for (const s of sides) {
    const x = s * (2.2 + span / 2)
    k.box(x, 3.5, face + 0.04, span, 0.1, 0.12, dress)
    k.box(x, 3.6, face + 0.08, span, 0.09, 0.2, dress)
    k.box(x, 3.66, face + 0.09, span, 0.03, 0.24, lead)
    k.box(s * (2.2 + span / 2), 7.42, face + 0.025, span, 0.15, 0.09, weathered)
  }
  k.box(0, 3.42, face + 0.05, 2.95, 0.06, 0.16, dress)
  k.box(0, 3.63, face + 0.07, 2.95, 0.34, 0.16, '#17191c')
  k.sign(0, 3.63, face + 0.152, 2.9, 0.3, 'BIBLIOTHECA . PEPYSIANA . 1724', '#17191c', '#d9bb74', 0, {
    font: 'Georgia,serif',
    weight: 500,
    height: 0.66,
    tracking: 0.03,
    border: false,
    pixelsPerMetre: 340,
  })
  k.box(0, 3.85, face + 0.12, 2.95, 0.1, 0.28, dress)
  k.box(0, 3.915, face + 0.14, 2.95, 0.035, 0.34, lead)
  k.box(0, 7.42, face + 0.025, 3.2, 0.15, 0.09, weathered)

  const relief = face + 0.05
  for (const s of sides) {
    spandrel(k, s * -1.42, 3.36, s, relief)
    spandrel(k, s * 2.32, 3.42, s, relief)
    valley(k, s * 4.79, 3.4, relief)
  }
  arches.forEach((arch, i) => mask(k, arch.x, spring + arch.rise + 0.12, face + 0.11 + (i === 2 ? 0.02 : 0)))

  const arms: (Arms | undefined)[] = ['wray', undefined, 'pepys', undefined, 'peckard']
  arches.forEach(({ x }, i) => {
    const shield = arms[i]
    if (shield) {
      pediment(k, x, i === 2 ? 'round' : 'point')
      cartouche(k, x, i === 2 ? 7.5 : 7.34, face + 0.17, shield, i === 2 ? 1.25 : 1)
    } else {
      k.box(x, 6.52, face + 0.03, 1.55, 0.26, 0.1, ketton)
      k.box(x, 6.72, face + 0.09, 1.72, 0.1, 0.24, dress)
      k.box(x, 6.81, face + 0.13, 1.88, 0.09, 0.32, weathered)
      bust(k, x, 6.85, face + 0.13)
    }
    apron(k, x, i === 2 ? 4.46 : 4.33, i === 2 ? 1.5 : 1.28, i === 2 ? 0.52 : 0.6, face + 0.04)
  })
  // Consoles, side scrolls and the red motto panel of the middle bay.
  for (const s of sides) {
    k.box(s * 0.92, 5.55, face + 0.02, 0.2, 2.2, 0.08, ketton)
    k.box(s * 0.92, 6.66, face + 0.09, 0.2, 0.44, 0.2, carved)
    k.cyl(s * 0.92, 6.47, face + 0.14, 0.09, 0.09, 0.2, carved, 10, 0, 0, Math.PI / 2)
    for (const t of [-0.055, 0, 0.055]) k.box(s * 0.92 + t, 6.68, face + 0.2, 0.022, 0.38, 0.03, hollow)
    ear(k, s * 0.98, 4.78, face + 0.05, s)
  }
  k.box(0, 4.2, face + 0.1, 0.8, 0.27, 0.06, '#8d2f2b')
  k.sign(0, 4.26, face + 0.134, 0.62, 0.115, 'Cujusque is est', '#efe3c0', '#40372c', 0, motto)
  k.sign(-0.21, 4.135, face + 0.134, 0.32, 0.105, 'Mens', '#efe3c0', '#40372c', 0, motto)
  k.sign(0.21, 4.135, face + 0.134, 0.34, 0.105, 'Quisque', '#efe3c0', '#40372c', 0, motto)

  // Main entablature. It breaks forward over every window and pilaster.
  const cornice = (x: number, w: number, out: number) => {
    k.box(x, 8.92, face + out + 0.01, w, 0.07, 0.1, dress)
    k.box(x, 9.2, face + out + 0.05, w + 0.06, 0.1, 0.2, dress)
    k.box(x, 9.3, face + out + 0.1, w + 0.16, 0.1, 0.32, dress)
    k.box(x, 9.38, face + out + 0.13, w + 0.24, 0.05, 0.4, weathered)
  }
  cornice(0, 18.7, 0)
  for (const { x } of arches) cornice(x, 1.25, 0.06)
  for (const s of sides) cornice(s * 1.86, 0.56, 0.18)
  balustrade(k)
  for (const s of sides) {
    k.at(s * 7.78, 0, face, 0, () => downpipe(k, 0, 0.05, 8.95, 'metal:#757a7c', 0.1))
  }
}

const model: BuildingDetail = {
  id: 'w23694476',
  name: 'Pepys Library',
  aliases: ['Pepys Building', 'Bibliotheca Pepysiana'],
  view: [-66, -727.5, -45.55, -745.6, 5.6],
  wall: brick,
  roof: tile,
  eaves: 9.4,
  mass(k, site) {
    const n = site.points.length
    const f = frame(site.points[n - 1], site.points[0])
    const p = site.points.map(f.local)
    // The court rises towards the north-west. Set the floor by the middle arch.
    const datum = k.scope === 'building' ? 0 : walkHeight(...f.world([0, 0.6])) - foundationLevel(site) + 0.02
    const foot = (a: Vec2, b: Vec2) => footing(k, site, f, a, b) - datum
    k.at(f.x, datum, f.z, f.yaw, () => {
      const front = foot(p[n - 1], p[0])
      centreFront(k, front)

      // The two wings run back from their gables as separate roofs.
      const { eaves, rise } = slope
      const over = 0.32
      for (const s of sides) {
        const [outer, far, near] = s > 0 ? [p[0], p[1], p[2]] : [p[11], p[10], p[9]]
        const inner: Vec2 = [s * centre, 0]
        const tint = s > 0 ? tile : redTile
        const half = Math.abs(outer[0] - inner[0]) / 2
        const top = eaves + rise * half
        const a: Point = [(outer[0] + inner[0]) / 2, top, -0.3],
          b: Point = [(far[0] + near[0]) / 2, top, (far[1] + near[1]) / 2 + 0.3]
        const drop = eaves - rise * over
        pitch(k, [a, b, [far[0] + s * over, drop, far[1] + 0.3], [outer[0] + s * over, drop, -0.3]], tint)
        pitch(k, [a, b, [near[0] - s * over, drop, near[1] + 0.3], [inner[0] - s * over, drop, -0.3]], tint)
        k.rod(...a, ...b, 0.1, tint, 6)

        // Court front of the wing.
        const mid = a[0]
        const rows = (x: number): Lights[] => [
          cross(x, 0.8, 1.12, 1.66),
          cross(x, 4.5, 1.15, 1.6, 'cornice'),
          cross(x, 7.9, 0.95, 1.2),
        ]
        const openings = [s * 11.15, s * 13.8].flatMap(rows)
        const hip = eaves + parapet,
          apex = top + parapet
        const [l, r] = s > 0 ? [inner[0], outer[0]] : [outer[0], inner[0]]
        plate(
          k,
          [
            [l, front],
            [r, front],
            [r, hip],
            [mid, apex],
            [l, hip],
          ],
          openings.map(cut),
          ketton
        )
        for (const o of openings) lights(k, o)
        mottled(k, [l + 0.62, 0.55, r - 0.62, 11.2], 0.007, (x, y) => {
          if (y > hip + (apex - hip) * (1 - Math.abs(x - mid) / half) - 0.35) return false
          if (y > 3.1 && y < 3.75) return false
          return !openings.some(
            (o) => Math.abs(x - o.x) < o.w / 2 + 0.24 && y > o.sill - 0.15 && y < o.sill + o.h + 0.5
          )
        })
        // Return where the wing stands a little forward of the arcade.
        k.at(inner[0], 0, 0, (-s * Math.PI) / 2, () => {
          const d = [0, -face].map((v) => (s > 0 ? -v : v)).sort((u, v) => u - v)
          plate(k, rect(d[0], front, d[1], hip), [], ketton)
        })
        quoins(k, l, 1, 0.55, 3.45, ketton, 0.04)
        quoins(k, r, -1, 0.55, 3.45, ketton, 0.04)
        quoins(k, l, 1, 3.75, hip - 0.55, ketton, 0.04)
        quoins(k, r, -1, 3.75, hip - 0.55, ketton, 0.04)
        const w = r - l
        k.box(mid, (0.42 + front) / 2, 0.03, w + 0.1, 0.42 - front, 0.12, weathered)
        k.box(mid, 0.45, 0.02, w + 0.06, 0.08, 0.14, dress)
        k.box(mid, 3.5, 0.03, w + 0.06, 0.1, 0.12, dress)
        k.box(mid, 3.6, 0.06, w + 0.12, 0.09, 0.2, dress)
        k.box(mid, 3.66, 0.07, w + 0.14, 0.03, 0.24, lead)
        for (const t of sides) {
          const edge = t < 0 ? l : r
          const inward = t === -s
          // Kneeler cut like the section of a coved cornice.
          if (!inward)
            for (const [y, out] of [
              [hip - 0.62, 0.1],
              [hip - 0.42, 0.2],
              [hip - 0.2, 0.32],
            ])
              k.box(edge + (t * out) / 2, y, -0.17, out, 0.22, 0.5, dress)
          coping(
            k,
            [edge + t * (inward ? 0.02 : 0.33), hip - (inward ? 0.02 : 0.38)],
            [mid, apex],
            weathered,
            0.52,
            0.17
          )
        }
        stack(k, mid, -0.5, apex - 1, 13.95, 1.42, 0.98, ketton, { cap: dress })

        // Three-quarter gable and second stack over the inner slope.
        const peak = s * 9.62,
          step = s * 11.4,
          foot2 = s * 7.45
        const ring: Vec2[] = [
          [step, 8.6],
          [step, 11.35],
          [peak + s * 0.5, 11.35],
          [peak + s * 0.5, 11.9],
          [peak - s * 0.5, 11.9],
          [foot2, 9.55],
          [foot2, 9.1],
          [s * 9, 8],
        ]
        plate(k, ring, [], ketton, face + 0.004)
        plate(k, ring, [], ketton, face - 0.5)
        k.box((step + peak + s * 0.5) / 2, 11.4, face - 0.24, Math.abs(step - peak) - 0.4, 0.14, 0.6, weathered)
        coping(k, [foot2 - s * 0.08, 9.5], [peak - s * 0.48, 11.93], weathered, 0.6, 0.15, face + 0.06)
        k.box(foot2, 9.55, face - 0.23, 0.3, 0.5, 0.56, ketton)
        stack(k, peak, face - 0.42, 11.2, 13.85, 1.08, 0.86, ketton, { cap: dress })
      }

      // Roof of the centre, with a lead gutter behind the balustrade.
      const rear = (p[5][1] + p[6][1]) / 2,
        spine = rear + (ridge - 0.05 - eaves) / rise
      const gutter = spine + (ridge - 0.05 - 9.36) / rise
      const reach = 12.3
      pitch(
        k,
        [
          [-reach, ridge - 0.05, spine],
          [reach, ridge - 0.05, spine],
          [centre + 1, 9.36, gutter],
          [-centre - 1, 9.36, gutter],
        ],
        tile
      )
      pitch(
        k,
        [
          [-reach, ridge - 0.05, spine],
          [reach, ridge - 0.05, spine],
          [centre, eaves - rise * over, rear - over],
          [-centre, eaves - rise * over, rear - over],
        ],
        tile
      )
      pitch(
        k,
        [
          [-centre - 1.2, 9.37, face - 0.2],
          [centre + 1.2, 9.37, face - 0.2],
          [centre + 1.2, 9.37, gutter - 0.1],
          [-centre - 1.2, 9.37, gutter - 0.1],
        ],
        lead
      )
      k.rod(-reach, ridge - 0.05, spine, reach, ridge - 0.05, spine, 0.1, tile, 6)
      k.box(7.2, 12.15, spine - 0.3, 0.75, 1, 0.6, 'brick:#d9a68e')
      k.box(7.2, 12.68, spine - 0.3, 0.85, 0.12, 0.7, 'brick:#b98672')

      brickFaces(k, p, foot)
    })
    return true
  },
}

// Brick elevations. `up` paints whatever breaks through the eaves.
function brickFaces(k: Kit, p: Vec2[], foot: (a: Vec2, b: Vec2) => number) {
  const { eaves, rise } = slope
  const level = eaves - rise * 0.32
  function face(
    i: number,
    j: number,
    openings: Lights[],
    { corners = false, gable = false, tower = false }: { corners?: boolean; gable?: boolean; tower?: boolean },
    up?: (w: number) => void
  ) {
    const [a, b] = [p[i], p[j]]
    wall(k, a, b, (w) => {
      const base = foot(a, b)
      const top = gable ? eaves + parapet : eaves - 0.05
      const ring: Vec2[] = rect(-w / 2, base, w / 2, top)
      if (gable) ring.splice(3, 0, [0, top + (rise * w) / 2])
      plate(k, ring, openings.map(cut), brick)
      for (const o of openings) lights(k, o)
      k.box(0, (0.45 + base) / 2, 0.02, w + 0.04, 0.45 - base, 0.08, band)
      k.box(0, 3.55, 0.02, w + 0.04, 0.2, 0.08, band)
      k.box(0, 3.67, 0.02, w + 0.05, 0.05, 0.1, dress)
      if (corners) {
        quoins(k, -w / 2, 1, 0.45, eaves - (tower ? 0.1 : 0.8))
        quoins(k, w / 2, -1, 0.45, eaves - (tower ? 0.1 : 0.8))
      }
      if (!gable && !tower) eavesCove(k, w, level)
      up?.(w)
    })
  }
  const four = (centres: number[], w: number): Lights[] =>
    centres.flatMap((c) => [cross(c - w / 2, 0.78, 1, 1.6), cross(c - w / 2, 4.6, 1, 1.62)])
  // Three brick dormers on the river side and the garden side.
  const dormers = (red: string) => (w: number) => {
    for (const d of [
      { x: 3.3 - w / 2, w: 1.85, back: 0.4, shoulder: 9.05, apex: 10.2 },
      { x: 0.05, w: 3.55, back: 0.3, shoulder: 9.1, apex: 11.25 },
      { x: w / 2 - 3.2, w: 1.85, back: 0.4, shoulder: 9.05, apex: 10.2 },
    ])
      brickDormer(k, d, d.w > 3 ? pair(0, 8.2, 1.95, 0.84, 4) : pair(0, 8.2, 0.9, 0.82), red)
  }
  const river = 16.48,
    garden = 16.7
  face(0, 1, four([3.4, 7.4, 9.6, 13.6], river), { corners: true }, dormers(tile))
  face(10, 11, four([3.3, 7.1, 9.3, 13.4], garden), { corners: true }, dormers(redTile))
  for (const [i, j] of [
    [1, 2],
    [9, 10],
  ])
    face(
      i,
      j,
      [cross(-0.2, 0.78, 1, 1.6), cross(-0.2, 4.6, 1, 1.62), pair(-0.2, 8, 0.95, 1.05)],
      { corners: true, gable: true },
      (w) => {
        const top = eaves + parapet,
          apex = top + (rise * w) / 2
        for (const s of sides) {
          coping(k, [s * (w / 2 + 0.33), top - 0.38], [0, apex], dress, 0.5, 0.16)
          k.box(s * (w / 2 + 0.16), top - 0.45, -0.17, 0.32, 0.3, 0.46, dress)
          k.box(s * (w / 2 + 0.08), top - 0.7, -0.17, 0.16, 0.24, 0.46, dress)
        }
        for (const x of [-0.42, 0, 0.42]) k.box(x, apex - 1.55, 0, 0.17, 0.17, 0.05, '#2f2a27')
      }
    )
  // Inner returns and the two stair towers in the angles.
  face(2, 3, [], {})
  face(8, 9, [], {})
  for (const [i, j] of [
    [3, 4],
    [7, 8],
  ])
    face(i, j, [pair(0, 2.1, 0.62, 0.75), pair(0, 5.2, 0.62, 0.8)], { corners: true, tower: true }, (w) => {
      const top = 8.9,
        apex = top + (rise * w) / 2
      const window = pair(0, 7.75, 0.62, 0.8)
      plate(
        k,
        [...rect(-w / 2, eaves - 0.2, w / 2, top).slice(0, 3), [0, apex], [-w / 2, top]],
        [cut(window)],
        brick,
        0.002
      )
      lights(k, window)
      quoins(k, -w / 2, 1, eaves - 0.4, top)
      quoins(k, w / 2, -1, eaves - 0.4, top)
      dormerRoof(
        k,
        { x: 0, w, back: 0, shoulder: top, apex },
        { eaves: eaves - rise * 2.25, rise },
        brick,
        tile,
        0.12
      )
      for (const s of sides) coping(k, [s * (w / 2 + 0.1), top - 0.1], [0, apex + 0.04], dress, 0.24, 0.1, 0.05)
    })
  face(4, 5, [pair(0, 2.1, 0.6, 0.75)], { tower: true })
  face(6, 7, [pair(0, 2.1, 0.6, 0.75)], { tower: true })
  // Recessed centre. The middle of its wall rises to a third gable.
  face(
    5,
    6,
    [
      pair(-4, 2, 0.85, 0.85),
      pair(-1.5, 2, 0.85, 0.85),
      pair(1.5, 2, 0.85, 0.85),
      pair(4, 2, 0.85, 0.85),
      cross(-1.5, 4.6, 1, 1.62),
      cross(1.5, 4.6, 1, 1.62),
    ],
    {},
    () => {
      const w = 4.7,
        shoulder = 8.9,
        apex = shoulder + (rise * w) / 2
      const windows = [pair(-1.05, 8, 0.9, 1), pair(1.05, 8, 0.9, 1)]
      plate(
        k,
        [
          [-w / 2, level - 0.3],
          [w / 2, level - 0.3],
          [w / 2, shoulder],
          [0, apex],
          [-w / 2, shoulder],
        ],
        windows.map(cut),
        brick,
        0.36
      )
      k.at(0, 0, 0.36, 0, () => windows.forEach((o) => lights(k, o)))
      for (const s of sides)
        k.box(s * (w / 2 - 0.02), (level + shoulder) / 2, 0.16, 0.04, shoulder - level + 0.5, 0.4, brick)
      dormerRoof(k, { x: 0, w, back: -0.34, shoulder, apex }, slope, brick, tile)
    }
  )
  // White casement dormers on the inner slopes and the rear of the centre.
  wall(k, p[5], p[6], (w) => {
    for (const s of sides) boxDormer(k, s * (w / 2 - 1.25))
  })
  wall(k, p[2], p[3], (w) => boxDormer(k, 0.3 - w / 6))
  wall(k, p[8], p[9], (w) => boxDormer(k, w / 6))
}

function eavesCove(k: Kit, w: number, level: number) {
  k.box(0, level - 0.5, 0.04, w + 0.06, 0.09, 0.12, cove)
  k.box(0, level - 0.27, 0.13, w + 0.12, 0.47, 0.1, cove, 0.52)
  k.box(0, level - 0.03, 0.18, w + 0.4, 0.11, 0.36, cove)
  k.box(0, level + 0.035, 0.31, w + 0.46, 0.07, 0.1, 'metal:#54524d')
}

function brickDormer(k: Kit, d: Dormer, window: Lights, red: string) {
  const { eaves, rise } = slope
  const low = eaves + rise * d.back - 0.1
  k.at(d.x, 0, -d.back, 0, () => {
    plate(
      k,
      [
        [-d.w / 2, low],
        [d.w / 2, low],
        [d.w / 2, d.shoulder],
        [0, d.apex],
        [-d.w / 2, d.shoulder],
      ],
      [cut(window)],
      brick
    )
    lights(k, window)
    k.box(0, low + 0.1, 0.03, d.w + 0.08, 0.05, 0.1, lead)
    for (const s of sides)
      coping(k, [(s * d.w) / 2 + s * 0.1, d.shoulder - 0.1], [0, d.apex + 0.05], dress, 0.2, 0.08, 0.06)
  })
  dormerRoof(k, d, slope, brick, red)
}

function boxDormer(k: Kit, x: number) {
  const { eaves, rise } = slope
  const back = 0.75,
    foot = eaves + rise * back,
    top = foot + 1
  k.at(x, 0, -back, 0, () => {
    k.box(0, (foot + top) / 2 - 0.05, -0.45, 1.5, top - foot + 0.1, 0.9, white)
    for (const s of [-1, 0, 1]) {
      k.box(s * 0.46, foot + 0.52, 0.01, 0.38, 0.74, 0.02, 'glass:#3b4757')
      k.box(s * 0.46, foot + 0.52, 0.026, 0.024, 0.74, 0.016, white)
      k.box(s * 0.46, foot + 0.52, 0.026, 0.38, 0.024, 0.016, white)
    }
    k.box(0, top + 0.04, -0.42, 1.66, 0.09, 1.1, lead)
  })
}
export default model
