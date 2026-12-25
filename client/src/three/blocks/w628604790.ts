import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { deck, eaves, fawcettEast, grey, level, stack } from '../regional/newnhamFawcett'
import {
  bay,
  bays,
  clearPane,
  coping,
  course,
  dark,
  garrodBrick,
  layout,
  lobbyBrick,
  pavilion,
  plan,
  railing,
  room,
  sawtooth,
  slab,
  wall,
  windows,
  type Wall,
} from '../regional/newnhamGarrod'
import { garrodGrounds } from '../regional/newnhamGrounds'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Dorothy Garrod Building, Newnham College, by Walters & Cohen, completed
// in 2018. The mapped outline is about 5 m shorter from east to west than
// the architects' plan and its south wing is half as deep, so whole window
// modules are fitted to each edge. The street wall is close to the pavement
// and the terrace here keeps the level of the walk. Parapets and the roof
// pavilions follow the 2022 surface. See tools/buildings/sites/w628604790.json.
// https://www.archdaily.com/912335/dorothy-garrod-building-walters-and-cohen-architects
// https://www.geograph.org.uk/photo/5942767
// https://www.geograph.org.uk/photo/5943037
// https://www.geograph.org.uk/photo/7109777
const corner: Vec2 = [-551.4, 413]
// Metres east (u, negative here) and south (v) of the north-east corner.
export const garrodPlan = plan(corner, yawOf([-595.4, 411.2], corner))
export const garrodRing: Vec2[] = [
  [-56.25, 2.29],
  [-56.32, 10.3],
  [-54.71, 10.34],
  [-55.04, 22.16],
  [-51.05, 22.1],
  [-51.05, 24.4],
  [-47.44, 24.35],
  [-47.32, 22.45],
  [-11.49, 22.39],
  [-11.47, 62.22],
  [-29.38, 62.25],
  [-29.41, 68.86],
  [0, 68.76],
  [0, 0],
  [-44.04, 0],
  [-44.03, -4.7],
  [-63.15, -4.72],
  [-63.16, 2.28],
]
const top = 10.5,
  tall = 11,
  lobby = 4,
  roof = 10.15
const west = -56.28,
  east = -44.03,
  inner = -11.47,
  back = 15.76,
  end = 68.8
const membrane = 'stone:#9a9b98',
  render = '#cfc9bb',
  granite = 'portland:#c3c9ce',
  frame = 'portland:#ecebe6'

// Three stone frames towards the avenue. The middle one has the doors.
const frames = [1.7, 4.2, 6.7]
function entrance(k: Kit, { w, base }: Wall) {
  const open = 1.67,
    head = 2.82
  let left = -w / 2 + 0.004
  frames.forEach((d, i) => {
    const x = -w / 2 + d,
      l = x - open / 2,
      r = x + open / 2
    course(k, left, l, base, lobby, lobbyBrick)
    course(k, l, r, base, 0, lobbyBrick)
    course(k, l, r, head, lobby, lobbyBrick)
    left = r
    for (const s of [-1, 1]) {
      k.box(x + s * (open / 2 + 0.07), head / 2, -0.02, 0.19, head, 0.2, frame)
      k.box(x + s * (open / 2 + 0.13), head / 2 + 0.03, 0.05, 0.07, head + 0.1, 0.09, frame)
    }
    k.box(x, head + 0.07, -0.02, open + 0.33, 0.19, 0.2, frame)
    k.box(x, head + 0.13, 0.05, open + 0.33, 0.07, 0.09, frame)
    k.box(x, 0.015, -0.1, open + 0.3, 0.05, 0.3, granite)
    if (i === 1) {
      // Two glazed leaves with tall pulls under a deep transom.
      k.box(x, 2.71, -0.22, open, 0.2, 0.12, dark)
      for (const s of [-1, 1]) {
        const u = x + s * 0.41
        for (const t of [-1, 1]) k.box(u + t * 0.36, 1.32, -0.22, 0.09, 2.6, 0.08, dark)
        for (const y of [0.11, 2.56]) k.box(u, y, -0.22, 0.66, 0.16, 0.08, dark)
        k.box(u, 1.33, -0.22, 0.66, 2.32, 0.016, 'plateGlass:#a1b7be')
        k.box(x + s * 0.09, 1.16, -0.15, 0.03, 0.66, 0.05, '#2d3033')
      }
    } else clearPane(k, x, open, 0.04, head, false)
    k.box(x + 0.07, 3.26, 0.07, 0.21, 0.09, 0.15, '#3a3c3e')
  })
  course(k, left, w / 2 - 0.004, base, lobby, lobbyBrick)
  room(k, -w / 2 + 0.4, -w / 2 + 8.2, 0.04, 2.9, 3.4)
  // Pale lettering on the west pane.
  k.sign(-w / 2 + frames[2], 1.66, -0.2, 1.45, 0.15, 'NEWNHAM COLLEGE', 'transparent', '#eceee9', 0, {
    height: 0.86,
    weight: 700,
    tracking: 0.12,
    border: false,
    pixelsPerMetre: 420,
  })
  k.box(-w / 2 + 2.95, 1.42, 0.02, 0.09, 0.12, 0.05, '#b9bcbc')
  k.box(0, lobby - 0.1, -0.05, 0.225, w - 0.01, 0.108, 'brick:#c9ab9b', 0, 0, Math.PI / 2)
  coping(k, w, lobby)
}

// Four granite risers in reality. The ground rises 0.3 m to the doors here,
// which leaves three, between the wall and the mapped pavement.
function steps(k: Kit) {
  const u0 = -53.3,
    u1 = east + 0.05
  for (const [y, reach] of [
    [-0.02, 0.44],
    [-0.12, 0.71],
    [-0.22, 0.98],
  ])
    k.box((u0 + u1) / 2, y - 0.2, -4.7 - reach / 2, u1 - u0, 0.4, reach, granite)
  const x = east - frames[2] + 1.02
  k.rod(x, 0, -5.06, x, 0.93, -5.06, 0.022, dark, 6)
  k.rod(x, -0.2, -5.62, x, 0.68, -5.62, 0.022, dark, 6)
  k.rod(x, 0.93, -5.02, x, 0.67, -5.66, 0.024, dark, 6)
}

const model: BuildingDetail = {
  id: 'w628604790',
  name: 'Dorothy Garrod Building',
  aliases: ['Newnham College', 'Newnham Porters’ Lodge'],
  view: [-600.4, 395.6, -599.9, 406.3, 3.7],
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const { x, z, yaw } = garrodPlan
    const face = (a: Vec2, b: Vec2, high: number, paint: (face: Wall) => void, from?: number) =>
      wall(k, site, garrodPlan, a, b, high, paint, from)
    const plain = (a: Vec2, b: Vec2, high: number, tint: string, from?: number) =>
      face(
        a,
        b,
        high,
        ({ w, base }) => {
          course(k, -w / 2 + 0.004, w / 2 - 0.004, base, high, tint)
          coping(k, w, high)
        },
        from
      )
    k.at(x, 0, z, yaw, () => {
      // Sidgwick Avenue, from the east corner.
      face([0, 0], [east, 0], top, (f) => {
        const { columns, panels } = layout(f.w, 0.67, 1.07, [
          'single',
          'panel',
          'pair',
          'panel',
          'pair',
          'panel',
          'pair',
          'panel',
          'pair',
          'panel',
          'single',
        ])
        bays(
          k,
          f,
          columns.map((c) => ({ ...c, clear: true })),
          panels
        )
        // The glass here is clear. One room runs behind each pair of windows.
        const walls = [-f.w / 2 + 0.35, ...panels.map((p) => p.x), f.w / 2 - 0.35]
        for (let i = 1; i < walls.length; i++) room(k, walls[i - 1], walls[i], f.foot + 0.03, 2.95, 2.6)
      })
      // East front, seen only from an angle. Eight pairs of windows.
      face([0, end], [0, 0], top, (f) => {
        const row = Array.from({ length: 15 }, (_, i) => (i % 2 ? 'panel' : 'pair') as 'panel' | 'pair')
        const { columns, panels } = layout(f.w, 0.9, 1.052, row)
        bays(k, f, columns, panels)
      })
      // Newnham Walk, with blank brick at the east corner.
      face([-29.41, end], [0, end], top, (f) => {
        const { columns, panels } = layout(f.w, 1.2, 1.05, ['pair', 'panel', 'pair', 'panel', 'pair', 'panel'])
        bays(k, f, columns, panels)
      })
      // West end of the south wing. Two narrow columns in a shallow recess.
      face([-29.4, 62.24], [-29.4, end], top, (f) => {
        const { w, base } = f
        const l = -0.95,
          r = w / 2 - 0.55
        course(k, -w / 2 + 0.004, l, base, top, garrodBrick)
        course(k, r, w / 2 - 0.004, base, top, garrodBrick)
        course(k, l, r, 10.02, top, garrodBrick)
        k.at((l + r) / 2, 0, -0.1, 0, () =>
          bays(
            k,
            { ...f, w: r - l, top: 10.02 },
            [
              { x: -0.86, w: 1.02 },
              { x: 0.86, w: 1.02 },
            ],
            []
          )
        )
        coping(k, w, top)
      })
      // The two fronts towards the court.
      face([inner, 62.24], [-29.4, 62.24], top, (f) => {
        const { columns, panels } = layout(f.w, 0.5, 1, ['panel', 'pair', 'panel', 'pair', 'panel'], true)
        bays(k, f, columns.slice(0, 4), panels.slice(0, 2))
      })
      face([inner, 22.42], [inner, 62.24], top, (f) => {
        const row = Array.from({ length: 9 }, (_, i) => (i % 2 ? 'pair' : 'panel') as 'panel' | 'pair')
        const { columns, panels } = layout(f.w, 0.86, 1.08, row, true)
        bays(k, f, columns, panels)
      })
      // New work at the end of the Fawcett range. Its ground floor carries
      // a balcony and the wall above stands back.
      const link = -19.3,
        set = 20.2
      face([link, 22.42], [inner, 22.42], 3.45, (f) => {
        const { w, base, foot } = f
        course(k, -w / 2, w / 2 - 0.004, base, foot + 0.03, garrodBrick)
        course(k, -w / 2, w / 2 - 0.004, 2.92, 3.45, garrodBrick)
        let l = -w / 2
        for (const c of [-1.8, 1.8]) {
          course(k, l, c - 1.35, foot + 0.03, 2.92, garrodBrick)
          k.box(c, (foot + 2.95) / 2, -0.27, 2.72, 2.9 - foot, 0.1, dark)
          for (const s of [-1, 0, 1])
            k.box(c + s * 0.87, (foot + 2.95) / 2, -0.215, 0.76, 2.72 - foot, 0.02, 'glass:#3d4043')
          l = c + 1.35
        }
        course(k, l, w / 2 - 0.004, foot + 0.03, 2.92, garrodBrick)
        coping(k, w, 3.45)
        railing(k, 0, -0.12, w - 0.1, 3.5, 1.05)
      })
      slab(k, link, inner, set, 22.3, 3.42, membrane)
      face(
        [link, set],
        [inner, set],
        top,
        (f) => {
          const columns = [-1.8, 1.8].map((c) => ({ x: c, w: 2.5 }))
          for (const c of columns)
            for (const [low, high] of [
              [3.5, 6.2],
              [7.1, 9.46],
            ]) {
              k.box(c.x, (low + high) / 2, -0.27, c.w + 0.02, high - low + 0.02, 0.1, dark)
              for (const s of [-1, 1])
                k.box(c.x + s * 0.6, (low + high) / 2, -0.215, 1.1, high - low - 0.14, 0.02, 'glass:#3b4a5c')
            }
          let l = -f.w / 2
          for (const { x: c, w } of columns) {
            course(k, l, c - w / 2, 3.42, top, garrodBrick)
            course(k, c - w / 2, c + w / 2, 6.2, 7.1, garrodBrick)
            course(k, c - w / 2, c + w / 2, 9.46, top, garrodBrick)
            l = c + w / 2
          }
          course(k, l, f.w / 2 - 0.004, 3.42, top, garrodBrick)
          coping(k, f.w, top)
        },
        3.42
      )
      plain([inner, set], [inner, 22.424], top, garrodBrick, 3.42)
      // End wall of the older range above the balcony.
      face(
        [link, 22.42],
        [link, set],
        eaves,
        ({ w }) => {
          course(k, -w / 2, w / 2, 3.42, eaves, grey, 0.06)
          k.tri([-w / 2, eaves, 0.06], [w / 2, eaves, 0.06], [w / 2, deck, 0.06], grey)
          k.tri([-w / 2, eaves, 0.06], [w / 2, deck, 0.06], [-w / 2 + 1.5, deck, 0.06], grey)
        },
        3.42
      )

      // The taller block above the entrance.
      face(
        [east, -1.1],
        [west, -1.1],
        tall,
        (f) => {
          const l = -f.w / 2 + 0.004,
            r = f.w / 2 - 0.004,
            p = [-1.72, 4.52]
          const c = { x: l + 1.9, w: bay.window }
          course(k, l, c.x - c.w / 2, 3.6, tall, garrodBrick)
          windows(k, { ...f, base: 3.6, foot: 0 }, c)
          course(k, c.x + c.w / 2, p[0], 3.6, tall, garrodBrick)
          course(k, p[0], p[1], 10.06, tall, garrodBrick)
          k.at(0, 0, -0.06, 0, () => sawtooth(k, p[0], p[1], 3.6, 10.06, 10.06))
          course(k, p[1], r, 3.6, tall, garrodBrick)
          coping(k, f.w, tall)
        },
        3.6
      )
      plain([west, -1.1], [west, 10.33], tall, garrodBrick)
      plain([west, 10.33], [-54.72, 10.33], tall, garrodBrick)
      plain([-54.72, 10.33], [-54.9, back], tall, garrodBrick)
      plain([-54.9, back], [east, back], tall, garrodBrick, 10.1)
      plain([east, back], [east, -1.1], tall, garrodBrick, 3.6)
      plain([east, back], [link, back], top, garrodBrick, 10.1)
      plain([link, back], [link, set], top, garrodBrick, 10.1)
      // West face of the older range, above the slope of its other half.
      k.tri([-54.9, eaves, back], [-54.96, deck, back + 1.4], [-54.9, deck, back], grey)

      // Entrance block, a storey high in darker brick.
      face([east, -4.71], [-63.15, -4.71], lobby, (f) => entrance(k, f))
      plain([east, 0], [east, -4.71], lobby, lobbyBrick)
      plain([-63.15, -4.71], [-63.15, 2.29], lobby, lobbyBrick)
      plain([-63.15, 2.29], [west, 2.29], lobby, lobbyBrick)
      slab(k, -63.05, west + 0.1, -4.6, 2.2, 3.74, membrane)
      slab(k, west, east - 0.1, -4.6, -1.05, 3.74, membrane)
      if (k.scope === 'district') steps(k)

      // Flat roofs around the two light wells.
      const wells = [
        { u: [-43, -31], v: [7.6, 15.2], floor: 8, lights: [-39.6, -37.1, -34.6] },
        { u: [-21.5, -14.5], v: [7.6, 15.2], floor: 4.8, lights: [-19.6] },
      ]
      slab(k, west + 0.1, east - 0.1, -1, 10.25, 10.65, membrane)
      slab(k, -54.8, east - 0.1, 10.25, back - 0.1, 10.65, membrane)
      slab(k, east - 0.1, -0.1, 0.1, 7.6, roof, membrane)
      slab(k, east - 0.1, -43, 7.6, back - 0.1, roof, membrane)
      slab(k, -31, -21.5, 7.6, back - 0.1, roof, membrane)
      for (const { u } of wells) slab(k, u[0], u[1], 15.2, back - 0.1, roof, membrane)
      slab(k, -14.5, -0.1, 7.6, back - 0.1, roof, membrane)
      slab(k, link + 0.1, -0.1, back - 0.1, set - 0.1, roof, membrane)
      slab(k, inner + 0.1, -0.1, set - 0.1, end - 0.1, roof, membrane)
      slab(k, -29.3, inner + 0.1, 62.34, end - 0.1, roof, membrane)
      for (const { u, v, floor, lights } of wells) {
        slab(k, u[0], u[1], v[0], v[1], floor, membrane)
        const [a, b] = u,
          [c, d] = v,
          h = 10.4 - floor,
          y = floor + h / 2
        k.box((a + b) / 2, y, c - 0.1, b - a + 0.4, h, 0.2, render)
        k.box((a + b) / 2, y, d + 0.1, b - a + 0.4, h, 0.2, render)
        k.box(a - 0.1, y, (c + d) / 2, 0.2, h - 0.01, d - c, render)
        k.box(b + 0.1, y, (c + d) / 2, 0.2, h - 0.01, d - c, render)
        for (const p of lights) {
          k.box(p, floor + 0.2, (c + d) / 2, 1.5, 0.4, 6, dark)
          k.box(p, floor + 0.41, (c + d) / 2, 1.36, 0.05, 5.86, 'glass:#5d7186')
        }
      }
      // Low solar panels show only from above.
      for (const v of [2.1, 4.7])
        for (let i = 0; i < 15; i++) k.box(-41.6 + i * 2.15, 10.36, v, 2.05, 0.05, 1.7, '#222a36', 0.16)

      // Two glass pavilions with a terrace between them.
      pavilion(k, -10.4, -2.3, 8.2, 24.2, roof, 14.1)
      pavilion(k, -10.4, -2.3, 50.4, 64.4, roof, 14.1)
      slab(k, -10.4, -2.3, 24.2, 50.4, roof + 0.06, 'flags:#cbc6b9', 0.1)
      for (const u of [inner + 0.45, -1.1]) {
        for (const y of [10.86, 11.2]) k.box(u, y, 37.3, 0.035, 0.035, 26.2, dark)
        for (let i = 0; i <= 18; i++) k.box(u, 10.7, 24.2 + i * 1.4555, 0.035, 1.05, 0.035, dark)
      }
      for (const v of [29.5, 37.3, 45.1]) {
        k.box(-3.4, roof + 0.22, v, 0.8, 0.44, 4.6, '#6e6a63')
        for (let i = 0; i < 5; i++) k.ball(-3.4, roof + 0.55, v - 1.8 + i * 0.9, 0.36, 0.3, 0.5, '#6f7f4c')
      }
    })

    fawcettEast(k, site)
    // Flat between the slope of the older range and the wall behind it.
    const inside: Vec2[] = [
      garrodPlan.map(-54.9, back),
      garrodPlan.map(link0, back),
      garrodPlan.map(link0, 21.05),
      [-598.1, 432.2],
      [-605.2, 431.6],
      [-607.4, 431.45],
    ]
    level(k, inside, deck)
    const axis = -0.041
    for (const p of [
      [-605.6, 429.7],
      [-597.8, 430.2],
      [-589.3, 430.6],
      [-580.9, 431],
    ] as Vec2[])
      stack(k, p, axis)
    // The flagpole stands on the flat behind the gable.
    k.cyl(-596.2, 13.9, 430.6, 0.035, 0.06, 7.4, '#e8e6df', 8)
    k.ball(-596.2, 17.65, 430.6, 0.09, 0.09, 0.09, '#c9a85a')

    if (k.scope === 'district') terrain(k, () => paving(k))
    garrodGrounds(k, garrodPlan)
    return true
  },
}
const link0 = -19.3

// Setts between the avenue and the wall, pale flags along the court.
// The extent follows the ground-floor plan, drawn in at the outline.
function paving(k: Kit) {
  const y = -0.036
  const lay = (ring: Vec2[], tint: string) => level(k, ring, y, tint)
  const { map } = garrodPlan
  lay([[-595.32, 405.1], [-551.7, 405.36], map(0, 0), map(-44, 0)], 'setts:#c9c9c6')
  lay([[-614.3, 405], [-595.3, 405.1], map(-44, -4.7), map(-63.15, -4.7)], 'setts:#c9c9c6')
  // The footway of Newnham Walk continues to the foot of the wall.
  lay([map(-29.4, 68.8), [-583.7, 481.05], [-554.2, 482.72], map(0, 68.8)], 'pavement:#cbc5b9')
  // The court flags lie flush with the gravel in newnhamGrounds.ts.
  const court = (ring: Vec2[]) => level(k, ring, -0.013, 'flags:#e2d6bb')
  court([[-606, 432.95], [-606.1, 436.2], map(inner - 2.4, 25.8), map(inner - 2.4, 22.3)])
  court([map(inner - 2.4, 22.3), map(inner - 2.4, 62.3), map(inner, 62.3), map(inner, 22.3)])
}
export default model
