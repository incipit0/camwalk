import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  along,
  arms,
  bank,
  block,
  coping,
  cornice,
  course,
  court,
  doorHole,
  downpipe,
  dress,
  edge,
  flatDormer,
  gableBack,
  headAt,
  iron,
  inward,
  lead,
  lower,
  oldTile,
  pitch,
  plinth,
  prism,
  quoins,
  redTile,
  ridge,
  shafted,
  sheet,
  stoneDoor,
  up,
  weathered,
  windowWall,
  type Head,
  type Light,
} from '../regional/magdaleneCourt'
import { groundOver, secondCourt as secondCourtGrounds } from '../regional/magdaleneGrounds'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The Hall of 1519, with the Combination Room and Buttery to its south. The
// stucco came off in 1955. Openings follow the 1959 survey and are placed
// from square-on photographs of both courts.
// https://www.british-history.ac.uk/rchme/cambs/pp137-147
// https://commons.wikimedia.org/wiki/File:Magdalene_College_First_Court,_Cambridge,_UK_-_Diliff.jpg
// https://www.geograph.org.uk/photo/5894165
// https://commons.wikimedia.org/wiki/File:1125500_I_MAGDALENE_COLLEGE,_THE_BUILDINGS_SURROUNDING_FIRST_COURT_Cambridge_20250614_0001.jpg
const eaves = 7.6,
  top = 11.85,
  // The river wall of First Court carries on across the start of the gable.
  river = 9.25
const sides = [-1, 1]
const tudor: Head = { rise: 0.62, crown: 0.24 }
const small: Head = { rise: 0.36, crown: 0.24 }

const arched = (x: number, sill: number, w: number, h: number, lights: number, arch = tudor): Light => ({
  x,
  sill,
  w,
  h,
  lights,
  arch,
  hood: 'arch',
  jamb: 0.21,
  splay: 0.22,
})
const label = (x: number, sill: number, w: number, h: number, lights: number): Light => ({
  x,
  sill,
  w,
  h,
  lights,
  hood: 'square',
})

// First Court, from the Chapel corner.
function firstCourt(k: Kit, w: number, base: number, step: (x: number) => number) {
  const door = 15.5,
    end = 23.6
  windowWall(
    k,
    w,
    base,
    [
      [0, eaves],
      [w, eaves],
    ],
    court,
    [
      { ...arched(1.95, 1.7, 2, 4.8, 4), transoms: [2.2] },
      arched(7, 3.4, 1.6, 3.35, 3),
      arched(11.3, 3.4, 1.6, 3.35, 3),
      arched(door, 5, 0.98, 1.85, 2, small),
      // Two storeys of lights to the Combination Room under one arch.
      { ...arched(20.3, 1.2, 2.4, 5.6, 4), panel: [2, 2.8] },
      { x: 22.9, sill: 5.1, w: 0.4, h: 1.3, lights: 1, jamb: 0.16 },
    ],
    [doorHole(door, step(door), 1.4, 2.3, base, 0.3)]
  )
  plinth(k, end, base, 0.8, court, [[door - 1.02, door + 1.02]])
  stoneDoor(k, door, step(door), 1.4, 2.3, { rise: 0.55, crown: 0.24 }, 'square', court, {
    leaves: 2,
    jamb: 0.3,
  })
  arms(k, door, 3.72, 0.02, 1.35, '#2f4f79', '#d0a23f')
  // Lions support the arms on the ends of the door label.
  for (const s of sides) {
    k.ball(door + s * 0.55, 3.34, 0.08, 0.08, 0.16, 0.08, '#a3977f')
    k.ball(door + s * 0.54, 3.54, 0.1, 0.07, 0.08, 0.07, '#a3977f')
  }
  cornice(k, eaves, 0, end)
  for (const x of [4.6, 17.6]) downpipe(k, x, 0.05, eaves - 0.1)
  for (const x of [2.9, 6.9, 9.8, 13.6, 18, 21.8])
    flatDormer(k, x, eaves + 1.45, -1.76, { w: 1.35, h: 0.8, depth: 1.05 })
}

// A dormer with a hipped roof of old tiles.
function hipped(k: Kit, x: number, paint: string) {
  const w = 1.8,
    h = 0.9,
    y = eaves + 0.52,
    z = -0.62
  k.at(x, y, z, 0, () => {
    k.box(0, h / 2, -0.55, w - 0.1, h, 1.1, '#443c36')
    k.box(0, h / 2, 0.006, w - 0.1, h - 0.1, 0.03, 'glass:#354153')
    for (const s of sides) {
      k.box(s * (w / 2 - 0.05), h / 2, 0.02, 0.1, h, 0.1, paint)
      k.box(0, h / 2 + s * (h / 2 - 0.05), 0.02, w, 0.1, 0.1, paint)
      k.box(s * 0.28, h / 2, 0.02, 0.07, h - 0.1, 0.08, paint)
    }
    for (const u of [-0.57, 0, 0.57])
      for (const v of [0.3, 0.52, 0.74]) k.box(u, v, 0.027, 0.5, 0.013, 0.014, '#3b3d3b')
    // The hip rises from the front eaves to a short ridge in the main slope.
    const r = w / 2 + 0.22,
      f = 0.24,
      apex: [number, number, number] = [0, h + 0.72, -0.78],
      back: [number, number, number] = [0, h + 0.72, -2.06]
    const low = h - 0.02
    k.tri([-r, low, f], [r, low, f], apex, oldTile)
    for (const s of sides) {
      const a: [number, number, number] = [s * r, low, f],
        b: [number, number, number] = [s * r, low, -1.3]
      if (s > 0) sheet(k, a, b, back, apex, oldTile, uvs(a, b, back, apex))
      else sheet(k, b, a, apex, back, oldTile, uvs(b, a, apex, back))
    }
    k.box(0, low - 0.02, f - 0.03, 2 * r, 0.05, 0.05, '#3a332d')
  })
}
const uvs = (...ring: [number, number, number][]): Vec2[] => ring.map((p) => [p[2], p[1] * 1.6])

// Second Court, from the river end.
function secondCourt(k: Kit, w: number, base: number, step: (x: number) => number) {
  const door = 16,
    vents = [8.95, 11.5],
    stack = 11.45
  windowWall(
    k,
    w,
    base,
    [
      [0, eaves],
      [w, eaves],
    ],
    court,
    [
      label(0.72, 1.64, 0.46, 1.5, 1),
      label(3, 1.64, 1.72, 1.5, 3),
      label(6.35, 1.64, 1.9, 1.5, 4),
      label(9, 1.64, 1.06, 1.5, 2),
      label(12.4, 1.64, 1.06, 1.5, 2),
      { ...label(4.9, 5.2, 2.5, 1.5, 4), tone: 'portland:#dcc9a8' },
      arched(8.85, 4.9, 1.1, 1.9, 2, small),
      arched(13.5, 4.9, 1.1, 1.9, 2, small),
      arched(16.2, 4.9, 1.1, 1.9, 2, small),
      arched(20.3, 3.7, 1.7, 3.3, 3),
      arched(25.4, 3.7, 1.7, 3.3, 3),
      arched(30.4, 3.7, 1.7, 3.3, 3),
    ],
    [
      doorHole(door, step(door), 1.3, 2.35, base, 0.28),
      ...vents.map((x) => ({ x, w: 0.86, low: 0.02, high: 0.6 })),
    ]
  )
  plinth(k, w, base, 0.82, court, [
    ...vents.map((x): [number, number] => [x - 0.46, x + 0.46]),
    [door - 0.96, door + 0.96],
  ])
  // Old stone footings show at intervals through the brick plinth.
  for (const x of [4.05, 10.3, 14.4, 17.5, 21.6, 25.8, 30])
    k.box(x, (base + 0.76) / 2, 0.026, 0.5, 0.76 - base, 0.12, 'portland:#c3b196')
  for (const x of vents) {
    k.box(x, 0.31, -0.2, 0.86, 0.58, 0.05, '#25282a')
    for (let i = 0; i < 6; i++) k.box(x - 0.36 + i * 0.144, 0.31, -0.1, 0.025, 0.58, 0.03, iron)
    k.box(x, 0.66, -0.02, 1, 0.12, 0.2, dress)
    k.box(x, 0.0, -0.02, 0.96, 0.07, 0.2, weathered)
  }
  stoneDoor(k, door, step(door), 1.3, 2.35, { rise: 0.52, crown: 0.24 }, 'arch', court, {
    leaves: 2,
    jamb: 0.28,
  })
  // A small copper lantern on a bracket over the door.
  k.rod(door, 4.25, 0, door, 4.25, 0.3, 0.025, iron, 6)
  k.cyl(door, 3.92, 0.3, 0.13, 0.09, 0.3, '#d8c9a0', 6)
  k.cyl(door, 4.12, 0.3, 0.03, 0.16, 0.13, '#6d5847', 6)

  cornice(k, eaves, 0, stack - 1.06, '#4a453f')
  cornice(k, eaves, stack + 1.06, w, '#4a453f')
  for (const x of [8, 22.8]) downpipe(k, x, 0, eaves - 0.1, '#4a4640')
  shafted(k, stack, -0.52, {
    foot: eaves - 0.5,
    base: 8.95,
    top: 13,
    count: 2,
    r: 0.43,
    front: 0.014,
    depth: 1.08,
    tint: court,
  })
  hipped(k, 5.5, '#ded9cc')
  for (const x of [18.3, 25.2]) hipped(k, x, '#5b554d')
  // A small rooflight lies in the tiles beside the stack.
  k.box(7.9, eaves + 1.4, -1.66, 0.62, 0.05, 0.8, '#6c7073', Math.atan2(top - eaves, 5.2))
  k.box(7.9, eaves + 1.43, -1.66, 0.5, 0.05, 0.68, 'glass:#9fb2bf', Math.atan2(top - eaves, 5.2))
  quoins(k, 0, 1, 0.9, eaves - 0.25)
  quoins(k, w, -1, 0.9, eaves - 0.25)
}

// The south gable carries the fifth of the river stacks. The kitchens of
// the neighbouring block stand against everything below four metres.
function southGable(k: Kit, w: number, base: number) {
  const line: Vec2[] = [
    [0, river],
    [1.95, river],
    [5.3, top + 0.12],
    [w, eaves],
  ]
  const shift = (x: number, sill: number, lights: number): Light => ({
    ...label(x, sill, lights > 1 ? 0.94 : 0.42, 1.2, lights),
  })
  windowWall(k, w, base, line, bank, [
    shift(2.45, 7.02, 2),
    shift(3.95, 7.02, 2),
    shift(7.75, 7.02, 2),
    shift(0.7, 4.5, 1),
    arched(3.3, 4.55, 0.94, 1.45, 2, small),
    arched(9.15, 4.6, 0.7, 1.1, 2, small),
  ])
  coping(k, [line[1], [4.5, 11.05]], weathered)
  coping(k, [[6.1, 11.18], line[3]], weathered)
  gableBack(k, line.slice(1), eaves, bank)
  k.box(0.98, river + 0.015, 0.05, 1.96, 0.07, 0.24, weathered)
  k.box(w + 0.05, eaves - 0.12, -0.06, 0.5, 0.36, 0.42, dress)
  downpipe(k, 1.55, 3.9, river - 0.4, 'metal:#7d939d')
  k.at(5.3, 0, 0, 0, () => {
    block(k, -0.95, 0.95, -1.75, 0.014, 10.6, 12.35, bank)
    k.box(0, 12.4, -0.87, 1.98, 0.1, 1.84, weathered)
    block(k, -0.8, 0.8, -1.62, -0.1, 12.42, 14.1, bank)
    for (const [y, h, out] of [
      [13.98, 0.09, 0.05],
      [14.14, 0.16, 0.08],
      [14.29, 0.16, 0.14],
      [14.45, 0.16, 0.2],
    ])
      k.box(0, y, -0.86, 1.6 + 2 * out, h, 1.52 + 2 * out, 'stock:#dbb0a4')
    k.box(0, 14.56, -0.86, 1.92, 0.07, 1.84, weathered)
    k.box(0, 14.6, -0.86, 1.2, 0.03, 1.1, '#2d2622')
  })
}

// The bell turret of about 1812 on the ridge, all in lead. Each square stage
// is smaller than the one below, under a slim eight-sided spire.
function clock(k: Kit) {
  const grey = 'metal:#7f8486',
    dull = 'metal:#9a9b96',
    pale = 'metal:#b5b7b1',
    gilt = '#dcbc62'
  k.box(0, 0.04, 0, 2, 1.62, 2, lead)
  k.box(0, 0.88, 0, 2.1, 0.09, 2.1, pale)
  k.box(0, -0.74, 0, 2.12, 0.07, 2.12, grey)
  for (const turn of [0, Math.PI])
    k.at(0, 0, 0, turn, () => {
      k.cyl(0, 0.1, 1.005, 0.56, 0.56, 0.06, gilt, 28, Math.PI / 2)
      k.cyl(0, 0.1, 1.016, 0.52, 0.52, 0.06, '#263d63', 28, Math.PI / 2)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        k.box(
          0.42 * Math.sin(a),
          0.1 + 0.42 * Math.cos(a),
          1.048,
          0.05,
          i % 3 ? 0.11 : 0.15,
          0.014,
          gilt,
          0,
          0,
          -a
        )
      }
      // Eight minutes to eleven, as in the reference photograph.
      k.box(-0.1, 0.2, 1.056, 0.035, 0.34, 0.012, gilt, 0, 0, 0.62)
      k.box(-0.065, 0.24, 1.062, 0.028, 0.46, 0.012, gilt, 0, 0, 0.3)
      k.ball(0, 0.1, 1.056, 0.04, 0.04, 0.02, gilt)
    })
  const stage = (y: number, w: number, h: number, lights: number) => {
    k.box(0, y + h / 2, 0, w - 0.34, h, w - 0.34, '#2c2f30')
    k.box(0, y + 0.05, 0, w + 0.04, 0.1, w + 0.04, dull)
    k.box(0, y + h - 0.04, 0, w + 0.12, 0.1, w + 0.12, dull)
    k.box(0, y + h + 0.025, 0, w + 0.2, 0.05, w + 0.2, pale)
    for (const [s, t] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ])
      k.box((s * (w - 0.18)) / 2, y + h / 2, (t * (w - 0.18)) / 2, 0.18, h, 0.18, dull)
    for (let side = 0; side < 4; side++)
      k.at(0, y, 0, (side * Math.PI) / 2, () => {
        const z = w / 2 - 0.05,
          clear = w - 0.36
        const span = clear / lights,
          spring = h - 0.14 - span * 0.55
        const crown = h - 0.14
        for (let i = 0; i < lights; i++) {
          const c = -clear / 2 + span * (i + 0.5),
            n = 4
          if (i) k.box(c - span / 2, h / 2, z - 0.03, 0.06, h, 0.08, dull)
          for (let j = -n; j < n; j++) {
            const p = (u: number): [number, number, number] => [
              c + (u * span) / 2,
              spring + (crown - 0.04 - spring) * headAt(u, 0.2),
              z,
            ]
            const a = p(j / n),
              b = p((j + 1) / n)
            sheet(k, a, b, [b[0], h - 0.05, z], [a[0], h - 0.05, z], dull)
          }
        }
        // Sloping louvres behind the arches let the bell sound.
        for (let v = 0.2; v < crown - 0.06; v += 0.125) k.box(0, v, z - 0.085, clear, 0.02, 0.1, '#55585a', 0.6)
      })
  }
  stage(0.92, 1.56, 1.42, 4)
  stage(2.39, 1.24, 1.02, 3)
  prism(
    k,
    0,
    0,
    [
      [3.45, 0.46],
      [3.5, 0.4],
      [4.6, 0.225],
      [5.9, 0.03],
    ],
    dull
  )
  k.rod(0, 5.85, 0, 0, 6.7, 0, 0.022, iron, 6)
  k.ball(0, 6.02, 0, 0.07, 0.07, 0.07, gilt)
  for (const a of [0, Math.PI / 2]) {
    const x = 0.3 * Math.cos(a),
      z = 0.3 * Math.sin(a)
    k.rod(-x, 6.27, -z, x, 6.27, z, 0.014, iron, 5)
    for (const s of sides) k.ball(s * x, 6.27, s * z, 0.03, 0.05, 0.03, gilt)
  }
  k.box(0.1, 6.55, 0, 0.42, 0.09, 0.015, gilt)
  k.box(-0.18, 6.58, 0, 0.12, 0.2, 0.015, gilt)
}

const model: BuildingDetail = {
  id: 'w137975131',
  name: 'Magdalene College Hall',
  partOf: 'w137975134',
  view: [-60, -728, -64, -724, 4.2],
  eaves,
  mass(k, site) {
    const p = site.points
    edge(k, site, p[0], p[1], (w, base) => southGable(k, w, base))
    edge(k, site, p[1], p[2], (w, base, step) => secondCourt(k, w, base, step))
    edge(k, site, p[5], p[0], (w, base, step) => firstCourt(k, w, base, step))
    // The eaves run on past the corner to the full width of the north gable.
    // The Chapel roof covers the foot of its west side.
    const out: Vec2 = [p[2][0] - p[3][0], p[2][1] - p[3][1]],
      n = Math.hypot(...out)
    const corner: Vec2 = [p[3][0] - (out[0] / n) * 1.4, p[3][1] - (out[1] / n) * 1.4]
    edge(k, site, p[2], corner, (w, base) => {
      const line: Vec2[] = [
        [0, eaves],
        [w / 2, top + 0.12],
        [w, eaves],
      ]
      windowWall(k, w, base, line, court, [])
      coping(k, line)
      gableBack(k, line, eaves, court)
      k.box(-0.04, eaves - 0.12, -0.06, 0.52, 0.36, 0.44, dress)
      course(k, w, 0.8, 0.09, 0.05, dress)
      quoins(k, 0, 1, 0.9, eaves - 0.3)
    })
    k.at(0, lower(site), 0, 0, () => {
      const south = inward(p[0], p[1], along(p[0], p[1], 5.3), 0.1),
        north = along(p[2], corner, Math.hypot(corner[0] - p[2][0], corner[1] - p[2][1]) / 2)
      pitch(k, [up(p[1], eaves), up(p[2], eaves), up(north, top), up(south, top)], oldTile)
      pitch(k, [up(corner, eaves), up(p[0], eaves), up(south, top), up(north, top)], redTile)
      ridge(k, up(south, top), up(north, top))
      const at = inward(p[5], p[0], along(p[5], p[0], 15.6), 5.25)
      k.at(at[0], top, at[1], yawOf(p[5], p[0]), () => clock(k))
    })
    if (k.scope === 'district') secondCourtGrounds(k, groundOver(foundationLevel(site)))
    return true
  },
}
export default model
