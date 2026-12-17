import type { Kit } from '../kit'
import { arcade, bronze, doors, limestone, pane, rail, recessed } from '../regional/stationCourts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The silo's replacement. The architect's completed view (2022) shows the
// continuous stringcourses, tall brick crown and red band below the fascia.
// https://formationarchitects.co.uk/projects/3-4-station-square
// https://gails.com/pages/cambridge-station-square
const brick = 'brick:#ce8a63',
  depth = 0.84,
  plinth = 7.04,
  terrace = 22.34,
  top = 28.4

function bakery(k: Kit, x: number, w: number, door: boolean) {
  k.box(x, 1.809, -0.724, w, 3.62, 0.26, 'cafeWindow:#99836a')
  k.box(x, 5.374, -0.731, w, 3.37, 0.24, pane)
  k.box(x, 3.683, -0.514, w, 0.493, 0.278, bronze)
  k.box(x, 2.72, -0.52, w, 0.143, 0.227, '#a72c24')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.19), 3.52, -0.298, 0.385, 7.04, 0.64, brick)
    k.box(x + s * (w / 2 - 0.408), 3.49, -0.214, 0.068, 6.98, 0.51, limestone)
  }
  if (w > 3) for (const s of [-1, 1]) k.box(x + s * w * 0.238, 3.52, -0.526, 0.057, 6.92, 0.136, bronze)
  if (door) {
    doors(k, x, -0.489)
    k.box(x, 3.712, -0.181, w - 0.71, 0.68, 0.733, bronze)
    k.sign(x, 3.728, 0.196, 2.23, 0.568, 'GAIL’S', '#483e37', '#fff6df', 0, {
      font: 'Georgia',
      weight: 700,
      tracking: 0.03,
    })
  }
}

const model: BuildingDetail = {
  id: 'w1113723206',
  name: '3 Station Square',
  aliases: [
    'Three Station Square',
    'Three The Square',
    '3 The Square',
    'GAIL’s Station Square',
    'GAIL’s Bakery · Station Square',
    'Gail’s Cambridge Station Square',
  ],
  view: [1312, 1134, 1290.45, 1138.75, 9.6],
  eaves: top,
  wall: brick,
  roofRise: 0,
  roof: 'metal:#74645a',
  shell: (f) => ({ ...f, points: recessed(f, depth) }),
  facade(k, { w }) {
    // Behind the brick screen are the recessed upper storeys.
    k.box(0, 25.28, 0.012, w, 5.64, 0.063, 'glass:#555a60')
    k.box(0, 25.18, 0.053, w, 0.293, 0.083, bronze)
    return true
  },
  extra(k, f) {
    arcade(k, f, depth, plinth, terrace, (a, w) => {
      const east = near(a, 1287.4, 1144.9),
        south = near(a, 1273.6, 1153.9)
      const lobby = near(a, 1289.3, 1128.7),
        northTip = a[0] > 1291
      const n = Math.max(1, Math.round(w / 4.73)),
        bay = w / n
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * bay - w / 2
        if (east || south || northTip) bakery(k, x, bay, east && i === 1)
        else {
          k.box(x, 3.515, -0.435, bay + 0.015, 7.051, 0.83, brick)
          if (bay < 3.1) continue
          k.box(x, 3.425, -0.007, bay - 1.024, 6.67, 0.091, lobby ? pane : 'glass:#48565d')
          k.box(x, 3.46, 0.064, bay - 1.003, 0.28, 0.127, bronze)
          for (const s of [-1, 1]) k.box(x + s * (bay / 2 - 0.492), 3.426, 0.054, 0.097, 6.718, 0.14, limestone)
          if (lobby && i === 1) {
            doors(k, x, 0.062)
            k.sign(x, 3.43, 0.136, 2.39, 0.235, '3  STATION SQUARE', '#483e37', '#ffebce')
          }
        }
      }
      k.box(0, (plinth + terrace) / 2, -0.411, w + 0.045, terrace - plinth, 0.842, brick)
      const bays = Math.max(1, Math.round(w / 2.025)),
        step = w / bays
      for (let i = 0; i < bays; i++) {
        const x = (i + 0.5) * step - w / 2
        const loggia = bays > 5 && (i === 1 || i === bays - 2)
        const span = step * (loggia ? 0.81 : 0.575)
        for (let level = 0; level < 5; level++) {
          const y = plinth + 1.52 + level * 3.06
          k.box(x, y, 0.018, span + 0.172, 2.844, 0.082, bronze)
          k.box(x, y, 0.067, span, 2.7, 0.048, loggia ? 'glass:#383c40' : pane)
          k.box(x, y - 0.51, 0.112, span + 0.079, 0.063, 0.063, rail)
          if (loggia) {
            k.box(x, y - 0.947, 0.137, span, 0.872, 0.048, 'glass:#777571')
            k.box(x, y - 0.49, 0.166, span + 0.13, 0.062, 0.087, rail)
          }
        }
        // The tall outer piers continue past the two inset roof levels.
        k.box(x - step / 2 + 0.162, 25.3, -0.264, 0.377, 5.998, 0.63, brick)
        k.box(x, 22.865, -0.11, step, 0.984, 0.058, 'glass:#6c635a')
        k.box(x, 23.37, -0.084, step, 0.083, 0.103, rail)
      }
      for (let i = 0; i <= 5; i++) k.box(0, plinth + 3.06 * i, 0.021, w + 0.085, 0.096, 0.194, limestone)
      k.box(0, 28.17, -0.331, w + 0.08, 0.469, 0.783, brick)
      k.box(0, 28.42, -0.356, w + 0.083, 0.081, 0.89, bronze)
    })
  },
}
export default model
