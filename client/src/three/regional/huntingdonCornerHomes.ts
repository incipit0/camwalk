import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { beam, type Plan } from './conduitShell'
import { framed, lean, on, saddle, shell, slope, step, windows } from './huntingdonShell'
import { garageDoor, houseDoor, sheet, stack, type P3 } from './placeParts'
import { frames } from './places/plans/huntingdonHomes'

// The four homes at the mouth of Thornton Road. Walls follow OpenStreetMap.
// Eaves, ridges and roof breaks follow 1 m Environment Agency lidar, date not
// recorded. The sides towards both roads come from one photograph, 6 April 2019:
// https://www.cyclestreets.net/location/107238/
// Ground-floor openings, doors, rears and garage doors are estimates.
const white = '#f1f0eb',
  bark = '#4a332a'

/** Low chalet with a dormer towards Huntingdon Road. +X runs south-east and +Z faces the road. */
export function cornerChalet(k: Kit, site: Feature) {
  const buff = 'stock:#fff0d6',
    red = 'brick:#d8b8ae',
    tile = 'slate:#ecd6cc',
    hung = 'slate:#f0a490'
  const main: Plan = [0, 10.7, -7.3, 0],
    low: Plan = [-7.4, 0, -7.3, -4.2]
  const style = { frame: bark, sill: 'brick:#d8b8ae' }
  const roof = { finish: tile, wall: buff, course: 0.34, over: 0.28, verge: 0.12, trim: 'brick:#c9a79c' }
  framed(k, frames.chalet, () => {
    shell(k, main, 2.75, buff)
    shell(k, low, 2.4, buff, ['front', 'back', 'left'])
    saddle(k, main, { ...roof, ridge: [-3.65, 6.45], eaves: 2.75 })
    saddle(k, low, { ...roof, ridge: [-5.75, 4], eaves: 2.4, ends: ['gable', 'joined'] })
    // Red corbelled corners below each verge.
    for (const [plan, y] of [
      [main, 2.75],
      [low, 2.4],
    ] as const)
      for (const z of [plan[2] + 0.2, plan[3] - 0.2])
        on(k, plan, 'left', z, () => k.box(0, y - 0.28, 0, 0.46, 0.8, 0.07, red))
    const dormer: Plan = [4.05, 6.95, -3.4, -0.35]
    shell(k, dormer, 4.85, hung, ['front', 'left', 'right'], 2.5)
    saddle(k, dormer, {
      ...roof,
      wall: hung,
      axis: 'z',
      ridge: [5.5, 6.12],
      eaves: 4.85,
      over: 0.14,
      ends: ['gable', 'joined'],
      trim: '#55392e',
    })
    windows(k, dormer, 'front', { ...style, sill: '' }, [5.5, 3.5, 1.5, 1.05, 2])
    windows(k, main, 'left', style, [-3.65, 3.72, 1.85, 1.28, 3])
    on(k, main, 'left', -3.65, () => k.ball(0, 5.5, 0.03, 0.1, 0.18, 0.05, '#e9e8e2'))
    windows(k, main, 'front', style, [1.9, 0.85, 2.1, 1.35, 3], [8.6, 0.85, 2.4, 1.35, 3])
    windows(k, main, 'right', style, [-3.65, 3.72, 1.5, 1.28, 2], [-2, 0.95, 1.2, 1.2, 2])
    windows(k, main, 'back', style, [2.2, 1, 1.2, 1.1, 2], [8.8, 0.5, 2.2, 1.6, 3])
    on(k, main, 'front', 5.2, () => houseDoor(k, 0, step(k, site), '#5b3a2a', bark))
    on(k, main, 'back', 5.4, () => houseDoor(k, 0, step(k, site), '#5b3a2a', bark))
    on(k, low, 'left', -5.75, () => garageDoor(k, 0, step(k, site), 2.2, '#6b4a38', bark))
    k.rod(-0.08, 6.4, -3.65, -0.08, 7.5, -3.65, 0.015, 'metal:#9a9c9b', 5)
  })
}

/**
 * Cream roughcast house with a long tiled slope towards Huntingdon Road.
 * +X faces Thornton Road and +Z faces north-east.
 */
export function creamHouse(k: Kit, site: Feature) {
  const cream = 'matte:#e4dabd',
    tile = 'slate:#dba893',
    brick = 'stock:#b7a78f'
  const style = { frame: white, sill: '#e8e4d8' }
  framed(k, frames.cream, () => {
    const main: Plan = [2.2, 10.8, -13, -0.3],
      east: Plan = [0, 3.6, -5.9, -0.3]
    // Roof planes meet at these points. The gable ridge lies on the long slope.
    const top = 8.45,
      eave = 5.1,
      ridge = -5.8,
      pitch = 0.727
    const south = (y: number) => ridge - (top - y) / pitch
    const crest = 7.2,
      crestZ = south(crest),
      hipX = 7 + ((top - crest) / (top - eave)) * 4.12
    const y = top - (13.3 + ridge) * pitch
    const R0: P3 = [5, top, ridge],
      R1: P3 = [7, top, ridge],
      G0: P3 = [hipX, crest, crestZ],
      G1: P3 = [11.12, crest, crestZ],
      north = 0,
      valley: P3 = [11.12, eave, crestZ + 2.45],
      ne: P3 = [1.95, eave, north],
      nw: P3 = [11.12, eave, north],
      se: P3 = [1.95, eave, south(eave)]
    const planes: P3[][] = [
      [[hipX, y, -13.3], [1.95, y, -13.3], se, R0, R1, G0],
      [[11.12, y, -13.3], [hipX, y, -13.3], G0, G1],
      [ne, nw, R1, R0],
      [nw, valley, G0, R1],
      [se, ne, R0],
      [valley, G1, G0],
    ]
    for (const ring of planes) {
      slope(k, ring, tile)
      sheet(k, ring.map(([a, b, c]): P3 => [a, b - 0.06, c]).reverse(), '#e6e1d2')
    }
    for (const [a, b] of [
      [R0, R1],
      [R1, G0],
      [G0, G1],
      [R1, nw],
      [R0, ne],
      [R0, se],
    ])
      k.rod(...a, ...b, 0.08, tile, 6)
    const board = (a: P3, b: P3) =>
      beam(k, [a[0], a[1] - 0.12, a[2]], [b[0], b[1] - 0.12, b[2]], 0.26, 0.05, white)
    board(G1, [11.12, y, -13.3])
    board(G1, valley)
    board(se, [1.95, y, -13.3])
    k.box(6.5, y - 0.06, -13.31, 9.1, 0.18, 0.05, white)
    k.box(6.5, y, -13.38, 9.1, 0.1, 0.1, 'metal:#3b3b3a')
    k.box(6.5, eave - 0.06, 0.01, 9.1, 0.18, 0.05, white)
    k.box(6.5, eave, 0.08, 9.1, 0.1, 0.1, 'metal:#3b3b3a')
    k.box(11.12, eave - 0.06, valley[2] / 2, 0.05, 0.18, -valley[2], white)
    k.box(1.96, eave - 0.06, (se[2] - 5.9) / 2, 0.05, 0.18, -5.9 - se[2], white)

    shell(k, main, 2.6, cream)
    shell(k, [10, 10.8, valley[2] + 0.2, -0.3], eave, cream, ['right'], 2.6)
    shell(k, main, eave, cream, ['front'], 2.6)
    const wallY = y + 0.3 * pitch
    const gable: P3[] = [
      [10.8, 2.6, valley[2] + 0.2],
      [10.8, 2.6, -13],
      [10.8, wallY, -13],
      [10.8, crest, crestZ],
      [10.8, eave, valley[2] + 0.2],
    ]
    sheet(k, gable, cream)
    sheet(
      k,
      [
        [2.2, 2.6, -13],
        [2.2, 2.6, -5.9],
        [2.2, eave, -5.9],
        [2.2, eave, se[2]],
        [2.2, wallY, -13],
      ],
      cream
    )
    shell(k, east, 4.95, cream, ['front', 'back', 'left'])
    for (const [x0, x1, z0, z1] of [main, east])
      shell(k, [x0 - 0.03, x1 + 0.03, z0 - 0.03, z1 + 0.03], 0.3, '#71695e')
    saddle(k, east, {
      finish: tile,
      wall: cream,
      ridge: [-3.1, 6.9],
      eaves: 4.95,
      ends: ['gable', 'joined'],
      trim: white,
    })

    // Dormer in the long slope, with tile-hung cheeks and a flat lead cap.
    const front = -11.9,
      sill = top - (ridge - front) * pitch,
      headY = sill + 1.02,
      back = south(headY + 0.1)
    const dormer: Plan = [8.2, 10.1, front, back]
    windows(k, dormer, 'back', { ...style, sill: white }, [9.15, sill + 0.06, 1.78, 0.86, 3])
    for (const x of [8.2, 10.1]) {
      const low: P3 = [x, sill, front],
        high: P3 = [x, headY + 0.05, front],
        deep: P3 = [x, headY + 0.1, back]
      sheet(k, x > 9 ? [low, high, deep] : [low, deep, high], 'slate:#f0a08a')
    }
    k.box(9.15, headY + 0.08, (front + back) / 2 - 0.08, 2.15, 0.08, back - front + 0.35, 'metal:#8b8d8b')

    stack(k, 6.2, -8.7, 5.4, 9.6, brick, 1)
    k.box(6.2, 7.5, -8.7, 0.86, 4.2, 0.78, brick)
    stack(k, 4.9, ridge, 7.4, 9, brick, 1)

    windows(k, main, 'right', style, [crestZ - 0.05, 4.35, 1.45, 1.05, 3])
    on(k, main, 'right', crestZ - 0.05, () => {
      k.box(0, 5.55, 0.03, 1.5, 0.26, 0.1, 'matte:#6d4b36')
      k.box(0, 5.2, 0.036, 0.46, 0.05, 0.066, white)
    })
    // A brick course shows where the long slope meets the wall.
    on(k, main, 'right', -12, () => k.box(0, 2.5, 0.01, 1.8, 0.16, 0.05, 'brick:#d3afa3'))
    windows(k, main, 'right', style, [-7.6, 0.8, 2.2, 1.35, 4], [-11.2, 1, 1.3, 1.15, 2])
    on(k, main, 'right', -2.9, () => {
      houseDoor(k, 0, step(k, site), '#3d4b3c', white)
      k.box(0, 2.6, 0.45, 1.7, 0.1, 0.95, tile)
      for (const s of [-1, 1]) beam(k, [s * 0.7, 2.05, 0.05], [s * 0.7, 2.52, 0.75], 0.08, 0.08, white)
    })
    windows(
      k,
      main,
      'front',
      style,
      [5, 3.55, 1.2, 1.1, 2],
      [8.6, 3.55, 1.5, 1.1, 3],
      [5, 1, 1.2, 1.1, 2],
      [8.6, 0.9, 1.8, 1.25, 3]
    )
    windows(k, main, 'back', style, [4.6, 0.7, 2.2, 1.4, 4], [8.6, 0.7, 2.2, 1.4, 4])
    windows(k, main, 'left', style, [-9, 0.9, 1.6, 1.2, 3])
    windows(k, east, 'left', style, [-3.1, 3.6, 1.4, 1.1, 3], [-3.1, 0.9, 1.6, 1.2, 3])
  })
}

/**
 * One half of the pair on Thornton Road. The side is 1 to the south and -1 to
 * the north of their party wall. -X faces Thornton Road.
 */
const twin = (side: 1 | -1) => (k: Kit, site: Feature) => {
  const buff = 'stock:#fff1cd',
    slate = 'slate:#d2dff2',
    grey = '#c9c9c6'
  const z = (a: number, b: number): [number, number] => (side > 0 ? [a, b] : [-b, -a])
  const main: Plan = [0, 11.9, ...z(0, 8)],
    bay: Plan = [-0.2, 12.1, ...z(2.9, 7.5)]
  const style = { frame: white, sill: 'stone:#dcd3bf', lintel: 'stock:#e6cfa4' }
  const roof = { finish: slate, wall: buff, trim: white, gutter: 'metal:#54585a' }
  // The mapped ground differs by 7 cm. The two roofs share one ridge.
  const raise = k.scope !== 'building' && side > 0 ? -0.07 : 0
  framed(k, frames.pair, () =>
    k.at(0, raise, 0, 0, () => {
      shell(k, main, 5.3, buff, side > 0 ? ['left', 'right', 'front'] : ['left', 'right', 'back'])
      saddle(k, main, {
        ...roof,
        axis: 'z',
        ridge: [5.95, 8.5],
        eaves: 5.3,
        over: 0.19,
        gaps: [z(2.9, 7.5)],
        ends: side > 0 ? [[7.25, 1.35], 'joined'] : ['joined', [7.25, 1.35]],
      })
      shell(k, bay, 5.1, buff, ['left', 'right'])
      saddle(k, bay, { ...roof, ridge: [side * 5.2, 7.6], eaves: 5.1, over: 0.22 })
      // Rooflight between the two gables.
      const pitch = Math.atan2(3.2, 5.95)
      k.at(3, 5.3 + 3 * Math.tan(pitch), side * 1.15, 0, () => {
        k.box(0, 0.05, 0, 1.25, 0.1, 0.82, 'metal:#5c6063', 0, 0, pitch)
        k.box(0, 0.075, 0, 1.08, 0.08, 0.66, 'glass:#7d8b95', 0, 0, pitch)
      })
      for (const which of ['left', 'right'] as const)
        on(k, bay, which, side * 5.2, () => k.box(0, 7, 0.012, 0.3, 0.09, 0.03, 'matte:#7a6048'))
      windows(k, bay, 'left', style, [side * 5.2, 0.85, 2.2, 1.35, 3], [side * 5.2, 3.45, 1.7, 1.2, 3])
      windows(k, main, 'left', style, [side * 1.5, 3.55, 1, 1.1, 2])
      on(k, main, 'left', side * 1.5, () => {
        houseDoor(k, 0, step(k, site) - raise, side > 0 ? '#2f4a5b' : '#6e2f2f', white)
        const cover: Plan = [-0.95, 0.95, 0.05, 1]
        lean(k, cover, [2.85, 2.5], { finish: slate, wall: buff, trim: white, over: 0.05, verge: 0.05 })
        for (const s of [-1, 1]) beam(k, [s * 0.8, 1.95, 0.05], [s * 0.8, 2.45, 0.8], 0.09, 0.09, white)
      })
      const end = side > 0 ? 'front' : 'back'
      windows(k, main, end, style, [8.6, 1, 0.8, 1.1, 1], [3.6, 3.7, 0.7, 1, 1])
      windows(k, bay, 'right', style, [side * 5.2, 0.12, 2.6, 2.1, 4], [side * 5.2, 3.4, 1.8, 1.25, 3])
      windows(k, main, 'right', style, [side * 1.4, 1, 1.4, 1.1, 2], [side * 1.4, 3.5, 1.2, 1.15, 2])
      on(k, main, end, 5.95, () => k.box(0, 6.4, 0.02, 0.5, 0.14, 0.04, grey))
    })
  )
}
export const southTwin = twin(1)
export const northTwin = twin(-1)
