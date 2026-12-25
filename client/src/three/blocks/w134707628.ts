import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  apron,
  black,
  cut,
  downpipe,
  face,
  frontage,
  leaves,
  onWall,
  pane,
  plane,
  rake,
  reveal,
  ring,
  slate,
  type Hole,
  type Point,
} from '../regional/tenisonMasonry'
import type { BuildingDetail } from './types'

// The hall at 2 Tenison Road, dated 1915 over its stone goods entrance. The
// 2012 planning report records its use for prayer by the Islamic Centre. It
// also puts the alley on the north side, where the map has it to the south.
// https://capturingcambridge.org/petersfield/tenison-road/2-tenison-road/
// https://www.geograph.org.uk/photo/6713635
// https://democracy.cambridge.gov.uk/documents/s18068/121139FUL%20-%20Report.pdf
//
// The front is scaled from the May 2020 photograph, which stops short of the
// north corner. The side windows are counted from the distant December view.
// The south side and the back have no photograph.
const brick = 'stock:#d3846c',
  stone = 'stone:#efe0c2',
  dressed = '#d5c5a3',
  timber = '#24262c'
const half = 2.865,
  shoulder = 4.02,
  apex = 5.82
const eaves = 3.75,
  ridge = 5.4
// The gable is centred on the doorway, nearer the south corner.
const axis = 0.3
const both = [-1, 1]
const outline: Vec2[] = [
  [half, shoulder],
  [2.46, shoulder],
  [axis, apex],
  [-1.94, shoulder],
  [-half, shoulder],
]

function doorway(k: Kit, base: number, floor: number) {
  const step = floor + 0.17,
    head = 2.24
  // Two brick steps, then jambs with block feet, a lintel and the pediment.
  k.box(axis, (base + step) / 2, 0.12, 1.9, step - base, 0.5, 'stock:#c4745c')
  k.box(axis, (base + step - 0.08) / 2, 0.26, 2.02, step - 0.08 - base, 0.5, 'stock:#b56a55')
  for (const s of both) {
    k.box(axis + s * 1.04, (base + head) / 2, 0.01, 0.38, head - base, 0.16, dressed)
    k.box(axis + s * 1.06, (base + 0.84) / 2, 0.04, 0.44, 0.84 - base, 0.24, dressed)
    k.box(axis + s * 1.06, 0.87, 0.03, 0.42, 0.07, 0.2, dressed)
  }
  k.box(axis, 2.41, 0.01, 2.46, 0.36, 0.16, dressed)
  k.box(axis, 2.63, 0.09, 2.7, 0.08, 0.32, dressed)
  k.tri([axis - 1.2, 2.66, 0.09], [axis + 1.2, 2.66, 0.09], [axis, 3.24, 0.09], dressed)
  for (const s of both) {
    rake(k, [axis, 3.3], [axis + s * 1.4, 2.66], 0.12, 0.11, 0.38, dressed)
    rake(k, [axis, 3.36], [axis + s * 1.42, 2.71], 0.15, 0.05, 0.44, '#bfae8c', 0.02)
  }
  const cutLetters = {
    font: "'Gill Sans','Trebuchet MS',Arial,sans-serif",
    weight: 400,
    border: false,
    pixelsPerMetre: 280,
  }
  k.sign(axis, 2.41, 0.096, 2.3, 0.26, 'Goods Entrance.', 'transparent', '#8a7a5c', 0, {
    ...cutLetters,
    smallCaps: true,
    height: 0.94,
  })
  k.sign(axis, 2.87, 0.096, 0.62, 0.28, '1915', 'transparent', '#8a7a5c', 0, { ...cutLetters, height: 0.96 })
  const o: Hole = { x: axis, w: 1.7, sill: base + 0.02, head }
  reveal(k, ring(o), 0, -0.16, dressed)
  face(k, ring(o), -0.16, '#e9e4d8')
  leaves(k, axis, step, 1.58, head - step - 0.07, -0.1, 2, timber, [
    [0.1, 0.78, false],
    [0.86, 1.92, true],
  ])
  k.box(axis + 0.44, step + 0.82, -0.06, 0.26, 0.055, 0.02, 'metal:#c9b27a')
  for (const s of both) k.ball(axis + s * 0.1, step + 0.82, -0.05, 0.03, 0.03, 0.03, 'metal:#cbb88a')
}

function front(k: Kit, base: number, floor: number) {
  const tall: Hole = { x: -1.72, w: 0.54, sill: 1.16, head: 3.18 }
  const lights = [-2.02, -1.46].map((x): Hole => ({ x, w: 0.44, sill: 0.28, head: 0.66 }))
  const door: Hole = { x: axis, w: 1.7, sill: base + 0.02, head: 2.24 }
  cut(
    k,
    [[-half, base], [half, base], ...outline],
    [tall, door, ...lights].map((o) => ring(o)),
    brick
  )
  reveal(k, ring(tall), 0.03, -0.1, dressed)
  k.box(tall.x, 2.17, -0.1, 0.54, 2.02, 0.03, pane)
  for (const s of both) {
    k.box(tall.x + s * 0.32, 2.17, 0.01, 0.11, 2.24, 0.12, dressed)
    k.box(tall.x + s * 0.245, 2.17, -0.07, 0.05, 2.02, 0.06, '#efece4')
    k.box(tall.x, 2.17 + s * 1.065, 0.01, 0.75, 0.11, 0.13, dressed)
  }
  for (let i = 0; i <= 4; i++) k.box(tall.x, 1.185 + i * 0.4925, -0.068, 0.5, 0.055, 0.06, '#efece4')
  for (const o of lights) {
    reveal(k, ring(o), 0.04, -0.12, dressed)
    face(k, ring(o), -0.12, 'glass:#39424c')
  }
  // Stone plinth with a moulded top. It is interrupted by the doorway.
  for (const [l, r] of [
    [-half, axis - 1.26],
    [axis + 1.26, half],
  ]) {
    k.box((l + r) / 2, 0.79, 0.05, r - l, 0.11, 0.16, dressed)
    k.box((l + r) / 2, (base + 0.24) / 2, 0.02, r - l, 0.24 - base, 0.08, dressed)
    if (l < 0)
      for (const x of [-2.55, -1.74, -1.1])
        k.box(x, 0.48, 0.02, x < -2 ? 0.6 : x < -1.5 ? 0.12 : 0.28, 0.5, 0.08, dressed)
    else k.box((l + r) / 2, 0.48, 0.02, r - l, 0.5, 0.08, dressed)
  }
  for (const s of both) k.box(s * (half - 0.17), 2.42, 0.02, 0.34, 3.16, 0.07, brick)
  doorway(k, base, floor)
  for (let i = 1; i < outline.length; i++)
    rake(k, outline[i], outline[i - 1], -0.12, 0.13, 0.4, stone, 0.06, 0.05)
  k.rod(2.56, 2.5, 0.05, 2.62, 3.35, 0.05, 0.012, black, 5)
}

const model: BuildingDetail = {
  id: 'w134707628',
  name: '1915 hall, 2 Tenison Road',
  aliases: ['2 Tenison Road', 'Goods Entrance, Tenison Road'],
  view: [1315.4, 444.4, 1309.9, 440, 2.7],
  wall: brick,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    onWall(k, site, 0, (_w, base, ground) => {
      front(k, base, ground(axis))
      if (k.scope === 'district') {
        const { reach } = frontage(site, 0)
        apron(k, -half - 0.9, half, 0, reach, 'flags:#c3b9aa')
        // Tarmac fills the yard as far as the side of the Mill Road corner.
        apron(k, half - 0.02, 7.98, -8.3, reach, 'asphalt:#aaa398', -0.047)
      }
      k.at(0, 0, -0.26, Math.PI, () =>
        cut(k, [[-half, 3.5], [half, 3.5], ...outline.map(([x, y]): Vec2 => [-x, y]).reverse()], [], brick)
      )
      // The plot widens towards the back. Take the slates to its real corners.
      const l: Point = [-half - 0.1, eaves - 0.06, -0.26],
        r: Point = [half + 0.1, eaves - 0.06, -0.26],
        a: Point = [-2.24, eaves - 0.06, -9.2],
        b: Point = [4.3, eaves - 0.06, -8.42]
      const top: Point = [axis, ridge, -0.26],
        end: Point = [1.03, ridge, -8.8]
      plane(k, [r, b, end, top], slate)
      plane(k, [a, l, top, end], slate)
      k.rod(...top, ...end, 0.07, 'slate:#7f7a78', 8)
      // Long rooflights line the north slope.
      const slope = Math.atan2(ridge - eaves + 0.06, half + 0.4)
      for (const z of [-2.5, -4.1, -5.7]) {
        const t = -z / 8.8
        const mid = axis + 0.73 * t + 1.55 + t * 0.5
        const y = ridge - ((mid - axis - 0.73 * t) * (ridge - eaves + 0.06)) / (half - axis + 0.1 + t * 0.62)
        k.box(mid, y + 0.04, z, 1.3, 0.09, 1.42, '#c4c6c4', 0, 0, -slope)
        k.box(mid + 0.01, y + 0.075, z, 1.16, 0.05, 1.28, 'glass:#8da0a8', 0, 0, -slope)
      }
    })
    // North side towards Mill Road: brick piers and pairs of tall windows.
    onWall(k, site, 1, (w, base, ground) => {
      const holes = [-2.55, 0.15, 2.45].map((x): Hole => ({ x, w: 0.86, sill: 1.05, head: 3.05 }))
      cut(
        k,
        [
          [-w / 2, base],
          [w / 2, base],
          [w / 2, eaves],
          [-w / 2, eaves],
        ],
        holes.map((o) => ring(o)),
        brick
      )
      for (const o of holes) {
        reveal(k, ring(o), 0, -0.11, brick)
        k.box(o.x, 2.05, -0.1, o.w, 2, 0.03, pane)
        for (const s of both) k.box(o.x + s * 0.405, 2.05, -0.07, 0.05, 2, 0.06, '#efece4')
        for (const y of [1.075, 1.72, 2.38, 3.025]) k.box(o.x, y, -0.068, 0.8, 0.05, 0.06, '#efece4')
        k.box(o.x, 2.05, -0.068, 0.045, 2, 0.055, '#efece4')
        k.box(o.x, 1.01, 0.04, 1.02, 0.09, 0.2, dressed)
        k.box(o.x, 3.13, 0.012, 1.1, 0.16, 0.05, 'stock:#c4745c')
      }
      for (const x of [-w / 2 + 0.2, -1.2, 1.3, w / 2 - 0.2])
        k.box(x, (base + 3.45) / 2, 0.05, 0.38, 3.45 - base, 0.14, brick)
      k.box(0, 0.74, 0.03, w, 0.09, 0.1, dressed)
      k.box(0, eaves - 0.07, 0.11, w - 0.3, 0.1, 0.12, black)
      k.box(-w / 2 + 0.13, (shoulder + eaves - 0.2) / 2, -0.13, 0.27, shoulder - eaves + 0.2, 0.26, brick)
      downpipe(k, -w / 2 + 0.5, eaves - 0.1, ground(-w / 2 + 0.5) + 0.03, black, 0.16)
    })
    onWall(k, site, 2, (w, base) => {
      // Follow the two unequal roof slopes to the off-centre ridge.
      cut(
        k,
        [
          [-w / 2, base],
          [w / 2, base],
          [w / 2, eaves],
          [0, ridge],
          [-w / 2, eaves],
        ],
        [],
        brick
      )
      for (const s of both)
        rake(k, [0, ridge], [s * (w / 2 + 0.08), eaves - 0.05], 0.04, 0.1, 0.1, '#4a4848', -0.03)
    })
    onWall(k, site, 3, (w, base, ground) => {
      cut(
        k,
        [
          [-w / 2, base],
          [w / 2, base],
          [w / 2, eaves],
          [-w / 2, eaves],
        ],
        [],
        brick
      )
      k.box(0, 0.74, 0.03, w, 0.09, 0.1, dressed)
      for (const x of [-w / 2 + 0.2, -1.5, 1.5, w / 2 - 0.2])
        k.box(x, (base + 3.45) / 2, 0.05, 0.38, 3.45 - base, 0.14, brick)
      k.box(0, eaves - 0.07, 0.11, w - 0.3, 0.1, 0.12, black)
      k.box(w / 2 - 0.13, (shoulder + eaves - 0.2) / 2, -0.13, 0.27, shoulder - eaves + 0.2, 0.26, brick)
      downpipe(k, 0, eaves - 0.1, ground(0) + 0.03, black, 0.12)
    })
    return true
  },
}
export default model
