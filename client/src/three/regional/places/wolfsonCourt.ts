import { terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { bench } from '../girtonGarden'
import type { Place } from '../placePainters'
import { hedge, pave, shrub } from '../placeParts'
import { seen, stone } from '../wolfsonParts'
import { beds, front, gravel, horse, ivy, pergola, seat, statue } from './plans/wolfsonCourt'

// Forecourt and garden of the Lee Seng Tee Hall, and the lawn before the library of Wolfson
// College. Seen: gravel, raised beds and statue in December 2020, the stone horse and the
// pergola beside the hall in November 2004.
// https://www.cambridge-colleges.co.uk/wolfson-college/
// https://commons.wikimedia.org/wiki/File:Wolfson_College,_Cambridge_(1).jpg
// https://commons.wikimedia.org/wiki/File:Wolfson_College,_Cambridge_(2).jpg
// Estimated: all sizes, the outline of the gravel, and the exact places. The photograph of
// the horse shows a long side of the hall with a lawn, taken here as the north side.
const grey = '#96948b',
  loose = 'aggregate:#cbbfa9',
  bronze = 'metal:#4f8a80',
  aged = 'matte:#8f826d',
  edge = seen('brick:#8c6a52'),
  leaves = ['#5b7740', '#6c8748', '#4c6638']

/** Saddled horse in the manner of the Tang dynasty, on a rough plinth. Local +X is its head. */
function tang(k: Kit) {
  k.box(0, 0.22, 0, 1.75, 0.6, 0.85, grey)
  k.at(0, 0.52, 0, 0, () => {
    k.box(0, 0.04, 0, 1.45, 0.08, 0.55, grey)
    k.ball(0, 0.92, 0, 0.62, 0.27, 0.25, grey)
    k.ball(-0.42, 0.98, 0, 0.29, 0.29, 0.26, grey)
    k.ball(0.42, 0.98, 0, 0.26, 0.31, 0.24, grey)
    // Neck, mane and head
    for (const [x, y, X, Y, r] of [
      [0.5, 1.05, 0.76, 1.5, 0.17],
      [0.42, 1.2, 0.68, 1.62, 0.09],
      [0.74, 1.52, 1.04, 1.3, 0.095],
      [0.86, 1.44, 1.09, 1.26, 0.075],
      [-0.66, 1.08, -0.78, 0.55, 0.06],
    ])
      k.rod(x, y, 0, X, Y, 0, r, grey, 7)
    k.ball(0.76, 1.52, 0, 0.13, 0.13, 0.1, grey)
    for (const s of [-1, 1]) {
      k.rod(0.71, 1.58, s * 0.06, 0.7, 1.72, s * 0.07, 0.025, grey, 5)
      k.rod(0.46, 0.85, s * 0.14, 0.47, 0.05, s * 0.15, 0.075, grey, 7)
      k.rod(-0.46, 0.9, s * 0.15, -0.54, 0.45, s * 0.15, 0.095, grey, 7)
      k.rod(-0.54, 0.47, s * 0.15, -0.47, 0.05, s * 0.15, 0.065, grey, 7)
      k.box(-0.02, 0.98, s * 0.25, 0.52, 0.36, 0.05, grey, s * -0.2)
    }
    k.box(-0.02, 1.2, 0, 0.44, 0.09, 0.36, grey)
    k.box(0.2, 1.27, 0, 0.07, 0.14, 0.26, grey)
  })
}
/** Standing bronze of a draped woman with her head bowed, on a square stone base. */
function draped(k: Kit) {
  k.box(0, 0.4, 0, 1, 0.95, 1, stone)
  k.box(0, 0.91, 0, 0.86, 0.09, 0.86, grey)
  k.at(0, 0.95, 0, 0, () => {
    k.cyl(0, 0.05, 0, 0.26, 0.3, 0.1, bronze, 10)
    k.cyl(0, 0.5, 0, 0.17, 0.25, 0.9, bronze, 9)
    k.cyl(0, 1.12, 0, 0.2, 0.16, 0.42, bronze, 9)
    k.ball(0, 1.33, 0, 0.22, 0.12, 0.15, bronze)
    k.rod(0, 1.36, 0, 0, 1.52, 0.06, 0.06, bronze, 7)
    k.ball(0, 1.6, 0.09, 0.1, 0.13, 0.12, bronze)
    for (const s of [-1, 1]) {
      k.rod(s * 0.2, 1.32, 0, s * 0.23, 1.02, 0.08, 0.055, bronze, 6)
      k.rod(s * 0.23, 1.02, 0.08, 0, 1.12, 0.22, 0.045, bronze, 6)
    }
  })
}

function* paint(k: Kit) {
  const out = yawOf(front(0, 0), front(1, 0))
  pave(k, gravel, -0.012, loose)
  yield
  // Path across the gravel to the doors
  pave(k, [front(6.3, 1.7), front(8.2, 1.7), front(6.9, 13.6), front(5, 13.6)], 0.004, 'asphalt:#a29e96')
  yield
  terrain(k, () => {
    for (const [i, [u, U, v, V]] of beds.entries()) {
      const [x, z] = front((u + U) / 2, (v + V) / 2)
      k.at(x, 0, z, out, () => {
        const [w, d] = [U - u, V - v]
        for (const s of [-1, 1]) {
          k.box(0, 0.12, (s * (d - 0.22)) / 2, w, 0.5, 0.22, edge)
          k.box((s * (w - 0.22)) / 2, 0.12, 0, 0.22, 0.5, d - 0.44, edge)
          k.box(0, 0.39, (s * (d - 0.22)) / 2, w + 0.06, 0.05, 0.28, '#5b5048')
          k.box((s * (w - 0.22)) / 2, 0.39, 0, 0.28, 0.05, d - 0.4, '#5b5048')
        }
        k.box(0, 0.16, 0, w - 0.3, 0.36, d - 0.3, loose)
        for (const [a, b, r] of [
          [-0.8, 0.3, 0.2],
          [-0.35, -0.35, 0.14],
          [0.75, 0.2, 0.24],
        ])
          k.ball(a, 0.36, i ? -b : b, r * 1.3, r, r, grey)
      })
    }
    k.at(horse[0], 0, horse[1], out + Math.PI / 2, () => tang(k))
    k.at(statue[0], 0, statue[1], (Math.PI * 170) / 180, () => draped(k))
    k.at(seat[0], 0, seat[1], out + Math.PI, () => bench(k, 'matte:#8b7a62'))
  })
  yield
  // Pergola, with the climbers which cover its top
  terrain(k, () =>
    k.at(pergola[0], 0, pergola[1], out, () => {
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1]) k.box(-2.78 + i * 1.85, 1.1, s, 0.14, 2.4, 0.14, aged)
      for (const s of [-1, 1]) k.box(0, 2.3, s, 6.2, 0.18, 0.08, aged)
      for (let i = 0; i < 10; i++) k.box(-2.9 + i * 0.645, 2.45, 0, 0.07, 0.14, 2.7, aged)
    })
  )
  yield
  terrain(k, () => {
    for (let i = 0; i < 6; i++)
      for (const s of [-0.65, 0.65]) {
        const [x, z] = front(-7.4 + i * 1.12, -3.3 + s)
        k.at(x, 0, z, i * 1.3, () =>
          k.ball(0, 2.62 + ((i * 3) % 4) * 0.04, 0, 0.78, 0.3, 0.7, 'foliage:' + leaves[i % 3])
        )
      }
  })
  yield
  hedge(k, ivy, 0.65, 0.8, '#7f9d66')
  yield
  // Shrubs at the corners of the forecourt and round the statue
  for (const [i, [u, v, size]] of [
    [0.2, 3.6, 0.9],
    [-2.6, 9.6, 1.2],
    [-2.2, 11.2, 0.8],
    [13.7, 3.4, 0.7],
    [2.9, 5.4, 0.8],
  ].entries())
    shrub(k, ...front(u, v), size, leaves[i % 3])
}
const place: Place = { paint }
export default place
