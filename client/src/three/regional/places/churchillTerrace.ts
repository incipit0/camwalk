import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { foundationLevel } from '../../foundations'
import { rigid, terrain, type Kit } from '../../kit'
import { bamboo, cafeSet, coping, level, music, on, quad, side, study, within } from '../churchillGlass'
import type { Place } from '../placePainters'
import { hedge, pave, shrub, type P3 } from '../placeParts'
import { thicket } from '../ruralParts'
import plan, { bollards, cafe, laurels, pathLights, planters, tables } from './plans/churchillTerrace'

// Terraces, paths and planting round the Music Centre, the Study Centre and the
// Pavilion of Churchill College. The blocks draw the three buildings.
// Raised terrace, ramp, lettered wall and planked path: photographs of 2007 and plan,
//   https://dsdha.co.uk/projects/the-moller-centre, and 2 April 2008,
//   https://www.cambridge2000.com/cambridge2000/html/2008/P40225093e.html
// Bamboo and tables on the terrace: 20 February 2019, https://www.geograph.org.uk/photo/6067536
// Cafe terrace, planters, ivy and hedge: 26 August 2012, https://www.geograph.org.uk/photo/3108989
// Trees and levels: Environment Agency lidar, about December 2019.
// The map gives the service path beside the cafe 3.6 m of width instead of about
// 1.2 m, so the terrace is narrower here and holds one row of tables instead of two.
// Estimated: the exact line of the ramp wall, which the map and the plan place
// 1.3 m apart, the grass bank, and the position of the low bollards.
const planks = ['aggregate:#c3c6c7', 'aggregate:#ced0d0', 'aggregate:#b3b7b9', 'aggregate:#c9cbcb'],
  gravel = 'aggregate:#807c76',
  grass = 'grass:#78a556',
  render = 'matte:#b6bcc2',
  steel = 'metal:#25272a'
const floor = 0.6
const site = region.buildings.find((f) => f.id === 'w148247775')!

/** Stone planks of mixed lengths along u, with a narrow band of gravel now and then. */
function boards(k: Kit, [u, U]: Vec2, [v, V]: Vec2, y: number) {
  const rows = Math.round((V - v) / 0.2),
    deep = (V - v) / rows
  for (let i = 0; i < rows; i++) {
    const near = v + i * deep,
      row: Vec2 = [near, near + deep - 0.012]
    if (i % 7 === 4) {
      level(k, [u, U], [near, near + deep], y - 0.004, gravel)
      continue
    }
    let a = u
    for (let j = 0; a < U - 0.01; j++) {
      const size = 1.1 + ((i * 0.618 + j * 0.37) % 1) * 1.5,
        b = U - a - size < 0.7 ? U : a + size
      level(k, [a, b - 0.01], row, y, planks[(i * 3 + j * 2) % 4])
      a = b
    }
  }
}

/** Height of the ramp at v. It meets the terrace at 9.2. */
const climb = (v: number) => Math.min(floor, -0.13 + ((v + 0.5) / 9.7) * 0.73)

function raised(k: Kit) {
  const base = foundationLevel(site)
  // Ground beside the terrace, measured from the floor of the frame
  const ground = (u: number, v: number) => k.ground(u, -v) - base
  // A dark sheet shows between the planks.
  const bed = 'matte:#6f716f'
  level(k, [-2.77, 0], [4.25, 9.2], floor - 0.012, bed)
  level(k, [-5.6, 0], [9.2, 13.9], floor - 0.012, bed)
  level(k, [0, 2.6], [4.4, 13.9], floor - 0.012, bed)
  boards(k, [-2.75, 0], [4.25, 9.2], floor)
  boards(k, [-5.6, 0], [9.2, 13.9], floor)
  boards(k, [0, 2.6], [4.45, 13.9], floor)
  side(k, [2.6, 13.9], [-5.6, 13.9], (w) => {
    quad(k, 0, w, -0.7, floor, 0, 'stone:#a9acab')
    k.box(w / 2, floor - 0.04, 0.01, w, 0.08, 0.06, 'stone:#c4c6c3')
  })
  side(k, [-2.77, 4.25], [0, 4.25], (w) => quad(k, 0, w, 0.1, floor, 0, planks[2]))
  for (let i = 0; i < 3; i++)
    k.box(-1.39, i * 0.15 - 0.05, -(3.2 + i * 0.35 + 0.18), 2.76, 0.4, 0.37, planks[i])

  // Ramp in short rows across the slope
  for (let i = 0; i < 39; i++) {
    const [v, V] = [-0.5 + i * 0.2487, -0.5 + (i + 1) * 0.2487]
    const [y, Y] = [climb(v), climb(V)]
    const mid = -4.9 + ((i * 0.618) % 1) * 1.2
    for (const [a, b, n] of [
      [-5.6, mid, i],
      [mid, -3.07, i + 2],
    ]) {
      const ring: P3[] = [
        [a, Y, -V],
        [a, y, -v],
        [b, y, -v],
        [b, Y, -V],
      ]
      k.tri(ring[0], ring[1], ring[2], planks[n % 4])
      k.tri(ring[0], ring[2], ring[3], planks[n % 4])
    }
  }

  // Grass bank up to the edge of the ramp and the terrace
  const stations = [-0.5, 1.8, 4.2, 6.7, 9.2, 11.5, 13.9]
  const reach = (u: number, v: number, y: number) => 0.1 + Math.max(0, y - ground(u, v)) * 2.3
  const east = stations.map((v): [P3, P3] => {
    const y = climb(v) - 0.01,
      u = -5.6 - reach(-6.5, v, y)
    return [
      [-5.6, y, -v],
      [u, ground(u, v) - 0.06, -v],
    ]
  })
  for (let i = 1; i < east.length; i++) {
    const [[a, b], [c, d]] = [east[i - 1], east[i]]
    k.tri(c, d, b, grass)
    k.tri(c, b, a, grass)
  }
  const south = [-5.6, -3.6, -1.65].map((u): [P3, P3] => {
    const v = 13.9 + reach(u, 14.8, floor)
    return [
      [u, floor - 0.01, -13.9],
      [u, ground(u, v) - 0.06, -v],
    ]
  })
  for (let i = 1; i < south.length; i++) {
    const [[a, b], [c, d]] = [south[i - 1], south[i]]
    k.tri(a, d, b, grass)
    k.tri(a, c, d, grass)
  }
  const [corner, foot] = east.at(-1)!,
    turn = south[0][1]
  const tip: P3 = [foot[0] + 0.55, ground(foot[0] + 0.55, -turn[2] - 0.55) - 0.06, turn[2] + 0.55]
  k.tri(corner, tip, foot, grass)
  k.tri(corner, turn, tip, grass)
  const [head, toe] = south.at(-1)!
  k.tri(head, [head[0], toe[1] - 0.1, head[2]], toe, 'aggregate:#5f5545')

  wall(k)
  const chairs = [
    [0, 1.7, 3.3],
    [0.4, 3.5],
    [0.2, 2.2, 4.1],
    [1.2, 4.4],
  ]
  for (const [i, [u, v]] of [
    [-1.1, 10.3],
    [-3.1, 11.4],
    [-1.4, 12.5],
    [-4.6, 12.9],
  ].entries())
    k.at(u, floor, -v, i * 0.4, () => cafeSet(k, chairs[i]))
}

/** Lettered wall beside the ramp, and the handrail that runs on past it. */
function wall(k: Kit) {
  const top = 1.64,
    [near, far] = [0.3, 8]
  k.box(-2.9, top / 2 - 0.2, -(near + far) / 2, 0.24, top + 0.4, far - near, render)
  k.box(-2.92, top + 0.03, -(near + far) / 2, 0.36, 0.06, far - near + 0.06, coping)
  k.box(-2.92, floor - 0.02, -9.45, 0.3, 0.4, 2.9, render)
  k.box(-2.92, floor + 0.2, -9.45, 0.34, 0.05, 2.9, coping)
  side(k, [-3.02, far], [-3.02, near], (w) => {
    // Band and piers stand 40 mm proud of five panels.
    const rail = (x: number) => climb(far - x) + 0.92,
      z = 0.045
    k.tri([0, rail(0), z], [w, rail(w), z], [w, top, z], render)
    k.tri([0, rail(0), z], [w, top, z], [0, top, z], render)
    for (let i = 0; i <= 5; i++) {
      const x = 0.06 + (i * (w - 0.12)) / 5
      k.box(x, (rail(x) - 0.4) / 2, z / 2, 0.12, rail(x) + 0.4, z, render)
    }
    k.sign(w - 0.98, 1.32, z + 0.006, 1.62, 0.21, 'MUSIC CENTRE', 'transparent', '#f4f5f3', 0, {
      font: '"Gill Sans","Gill Sans MT",Optima,sans-serif',
      weight: 500,
      height: 0.8,
      border: false,
      tracking: 0.05,
      pixelsPerMetre: 480,
    })
  })
  const line = [0.42, 1.92, 3.42, 4.92, 6.42, 7.92, 9.3, 10.75]
  const u = -3.22
  line.forEach((v, i) => {
    const y = climb(v)
    k.rod(u, y - 0.05, -v, u, y + 0.88, -v, 0.022, steel, 6)
    const next = line[i + 1]
    if (next) k.rod(u, y + 0.88, -v, u, climb(next) + 0.88, -next, 0.024, steel, 6)
  })
}

const place: Place = {
  *paint(k) {
    // Raised ground in front of the recess of the Music Centre
    within(k, music, () => rigid(k, foundationLevel(site), () => raised(k)))
    yield
    within(k, music, () =>
      terrain(k, () => {
        // Foot of the ramp and the steps, then gravel below the glass
        level(k, [-2.75, 0], [-0.7, 3.2], -0.034, 'aggregate:#77787a')
        boards(k, [-2.75, 0], [-0.7, 3.2], -0.022)
        level(k, [0, 20], [-1.6, 0.02], -0.034, 'aggregate:#96918a')
      })
    )
    yield
    const by = (u: number, v: number) => on(music, u, v)
    // The ramp rises out of this strip, which runs below the footway of Churchill
    // Road. Slab and turf lie above the verge that ends there.
    pave(
      k,
      [by(-5.6, -2.1), by(-5.6, -0.22), by(-2.74, 0.48), by(-2.74, -0.6), by(0, -0.6), by(0, -1.1)],
      0.006,
      planks[1]
    )
    pave(k, [by(-6.7, -2.3), by(-6.5, 0.6), by(-5.6, 0.6), by(-5.6, -2.1)], 0.005, grass)
    // Mown lawn up to the paving and the glass
    const lawn = (ring: Vec2[]) => pave(k, ring, -0.047, grass)
    lawn([
      by(-8, -0.6),
      by(-5.6, -0.6),
      by(-5.6, 13.9),
      by(-1.6, 13.9),
      by(-1.6, 16.1),
      by(19, 16.1),
      [-1121.3, -1102.9],
      [-1114, -1099.7],
      [-1115.6, -1096],
      [-1108.5, -1092.9],
      [-1106.7, -1096.6],
      [-1099.5, -1093.6],
      by(-8.2, 17.2),
    ])
    lawn([by(47.5, -0.6), cafe(3.4, 1.75), cafe(9.1, 1.75), cafe(9.1, 4.55), cafe(17.2, 4.72), by(47.5, 13.9)])
    lawn([by(20, 0.02), by(20, -1.6), by(27, -1.7), by(41, -1.4), by(47.6, -0.8), by(47.6, 0.02)])
    yield
    // Planked path to the foyer of the Study Centre
    for (let u = -1.6; u < 19; u += 5.23) {
      within(k, music, () =>
        terrain(k, () => {
          level(k, [u, u + 5.23], [13.93, 16.14], -0.03, 'aggregate:#77787a')
          boards(k, [u, u + 5.23], [13.93, 16.15], -0.018)
        })
      )
      yield
    }
    within(k, music, () =>
      terrain(k, () => {
        for (const [u, v] of bollards) {
          k.box(u, 0.28, -v, 0.13, 0.66, 0.13, 'metal:#a7abac')
          k.box(u, 0.52, -v + 0.067, 0.09, 0.1, 0.01, '#e9e6d6')
        }
      })
    )

    // Pale paving below the west face, the porch and the ivy
    const slabs = (ring: Vec2[]) =>
      pave(
        k,
        ring.map(([u, v]) => on(study, u, v)),
        -0.034,
        'flags:#cfccc3'
      )
    slabs([
      [51.7, -10.45],
      [55.4, -8.6],
      [56.6, -2],
      [57, 4.2],
      [53.9, 4.2],
      [51.7, 3.3],
    ])
    // The same paving runs from the end of the cafe terrace to the west doors of the foyer
    pave(
      k,
      [
        by(40.9, 13.95),
        by(47.4, 13.95),
        cafe(17.3, 4.7),
        cafe(23, 4.9),
        on(study, 51.7, -12.2),
        on(study, 45.3, -12.1),
      ],
      -0.034,
      'flags:#cfccc3'
    )
    yield
    thicket(k, [on(study, 52.05, -3.15), on(study, 52.05, -2)], 0.66, 3.95, {
      core: ['#5f7f3c', '#6a8a42'],
      tints: ['#a9bf80', '#93ab6c', '#bccb8e'],
      rough: 0.1,
      sprays: 16,
      size: 0.46,
    })
    yield
    // Bamboo in front of the windows on the north
    pave(
      k,
      (
        [
          [8.15, -5.6],
          [15.8, -5.6],
          [15.8, -3.72],
          [8.15, -3.78],
        ] as Vec2[]
      ).map(([u, v]) => on(study, u, v)),
      -0.03,
      'aggregate:#5a4a3b'
    )
    for (let i = 0; i < 8; i++) {
      const [x, z] = on(study, 8.8 + i * 0.9, i % 2 ? -5 : -4.4)
      rigid(k, k.ground(x, z), () => bamboo(k, [x, 0, z], 2.7 + (i % 3) * 0.3, i * 1.3))
      if (i % 3 === 2) yield
    }

    // Cafe terrace in dark block paving with a pale edge
    pave(k, [cafe(9.2, 1.7), cafe(23.6, 1.7), cafe(23.6, 4.94), cafe(9.2, 4.5)], -0.02, 'pavers:#6d6a68')
    pave(k, [cafe(9.05, 1.7), cafe(9.2, 1.7), cafe(9.2, 4.62), cafe(9.05, 4.62)], -0.016, 'stone:#a7a5a0')
    pave(
      k,
      [cafe(9.05, 4.5), cafe(9.2, 4.5), cafe(17, 4.72), cafe(17, 4.82), cafe(9.05, 4.62)],
      -0.016,
      'stone:#a7a5a0'
    )
    const sets = [
      [0.1, 3.2],
      [0, 3, 1.4],
      [-0.1, 3.3],
      [0.15, 3.1, 4.9],
      [0, 3.25],
    ]
    for (const [i, p] of tables.entries()) {
      const [x, z] = cafe(...(p as [number, number]))
      terrain(k, () => k.at(x, 0, z, 0.438, () => cafeSet(k, sets[i])))
    }
    yield
    terrain(k, () => {
      for (const p of planters) {
        const [x, z] = cafe(...(p as [number, number]))
        k.at(x, 0, z, 0.438, () => {
          k.box(0, 0.44, 0, 0.4, 0.92, 0.4, 'matte:#222324')
          k.ball(0, 1.02, 0, 0.24, 0.22, 0.24, 'foliage:#5f8a3c')
        })
      }
      for (const p of pathLights) {
        const [x, z] = cafe(...(p as [number, number]))
        k.cyl(x, 0.32, z, 0.05, 0.05, 0.78, 'metal:#b4b8b8', 10)
        k.cyl(x, 0.73, z, 0.06, 0.06, 0.05, 'metal:#5d6162', 10)
      }
    })
    for (const [, line, depth, height] of plan.walls) {
      hedge(k, line, height, depth, '#57743c')
      yield
    }
    for (const [i, [x, z]] of laurels.entries()) {
      shrub(k, x, z, 3.2 + (i % 3) * 0.4, '#4f7a2b')
      yield
    }
  },
}
export default place
