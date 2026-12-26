import type { Feature } from '../../../geo'
import type { Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import { panel } from '../../wallPanel'
import type { Place } from '../placePainters'
import {
  gardenWall,
  hedge,
  houseDoor,
  pave,
  pitched,
  sheet,
  stack,
  threshold,
  walls,
  type P3,
} from '../placeParts'
import { hartington, northHedge, northWall, rathmore, southHedge, southWall } from './plans/hillsRoadCorners'

// Two private corner houses facing Hills Road. The 2012 city appraisal
// describes the box bay, turret, dated gable, stairlights and chimney at
// no. 175 and the canted bays and Dutch gables at the former vicarage.
// https://www.greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf pp. 37–38
// 16 December 2026 OSM footprints, EA regional heights. The subdivision
// of sash lights, coloured panes, ornamental profiles, door positions,
// secondary roofs, gates and garden surfaces are interpretations.
const gault = 'brick:#bba680'
const red = 'brick:#9d503b'
const terracotta = '#a85b41'
const joinery = '#ece6d9'
const beam = '#44362d'
const slate = 'slate:#575960'
const clay = 'slate:#944f3c'
const stone = 'stone:#decfb1'

function sash(k: Kit, x: number, sill: number, w: number, h: number, lights = 1, lintel = red) {
  const y = sill + h / 2
  panel(k, x, y, 0.016, w, h, joinery)
  const pane = (w - 0.079) / lights
  for (let i = 0; i < lights; i++)
    panel(k, x + pane * (i - (lights - 1) / 2), y, 0.024, pane - 0.069, h - 0.145, 'glass:#43515b')
  panel(k, x, y + 0.027, 0.032, w, 0.067, joinery)
  k.box(x, sill - 0.05, 0.066, w + 0.173, 0.1, 0.192, stone)
  if (lintel) panel(k, x, sill + h + 0.116, 0.026, w + 0.197, 0.232, lintel)
}

function ridgeTip(k: Kit, y: number) {
  k.cyl(0, y + 0.19, 0, 0.021, 0.103, 0.512, terracotta, 6)
  k.cyl(0, y + 0.086, 0, 0.143, 0.143, 0.081, terracotta, 6)
}

// Decorative vertical boards and braces on a plastered end. The outer
// verge follows the pitched roof, so keep the verticals within it.
function woodwork(k: Kit, w: number, rise: number, dated = false) {
  const half = w / 2
  sheet(
    k,
    [
      [-half, 0, 0.025],
      [half, 0, 0.025],
      [0, rise, 0.025],
    ],
    '#e6dbc2'
  )
  k.box(0, 0.059, 0.063, w, 0.172, 0.109, beam)
  for (const s of [-1, 1]) {
    k.box(
      (s * w) / 4,
      rise / 2 - 0.018,
      0.088,
      Math.hypot(half, rise),
      0.143,
      0.107,
      beam,
      0,
      0,
      -s * Math.atan2(rise, half)
    )
    for (let i = 1; i < 5; i++) {
      const top = rise * (1 - i / 5)
      panel(k, (s * i * w) / 10, top / 2, 0.069, 0.132, top, beam)
    }
    k.box(
      s * w * 0.295,
      rise * 0.27,
      0.095,
      Math.hypot(w * 0.19, rise * 0.54),
      0.131,
      0.061,
      beam,
      0,
      0,
      -s * Math.atan2(rise * 0.54, w * 0.19)
    )
  }
  panel(k, 0, rise / 2, 0.071, 0.164, rise, beam)
  if (dated) {
    k.box(0, 0.954, 0.102, 1.71, 0.671, 0.124, beam)
    k.sign(0, 0.954, 0.167, 1.56, 0.535, '1890', '#e6dbc2', beam, 0, {
      font: 'Georgia,serif',
      border: false,
      weight: 700,
    })
  } else k.at(0, 0, 0.091, 0, () => sash(k, 0, 0.603, 1.09, 1.05, 2, ''))
  ridgeTip(k, rise)
}

// Polygonal corner with a high slated cap. The two faces just inside
// the returning walls need no glazing.
function turret(k: Kit) {
  const radius = 1.94
  const face = radius * Math.cos(Math.PI / 8)
  k.cyl(0, 3.83, 0, radius, radius, 8.02, gault, 8, 0, Math.PI / 8)
  for (let i = -1; i <= 3; i++)
    k.at(0, 0, 0, (i * Math.PI) / 4, () => {
      k.at(0, 0, face, 0, () => {
        sash(k, 0, 0.99, 0.856, 2.023)
        sash(k, 0, 4.69, 0.856, 1.926)
      })
    })
  for (const y of [0.69, 3.43, 4.28, 7.28]) k.cyl(0, y, 0, 1.964, 1.964, 0.148, red, 8, 0, Math.PI / 8)
  k.cyl(0, 7.78, 0, 2.03, 2.016, 0.225, stone, 8, 0, Math.PI / 8)
  k.cyl(0, 9.31, 0, 0.055, 2.132, 2.92, slate, 8, 0, Math.PI / 8)
  ridgeTip(k, 10.74)
}

function stairLight(k: Kit, x: number, base: number, rows: number) {
  const step = 0.537
  const ink = 'metal:#363436'
  const h = step * rows
  panel(k, x, base + h / 2, 0.031, 0.672, h + 0.128, stone)
  panel(k, x, base + h / 2, 0.043, 0.555, h + 0.028, ink)
  for (let i = 0; i < rows; i++) {
    const y = base + step * (i + 0.5)
    panel(k, x, y, 0.05, 0.509, 0.507, i % 3 === 1 ? 'glass:#66817a' : 'glass:#7a8692')
    const c = i % 2 ? 'glass:#af8142' : 'glass:#974b3a'
    sheet(
      k,
      [
        [x - 0.171, y, 0.056],
        [x, y - 0.21, 0.056],
        [x + 0.171, y, 0.056],
        [x, y + 0.21, 0.056],
      ],
      c
    )
  }
  k.box(x, base - 0.093, 0.072, 0.842, 0.086, 0.21, stone)
}

function rathmoreHouse(k: Kit, site: Feature) {
  const p = site.points
  walls(k, site, 7.6, (face, base, i) => {
    const { w, h } = face
    const rear = i >= 2 && i <= 4
    const top = rear ? 5.94 : h
    k.box(0, (top + base) / 2, -0.115, w + 0.072, top - base, 0.23, gault)
    for (const y of rear ? [2.97] : [0.69, 3.43, 4.28, 7.28]) panel(k, 0, y, 0.01, w, 0.148, red)
    if (i === 0) {
      // Rathmore Road. The stair rises past one short and one full-length
      // coloured light. The entrance lies between them and the stack.
      const door = 6.425 - w / 2
      stairLight(k, 3.706 - w / 2, 1.117, 10)
      stairLight(k, 4.578 - w / 2, 3.802, 5)
      houseDoor(k, door, threshold(k, site, face, door) + 0.105, '#344842', beam)
      sash(k, door, 4.74, 1.346, 1.813, 2)
      k.at(door, 0, 0, 0, () => {
        k.box(0, 2.83, 0.602, 2.242, 0.154, 1.469, slate, 0.404)
        k.box(0, 2.47, 1.247, 2.26, 0.14, 0.131, beam)
        for (const s of [-1, 1]) {
          k.box(s * 0.867, 2.159, 0.52, 0.114, 0.135, 1.29, beam, -0.503)
          k.box(s * 0.867, 2.08, 0.1, 0.154, 0.825, 0.191, beam)
        }
      })
      k.at(9.195 - w / 2, 0, 0.198, 0, () => {
        k.box(0, 3.7, 0, 1.73, 7.94, 0.657, gault)
        stack(k, 0, 0, 6.46, 10.71, gault, 4)
        for (const y of [0.7, 3.43, 4.28, 7.25, 7.54, 9.82, 10.18])
          k.box(0, y, 0, y < 7.6 ? 1.79 : 1.56, 0.174, 0.71, red)
      })
      k.at(0, 7.6, 0.104, 0, () => woodwork(k, w, 2.8, true))
    } else if (i === 7) {
      sash(k, 5.883 - w / 2, 1.09, 1.134, 1.926)
      sash(k, 5.883 - w / 2, 4.78, 1.134, 1.831)
    } else if (i === 6 || rear) {
      const count = i === 3 ? 2 : 3
      for (let j = 0; j < count; j++) {
        const x = w * ((j + 0.5) / count - 0.5)
        sash(k, x, 0.899, 1.157, 1.572)
        sash(k, x, rear ? 3.618 : 4.553, 1.157, 1.585)
      }
    } else sash(k, 0, 4.586, 0.975, 1.772)
  })
  k.at(p[7][0], 0, p[7][1], yawOf(p[7], p[0]), () => {
    // Hip-free main span and a lower return. Close the exposed wall
    // above the rear gable and behind the front projection.
    k.at(4.963, 0, -5.527, 0, () => {
      pitched(k, { w: 4.965, d: 5.566, eaves: 7.6, ridge: 10.4, wall: gault, finish: slate, trim: beam })
      k.rod(-5.002, 10.468, 0, 5.002, 10.468, 0, 0.092, terracotta)
    })
    k.box(4.981, 6.678, -11.007, 5.413, 1.852, 0.289, gault)
    k.at(4.956, 0, -15.604, -Math.PI / 2, () =>
      pitched(k, { w: 4.756, d: 2.666, eaves: 5.94, ridge: 7.66, wall: gault, finish: slate, verge: 0.108 })
    )
    k.at(2.68, 0, -2.106, -Math.PI / 2, () =>
      pitched(k, { w: 3.23, d: 2.049, eaves: 7.571, ridge: 10.241, wall: gault, finish: slate, trim: beam })
    )
    k.at(2.68, 0, 1.066, 0, () => {
      k.box(0, 3.67, -0.591, 4.041, 7.839, 1.182, gault)
      for (const y of [0.69, 3.43, 4.28, 7.28]) k.box(0, y, -0.531, 4.088, 0.148, 1.135, red)
      for (const y of [1.03, 4.675]) sash(k, 0, y, 3.19, 1.983, 3, stone)
      k.at(0, 7.571, 0.075, 0, () => woodwork(k, 4.1, 2.67))
    })
    k.at(8.914, 0, -0.994, 0, () => turret(k))
  })
}

// The curved shoulders on the brick gables use short straight runs in
// profile, each with its own sloping cap. Local +Z faces the street.
function dutchEnd(k: Kit, half: number, crest: number) {
  const side = [
    [0, 1],
    [0.279, 0.832],
    [0.32, 0.804],
    [0.32, 0.716],
    [0.43, 0.698],
    [0.47, 0.572],
    [0.562, 0.467],
    [0.721, 0.362],
    [0.848, 0.29],
    [0.912, 0.186],
    [1, 0.163],
  ]
  for (const sign of [-1, 1]) {
    for (let j = 1; j < side.length; j++) {
      const [x, y] = side[j - 1],
        [u, v] = side[j]
      const a = sign * x * half,
        b = sign * u * half,
        h = crest * y,
        t = crest * v
      const p: P3[] = [
        [a, -0.06, 0.094],
        [b, -0.06, 0.094],
        [b, t, 0.094],
        [a, h, 0.094],
      ]
      if (b !== a) sheet(k, sign > 0 ? p : p.reverse(), red)
      const q: P3[] = [
        [b, t, 0.094],
        [b, t, -0.163],
        [a, h, -0.163],
        [a, h, 0.094],
      ]
      sheet(k, sign > 0 ? q : q.reverse(), red)
      k.box(
        (a + b) / 2,
        (h + t) / 2,
        0,
        Math.hypot(b - a, t - h) + 0.045,
        0.097,
        0.391,
        'stone:#c49979',
        0,
        0,
        Math.atan2(t - h, b - a)
      )
    }
  }
  k.at(0, 0, 0.104, 0, () => sash(k, 0, 0.498, 1.264, 1.22, 2, 'brick:#8c3b2d'))
}

function canted(k: Kit, tall: boolean) {
  const top = tall ? 7.286 : 3.438
  // Three glazed faces. Keep their lower masonry and lintels aligned.
  const end = 0.99,
    wing = 0.85,
    d = 1.05
  function face(w: number) {
    k.box(0, (top - 0.24) / 2, -0.078, w + 0.043, top + 0.24, 0.156, red)
    for (const y of tall ? [1.01, 4.817] : [1.01]) sash(k, 0, y, w - 0.224, 1.992, w > 1.6 ? 2 : 1, stone)
    k.box(0, top - 0.035, 0.011, w + 0.128, 0.184, 0.206, stone)
  }
  k.at(0, 0, d, 0, () => face(2 * end))
  for (const s of [-1, 1])
    k.at(s * (end + wing / 2), 0, d / 2, s * Math.atan2(d, wing), () => face(Math.hypot(wing, d)))
  sheet(
    k,
    [
      [-1.84, top, 0],
      [-end, top, d],
      [end, top, d],
      [1.84, top, 0],
    ],
    clay
  )
  const crest = top + (tall ? 0.41 : 0.57)
  sheet(
    k,
    [
      [-1.027, top + 0.05, 1.127],
      [1.027, top + 0.05, 1.127],
      [0.724, crest, 0],
      [-0.724, crest, 0],
    ],
    clay
  )
  for (const s of [-1, 1]) {
    const side: P3[] = [
      [s * 1.027, top + 0.05, 1.127],
      [s * 1.898, top + 0.05, 0],
      [s * 0.724, crest, 0],
    ]
    sheet(k, s === 1 ? side : side.reverse(), clay)
  }
}

function hartingtonHouse(k: Kit, site: Feature) {
  const p = site.points
  walls(k, site, 7.9, (face, base, i) => {
    const { w } = face
    const top = i >= 2 && i <= 5 ? 5.93 : 7.9
    k.box(0, (top + base) / 2, -0.101, w + 0.067, top - base, 0.202, red)
    panel(k, 0, 0.621, 0.017, w, 0.216, 'brick:#834737')
    panel(k, 0, top - 0.21, 0.02, w, 0.15, 'brick:#b36348')
    if (i === 7) {
      const door = 1.505 - w / 2
      houseDoor(k, door, threshold(k, site, face, door) + 0.118, '#35454c', joinery, false)
      sash(k, door, 2.298, 1.086, 0.443, 2, stone)
      sash(k, door, 4.828, 1.183, 1.943)
      k.at(4.878 - w / 2, 0, 0, 0, () => canted(k, true))
      k.at(0, 7.9, 0.132, 0, () => dutchEnd(k, w / 2, 3.356))
    } else if (i === 0) {
      k.at(4.68 - w / 2, 0, 0, 0, () => canted(k, false))
      sash(k, 4.68 - w / 2, 4.763, 2.214, 2.062, 2)
      k.at(4.68 - w / 2, 7.9, 0.166, 0, () => dutchEnd(k, 2.873, 2.936))
      for (const along of [1.24, 8.421, 11.976])
        for (const sill of [1.021, 4.827]) sash(k, along - w / 2, sill, 1.352, 1.91)
    } else {
      const n = Math.max(1, Math.round(w / 3.63))
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        sash(k, x, 0.917, 1.187, 1.712)
        sash(k, x, top - 2.435, 1.187, 1.673)
      }
    }
  })
  k.at(p[7][0], 0, p[7][1], yawOf(p[7], p[0]), () => {
    k.at(3.742, 0, -6.952, -Math.PI / 2, () => {
      pitched(k, {
        w: 6.974,
        d: 3.791,
        eaves: 7.9,
        ridge: 10.2,
        wall: red,
        finish: clay,
        over: 0.221,
        verge: 0.096,
        trim: terracotta,
      })
      for (const x of [-4.07, 4.137]) {
        stack(k, x, -0.47, 8.396, 11.218, red, 4)
        for (const y of [10.688, 10.93]) k.box(x, y, -0.47, 1.588, 0.095, 0.764, 'brick:#b6654b')
      }
    })
    k.at(5.538, 0, -4.68, 0, () =>
      pitched(k, {
        w: 1.952,
        d: 2.814,
        eaves: 7.9,
        ridge: 10.043,
        wall: red,
        finish: clay,
        verge: 0.116,
        trim: terracotta,
      })
    )
    k.at(-1.529, 0, -11.973, -Math.PI / 2, () =>
      pitched(k, { w: 6.854, d: 1.7, eaves: 5.93, ridge: 7.207, wall: red, finish: clay })
    )
    k.box(0.059, 6.82, -9.61, 0.223, 2.16, 8.612, red)
  })
}

export default {
  homes: { w172139887: rathmoreHouse, w172152133: hartingtonHouse },
  *paint(k) {
    const a = rathmore,
      b = hartington
    gardenWall(k, northWall, 0.8, gault, stone)
    hedge(k, northHedge, 1.46, 0.51, '#516937')
    pave(k, [a(9.9, 5.61), a(15.99, 5.61), a(15.99, 7.26), a(9.9, 7.26)], 0.031, 'stone:#b8aa92')
    yield
    gardenWall(k, southWall, 0.85, red, stone)
    hedge(k, southHedge, 1.36, 0.55, '#4e6437')
    // Continue across the estimated verge to the edge of the cycle strip.
    pave(k, [b(0.674, -14.64), b(2.34, -14.64), b(2.34, 0.02), b(0.674, 0.02)], 0.032, 'stone:#b6a78f')
  },
} satisfies Place
