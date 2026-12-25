import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { cityLine } from './huntingdonRoad'
import { bollard } from './madingleyFurniture'
import { along } from './placeParts'
import {
  bench,
  bins,
  cabinet,
  guardRails,
  lamps,
  on,
  poles,
  refugeEnds,
  shed,
  shelter,
} from './places/plans/huntingdon'

// Street furniture of Huntingdon Road. Local +X runs south-east along the
// road and +Z points to its south-west side.
const steel = 'metal:#9da2a3',
  black = 'metal:#1d2022'

export function stand(k: Kit, s: number, o: number, paint: () => void, turn = 0) {
  const [x, z] = on(s, o)
  terrain(k, () => k.at(x, 0, z, yawOf(on(s, 0), on(s + 1, 0)) + turn, paint))
}

/** Tall galvanised column with a black root and a flat lantern over the road. */
export function lamp(k: Kit) {
  k.cyl(0, 0.42, 0, 0.088, 0.09, 1, black, 10)
  k.cyl(0, 1.35, 0, 0.086, 0.088, 0.9, steel, 10)
  k.cyl(0, 5.9, 0, 0.042, 0.066, 8.3, steel, 8)
  k.rod(0, 9.98, 0, 0, 10.1, 0.5, 0.03, steel, 6)
  k.box(0, 10.12, 0.8, 0.26, 0.08, 0.66, '#6f7476', 0.06)
  k.box(0, 10.075, 0.82, 0.2, 0.014, 0.5, '#e8e4d2', 0.06)
}

/** Flexible wand, orange at each end of a run and black with white bands between. */
export function wand(k: Kit, outer: boolean) {
  k.cyl(0, 0.03, 0, 0.09, 0.11, 0.06, '#26282a', 10)
  k.cyl(0, 0.46, 0, 0.042, 0.045, 0.88, outer ? '#d9572b' : '#26282a', 8)
  if (!outer) for (const y of [0.6, 0.78]) k.cyl(0, y, 0, 0.046, 0.046, 0.08, '#e9e8e2', 8)
}

function busShelter(k: Kit, w: number, d: number) {
  for (const x of [-1, 1])
    for (const z of [-1, 1]) k.box((x * (w - 0.08)) / 2, 1.12, (z * (d - 0.1)) / 2, 0.07, 2.4, 0.07, steel)
  k.box(0, 2.34, 0.05, w + 0.16, 0.09, d + 0.24, steel)
  k.box(0, 2.27, 0.05, w, 0.05, d, '#c9ccc9')
  const pane = (x: number, z: number, u: number, v: number) => {
    k.box(x, 1.22, z, u, 1.7, v, 'plateGlass:#a9bcc0')
    for (const y of [0.35, 2.08]) k.box(x, y, z, Math.max(u, 0.05), 0.05, Math.max(v, 0.05), steel)
  }
  pane(0, -d / 2 + 0.05, w - 0.12, 0.02)
  for (const x of [-1, 1]) pane((x * (w - 0.08)) / 2, -0.08, 0.02, d - 0.3)
  k.box(-0.25, 0.55, -d / 2 + 0.28, 2.2, 0.05, 0.28, 'metal:#5b6265')
  for (const x of [-1.1, 0.6]) k.box(x, 0.27, -d / 2 + 0.28, 0.05, 0.55, 0.2, steel)
  // Timetable case and the hanging departure display
  k.box(1.1, 1.35, -d / 2 + 0.09, 0.62, 0.95, 0.04, '#e9e8e2')
  k.box(0.9, 2.12, 0.12, 0.7, 0.2, 0.14, '#1b1d1e')
  k.box(0.9, 2.12, 0.196, 0.58, 0.09, 0.01, '!#d98a2b')
}

function busStop(k: Kit) {
  k.cyl(0, 1.4, 0, 0.038, 0.038, 3, steel, 8)
  k.box(0.28, 2.6, 0, 0.44, 0.56, 0.025, '#b8232d')
  for (const s of [-1, 1])
    k.sign(0.28, 2.64, s * 0.015, 0.4, 0.3, 'BUS', '#b8232d', '#f6f4ee', s > 0 ? 0 : Math.PI, {
      font: 'Arial,sans-serif',
      height: 0.55,
      border: false,
    })
  k.box(0, 1.5, 0.05, 0.3, 0.44, 0.04, 'metal:#4b5557')
  k.box(0, 1.5, 0.073, 0.25, 0.38, 0.006, '#e5e3da')
}

export function bin(k: Kit, tint: string) {
  k.box(0, 0.48, 0, 0.46, 0.98, 0.46, tint)
  k.box(0, 1.02, 0, 0.52, 0.12, 0.52, tint)
  for (const s of [-1, 1]) k.box(0, 0.86, s * 0.232, 0.32, 0.12, 0.01, '#15191a')
}

function seat(k: Kit, w: number) {
  const oak = 'matte:#9b8f7c'
  for (const x of [-1, 1]) {
    k.box((x * (w - 0.08)) / 2, 0.3, 0.22, 0.07, 0.62, 0.07, oak)
    k.box((x * (w - 0.08)) / 2, 0.46, -0.22, 0.07, 0.94, 0.07, oak, -0.1)
    k.box((x * (w - 0.08)) / 2, 0.64, 0.02, 0.08, 0.05, 0.56, oak)
  }
  for (let i = 0; i < 4; i++) k.box(0, 0.43, -0.13 + i * 0.12, w, 0.03, 0.09, oak)
  for (const y of [0.56, 0.9]) k.box(0, y, -0.225 - (y - 0.46) * 0.1, w, 0.08, 0.035, oak, -0.1)
  for (let i = 1; i < 11; i++) k.box((i / 11 - 0.5) * w, 0.73, -0.25, 0.05, 0.28, 0.02, oak, -0.1)
}

/** Pedestrian guard rail with upright bars. */
function guardRail(k: Kit, a: Vec2, b: Vec2) {
  const d = length(a, b),
    n = Math.round(d / 0.17)
  k.at((a[0] + b[0]) / 2, 0.04, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    for (const y of [0.18, 1]) k.box(0, y, 0, d, 0.05, 0.04, steel)
    for (let i = 0; i <= n; i++) {
      const post = !i || i === n
      k.box(
        (i / n - 0.5) * d,
        post ? 0.48 : 0.59,
        0,
        post ? 0.06 : 0.02,
        post ? 1.12 : 0.8,
        post ? 0.06 : 0.02,
        steel
      )
    }
  })
}

/** Weatherboarded shed with a low felt roof behind the corner hedge. */
function weatherboardShed(k: Kit) {
  const { w, d } = shed,
    board = 'matte:#4b443b',
    felt = 'matte:#55595a'
  k.box(0, 1.05, 0, w, 2.4, d, board)
  for (let y = 0.3; y < 2.2; y += 0.24)
    for (const s of [-1, 1]) k.box(0, y, (s * d) / 2, w + 0.03, 0.035, 0.05, 'matte:#39342d')
  const rise = 0.62,
    run = d / 2 + 0.25,
    pitch = Math.atan2(rise, run)
  for (const s of [-1, 1])
    k.box(0, 2.24 + rise / 2, (s * run) / 2, w + 0.4, 0.06, Math.hypot(rise, run) + 0.03, felt, s * pitch)
  // Both gable ends, above the walls
  for (const s of [-1, 1])
    k.at((s * w) / 2, 0, 0, (s * Math.PI) / 2, () => {
      k.tri([-d / 2, 2.2, 0.001], [d / 2, 2.2, 0.001], [0, 2.2 + rise * 0.95, 0.001], board, [
        [0, 0],
        [d, 0],
        [d / 2, rise],
      ])
    })
}

/** Low picket gate, standing open along the side of the drive. */
function picketGate(k: Kit) {
  const paint = '#efede6'
  along(k, [on(204.7, -11.2), on(204.3, -13.6)], 5, (size) => {
    for (const y of [0.3, 0.82]) k.box(0, y, 0, size, 0.07, 0.035, paint)
    const n = Math.round(size / 0.13)
    for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * size
      k.box(x, 0.56, 0.03, 0.065, 0.96, 0.02, paint)
      k.box(x, 1.05, 0.03, 0.046, 0.046, 0.02, paint, 0, 0, Math.PI / 4)
    }
  })
}

export function* furniture(k: Kit) {
  for (const [s, o] of lamps) stand(k, s, o, () => lamp(k), o > 0 ? Math.PI : 0)
  for (const [s, o] of bins) stand(k, s, o, () => bin(k, o > 0 ? 'enamel:#23513f' : 'enamel:#2b6a55'))
  yield
  const run = [175.5, 179, 182.5, 186, 189.5, 193, 196.5, 200]
  run.forEach((s, i) => stand(k, s, cityLine(s) + 0.02, () => wand(k, !i || i === run.length - 1)))
  stand(k, shelter.s, shelter.o, () => busShelter(k, shelter.w, shelter.d))
  stand(k, 151.6, -5.05, () => busStop(k), Math.PI / 2)
  stand(k, 182.2, 5.4, () => busStop(k), -Math.PI / 2)
  yield
  stand(k, bench.s, bench.o, () => seat(k, bench.w))
  stand(k, 132, -9.8, () => k.box(0, 0.45, 0, 0.42, 1, 0.3, 'enamel:#7d8784'))
  stand(k, cabinet.s, cabinet.o, () => {
    k.box(0, 0.58, 0, cabinet.w, 1.2, cabinet.d, 'enamel:#24443a')
    k.box(0, 1.2, 0, cabinet.w + 0.06, 0.05, cabinet.d + 0.06, 'enamel:#24443a')
    for (const x of [-0.03, 0.03]) k.box(x, 0.6, cabinet.d / 2 + 0.004, 0.012, 1, 0.01, '#152a24')
  })
  yield
  // The refuge, with keep-left bollards on wood chip at both ends
  terrain(k, () => {
    for (const [a, b, c] of guardRails) {
      guardRail(k, a, b)
      guardRail(k, b, c)
    }
  })
  for (const s of refugeEnds)
    stand(
      k,
      s,
      -0.9,
      () => {
        bollard(k, 0, 0, 0)
        k.ball(0, 0.04, 0, 0.75, 0.1, 0.55, 'aggregate:#80664b')
      },
      Math.PI / 2
    )
  yield
  // Telegraph poles
  for (const [s, o] of poles)
    stand(k, s, o, () => {
      k.cyl(0, 4, 0, 0.1, 0.14, 8.4, 'matte:#5c4d3f', 9)
      k.box(0, 7.7, 0.13, 0.1, 0.26, 0.1, '#3a3b3a')
    })
  // Direction sign for city-bound traffic. Its face is estimated.
  stand(
    k,
    197,
    -9.4,
    () => {
      k.cyl(0, 1.6, 0, 0.045, 0.045, 3.4, steel, 8)
      k.box(0, 2.75, -0.07, 1.05, 1.1, 0.03, 'metal:#71797c')
      k.sign(0, 2.75, -0.09, 1.02, 1.07, 'Eddington', '#f3f2ec', '#17191a', Math.PI, {
        font: 'Arial,sans-serif',
        height: 0.17,
      })
    },
    Math.PI / 2
  )
  stand(k, shed.s, shed.o, () => weatherboardShed(k))
  picketGate(k)
  yield
}
