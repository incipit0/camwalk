import { hazellGatehouse } from '../hazellGatehouse'
import type { Feature, Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { apartments } from '../ironworksApartments'
import {
  coping,
  door,
  downpipe,
  felt,
  fronted,
  gabledRoof,
  gableWall,
  light,
  mirrored,
  pierced,
  roof,
  rooflight,
  sectional,
  soldiers,
  tallHome,
  type Gable,
  type Opening,
  type Tall,
} from '../ironworksParts'
import type { Place } from '../placePainters'
import { threshold, walls } from '../placeParts'

// The Ironworks homes between Headly Street, Hazell Street and Eagle Street,
// by Allies and Morrison, built 2019 to 2022. None has a chimney.
// Headly Street, west side: Cambridge 2000, 5 June 2021,
//   https://www.cambridge2000.com/cambridge2000/html/2021/P60521094m.html
// East side, Eagle Street and the corner unit: photographs of about 2023,
//   https://www.alliesandmorrison.com/projects/ironworks-mill-road
// Hazell Street: the architects' view of the scheme in the January 2022 brochure,
//   https://www.hill.co.uk/sites/default/files/2022-01/Ironworks%20Apartment%20Brochure.pdf
//   and an aerial photograph of December 2022,
//   https://www.ip-cambridge.co.uk/development/ironworks-mill-road/
// Heights of the Headly Street rows and the Hazell Street gables: Environment
// Agency lidar. The windows of the tall homes and of the corner unit are scaled
// from their brick courses. Estimated: the heights in Eagle Street, all backs,
// the door colours of single homes and the front of Hazell Street in detail.
const buff = 'stock:#fff6e2',
  blush = 'stock:#fbeaea',
  yellow = 'stock:#fff3dc',
  dark = 'stock:#a3a5ad',
  red = 'brick:#dff0ff',
  sheeting = 'metal:#a4abad',
  mesh: [string, string] = ['matte:#c6cac7', 'matte:#adb2b0'],
  rail: [string, string] = ['matte:#565b5e', 'matte:#43484a'],
  timber = 'matte:#c8a98a',
  pale = 'matte:#d8d2c4'

/** Two-storey home with its garage and upper floor set back beside the full-height part. */
function lowHome(k: Kit, site: Feature, paint: string, end: boolean, seed: number) {
  const back = 2.7,
    garage = 3.6,
    upper = 5.9,
    high = 6.2,
    wide = 3.9
  walls(k, site, high, (face, base, i) => {
    const { w } = face
    if (i === 2) return pierced(k, [-w / 2, w / 2], [base, high], buff)
    if (i === 3 && end) {
      // The south end of the row shows the step between the two storeys.
      pierced(k, [-w / 2, w / 2 - back], [base, upper], buff)
      pierced(k, [w / 2 - back, w / 2], [base, garage], buff)
      coping(k, [-w / 2, upper], [w / 2 - back, upper])
      coping(k, [w / 2 - back, garage], [w / 2, garage])
    }
    if (i) return
    const l = -w / 2,
      from = l + wide
    const foot = (x: number) => threshold(k, site, face, x) + 0.03
    const drive = foot(l + 2.05),
      step = foot(from + 1.45)
    pierced(k, [l, from], [base, garage], buff, [
      { x: l + 2.05, y: drive, w: 2.6, h: 2.2 - drive, deep: 0.45, fill: sectional('matte:#969b9d') },
    ])
    const shade = [0, 0.4, 0][seed % 3]
    pierced(k, [from, w / 2], [base, high], buff, [
      { x: from + 1.45, y: step, w: 1.5, h: 2.35 - step, deep: 0.9, lining: blush, fill: porch(paint) },
      { x: from + 2.62, y: 1, w: 0.55, h: 1.35, fill: light() },
      { x: from + 4.2, y: 1.05, w: 1, h: 1.25, fill: light({ shade }) },
      { x: from + 1.75, y: 3.35, w: 1.25, h: 2.1, fill: light({ cols: 2, shade: 0.4 - shade }) },
      { x: from + 4.2, y: 4, w: 0.85, h: 1.45, fill: light() },
    ])
    // Paler bricks on the pier beside the door
    for (const [x, wide, head] of [
      [2.2725, 0.145, 2.35],
      [2.98, 0.17, 2.35],
      [2.62, 0.55, 0.95],
    ])
      k.box(from + x, (step + head) / 2, 0.005, wide, head - step, 0.01, blush)
    k.box(from + 2.62, 2.62, 0.05, 0.1, 0.22, 0.1, 'metal:#2d3032')
    coping(k, [l, garage], [from, garage])
    coping(k, [from, high], [w / 2, high])
    k.at((l + from) / 2, 0, -back, 0, () => {
      pierced(k, [-wide / 2, wide / 2], [garage - 0.3, upper], buff, [
        { x: 0.2, y: 4.35, w: 1.6, h: 0.8, fill: light() },
      ])
      coping(k, [-wide / 2, upper], [wide / 2, upper])
    })
  })
  fronted(k, site, 0, (w, depth, at) => {
    const share = wide / w
    // Both sides of the taller part stand above the roofs beside them.
    for (const [x, s] of [
      [wide - w / 2, -1],
      [w / 2, 1],
    ])
      k.at(x, 0, -depth / 2, (s * Math.PI) / 2, () => {
        const front = (-s * depth) / 2,
          bend = front + s * back
        pierced(k, [Math.min(front, bend), Math.max(front, bend)], [garage - 0.35, high], buff)
        pierced(k, [Math.min(bend, -front), Math.max(bend, -front)], [upper - 0.3, high], buff)
        coping(k, [-depth / 2, high], [depth / 2, high])
      })
    roof(k, at, [
      [0, 0, garage - 0.05],
      [share, 0, garage - 0.05],
      [share, back, garage - 0.05],
      [0, back, garage - 0.05],
    ])
    roof(k, at, [
      [0, back, upper - 0.05],
      [share, back, upper - 0.05],
      [share, depth, upper - 0.05],
      [0, depth, upper - 0.05],
    ])
    roof(k, at, [
      [share, 0, high - 0.05],
      [1, 0, high - 0.05],
      [1, depth, high - 0.05],
      [share, depth, high - 0.05],
    ])
    const [x, z] = at(0.72, 3.6)
    rooflight(k, x, high - 0.05, z)
  })
}
/** Recessed porch in paler brick, with the door at its back. */
const porch =
  (paint: string): Opening['fill'] =>
  (k, w, h) => {
    k.box(0, 0, 0.45, w, 0.02, 0.9, 'stone:#c4c1b8')
    pierced(k, [-w / 2, w / 2], [0, h], blush, [
      { x: -0.12, y: 0.02, w: 1.02, h: h - 0.14, deep: 0.06, plain: true, fill: door(paint) },
    ])
  }

/** One of four homes under a sawtooth of street gables. */
function gabled(k: Kit, site: Feature, home: { brick: string; paint: string; seed: number }) {
  const { brick, seed } = home,
    w = Math.hypot(site.points[3][0] - site.points[0][0], site.points[3][1] - site.points[0][1])
  const gable: Gable = { left: 8.8, right: 8.8, ridge: [0.6 * w, 10] }
  walls(k, site, 8.8, (face, base, i) => {
    const { w } = face,
      at = (x: number) => x - w / 2
    if (i === 3) {
      const step = threshold(k, site, face, at(3.95)) + 0.03
      const [a, b] = [
        [0, 0.5],
        [0.35, 0],
        [0.6, 0.3],
        [0, 0.35],
      ][seed]
      gableWall(k, w, base, gable, brick, [
        { x: at(1.75), y: 6.35, w: 1.3, h: 1.4, fill: light({ cols: 2, shade: a }) },
        { x: at(4.45), y: 6.35, w: 0.95, h: 1.4, fill: light({ shade: b }) },
        { x: at(1.75), y: 3.2, w: 1.2, h: 2.1, fill: light({ cols: 2, rail: 0.7, shade: b }) },
        { x: at(4.45), y: 2.95, w: 1.55, h: 2.35, plain: true, fill: light({ cols: 2, sill: false }) },
        { x: at(1.75), y: 0.75, w: 1.5, h: 1.55, fill: light({ cols: 2, shade: a }) },
        { x: at(3.95), y: step, w: 1.1, h: 2.3 - step, deep: 0.45, fill: door(home.paint) },
        { x: at(5.2), y: 0.95, w: 0.5, h: 1.3, fill: light() },
      ])
      // Pale head and dark cheeks round the tall doors, with a bar rail in front
      k.box(at(4.45), 5.36, 0.06, 1.85, 0.14, 0.12, pale)
      for (const s of [-1, 1]) k.box(at(4.45) + s * 0.85, 4.1, 0.06, 0.14, 2.38, 0.12, 'matte:#5b5f61')
      k.box(at(4.45), 2.87, 0.22, 1.85, 0.14, 0.44, 'metal:#3b4043')
      bars(k, at(4.45), 1.8, 0.42, 2.94)
      for (const y of [2.62, 5.62]) k.box(0, y, 0.01, w, 0.065, 0.04, brick)
      downpipe(k, w / 2, base, 8.55, 'metal:#4b5053')
    } else if (i === 1) {
      gableWall(k, w, base, mirrored(gable, w), brick, [
        { x: at(1.8), y: 6.4, w: 1.2, h: 1.4, deep: 0.12, plain: true, fill: light({ cols: 2 }) },
        { x: at(4.3), y: 6.4, w: 0.9, h: 1.4, deep: 0.12, plain: true, fill: light() },
        { x: at(1.8), y: 3.5, w: 1.2, h: 1.5, deep: 0.12, plain: true, fill: light({ cols: 2 }) },
        { x: at(4.3), y: 3.5, w: 0.9, h: 1.5, deep: 0.12, plain: true, fill: light() },
        { x: at(2.6), y: 0.1, w: 3, h: 2.2, deep: 0.12, plain: true, fill: light({ cols: 3, sill: false }) },
      ])
    } else if (i === 2 && site.id === 'w854064685') {
      // Seen by everyone who turns into the street
      const flank = 'stock:#d8c9c4'
      pierced(k, [-w / 2, w / 2], [base, 8.8], flank, [
        { x: at(2.7), y: 6.5, w: 0.65, h: 1.3, fill: light() },
        { x: at(5.7), y: 3.6, w: 0.6, h: 1.4, fill: light() },
        { x: at(3.9), y: 1, w: 1.2, h: 1.2, deep: 0.3, plain: true, fill: light() },
        { x: at(7.2), y: 6.7, w: 0.5, h: 0.9, fill: light() },
      ])
      const frame = 'matte:#6d625b'
      for (const s of [-1, 1]) {
        k.box(at(3.9) + s * 0.68, 1.6, 0.05, 0.16, 1.52, 0.14, frame)
        k.box(at(3.9), 1.6 + s * 0.68, 0.05, 1.2, 0.16, 0.14, frame)
      }
      coping(k, [-w / 2, 8.8], [w / 2, 8.8])
    } else if (!i && site.id === 'w854064688') {
      pierced(k, [-w / 2, w / 2], [base, 8.8], brick)
      coping(k, [-w / 2, 8.8], [w / 2, 8.8])
    }
  })
  gabledRoof(k, site, 3, gable, sheeting, [[1.9, 5.4, 0.9]])
}
/** Bar rail in front of a pair of doors, on the wall. */
function bars(k: Kit, x: number, w: number, out: number, y: number, high = 1.02) {
  const dark = 'metal:#3b4043',
    n = Math.round(w / 0.13)
  k.box(x, y + high, out, w + 0.04, 0.045, 0.045, dark)
  for (let i = 0; i <= n; i++) k.box(x + (i / n - 0.5) * w, y + high / 2, out, 0.018, high, 0.018, dark)
  for (const s of [-1, 1]) k.box(x + (s * w) / 2, y + high, out / 2, 0.04, 0.045, out, dark)
}

/** Unit at the corner of Headly Street, with an off-centre gable to the south. */
function cornerUnit(k: Kit, site: Feature) {
  const w = 8.13
  const gable: Gable = { left: 6.3, right: 7.6, ridge: [w - 3.1, 9.2] }
  walls(k, site, 7.6, (face, base, i) => {
    const { w } = face,
      east = (x: number) => w / 2 - x,
      north = (x: number) => x - w / 2
    if (i === 3) {
      const step = threshold(k, site, face, east(4.72)) + 0.03
      gableWall(k, w, base, gable, red, [
        { x: east(2.48), y: 6.62, w: 0.65, h: 1.5, fill: light({ shade: 1 }) },
        { x: east(1.5), y: 3.05, w: 1.32, h: 2.25, fill: light({ cols: 2, rail: 0.75, shade: 0.55 }) },
        { x: east(5.35), y: 4.05, w: 0.65, h: 1.25, fill: light() },
        { x: east(4.72), y: step, w: 1.97, h: 2.38 - step, deep: 0.25, fill: light({ cols: 2, sill: false }) },
        { x: east(1.84), y: 0.12, w: 2, h: 2.26, deep: 0.25, fill: light() },
      ])
      // Pulls on the glazed doors, and two air bricks
      for (const s of [-1, 1])
        k.box(east(4.72) + s * 0.13, step + 1.05, -0.14, 0.03, 0.5, 0.05, 'metal:#d2d3d0')
      for (const x of [4.6, 6.1]) k.box(east(x), 5.75, 0.005, 0.2, 0.09, 0.02, 'matte:#4c332c')
      k.box(w / 2 - 0.05, 7.52, 0.1, 0.2, 0.22, 0.18, 'metal:#a7a698')
      return
    }
    if (i === 1) {
      gableWall(k, w, base, mirrored(gable, w), red, [
        { x: 1, y: 3.6, w: 1, h: 1.4, deep: 0.12, plain: true, fill: light() },
      ])
      return
    }
    const eaves = i ? gable.left : gable.right
    if (i === 2) pierced(k, [-w / 2, w / 2], [base, eaves], red)
    else {
      const foot = (x: number) => Math.max(0.05, threshold(k, site, face, north(x)) + 0.04)
      pierced(k, [-w / 2, w / 2], [base, eaves], red, [
        ...[1.6, 4.3, 8.2, 10.9].map((x) => ({
          x: north(x),
          y: foot(x),
          w: 1.7,
          h: 2.38 - foot(x),
          fill: light({ cols: 2, sill: false }),
        })),
        { x: north(1.9), y: 3.6, w: 0.85, h: 1.7, fill: light({ shade: 0.5 }) },
        { x: north(10.6), y: 3.6, w: 0.85, h: 1.7, fill: light() },
        {
          x: north(6.25),
          y: 3.05,
          w: 3.4,
          h: 2.3,
          deep: 1.2,
          fill: light({ cols: 3, sill: false }),
        },
      ])
      bars(k, north(6.25), 3.36, 0.02, 3.05)
    }
    k.box(0, eaves - 0.02, 0.08, w + 0.1, 0.13, 0.16, 'metal:#a7a698')
    downpipe(k, i ? w / 2 - 0.15 : w / 2 - 0.12, base, eaves - 0.2, 'metal:#b9bab4')
  })
  gabledRoof(k, site, 3, gable, sheeting, [
    [2.6, 3, 0.8],
    [2.6, 6.2, 0.8],
    [2.6, 9.4, 0.8],
  ])
}

type Paint = NonNullable<Place['homes']>[string]
const each = <T>(ids: string[], items: T[], draw: (k: Kit, site: Feature, item: T, i: number) => void) =>
  ids.map((id, i): [string, Paint] => ['w' + id, (k, site) => draw(k, site, items[i % items.length], i)])

const green = 'matte:#4d6653',
  navy = 'matte:#33435a',
  slate = 'matte:#6f7678',
  plum = 'matte:#5c3c4c',
  white = 'matte:#dfddd4',
  scarlet = 'matte:#9b3a34'
const plain = { out: 0, mesh },
  deep = { out: 0.45, mesh, cheek: timber }
const headly: Partial<Tall> & Pick<Tall, 'front' | 'ground' | 'balcony'> = {
  front: 2,
  ground: 'garage',
  balcony: plain,
  annexe: true,
}
const browns = ['stock:#cfccc9', 'stock:#dedad3']

const place: Place = {
  homes: Object.fromEntries([
    ...each(
      ['854064709', '854064710', '854064711', '854064712', '854064713', '854064714'],
      [green, navy, slate, plum, navy, green],
      (k, site, paint, i) => lowHome(k, site, paint, !i, i)
    ),
    ['w854064692', cornerUnit],
    ['w1005422082', hazellGatehouse],
    ...each(
      ['854064707', '854064708', '854064705', '854064706', '854064703', '854064704', '854064701', '854064702'],
      [slate, navy, green, slate],
      (k, site, paint, i) =>
        tallHome(k, site, {
          ...headly,
          brick: browns[i % 2],
          // The end of the row is lighter.
          flank: i ? undefined : 'stock:#e6e3dd',
          side: i % 2 ? 1 : -1,
          door: paint,
          seed: i,
        })
    ),
    ...each(
      [
        '1005422085',
        '1072429759',
        '1072429763',
        '1072429758',
        '1072429762',
        '1072429757',
        '1072429761',
        '1072429756',
        '1072429760',
      ],
      [green, white, slate, white],
      (k, site, paint, i) =>
        tallHome(k, site, {
          brick: yellow,
          front: 0,
          side: i % 2 ? -1 : 1,
          ground: 'window',
          door: paint,
          balcony: deep,
          seed: i + 1,
        })
    ),
    ...each(
      ['854064685', '854064686', '854064687', '854064688'],
      [
        { brick: yellow, paint: 'matte:#4f7484' },
        { brick: 'stock:#e9dbdc', paint: 'matte:#7d8a70' },
        { brick: yellow, paint: scarlet },
        { brick: yellow, paint: 'matte:#4f7484' },
      ],
      (k, site, home, seed) => gabled(k, site, { ...home, seed })
    ),
    ...each(['1005422083', '1005422084'], [scarlet, slate], (k, site, paint, i) =>
      tallHome(k, site, {
        brick: dark,
        front: 3,
        side: i ? -1 : 1,
        ground: 'window',
        door: paint,
        balcony: { out: 0.45, mesh: rail, cheek: pale },
        slots: i
          ? ([
              [1.6, 0.75],
              [2.9, 3.5],
            ] as Vec2[])
          : undefined,
        seed: i + 2,
      })
    ),
    ['w1005422079', apartments],
  ]),
}
export default place
