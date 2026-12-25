import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { lodge } from '../burrellsLodge'
import { brick, dark, stone } from '../burrellsParts'
import type { Place } from '../placePainters'
import { along, boardFence, gardenWall, hedge, pave, shrub } from '../placeParts'
import { red } from '../burrellsVillas'
import { front, lanterns, piers, walls } from './plans/burrellsGrange'

// Grange Road along Burrell's Field: boundaries, forecourts, and the main gate with its lodges.
//   Hedge and fence of Whewell House, 24 April 2000:
//   https://www.cambridge2000.com/cambridge2000/html/0004/P4240802.html
//   Piers and wall of Silbury House, 24 April 2000:
//   https://www.cambridge2000.com/cambridge2000/html/0004/P4240801.html
//   Main gate, 4 March 2007: https://commons.wikimedia.org/wiki/File:Burrell's_Field_main_entrance.jpg
// The map lacks the lodge south of the gate. The college map shows staircase Z there, and the 1 m
// lidar of December 2019 a twin of the north lodge. The path mapped through it runs in a passage.
// Estimated: lengths and heights of walls and hedges, that passage and the planting.
const cap = 'stone:#a99f90',
  tarmac = 'asphalt:#a9a6a0',
  gravel = 'aggregate:#cdb792',
  green = '#50713c'

function pier(k: Kit, [x, z]: Vec2) {
  k.box(x, 0.95, z, 0.62, 2.1, 0.62, red)
  k.box(x, 2.03, z, 0.78, 0.14, 0.78, cap)
  k.box(x, 2.16, z, 0.56, 0.14, 0.56, cap)
}

/** Brick pier under a dark lantern, a small copy of the staircases. */
function lantern(k: Kit, [x, z]: Vec2) {
  k.at(x, 0, z, -0.089, () => {
    k.box(0, 0.95, 0, 0.56, 2.3, 0.56, brick)
    k.box(0, 2.19, 0, 0.58, 0.22, 0.58, stone)
    k.box(0, 2.34, 0, 0.76, 0.1, 0.76, stone)
    k.box(0, 2.66, 0, 0.54, 0.54, 0.54, dark)
    for (const turn of [0, Math.PI / 2])
      k.box(0, 2.68, 0, turn ? 0.26 : 0.68, 0.42, turn ? 0.68 : 0.26, '!#e9cf96')
    k.box(0, 2.96, 0, 0.82, 0.06, 0.82, dark)
  })
}

/** Upright bars between two rails, two metres high. */
function railing(k: Kit, a: Vec2, b: Vec2) {
  along(k, [a, b], 3, (w) => {
    for (const y of [0.15, 1.6, 1.86]) k.box(0, y, 0, w, 0.05, 0.05, dark)
    const n = Math.round(w / 0.15)
    for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * w, 0.98, 0, 0.025, 1.8, 0.025, dark)
  })
}

const place: Place = {
  *paint(k) {
    for (const [name, line, , height] of walls) {
      if (name.startsWith('hedge')) hedge(k, line, height, 0.8, green)
      if (name.startsWith('wall')) gardenWall(k, line, height, red, cap, 0.24)
      if (name.startsWith('fence')) boardFence(k, line, height, '#94866f')
      if (name === 'rail') railing(k, line[0], line[1])
      yield
    }
    terrain(k, () => {
      for (const p of piers) pier(k, p)
      for (const p of lanterns) lantern(k, p)
    })
    // The leaves of the gate stand open towards the court.
    railing(k, [-749.2, -299.8], [-746.9, -299.6])
    railing(k, [-748.6, -295.3], [-746.3, -295.1])
    yield
    // Forecourts. A bed runs along the foot of each house.
    pave(
      k,
      [
        front(-382.6, 0.6),
        [-767.4, -382.8],
        [-769.6, -356.2],
        front(-356.6, 0.3),
        front(-363, 0.3),
        front(-363.2, 0.9),
        front(-376.6, 0.9),
      ],
      -0.028,
      tarmac
    )
    yield
    pave(k, [front(-340.6, 0.1), [-769.8, -340.4], [-772.2, -319.6], front(-319.8, 0.1)], -0.028, tarmac)
    yield
    pave(
      k,
      [
        front(-304.2, 0.1),
        [-763.6, -302.9],
        [-750, -301.8],
        [-749.6, -297.5],
        [-764.2, -297.6],
        front(-295, 0.1),
      ],
      -0.03,
      gravel
    )
    yield
    rigid(k, k.ground(-757, -293.5), () =>
      k.at(-764.2, 0, -291.8, -0.089, () => lodge(k, 14.1, 4.9, -0.4, [11, 13.75]))
    )
    yield
    for (const [x, z, size] of [
      [-769.6, -378.6, 1],
      [-770, -370.4, 1.1],
      [-770.4, -367.4, 0.8],
      [-770.5, -353, 1.2],
      [-770.9, -336.6, 1.1],
      [-771.6, -331.6, 1.3],
      [-772.1, -322.8, 0.9],
      [-777.8, -315.6, 1.2],
      [-778.2, -310.4, 1],
      [-777.4, -290.6, 1.2],
      [-776.2, -276.4, 1],
      [-777.8, -347.4, 0.9],
    ]) {
      shrub(k, x, z, size, ['#4f7038', '#5d7f45', '#6a8247'][Math.round(Math.abs(z)) % 3])
      yield
    }
  },
}
export default place
