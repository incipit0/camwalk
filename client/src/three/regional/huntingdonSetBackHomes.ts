import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { beam, prism, type Plan, type Side } from './conduitShell'
import { framed, lean, on, saddle, shell, slope, step, windows } from './huntingdonShell'
import { garageDoor, glazed, houseDoor, sheet, stack, walls, type P3 } from './placeParts'
import { frames } from './places/plans/huntingdonHomes'

// Homes that stand back from Huntingdon Road, Thornton Road and The Brambles.
// Walls follow OpenStreetMap. Eaves, ridges and roof breaks follow 1 m
// Environment Agency lidar, date not recorded. Photographs:
// - Timbered house from the exchange, 29 June 2013 and 3 June 2016:
//   https://www.geograph.org.uk/photo/3536621 https://www.geograph.org.uk/photo/5151517
// - Finches and the house with the boarded gable, 29 June 2013:
//   https://www.geograph.org.uk/photo/3536629
// The dates and roof types of the courtyard house (about 1985) and the split-slope
// house (about 1971) come from the UK Modern House index, ukmoho.co.uk.
// The bungalow, the low house behind it and the infill house were not seen.
// Their finishes, and every opening not in a photograph, are estimates.
const white = '#f1f0eb',
  timber = 'matte:#2b2826'

/** White house beside the exchange. -X faces the exchange and -Z faces Huntingdon Road. */
export function timberedHouse(k: Kit, site: Feature) {
  const render = 'matte:#e9e6dc',
    tile = 'slate:#f3c8bc',
    brick = 'stock:#c4ab98'
  const style = { frame: white, sill: '#e9e6de' }
  const roof = { finish: tile, wall: render, course: 0.34, trim: '#2f2b29' }
  framed(k, frames.timbered, () => {
    const west: Plan = [-5.9, 0, -7, 2.45],
      main: Plan = [-1, 6.65, -8.4, 0],
      wing: Plan = [-1, 2.7, -9.8, -5]
    shell(k, west, 2.95, render)
    shell(k, west, 5.2, render, ['right'], 2.95)
    saddle(k, west, {
      ...roof,
      axis: 'z',
      ridge: [-1.9, 7.2],
      eaves: [2.95, 5.2],
      ends: [
        [5.6, 1.5],
        [5.6, 1.5],
      ],
    })
    shell(k, main, 4.75, render, ['front', 'right', 'back'])
    saddle(k, main, { ...roof, ridge: [-4.2, 7.1], eaves: 4.75, ends: ['joined', [5.5, 1.5]] })
    shell(k, wing, 4.9, render, ['back', 'left', 'right'])
    for (const [x0, x1, z0, z1] of [west, main, wing])
      shell(k, [x0 - 0.03, x1 + 0.03, z0 - 0.03, z1 + 0.03], 0.3, timber)
    saddle(k, wing, { ...roof, axis: 'z', ridge: [0.85, 7], eaves: 4.9, ends: ['joined', 'gable'] })

    // Two dormers on the slope towards the exchange, under one shallow roof each.
    const pitch = (7.2 - 2.95) / 4
    for (const z of [-3.6, -0.7]) {
      const face = -4.75,
        foot = 2.95 + (face + 5.9) * pitch,
        head = foot + 1.18,
        back = -5.9 + (head + 0.2 - 2.95) / pitch
      const dormer: Plan = [face, back, z - 0.62, z + 0.62]
      windows(k, dormer, 'left', { ...style, sill: '' }, [z, foot + 0.02, 1.16, 1.06, 2])
      for (const s of [-1, 1]) {
        const a: P3 = [face, foot, z + s * 0.62],
          b: P3 = [face, head, z + s * 0.62],
          c: P3 = [back, head + 0.2, z + s * 0.62]
        sheet(k, s > 0 ? [a, c, b] : [a, b, c], render)
        beam(k, [face, foot + 0.06, z + s * 0.63], [back - 0.1, head + 0.08, z + s * 0.63], 0.13, 0.05, timber)
        k.box(face + 0.05, (foot + head) / 2, z + s * 0.62, 0.12, head - foot, 0.07, timber)
      }
      k.box(
        (face + back) / 2 - 0.12,
        head + 0.13,
        z,
        back - face + 0.4,
        0.07,
        1.6,
        tile,
        0,
        0,
        Math.atan2(0.2, back - face)
      )
      k.box(face - 0.26, head + 0.05, z, 0.05, 0.16, 1.6, '#2f2b29')
    }
    k.cyl(-3.4, 6.2, -2.1, 0.06, 0.06, 1.3, 'metal:#6d6f6e', 8)

    // Black boards mark the first floor and the corners of the road side.
    const band = (plan: Plan, which: Side, from: number, to: number, y: number) =>
      on(k, plan, which, (from + to) / 2, () => k.box(0, y, 0.02, to - from, 0.2, 0.05, timber))
    const post = (plan: Plan, which: Side, at: number, y: number, Y: number) =>
      on(k, plan, which, at, () => k.box(0, (y + Y) / 2, 0.022, 0.2, Y - y, 0.055, timber))
    band(wing, 'left', -9.8, -7, 2.7)
    band(wing, 'left', -9.8, -7, 4.7)
    band(wing, 'back', -1, 2.7, 2.7)
    band(wing, 'back', -1, 2.7, 4.75)
    band(main, 'back', 2.7, 6.65, 2.7)
    band(main, 'right', -8.4, 0, 2.7)
    for (const x of [-0.9, 2.6]) post(wing, 'back', x, 0, 4.8)
    for (const x of [0.2, 1.5]) post(wing, 'back', x, 4.8, 6.1)
    for (const z of [-9.7, -7.12]) post(wing, 'left', z, 0, 4.7)
    post(main, 'back', 6.55, 0, 4.65)
    post(main, 'right', -8.3, 0, 4.7)

    windows(k, west, 'back', { ...style, rows: 3 }, [-2.6, 3.55, 1.5, 1.2, 2], [-2.9, 0.85, 1.8, 1.25, 3])
    windows(k, west, 'left', { ...style, rows: 3 }, [-4.6, 1, 1.3, 1.1, 2], [0.4, 1, 1.3, 1.1, 2])
    windows(k, west, 'front', { ...style, rows: 3 }, [-1.9, 3.6, 1.4, 1.15, 2], [-2.6, 0.9, 1.9, 1.25, 3])
    windows(k, wing, 'left', { ...style, rows: 3 }, [-8.4, 3.05, 1.1, 1.3, 2])
    windows(k, wing, 'back', { ...style, rows: 3 }, [0.85, 3.2, 1.9, 1.25, 3], [0.85, 0.85, 2.2, 1.35, 4])
    windows(k, main, 'back', { ...style, rows: 3 }, [5.2, 3.25, 1.5, 1.15, 2], [5.4, 0.95, 1.5, 1.2, 2])
    windows(
      k,
      main,
      'right',
      { ...style, rows: 3 },
      [-4.2, 3.25, 1.6, 1.2, 3],
      [-5.8, 0.9, 1.7, 1.25, 3],
      [-1.8, 0.9, 1.3, 1.25, 2]
    )
    windows(k, main, 'front', { ...style, rows: 3 }, [4.6, 3.2, 1.5, 1.2, 3], [4.6, 0.5, 2.2, 1.7, 4])
    on(k, main, 'back', 3.7, () => {
      houseDoor(k, 0, step(k, site), '#2d3a33', white)
      k.box(0, 2.45, 0.42, 1.6, 0.09, 0.9, tile)
      for (const s of [-1, 1]) beam(k, [s * 0.65, 1.95, 0.05], [s * 0.65, 2.38, 0.7], 0.09, 0.09, timber)
    })
    stack(k, 0.35, -5.6, 5.8, 8.45, brick, 2)
  })
}

/** Finches. +X runs north-east and +Z faces Thornton Road. */
export function finches(k: Kit, site: Feature) {
  const brick = 'stock:#f3d3a0',
    tile = 'slate:#cfbfb9'
  const style = { frame: white, sill: '#e6e3da', vent: 0.34 }
  const roof = { finish: tile, wall: brick, course: 0.34, trim: white, gutter: 'metal:#e9e8e3' }
  framed(k, frames.finches, () => {
    const main: Plan = [3.5, 12.5, -9.2, 0]
    shell(k, main, 5.6, brick)
    saddle(k, main, {
      ...roof,
      axis: 'z',
      ridge: [8, 7.5],
      eaves: 5.6,
      over: 0.35,
      ends: [
        [5.6, 2.9],
        [5.6, 2.9],
      ],
    })
    windows(
      k,
      main,
      'left',
      style,
      [-7, 3.95, 1.5, 1.3, 2],
      [-4.35, 3.95, 1.1, 1.3, 2],
      [-1.85, 3.95, 1.7, 1.3, 3]
    )
    windows(k, main, 'front', style, [10.2, 3.95, 1.2, 1.3, 2], [10.2, 0.9, 1.8, 1.3, 3])
    windows(k, main, 'right', style, [-6.6, 3.95, 1.3, 1.2, 2], [-2.4, 3.95, 1.1, 1.2, 2])
    windows(
      k,
      main,
      'back',
      style,
      [5.6, 3.95, 1.5, 1.3, 3],
      [10.2, 3.95, 1.5, 1.3, 3],
      [5.9, 0.3, 2.6, 1.9, 4],
      [10.2, 0.9, 1.6, 1.25, 3]
    )
    on(k, main, 'left', -5.75, () => k.box(0, 4.75, 0.05, 0.24, 0.3, 0.1, '#efeee8'))
    for (const z of [-9, -0.15])
      on(k, main, 'left', z, () => k.rod(0, 3.2, 0.09, 0, 5.42, 0.09, 0.04, 'metal:#eeede8', 6))
    for (const x of [8.15, 12.3])
      on(k, main, 'front', x, () => k.rod(0, 0, 0.09, 0, 5.42, 0.09, 0.04, 'metal:#eeede8', 6))

    // Outside stack: broad below its tiled shoulders and narrow above.
    k.at(6.8, 0, 0, 0, () => {
      k.box(0, 2.3, 0.22, 1.6, 6.4, 0.66, brick)
      prism(
        k,
        [
          [-0.8, 5.5],
          [0.8, 5.5],
          [0.46, 6.35],
          [-0.46, 6.35],
        ],
        -0.1,
        0.55,
        brick
      )
      k.box(0, 7.55, 0.2, 0.92, 2.5, 0.7, brick)
      k.box(0, 8.72, 0.2, 1, 0.16, 0.78, 'stock:#cfb184')
      k.box(0, 8.84, 0.2, 0.7, 0.1, 0.5, 'stone:#a9a295')
      for (const s of [-1, 1]) beam(k, [s * 0.86, 5.45, 0.24], [s * 0.46, 6.42, 0.24], 0.07, 0.74, tile)
    })

    // Single-storey ranges on both sides, and the open porch by the gate.
    const west: Plan = [0, 3.5, -9.2, 0]
    shell(k, west, 2.5, brick, ['left', 'back', 'front'])
    const ribs = { finish: 'metal:#90918d', wall: brick, trim: white, over: 0.25 }
    lean(k, west, [2.5, 3.15], { ...ribs, axis: 'z' })
    for (let z = -9.2; z <= 0.1; z += 0.46)
      beam(k, [-0.24, 2.48, z], [3.5, 3.18, z], 0.05, 0.05, 'metal:#a4a5a1')
    windows(k, west, 'left', style, [-7.4, 0.9, 1.6, 1.2, 3], [-3, 0.9, 1.6, 1.2, 3])
    const east: Plan = [12.5, 15.15, -9.2, 0]
    shell(k, east, 2.05, brick, ['front', 'right', 'back'])
    lean(k, east, [3.15, 2.05], { ...roof, axis: 'z', over: 0.25 })
    windows(k, east, 'right', { ...style, vent: 0 }, [-6.5, 1, 1.1, 0.8, 2], [-2.5, 1, 1.1, 0.8, 2])
    on(k, east, 'front', 13.9, () => houseDoor(k, 0, step(k, site), '#e8e6df', white, false))
    const porch: Plan = [0.15, 6.9, 0, 3.4]
    saddle(k, porch, {
      ...roof,
      finish: 'slate:#e2b8a6',
      ridge: [1.7, 3.2],
      eaves: 2.55,
      over: 0.2,
      ends: [
        [2.55, 1.9],
        [2.55, 1.9],
      ],
    })
    for (const x of [0.3, 2.5, 4.6, 6.75]) k.box(x, 1.15, 3.25, 0.12, 2.8, 0.12, 'matte:#75614c')
    for (const x of [0.3, 6.75]) k.box(x, 1.15, 1.7, 0.12, 2.8, 0.12, 'matte:#75614c')
    k.box(3.52, 2.45, 3.25, 6.6, 0.16, 0.1, 'matte:#75614c')
    for (const x of [0.3, 6.75]) k.box(x, 2.45, 1.7, 0.1, 0.16, 3.2, 'matte:#75614c')
    for (const y of [0.45, 0.95]) {
      k.box(1.4, y, 3.25, 2.2, 0.1, 0.06, 'matte:#75614c')
      k.box(0.3, y, 1.75, 0.06, 0.1, 3, 'matte:#75614c')
    }
    on(k, main, 'front', 4.8, () => houseDoor(k, 0, step(k, site), '#7a4a2f', white))
    on(k, west, 'front', 1.8, () => glazed(k, 0, 0.9, 1.4, 1.2, { frame: white, lights: 2 }))
  })
}

/** House with a boarded gable. -Z faces the filling station and Huntingdon Road. */
export function boardedGable(k: Kit, site: Feature) {
  const brick = 'brick:#dccaca',
    tile = 'slate:#f3d3bd',
    stackBrick = 'brick:#cfb9b4'
  const style = { frame: white, sill: 'brick:#c9b0ab' }
  const roof = { finish: tile, wall: brick, trim: white, gutter: 'metal:#e9e8e3' }
  framed(k, frames.boarded, () => {
    const cross: Plan = [0.4, 6.3, -11.8, -0.02],
      east: Plan = [-5.5, 2, -8.4, -2.8],
      west: Plan = [5, 10.8, -8.6, 0]
    shell(k, cross, 4.95, brick)
    saddle(k, cross, { ...roof, axis: 'z', ridge: [3.35, 7.35], eaves: 4.95, verge: 0.4 })
    shell(k, east, 5, brick, ['front', 'left', 'back'])
    saddle(k, east, { ...roof, ridge: [-5.6, 7.3], eaves: 5, ends: [[5, 2.7], 'joined'] })
    shell(k, west, 4.75, brick, ['front', 'right', 'back'])
    saddle(k, west, { ...roof, ridge: [-4.3, 6.6], eaves: 4.75, ends: ['joined', 'gable'] })

    // Dark boards fill the gable above a wide window on curved brackets.
    k.at(3.35, 0, -11.8, Math.PI, () => {
      const half = (y: number) => Math.min(2.95, (7.3 - y) / 0.8136)
      const gable: P3[] = [
        [-2.95, 4.7, 0.2],
        [2.95, 4.7, 0.2],
        [2.95, 4.9, 0.2],
        [0, 7.3, 0.2],
        [-2.95, 4.9, 0.2],
      ]
      sheet(k, gable, 'matte:#41312a')
      for (let y = 4.9; y < 7.1; y += 0.2) k.box(0, y, 0.2, half(y) * 2, 0.022, 0.03, 'matte:#2b201b')
      k.box(0, 4.68, 0.13, 5.95, 0.14, 0.26, white)
      for (const s of [-1, 1]) {
        beam(k, [s * 2.7, 3.7, 0.04], [s * 2.62, 4.2, 0.16], 0.12, 0.12, white)
        beam(k, [s * 2.62, 4.2, 0.16], [s * 2.3, 4.62, 0.2], 0.12, 0.12, white)
      }
    })
    windows(k, cross, 'back', { ...style, transom: 0.7 }, [3.35, 3.15, 3.5, 1.38, 5])
    windows(k, cross, 'back', { ...style, transom: 0.72 }, [3.35, 0.75, 3, 1.5, 4])
    windows(
      k,
      east,
      'back',
      { ...style, rows: 3 },
      [-1, 3.55, 1.05, 1.25, 2],
      [-3.75, 3.55, 1.6, 1.25, 3],
      [-1.1, 0.95, 1.1, 1.25, 2],
      [-3.75, 0.9, 1.8, 1.3, 3]
    )
    windows(k, east, 'left', { ...style, rows: 3 }, [-5.6, 3.55, 1.3, 1.2, 2], [-5.6, 0.9, 1.6, 1.3, 3])
    windows(k, east, 'front', { ...style, rows: 3 }, [-3.4, 3.55, 1.2, 1.2, 2], [-3.4, 1, 1.2, 1.2, 2])
    windows(
      k,
      west,
      'right',
      { ...style, rows: 3 },
      [-6.3, 3.3, 1.2, 1.2, 2],
      [-2.4, 3.3, 1.2, 1.2, 2],
      [-6.3, 0.9, 1.8, 1.3, 3],
      [-2.4, 0.9, 1.8, 1.3, 3]
    )
    windows(k, west, 'front', { ...style, rows: 3 }, [8.7, 3.3, 1.4, 1.2, 3], [8.7, 0.9, 1.6, 1.3, 3])
    windows(k, cross, 'front', { ...style, rows: 3 }, [4.9, 3.45, 1.3, 1.2, 2])
    on(k, cross, 'front', 2.6, () => {
      houseDoor(k, 0, step(k, site), '#4b2b25', white)
      k.box(0, 2.5, 0.45, 1.8, 0.1, 0.95, tile)
      for (const s of [-1, 1]) beam(k, [s * 0.75, 2, 0.05], [s * 0.75, 2.43, 0.75], 0.09, 0.09, white)
    })
    // Glazed sun room in the corner beyond the gable.
    const sun: Plan = [6.3, 10.2, -10.6, -8.6]
    shell(k, sun, 0.65, brick, ['right', 'back'])
    shell(k, [6.3, 10.2, -10.58, -8.6], 3.1, 'glass:#55626a', ['right', 'back'], 0.65)
    for (const x of [6.36, 7.3, 8.25, 9.2, 10.14]) k.box(x, 1.9, -10.6, 0.08, 2.5, 0.1, white)
    for (const z of [-10.54, -9.6, -8.66]) k.box(10.2, 1.9, z, 0.1, 2.5, 0.08, white)
    for (const y of [0.68, 2.45, 3.1]) {
      k.box(8.25, y, -10.6, 3.95, 0.08, 0.1, white)
      k.box(10.2, y, -9.6, 0.1, 0.08, 2, white)
    }
    lean(k, sun, [3.12, 3.95], { finish: 'glass:#8c999e', wall: white, trim: white, over: 0.12, verge: 0.06 })
    stack(k, 5.4, -3.4, 5.6, 8, stackBrick, 2)
    stack(k, -0.2, -4.3, 6, 8.2, stackBrick, 2)
  })
}

/** Brick courtyard house of about 1985. +X end faces Huntingdon Road and -Z faces its court. */
export function courtyardHouse(k: Kit, site: Feature) {
  const brick = 'stock:#fff0d8',
    tile = 'slate:#e6cdc2',
    frame = '#8b6545'
  const style = { frame, sill: '' }
  const roof = { finish: tile, wall: brick, trim: '#4e4038', course: 0.34 }
  framed(k, frames.court, () => {
    const tall: Plan = [0, 7.1, -9.85, -1.7],
      porch: Plan = [0, 7.1, -1.7, 0],
      long: Plan = [7.1, 34.4, -6.6, 0],
      arm: Plan = [0, 4.9, -20.9, -9.85]
    shell(k, tall, 5.3, brick)
    saddle(k, tall, { ...roof, ridge: [-5.8, 6.5], eaves: 5.3 })
    shell(k, porch, 2.9, brick, ['front', 'left', 'right'])
    lean(k, porch, [3.6, 2.9], { ...roof, verge: 0.06 })
    shell(k, long, 3, brick, ['front', 'right', 'back'])
    lean(k, long, [4.2, 3], { ...roof, over: 0.4 })
    shell(k, arm, 2.9, brick, ['left', 'right', 'back'])
    lean(k, arm, [2.9, 4.05], { ...roof, axis: 'z', over: 0.4 })
    // Tall glazed doors open on the walled court.
    for (const x of [9.3, 13.1, 16.9, 20.7, 24.5, 28.3, 32.1])
      windows(k, long, 'back', { ...style, transom: 0.72 }, [x, 0.1, 2.9, 2.95, 4])
    for (const z of [-18.9, -15.4, -11.9])
      windows(k, arm, 'right', { ...style, transom: 0.72 }, [z, 0.1, 2.6, 2.85, 3])
    windows(
      k,
      long,
      'front',
      style,
      [10, 1.5, 0.7, 1.1, 1],
      [15.5, 1.5, 0.7, 1.1, 1],
      [21, 1.5, 0.7, 1.1, 1],
      [26.5, 1.5, 0.7, 1.1, 1]
    )
    windows(k, tall, 'right', style, [-8.2, 0.1, 2.2, 2.2, 3], [-5.8, 4.3, 1.6, 0.85, 2])
    windows(
      k,
      tall,
      'left',
      style,
      [-7.6, 3.4, 1.4, 1.15, 2],
      [-3.8, 3.4, 1.4, 1.15, 2],
      [-6, 0.9, 1.8, 1.2, 3]
    )
    windows(k, tall, 'front', style, [1.9, 4.05, 1.3, 0.9, 2], [5.2, 4.05, 1.3, 0.9, 2])
    windows(k, arm, 'left', style, [-17.5, 1.2, 0.8, 1.1, 1], [-12.8, 1.2, 0.8, 1.1, 1])
    windows(k, porch, 'front', style, [1.6, 0.9, 1.4, 1.2, 2])
    on(k, porch, 'front', 4.7, () => houseDoor(k, 0, step(k, site), '#6d4a33', frame))
    // The rooflight shows over the fence from Huntingdon Road.
    k.at(27, 3 + 1.2 * (2.6 / 6.6), -2.6, 0, () => {
      const pitch = Math.atan2(1.2, 6.6)
      k.box(0, 0.09, 0, 0.98, 0.1, 1.25, 'metal:#5c6063', pitch)
      k.box(0, 0.12, 0, 0.8, 0.08, 1.06, 'glass:#8b99a3', pitch)
    })
    k.box(3, 6.65, -5.8, 0.75, 1.3, 0.62, brick)
    k.box(3, 7.32, -5.8, 0.85, 0.1, 0.72, 'stone:#a9a295')
  })
}

const weathered = { finish: 'slate:#c9bfba', trim: '#4d3f35', gutter: 'metal:#3b3b3a' }

/** House of about 1971 with two opposed slopes. +Z faces its drive. */
export function splitSlope(k: Kit, site: Feature) {
  const brick = 'stock:#ecd8bb',
    frame = '#5b4433'
  const style = { frame, sill: 'stock:#cdb594' }
  const roof = { ...weathered, wall: brick, over: 0.45, course: 0.34 }
  framed(k, frames.split, () => {
    const high: Plan = [2.4, 18.55, -9.25, -5.6],
      low: Plan = [0, 20.6, -5.6, 0],
      store: Plan = [0, 2.4, -9.25, -5.6]
    shell(k, high, 5.35, brick)
    lean(k, high, [5.35, 6.9], { ...roof, axis: 'x' })
    shell(k, low, 2.95, brick)
    lean(k, low, [4.7, 2.95], { ...roof, over: 0.4 })
    shell(k, store, 2.6, brick, ['left', 'back'])
    k.box(1.1, 2.68, -7.5, 2.7, 0.18, 3.8, '#4d3f35')
    k.box(1.1, 2.78, -7.5, 2.6, 0.04, 3.7, 'matte:#6a6a68')
    // Clerestory between the two slopes.
    windows(k, high, 'front', { ...style, sill: '' }, [6.4, 5.35, 6.6, 0.95, 6], [14.2, 5.35, 6.6, 0.95, 6])
    windows(
      k,
      high,
      'back',
      style,
      [4.8, 3.3, 2.4, 1.3, 3],
      [9.6, 3.3, 2.4, 1.3, 3],
      [15.4, 3.3, 2.4, 1.3, 3],
      [5.6, 0.25, 3.4, 2, 4],
      [11.5, 0.25, 3.4, 2, 4],
      [16.2, 0.9, 1.8, 1.2, 2]
    )
    windows(k, high, 'right', style, [-7.4, 3.4, 1.2, 1.3, 1])
    windows(k, high, 'left', style, [-7.4, 3.6, 1.4, 1.2, 2])
    windows(
      k,
      low,
      'front',
      style,
      [2.6, 0.75, 3, 1.45, 3],
      [12.4, 0.75, 3.2, 1.45, 3],
      [17.4, 0.75, 2.6, 1.45, 3]
    )
    windows(k, low, 'left', style, [-2.8, 0.75, 2.4, 1.45, 3])
    windows(k, low, 'right', style, [-2.8, 0.9, 1.6, 1.3, 2])
    on(k, low, 'front', 7.6, () => {
      const y = step(k, site)
      houseDoor(k, 0, y, '#7b4d2f', frame)
      k.box(0.98, y + 1.05, 0.02, 0.8, 2.14, 0.05, frame)
      k.box(0.98, y + 1.05, 0.05, 0.66, 1.96, 0.03, 'glass:#5b666c')
      k.box(0.4, 2.42, 0.62, 3, 0.16, 1.24, '#4d3f35')
      for (const x of [-0.95, 1.75]) k.box(x, 1.1, 1.12, 0.1, 2.5, 0.1, frame)
    })
    k.box(9.8, 6.7, -6.4, 1.1, 2.1, 0.7, brick)
    k.box(9.8, 7.78, -6.4, 1.2, 0.1, 0.8, 'stone:#a39c90')
  })
}

/** Double garage at the end of the same drive. */
export function splitGarage(k: Kit, site: Feature) {
  const brick = 'stock:#ecd8bb'
  framed(k, frames.split, () => {
    const plan: Plan = [21.7, 32.1, -8.5, -2.5]
    shell(k, plan, 2.85, brick)
    lean(k, plan, [3.75, 2.85], { ...weathered, wall: brick, over: 0.35, course: 0.34 })
    for (const x of [24, 27])
      on(k, plan, 'front', x, () => garageDoor(k, 0, step(k, site), 2.4, '#e4e1d8', '#5b4433'))
    on(k, plan, 'front', 30.4, () => houseDoor(k, 0, step(k, site), '#5f4a3a', '#5b4433', false))
    windows(k, plan, 'back', { frame: '#5b4433', sill: '' }, [25, 1.6, 1.2, 0.8, 2], [29, 1.6, 1.2, 0.8, 2])
  })
}

/** Bungalow with two arms. +Z faces The Brambles. */
export function bungalow(k: Kit, site: Feature) {
  const brick = 'stock:#fae3c4',
    tile = 'slate:#e6cbbd'
  const style = { frame: white, sill: 'stock:#d9bfa0' }
  // A ring of eave corners at one overhang, then the ridge at half its depth.
  const eave = 2.83,
    top = 5
  const A: P3 = [-0.35, eave, 0.35],
    B: P3 = [15.65, eave, 0.35],
    C: P3 = [22.55, eave, -6.24],
    D: P3 = [22.55, eave, -18.95],
    E: P3 = [13.8, eave, -18.95],
    F: P3 = [13.8, eave, -11.15],
    G: P3 = [11.27, eave, -8.75],
    H: P3 = [-0.35, eave, -8.75]
  const r0: P3 = [4.1, top, -4.2],
    r1: P3 = [13.8, top, -4.2],
    r2: P3 = [18.2, top, -8.4],
    r3: P3 = [18.2, top, -14.6]
  walls(k, site, 3, ({ w, h }, base) => k.box(0, (h + base) / 2, -0.1, w + 0.02, h - base, 0.2, brick))
  framed(k, frames.bungalow, () => {
    for (const ring of [
      [A, B, r1, r0],
      [B, C, r2, r1],
      [C, D, r3, r2],
      [D, E, r3],
      [E, F, r2, r3],
      [F, G, r1, r2],
      [G, H, r0, r1],
      [H, A, r0],
    ]) {
      slope(k, ring, tile, 0.34)
      sheet(k, ring.map(([x, y, z]): P3 => [x, y - 0.06, z]).reverse(), white)
      const [a, b] = ring
      beam(k, [a[0], eave - 0.06, a[2]], [b[0], eave - 0.06, b[2]], 0.17, 0.05, white)
    }
    for (const [a, b] of [
      [r0, r1],
      [r1, r2],
      [r2, r3],
      [A, r0],
      [H, r0],
      [B, r1],
      [C, r2],
      [D, r3],
      [E, r3],
    ])
      k.rod(...a, ...b, 0.08, tile, 6)
    const main: Plan = [0, 15.5, -8.4, 0],
      arm: Plan = [14.15, 22.2, -18.6, -6.3]
    windows(
      k,
      main,
      'front',
      style,
      [2.4, 0.95, 1.7, 1.2, 2],
      [6.6, 0.6, 2.8, 1.55, 3],
      [11.6, 0.95, 1.9, 1.2, 3]
    )
    windows(k, main, 'left', style, [-4.2, 0.95, 1.5, 1.2, 2])
    windows(k, main, 'back', style, [2.6, 1.1, 1.2, 1, 2], [7.4, 0.12, 2.6, 2.05, 3])
    // The mapped walls of this arm run slightly askew to the frame.
    windows(k, [14.06, 22.12, -18.6, -6.3], 'right', style, [-9.4, 0.95, 1.8, 1.2, 3])
    windows(k, arm, 'right', style, [-15, 0.95, 1.8, 1.2, 3])
    windows(k, [14.06, 22.12, -18.6, -6.3], 'left', style, [-14.6, 0.12, 2.6, 2.05, 3])
    windows(k, arm, 'back', style, [18.2, 1.1, 1.2, 1, 2])
    k.at(18.8, 0, -3.15, Math.atan2(6.3, 6.6), () => {
      const y = step(k, site)
      houseDoor(k, -2.2, y, '#33506a', white)
      garageDoor(k, 1.6, y, 2.4, '#eceae2', white)
    })
    stack(k, 9.2, -4.5, 4.4, 6.1, brick, 1)
  })
}

/** Low house of one and a half storeys. +Z faces The Brambles. */
export function lowHouse(k: Kit, site: Feature) {
  const brick = 'brick:#e8d2c6',
    tile = 'slate:#ecc4b4'
  const style = { frame: white, sill: 'brick:#cbb2a6' }
  const roof = { finish: tile, wall: brick, trim: white }
  framed(k, frames.low, () => {
    const main: Plan = [0, 11.2, 0, 5.85],
      wing: Plan = [1.5, 7.5, 2.9, 8.35]
    shell(k, main, 3.85, brick)
    saddle(k, main, { ...roof, ridge: [2.92, 6.15], eaves: 3.85 })
    shell(k, wing, 2.85, brick, ['front', 'left', 'right'])
    saddle(k, wing, { ...roof, axis: 'z', ridge: [4.5, 5.7], eaves: 2.85, ends: ['gable', 'joined'] })
    windows(k, wing, 'front', style, [4.5, 3.25, 1.5, 1.05, 3], [4.5, 0.75, 2.6, 1.4, 4])
    windows(k, main, 'front', style, [9.7, 0.95, 1.4, 1.2, 2])
    windows(k, main, 'right', style, [2.9, 3.35, 1.4, 1.1, 2], [1.6, 0.95, 1.2, 1.2, 2])
    windows(k, main, 'left', style, [2.9, 3.35, 1.4, 1.1, 2], [2.9, 0.9, 1.6, 1.25, 3])
    windows(k, main, 'back', style, [2.2, 1, 1.3, 1.1, 2], [5.6, 0.12, 2.6, 2.05, 4], [9.3, 1, 1.3, 1.1, 2])
    on(k, main, 'front', 8.3, () => houseDoor(k, 0, step(k, site), '#5a2f2c', white))
    stack(k, 9.6, 2.92, 5.4, 7.2, 'brick:#d9c0b4', 2)
  })
}

/** Newer house behind the hedge of Thornton Road. +Z faces the road. */
export function infillHouse(k: Kit, site: Feature) {
  const buff = 'stock:#fff0cf',
    slate = 'slate:#cdd9ea'
  const style = { frame: '#53585b', sill: 'stone:#dcd3bf' }
  const roof = { finish: slate, wall: buff, trim: '#eeeae0', gutter: 'metal:#54585a' }
  framed(k, frames.infill, () => {
    const main: Plan = [0, 11.15, -6.6, 0],
      wing: Plan = [0, 5.1, -11.2, -3]
    shell(k, main, 5.2, buff)
    saddle(k, main, { ...roof, ridge: [-3.3, 7.6], eaves: 5.2 })
    shell(k, wing, 5, buff, ['back', 'left', 'right'])
    saddle(k, wing, { ...roof, axis: 'z', ridge: [2.55, 7.1], eaves: 5, ends: ['joined', 'gable'] })
    windows(
      k,
      main,
      'front',
      style,
      [2.2, 3.45, 1.7, 1.2, 3],
      [5.6, 3.55, 1, 1.1, 1],
      [9, 3.45, 1.7, 1.2, 3],
      [2.2, 0.8, 2, 1.4, 3],
      [9, 0.8, 2, 1.4, 3]
    )
    windows(k, main, 'left', style, [-1.6, 1, 0.8, 1.1, 1])
    windows(k, main, 'right', style, [-3.3, 3.5, 1, 1.1, 2])
    windows(k, main, 'back', style, [8.2, 0.12, 3, 2.1, 4], [8.2, 3.5, 1.5, 1.15, 2])
    windows(k, wing, 'right', style, [-9, 0.12, 2.4, 2.1, 3], [-9, 3.4, 1.4, 1.15, 2])
    windows(k, wing, 'back', style, [2.55, 0.9, 1.6, 1.3, 2], [2.55, 3.4, 1.4, 1.15, 2])
    on(k, main, 'front', 5.6, () => {
      houseDoor(k, 0, step(k, site), '#3c4e48', '#53585b')
      lean(k, [-0.95, 0.95, 0.05, 1.05], [2.85, 2.5], { ...roof, over: 0.05, verge: 0.05 })
      for (const s of [-1, 1]) beam(k, [s * 0.8, 1.95, 0.05], [s * 0.8, 2.45, 0.8], 0.09, 0.09, '#eeeae0')
    })
  })
}
