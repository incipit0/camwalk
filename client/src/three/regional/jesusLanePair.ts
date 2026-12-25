import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { elevation, lime, masonry, opening, panel, sheet } from '../blocks/botolphMasonry'
import {
  archRing,
  boxDormer,
  fanlight,
  flatArch,
  guard,
  houseSash,
  iron,
  leadwork,
  outline,
  paint,
  panelledDoor,
  pitch,
  pots,
  roundHead,
  shaft,
} from './jesusLaneHouses'
import { laneApron } from './wesleyCourt'

// 33 and 34 Jesus Lane, one block of about 1840 at the mouth of Malcolm Street.
// Historic England 1126203. Two windows, then a round-headed door to the west.
// https://commons.wikimedia.org/wiki/File:33-34_Jesus_Lane,_Cambridge.jpg (14 August 2022)
// https://www.geograph.org.uk/photo/8222019 (26 December 2025, corner stack)
// https://www.geograph.org.uk/photo/7906510 (28 July 2023)
const gault = 'stock:#cbcac8',
  rubbed = 'stock:#dad6cc',
  stone = 'portland:#d9d0bb',
  buff = '#c9a883'
const both = [-1, 1]
const parapet = 11.1,
  ridge = 13.55
/** Threshold and basement wall above the common ground of the pair. */
export const threshold = 0.94,
  reach = 1.32

function spikes(k: Kit, a: number, b: number, z: number, foot: number) {
  const mid = (a + b) / 2,
    w = b - a
  for (const y of [foot + 0.1, foot + 0.88]) k.box(mid, y, z, w, 0.034, 0.042, iron)
  const n = Math.max(2, Math.round(w / 0.135))
  for (let i = 0; i <= n; i++) {
    const x = a + (i / n) * w,
      post = i === 0 || i === n
    k.box(x, foot + (post ? 0.52 : 0.49), z, post ? 0.045 : 0.02, post ? 1.04 : 0.98, post ? 0.045 : 0.02, iron)
    if (post) {
      k.ball(x, foot + 1.1, z, 0.045, 0.07, 0.045, iron)
      k.cyl(x, foot + 1.2, z, 0, 0.022, 0.09, iron, 5)
    } else k.cyl(x, foot + 1.01, z, 0, 0.018, 0.07, iron, 4)
  }
}

function entrance(k: Kit, x: number, n: number) {
  const spring = 2.8
  roundHead(k, x, spring, 0.7, 0.7, 0.14, gault, rubbed)
  archRing(k, x, spring, 0.7, 0.7, 0.24, 0.005, rubbed)
  // The inner order of the arch and jambs stands half a brick back.
  k.at(0, 0, -0.14, 0, () => {
    roundHead(k, x, spring, 0.5, 0.5, 0.2, gault, rubbed)
    panel(k, x, spring + 0.6, 0, 1, 0.2, gault)
    for (const s of both) {
      panel(k, x + s * 0.6, (spring + threshold) / 2, 0, 0.2, spring - threshold, gault, 0.86, 0.9)
      panel(k, x + s * 0.6, spring + 0.35, 0, 0.2, 0.7, gault)
      sheet(
        k,
        [x + s * 0.5, threshold, s > 0 ? 0 : -0.2],
        [x + s * 0.5, threshold, s > 0 ? -0.2 : 0],
        [x + s * 0.5, spring, s > 0 ? -0.2 : 0],
        [x + s * 0.5, spring, s > 0 ? 0 : -0.2],
        rubbed,
        0.8,
        0.8
      )
    }
  })
  for (const s of both) {
    // Brick reveal, laid over the painted lining of the wall opening.
    const near: [number, number] = [x + s * 0.7005, 0.002],
      deep: [number, number] = [x + s * 0.697, -0.14]
    const [f, g] = s > 0 ? [near, deep] : [deep, near]
    sheet(
      k,
      [f[0], threshold, f[1]],
      [g[0], threshold, g[1]],
      [g[0], spring, g[1]],
      [f[0], spring, f[1]],
      gault,
      0.9,
      0.9
    )
    k.box(x + s * 0.92, spring - 0.05, 0.01, 0.44, 0.17, 0.06, stone)
    k.box(x + s * 0.6, spring - 0.05, -0.13, 0.22, 0.17, 0.05, 'stone:#6d675c')
  }
  fanlight(k, x, spring + 0.05, 0.49, 0.45, -0.29, 9)
  k.box(x, spring - 0.03, -0.27, 1, 0.15, 0.1, paint)
  k.sign(x, spring - 0.03, -0.217, 0.16, 0.1, String(n), 'transparent', '#33312d', 0, {
    height: 0.8,
    border: false,
    pixelsPerMetre: 900,
  })
  panelledDoor(
    k,
    x,
    threshold + 0.02,
    0.94,
    spring - 0.12 - threshold,
    -0.29,
    'enamel:#22336b',
    [
      [0.06, 0.4],
      [0.5, 0.95],
    ],
    'enamel:#152149'
  )
  for (const s of both)
    k.box(x + s * 0.485, (spring + threshold) / 2, -0.27, 0.05, spring - threshold, 0.1, paint)
}

// Steps, white area wall and spiked rail. Everything stays north of the
// existing wall line, clear of the core paving on the Malcolm Street side.
function area(k: Kit, w: number, door: number, east: boolean) {
  const kerb = 0.4
  const gap = 0.62
  for (let i = 0; i < 5; i++) {
    const top = threshold - i * 0.18,
      z = 0.14 + i * 0.25
    k.box(door, (top - 0.2) / 2, z, 1.2, top + 0.2, 0.34, i % 2 ? 'stone:#a49a88' : 'stone:#aba08d')
    k.box(door, top - 0.012, z + 0.02, 1.24, 0.05, 0.34, 'stone:#bdb29d')
  }
  for (const [a, b] of [
    [-w / 2, door - gap],
    [door + gap, w / 2],
  ]) {
    k.box((a + b) / 2, (kerb - 0.2) / 2, reach, b - a, kerb + 0.2, 0.24, 'stock:#c4b48e')
    k.box((a + b) / 2, kerb + 0.03, reach, b - a, 0.07, 0.3, 'stone:#aa9f8c')
    spikes(k, a + 0.03, b - 0.03, reach, kerb + 0.06)
  }
  // Raked handrails follow the flight back to the door.
  for (const s of both) {
    const x = door + s * (gap + 0.03)
    k.rod(x, kerb + 0.94, reach, x, threshold + 0.92, 0.12, 0.02, iron, 6)
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7,
        low = kerb + t * (threshold - kerb) - 0.02
      k.box(x, low + 0.46, reach - t * (reach - 0.12), 0.018, 0.94, 0.018, iron)
    }
  }
  if (east) {
    // The rail turns to the corner of the wall beside Malcolm Street.
    k.at(-w / 2 + 0.03, 0, reach / 2, Math.PI / 2, () => {
      k.box(0, (kerb - 0.2) / 2, 0, reach, kerb + 0.2, 0.22, 'stock:#c4b48e')
      k.box(0, kerb + 0.03, 0, reach, 0.07, 0.27, 'stone:#aa9f8c')
      spikes(k, -reach / 2, reach / 2 - 0.08, 0, kerb + 0.06)
    })
  }
}

export function jesusLanePair(k: Kit, site: Feature, n: 33 | 34) {
  const p = site.points,
    east = n === 34
  laneApron(k, p[1], p[2])
  elevation(k, site, p[1], p[2], (w, base) => {
    const columns = [1.39, 3.93, 6.37].map((x) => (x / 7.4) * w - w / 2)
    const windows = columns.flatMap((x, i) => [
      ...(i < 2 ? [opening(x, 1.05, 1.6, 3.32, 0.1)] : []),
      opening(x, 1.04, 4.72, 6.46, 0.1),
      opening(x, 1.02, 7.92, 9.6, 0.1),
    ])
    const door = opening(columns[2], 1.4, threshold, 3.5, 0.14)
    masonry(k, w, base, parapet, gault, [...windows, door], paint)
    for (const o of windows) {
      houseSash(k, o)
      flatArch(k, o, 0.27, 0.13, rubbed)
      if (o.sill > 4 && !(east && o.x === columns[2] && o.sill > 7)) guard(k, o)
    }
    entrance(k, door.x, n)
    k.box(0, 4.53, 0.02, w, 0.16, 0.08, stone)
    k.box(0, 10.16, 0.02, w, 0.13, 0.08, 'plaster:#cbb9a0')
    k.box(0, parapet + 0.02, -0.12, w + 0.02, 0.07, 0.36, 'stone:#9d9382')
    // Whitewashed basement with two barred lights.
    for (const [a, b] of [
      [-w / 2, door.x - 0.62],
      [door.x + 0.62, w / 2],
    ])
      panel(k, (a + b) / 2, (1.2 + base) / 2, 0.012, b - a, 1.2 - base, lime)
    for (const x of columns.slice(0, 2)) {
      panel(k, x, 0.52, 0.018, 0.98, 0.42, 'glass:#262b2e')
      k.box(x, 0.76, 0.03, 1.1, 0.07, 0.08, stone)
      for (let i = 0; i < 6; i++) k.box(x + (i / 5 - 0.5) * 0.84, 0.52, 0.035, 0.018, 0.42, 0.02, iron)
    }
    if (!east) {
      k.box(-w / 2, 5.6, 0.08, 0.11, 10.4, 0.11, iron)
      k.box(-w / 2, 10.72, 0.09, 0.26, 0.28, 0.2, iron)
      for (let y = 1.6; y < 10; y += 1.9) k.box(-w / 2, y, 0.07, 0.17, 0.06, 0.13, iron)
    }
    // Roof rail along the parapet, a wide low dormer and two pitches.
    for (let i = east ? 0 : 1; i <= 4; i++)
      k.box((i / 4 - 0.5) * (w - 0.1), parapet + 0.4, -0.16, 0.03, 0.76, 0.03, iron)
    for (const y of [0.78, 0.4]) k.box(0, parapet + y, -0.16, w - 0.06, 0.03, 0.03, iron)
    const l = -w / 2,
      r = w / 2
    pitch(k, l, r, [-0.3, 10.55], [-4.4, ridge])
    pitch(k, l, r, [-8.5, 10.5], [-4.4, ridge])
    k.box(0, ridge + 0.02, -4.4, w, 0.09, 0.22, 'slate:#6f7072')
    boxDormer(k, east ? 0.75 : 0.9, -0.95, 2.5, 11, 12.35, 1.95, 3)
    if (east) {
      // One long wall of flues on the corner, with pots at both ends.
      k.box(l + 0.26, 12.55, -4.15, 0.48, 3.4, 5.1, gault)
      k.box(l + 0.26, 14.16, -4.15, 0.6, 0.1, 5.2, gault)
      k.box(l + 0.26, 14.28, -4.15, 0.54, 0.14, 5.14, gault)
      pots(
        k,
        [1.85, 2.2, 2.55, 2.9].map((z) => [l + 0.26, -z]),
        14.33,
        buff,
        0.55
      )
      pots(
        k,
        [5.1, 5.45, 5.8, 6.15, 6.5].map((z) => [l + 0.26, -z]),
        14.33,
        buff,
        0.5
      )
    } else {
      shaft(k, l, -4.75, 0.95, 2.3, 11, 14.9, gault)
      pots(
        k,
        [-3.85, -4.3, -4.75, -5.2, -5.65].map((z) => [l, z]),
        14.9,
        buff,
        0.55
      )
    }
    area(k, w, door.x, east)
  })
  elevation(k, site, p[0], p[1], (w, base) => {
    // East end, left to right: the garden side, then the lane.
    if (east)
      outline(
        k,
        w,
        base,
        [
          [0, 10.55],
          [1.8, 11.7],
          [1.8, 14.24],
          [6.9, 14.24],
          [6.9, 11.55],
          [7.4, 11.3],
          [w, parapet],
        ],
        gault
      )
    else
      outline(
        k,
        w,
        base,
        [
          [0, 10.5],
          [4.1, ridge],
          [w, 10.55],
        ],
        gault
      )
    if (!east) return
    k.box(-w / 2 + 0.9, 11.15, -0.1, 2.14, 0.08, 0.34, 'stone:#9d9382', 0, 0, 0.569)
    k.box(w / 2 - 0.8, 11.34, -0.1, 1.68, 0.08, 0.34, 'stone:#9d9382', 0, 0, -0.27)
    k.box(w / 2 - 0.16, 4.53, 0.02, 0.32, 0.16, 0.08, stone)
  })
  elevation(k, site, p[2], p[3], (w, base) =>
    outline(
      k,
      w,
      base,
      [
        [0, parapet],
        [0.5, parapet],
        [4.1, ridge + 0.22],
        [w, 10.7],
      ],
      gault,
      east ? undefined : 'stone:#9d9382'
    )
  )
  // The garden side is not photographed. Two sashes to a floor are an estimate.
  elevation(k, site, p[3], p[0], (w, base) => {
    const holes = [-1.8, 1.8].flatMap((x) =>
      [
        [1.3, 3.1],
        [4.6, 6.4],
        [7.8, 9.4],
      ].map(([a, b]) => opening(x, 1.05, a, b, 0.1))
    )
    masonry(k, w, base, 10.5, gault, holes, paint)
    for (const o of holes) {
      houseSash(k, o)
      flatArch(k, o, 0.27, 0.13, rubbed)
    }
    k.box(0, 10.48, 0.08, w, 0.12, 0.22, leadwork)
  })
  return true
}
