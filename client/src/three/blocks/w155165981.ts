import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  block,
  brick,
  bronze,
  concrete,
  dark,
  drum,
  face,
  felt,
  inCourt,
  light,
  lining,
  onWall,
  opening,
  pale,
  parapet,
  pierced,
  plate,
  skin,
  upright,
  weathered,
  type Hole,
} from '../regional/newHallCourt'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Dining hall and kitchen of Murray Edwards College, built as New Hall by
// Chamberlin, Powell and Bon in 1962 to 1966. Listed building 1331922.
// Plan: OpenStreetMap. Levels of the dome, slab, roofs and vault: Environment
// Agency lidar. Court side: Cmglee, September 2014,
//   https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_New_Hall_Fountain_Court.jpg
// Garden side: the college's own view of June 2024. Road side: N Chadwick, 2019 and
//   2020, https://www.geograph.org.uk/photo/6674885 and /6964265
// The widths of the petals and gores, the joint between brick and concrete on the
// towers, the half domes and the flue are measured from these views. Estimated:
// the walls that face the kitchen yard and the two light wells.
const petal = 'matte:#d8d5c9',
  reveal = 'matte:#cecbbe',
  gore = 'matte:#c0bbab',
  seamed = 'metal:#c3c7c7',
  white = '#eceae3'

const slab = 24.78,
  soffit = 24.1,
  sill = 22.75,
  half = 4.9

/** Point on a dome of the given radius and height, t of a right angle above its foot. */
const onDome = (r: number, h: number, t: number, turn: number, lift = 1): P3 => {
  const up = (t * Math.PI) / 2
  return [
    r * lift * Math.cos(up) * Math.cos(turn),
    slab - 0.06 + h * lift * Math.sin(up),
    r * lift * Math.cos(up) * Math.sin(turn),
  ]
}

/**
 * Eight smooth leaves over a smaller shell. Seen from outside, the right-hand edge
 * of every gap is sharp and the left-hand one splays inwards under an arch.
 */
function dome(k: Kit) {
  const rings = 20,
    top = 0.932,
    [leaf, gap, arch] = [15, 7.5, 3].map((deg) => (deg * Math.PI) / 180)
  const heights = Array.from({ length: rings + 1 }, (_, i) => (i / rings) * top)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      b = a + Math.PI / 8
    // One edge of each leaf stands proud, as if it lapped the next.
    const across = Array.from({ length: 9 }, (_, j) => 1 - j / 4)
    skin(
      k,
      heights.map((t) => across.map((v) => onDome(8.4, 9.7, t, a + v * leaf, 1.008 + 0.008 * v))),
      petal,
      // Rain has stained the upper half in streaks.
      (j, m) => 1 - (0.05 + 0.17 * Math.abs(Math.sin(m * 2.1 + i * 1.3))) * Math.min(1, (j / rings) * 1.4)
    )
    const right = b - gap + 0.006,
      left = (t: number) => {
        const u = Math.min(1, Math.max(0, (t - 0.42) / 0.36))
        return right + (b + arch - right) * Math.sqrt(1 - u * u)
      }
    skin(
      k,
      heights.map((t) => [onDome(8.4, 9.7, t, b + gap), onDome(7.35, 8.5, t, left(t))]),
      reveal
    )
    skin(
      k,
      heights.map((t) => [onDome(7.35, 8.5, t, right), onDome(8.4, 9.7, t, b - gap, 1.016)]),
      reveal,
      () => 0.8
    )
    // Concrete to three fifths of the height, then a window under the arch.
    skin(
      k,
      heights.map((t) => [left(t), (left(t) + right) / 2, right].map((turn) => onDome(7.35, 8.5, t, turn))),
      (row) => (row < 13 ? gore : 'glass:#5d696b')
    )
  }
  k.cyl(0, 34.42, 0, 0.98, 1.06, 0.14, weathered, 16)
  k.cyl(0, 34.5, 0, 0.7, 0.78, 0.06, dark, 16)
}

/** The hall under the dome: four broad arms with a strip of windows below the slab. */
function hall(k: Kit) {
  const [w, d] = [5.3, 10.5]
  const ring: Vec2[] = [
    [-w, d],
    [w, d],
    [d, w],
    [d, -w],
    [w, -d],
    [-w, -d],
    [-d, -w],
    [-d, w],
  ]
  sheet(
    k,
    ring.map(([x, z]): P3 => [x, slab, z]),
    weathered
  )
  sheet(k, ring.map(([x, z]): P3 => [x, soffit, z]).reverse(), concrete)
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % 8]
    onWall(k, p, q, (run) => {
      face(k, 0, run, soffit, soffit + 0.3, 0, weathered, [1.12, 1.02])
      face(k, 0, run, soffit + 0.3, slab, 0, weathered, [1.02, 0.72])
    })
  })
  // Garden, kitchen, orchard and court sides, each down to the roof in front of it
  ;[18.5, 22.3, 18.5, 18.4].forEach((foot, i) =>
    k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      block(k, [-half, half], [foot, sill], [9.5, 10.1], brick, 'flr')
      k.box(0, sill + 0.03, 10.02, 2 * half, 0.07, 0.2, concrete)
      light(k, [-half, sill, 2 * half, soffit - sill], 9.98, pale, { posts: [2.45, 4.9, 7.35], bar: 0.08 })
      block(k, [-half, half], [sill, soffit], [9.5, 9.98], dark, 'lr')
      // A slot of glass from the court to the slab where each tower meets the hall
      for (const s of [-1, 1]) {
        const x = s * (half + 0.5)
        face(k, x - 0.5, x + 0.5, 13.3, soffit, 9.62, 'glass:#3d484c')
        for (const y of [sill, 21.5, 20.3, 19.1, ...(i === 3 ? [17.7, 16.3, 15.6, 14.4] : [])])
          k.box(x, y, 9.66, 1, y === 19.1 || y === 15.6 ? 0.3 : 0.14, 0.12, concrete)
      }
    })
  )
  block(k, [-half, half], [13.3, 18.7], [9.6, 11.05], brick, 'lrt')
  block(k, [-half, half], [13.3, 18.7], [-12, -9.6], brick, 'lrt')
  // Brick bays stand out below the windows on the garden, court and orchard sides.
  block(k, [-2.75, 2.7], [18.5, 22.95], [10.1, 11], brick, 'flrt')
  block(k, [-12, -10.1], [18.4, 22.5], [-0.4, 3.5], brick, 'fblt')
  block(k, [-2.4, 2.4], [18.5, 22.9], [-11, -10.1], brick, 'blrt')
}

const joint = 22.9,
  spring = 25.1
/** Round brick tower with half a concrete dome. Its flat glazed side faces the hall. */
function tower(k: Kit, x: number, z: number, slit: boolean) {
  const out = Math.atan2(z, x),
    r = 3.1
  k.at(x, 0, z, 0, () => {
    drum(k, 3, [out - 2.5, out + 2.5], [13.3, joint], brick)
    drum(k, 3.03, [out - 2, out + 2], [13.3, 14.05], '#ccd0c8')
    const turns = Array.from({ length: 15 }, (_, i) => out + Math.PI / 2 - (i / 14) * Math.PI)
    const rows: [r: number, y: number][] = [
      [3, joint],
      [r, joint + 0.06],
      [r, 24.2],
      [r, spring],
      ...[0.2, 0.4, 0.6, 0.8, 1].map((t): [number, number] => [
        r * Math.cos((t * Math.PI) / 2),
        spring + 2.8 * Math.sin((t * Math.PI) / 2),
      ]),
    ]
    skin(
      k,
      rows.map(([d, y]) => turns.map((a): P3 => [d * Math.cos(a), y, d * Math.sin(a)])),
      (row) => (row < 3 ? 'plaster:#dad8cd' : 'plaster:#d8cfc6'),
      (j, i) => (j < 2 ? 1.12 : j === 2 ? 1.05 : 0.9 - 0.06 * (j - 3)) - 0.06 * Math.abs(Math.sin(i * 1.7 + x))
    )
    if (slit)
      k.at(0, 0, 0, Math.PI / 2 - out + (x < 0 ? 0.7 : -0.7), () => {
        k.box(0, 20.6, 2.95, 0.55, 1.4, 0.16, concrete)
        k.box(0, 20.6, 3, 0.4, 1.25, 0.12, dark)
      })
  })
  k.at(x, 0, z, Math.atan2(-Math.cos(out), -Math.sin(out)), () => {
    const outline = (s: number, y: number): Vec2[] => [
      [-r * s, y],
      [r * s, y],
      ...Array.from({ length: 11 }, (_, i): Vec2 => {
        const a = (i / 10) * Math.PI
        return [r * s * Math.cos(a), spring + 2.8 * s * Math.sin(a)]
      }),
    ]
    upright(k, outline(1, joint), 0, weathered)
    upright(k, outline(0.86, slab + 0.15), 0.03, 'glass:#6d8085')
    for (const s of [-0.9, 0, 0.9]) k.box(s, 26, 0.05, 0.07, 2.4, 0.06, pale)
  })
}

/** Two brick storeys in front of the hall, with the only door to the court. */
function courtBox(k: Kit) {
  const [left, right] = [-4.4, 5.17],
    front = -17.17,
    low = 13.1,
    top = 17.8
  onWall(k, [front, left], [front, right], (w) => {
    const tall: Hole = [4.05, low, 2.35, 4.62]
    parapet(k, 0, w, top, 18.8, concrete)
    pierced(k, [0, w], [low, top], [tall], brick)
    lining(k, tall, 0.55, brick)
    const [x, , span] = tall
    light(k, [x, 16.5, span, 1.22], -0.4, bronze, { posts: [span / 2] })
    k.box(x + span / 2, 16.2, -0.27, span, 0.6, 0.5, concrete)
    face(k, x, x + span, 15.6, 15.9, -0.5, dark)
    k.box(x + span / 2, 15.52, -0.27, span, 0.2, 0.5, concrete)
    light(k, [x, low, span, 2.32], -0.42, '#7c2f2b', {
      posts: [span / 2 - 0.05, span / 2 + 0.05],
      rails: [1],
      bar: 0.11,
    })
    for (const s of [-0.16, 0.16])
      k.rod(x + span / 2 + s, 14.2, -0.32, x + span / 2 + s, 14.95, -0.32, 0.018, pale, 6)
  })
  const slot = (k: Kit, a: Vec2, b: Vec2, x: number) =>
    onWall(k, a, b, (w) => {
      parapet(k, 0, w, top, 18.8, concrete)
      const hole: Hole = [x, low, 0.45, 4.55]
      pierced(k, [0, w], [low, top], [hole], brick)
      opening(k, hole, 0.4, bronze)
    })
  slot(k, [-10.9, left], [front, left], 3.95)
  slot(k, [front, right], [-10.9, right], 1.9)
  plate(k, front, left, -9.6, right, 18.45, felt)
}

// Section of the kitchen roof: distance from the hall, then level.
const crest = 17.5,
  wall = 20.02
const curve = (r: number, h: number) =>
  Array.from({ length: 10 }, (_, i): Vec2 => {
    const a = ((i / 9) * 86 * Math.PI) / 180
    return [17.3 + r * Math.cos(a), 19.9 + h * Math.sin(a)]
  })
const outer = curve(2.72, 4),
  under = curve(2.42, 3.62),
  flat = 22.5,
  heel: Vec2 = [16.6, flat]
const [north, south] = [-12, 12.3],
  hood = 0.95

function kitchen(k: Kit) {
  const near = 13.35
  // Boxy link and the flat part
  plate(k, 9.6, -4.85, near, 4.45, flat, felt)
  plate(k, near, north, heel[0], south, flat, felt)
  onWall(k, [near, -4.85], [9.6, -4.85], (w) => {
    const hole: Hole = [1.5, 19.6, 0.5, 1.7]
    pierced(k, [0, w], [13.9, flat], [hole], brick)
    opening(k, hole, 0.2, bronze)
  })
  onWall(k, [9.6, 4.45], [near, 4.45], (w) => face(k, 0, w, 13.9, flat, 0, brick))
  onWall(k, [near, north], [near, -4.85], (w) => face(k, 0, w, 13.9, flat, 0, brick))
  onWall(k, [near, 4.45], [near, south], (w) => face(k, 0, w, 13.9, flat, 0, brick))

  // The vault runs on past both gables as a hood.
  const [from, to] = [north - hood, south + hood]
  skin(
    k,
    outer.map(([x, y]): P3[] => [
      [x, y, to],
      [x, y, from],
    ]),
    seamed
  )
  skin(
    k,
    [heel, outer[9]].map(([x, y]): P3[] => [
      [x, y, from],
      [x, y, to],
    ]),
    'matte:#8f918e'
  )
  for (const [x, y] of outer) k.rod(x, y, from, x, y, to, 0.035, seamed, 4)
  for (const [end, s] of [
    [north, -1],
    [south, 1],
  ]) {
    const lip = end + s * hood
    skin(
      k,
      under.map(([x, y]): P3[] => [
        [x, y, Math.min(end, lip)],
        [x, y, Math.max(end, lip)],
      ]),
      'metal:#7f8688'
    )
    // Gable, seen from outdoors. X runs from the middle of the kitchen.
    const middle = 16.7,
      X = (x: number) => s * (x - middle)
    k.at(middle, 0, end, s > 0 ? 0 : Math.PI, () => {
      const at = ([x, y]: Vec2): Vec2 => [X(x), y]
      const [l, r] = [X(near), X(17.25)].sort((a, b) => a - b)
      face(k, l, r, 18.4, flat, 0, brick)
      upright(k, [at([16.62, flat]), at([17.25, flat]), at([17.25, 23.4])], 0, seamed)
      upright(
        k,
        [[X(17.25), 18.4], [X(wall - 0.3), 18.4], ...under.map(at), [X(17.25), 23.5]],
        -0.12,
        'glass:#66797c'
      )
      upright(k, [...outer.map(at), ...[...under].reverse().map(at)], hood, white)
      // White frame round the glass, and struts that brace the hood
      for (let i = 1; i < under.length; i++)
        k.rod(...at(under[i - 1]), -0.04, ...at(under[i]), -0.04, 0.07, white, 6)
      for (const i of [1, 3, 5, 7, 9]) {
        const p = at(under[i]),
          q = at(under[Math.max(0, i - 2)])
        k.rod(...p, 0, ...p, hood - 0.05, 0.04, 'matte:#77736c', 5)
        k.rod(...p, hood - 0.05, ...q, 0, 0.03, 'matte:#77736c', 5)
      }
      k.box(X(17.3), 20.9, -0.05, 0.12, 5, 0.12, white)
      k.box((X(17.3) + X(19.65)) / 2, 20.7, -0.06, 2.3, 0.1, 0.1, white)
      k.box(X(18.35), 19.6, -0.05, 0.1, 2.2, 0.1, white)
    })
  }
  // Yard side. The lodge stands close to its north end.
  onWall(k, [wall, south + 0.12], [wall, north], (w) => {
    const door: Hole = [south - 1.67 - 0.95, 14.55, 1.9, 2.3],
      lights = [1.3, 4.1, 6.9, 12.9].map((x): Hole => [x, 17.5, 1.9, 0.9])
    pierced(k, [0, w], [14.1, 19.45], [door, ...lights], brick)
    lining(k, door, 0.18, brick)
    light(k, door, -0.18, '#8d9292', { posts: [0.92, 0.98], glass: 'matte:#a3a8a7' })
    for (const s of [-0.18, 0.18]) k.box(door[0] + 0.95 + s, 15.6, -0.1, 0.04, 0.3, 0.05, pale)
    for (const hole of lights) opening(k, hole, 0.2, bronze, { posts: [0.95] })
    face(k, 0, w, 19.45, 20, 0, weathered, [1.1, 0.9])
    for (const x of [6.9, 8.1]) {
      k.box(x + 0.45, 15.6, 0.02, 0.95, 0.75, 0.06, 'metal:#8d9292')
      for (let i = 0; i < 5; i++)
        k.box(x + 0.45, 15.34 + i * 0.13, 0.06, 0.85, 0.05, 0.03, 'metal:#6d7376', 0.5)
    }
  })
  k.cyl(20.55, 19.6, 11.4, 0.52, 0.52, 10.8, 'plaster:#c2c0ba', 16)
  k.cyl(20.55, 25.02, 11.4, 0.45, 0.45, 0.05, '#3a3b3b', 16)
  // A raking wall screens the light well from the garden.
  for (const s of [1, -1])
    k.at(11.6, 0, s > 0 ? south : south - 0.3, s > 0 ? 0 : Math.PI, () =>
      upright(
        k,
        [
          [-1.75, 18.4],
          [1.75, 18.4],
          [1.75, flat],
          [-1.1, 21],
          [-1.75, 21],
        ].map(([x, y]): Vec2 => [s * x, y]),
        0,
        brick
      )
    )
  sheet(
    k,
    [
      [10.5, 21, south],
      [near, flat, south],
      [near, flat, south - 0.3],
      [10.5, 21, south - 0.3],
    ],
    concrete
  )
}

const model: BuildingDetail = {
  id: 'w155165981',
  name: 'Murray Edwards College Dome',
  aliases: ['New Hall', 'New Hall Dome'],
  view: [-635.4, -1103.4, -611.5, -1133.4, 11],
  wall: brick,
  eaves: 10.57,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 46) return false
    inCourt(k, site, () => {
      dome(k)
      hall(k)
      for (const x of [-8.1, 8.1]) for (const z of [-7.95, 7.95]) tower(k, x, z, z > 0)
      courtBox(k)
      kitchen(k)
    })
    return true
  },
}
export default model
