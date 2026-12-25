import {
  along,
  black,
  both,
  chimney,
  door,
  downpipe,
  front,
  gutter,
  leanTo,
  paned,
  pitched,
  plain,
  plinth,
  reveal,
  setback,
  sheet,
  shopWindow,
  soffit,
  tiled,
  underJetty,
  type Front,
  type Hole,
  type P2,
  type Section,
} from '../regional/castleEndTimber'
import { lawnFront, lawnRoofs, parapet } from '../regional/malloryLawnFront'
import type { BuildingDetail } from './types'

// 18 Magdalene Street stands over the shops at the mouth of the Mallory Court
// passage. The older, lower 18A runs back behind it with a jettied front and a
// recased cross wing.
// https://britishlistedbuildings.co.uk/101126158-17-and-18-magdalene-street-cambridge-castle-ward
// https://britishlistedbuildings.co.uk/101125504-magdalene-college-mallory-court-cambridge-castle-ward
// https://www.british-history.ac.uk/rchme/cambs/pp319-358 (monument 209, 18A)
// https://www.geograph.org.uk/photo/6939675 (No. 18 from the south, brick flank)
// https://www.geograph.org.uk/photo/3969012 (15 March 2014, windows and stacks)
// https://www.geograph.org.uk/photo/5342313 (10 December 2016, the passage)
const pink = 'paintedStock:#ece2dd',
  sash = '#95565c',
  gault = 'stock:#fbf0d2',
  slate = 'slate:#b0b6bb',
  white = 'paintedStock:#efece2',
  lime = '#efece2',
  tile = 'slate:#c4a78f',
  soot = '#2d2d2c'

function eighteen(f: Front) {
  const { k, w, base, grade } = f,
    top = 9.12
  const holes: Hole[] = []
  for (const x of [1.95, 4.2, 6.2, 8.05]) holes.push({ x, y: 4.3, w: 1, h: 1.9 }, { x, y: 7, w: 1, h: 1.66 })
  plain(k, 0, 0.3, base, top, 0, gault)
  plain(k, 0.3, w, 3.42, top, 0, pink, holes)
  for (const o of holes) {
    reveal(k, o, 0, 0.12, '#dccfce')
    paned(k, o.x, o.y, o.w, o.h, {
      cols: 2,
      rows: 2,
      sash: true,
      set: 0.11,
      frame: sash,
      bar: sash,
      f: 0.05,
      sill: false,
      drape: o.y > 6 ? 0.3 : 'sides',
    })
    k.box(o.x, o.y - 0.05, 0.05, o.w + 0.2, 0.1, 0.18, '#ddd0cf')
  }
  // Three-part shopfront. No occupier is verified for 2026.
  const cases: Hole[] = [
    { x: 2.1, y: 0.7, w: 2.7, h: 1.9 },
    { x: 7.0, y: 0.7, w: 3.2, h: 1.9 },
  ]
  const foot = grade(4.45, -0.4)
  plain(k, 0.3, w, base, 3.44, -0.03, '#e3ddd4', [...cases, { x: 4.45, y: base, w: 1.3, h: 2.66 - base }])
  cases.forEach((c, i) => shopWindow(k, c, -0.03, 2, 2, sash, '#e9e4da', i ? 'pictures' : 'pots', 4 + i))
  for (const s of both) k.box(4.45 + s * 0.67, (base + 2.66) / 2, -0.4, 0.04, 2.66 - base, 0.74, sash)
  k.box(4.45, 2.68, -0.4, 1.34, 0.05, 0.76, sash)
  plain(k, 3.75, 5.15, base, 2.7, -0.76, sash)
  door(k, 4.45, foot, 0.92, 2.2, sash, { z: -0.75, kind: 'glazed' })
  underJetty(k, f, [
    [3.8, 0],
    [5.1, 0],
    [5.1, -0.76],
    [3.8, -0.76],
  ])
  for (const x of [0.42, 3.72, 5.18, w - 0.13]) k.box(x, (base + 2.86) / 2, 0.02, 0.18, 2.86 - base, 0.11, sash)
  k.box((w + 0.3) / 2, 3.04, 0.05, w - 0.3, 0.42, 0.13, '#ece7de')
  k.box((w + 0.3) / 2, 3.32, 0.12, w - 0.26, 0.1, 0.32, '#514b49')
  const roof: Section = [
    [0.32, top - 0.1],
    [-3.2, 11],
    [-6.62, top - 0.1],
  ]
  pitched(k, roof, { x0: 0.32, x1: w, tint: slate, ridge: 'slate:#8f969b' })
  k.box(w / 2, top - 0.06, 0.1, w, 0.14, 0.2, '#514b49')
  gutter(k, 0.3, w, top - 0.12, 0.36)
  downpipe(k, 0.16, top - 0.3, base, 0.01, 0.1)
  // Gault gable to the passage, its verge carried up over the slates.
  along(k, [0, -6.4], [0, 0], (v) => {
    sheet(
      k,
      [
        [0, base],
        [v, base],
        [v, top + 0.1],
        [v - 0.35, top + 0.28],
        [v - 3.2, 11.3],
        [0.35, top + 0.28],
        [0, top + 0.1],
      ],
      0,
      gault
    )
    for (const s of both) {
      const a = Math.atan2(2.02, 2.85)
      k.box(3.2 - s * 1.44, 10.22, -0.17, 3.55, 0.08, 0.38, 'stock:#e2d4b4', 0, 0, s * a)
    }
    // Close the inner side of the raised gable.
    k.box(3.2, 10.0, -0.24, 1.2, 1.8, 0.08, gault)
  })
  chimney(k, {
    x: 0.45,
    z: -3.2,
    w: 0.82,
    d: 1.5,
    foot: 10,
    top: 13.3,
    pots: [1, 3],
    pot: '#c39a6d',
    tint: gault,
  })
  chimney(k, { x: 5.4, z: -1.75, w: 0.9, d: 0.8, foot: 9.2, top: 12, pots: [2, 1], tint: 'stock:#e6d8b8' })
  along(k, [w, -6.45], [0, -6.45], (v) => plain(k, 0, v, base, top, 0, gault))
  leanTo(
    k,
    [
      [2.83, -6.45],
      [8.98, -6.45],
      [8.98, -9.26],
      [2.83, -9.24],
    ],
    8.9,
    7.3,
    base,
    gault,
    slate
  )
}

function eighteenA(f: Front) {
  const { k, w, base, grade } = f,
    jetty = 2.34,
    eaves = 4.45,
    z = -0.3
  plain(k, 0, w, jetty, eaves, 0, lime)
  plain(k, 0, w, base, jetty, z, white)
  plinth(k, f, 0.98, w, z, 0.26)
  // The cross wing closes the recess beside the door.
  along(k, [0, 0.02], [0, z - 0.1], (v) => plain(k, 0, v, base, eaves, 0, white))
  soffit(
    k,
    [
      [0, 0],
      [w, 0],
      [w, z - 0.02],
      [0, z - 0.02],
    ],
    jetty + 0.005,
    '#c9c5b9'
  )
  // Rounded ends of the floor joists under the plaster.
  for (let x = 1.45; x < w; x += 0.46) k.box(x, jetty - 0.05, z / 2 + 0.03, 0.12, 0.13, 0.34, '#d8d4c8')
  paned(k, 1.35, 3.0, 0.96, 1.3, { cols: 4, rows: 5, drape: 'sides' })
  paned(k, 4.3, 3.06, 1.2, 1.12, { lights: 2, cols: 2, rows: 3 })
  paned(k, 7.4, 3.0, 0.94, 1.3, { cols: 3, rows: 4, sash: true, drape: 'net' })
  paned(k, 1.95, 0.86, 0.82, 1.22, { z, cols: 3, rows: 4, sash: true })
  paned(k, 4.6, 0.86, 1.3, 1.16, { z, lights: 2, cols: 2, rows: 3, drape: 'net' })
  paned(k, 7.5, 0.86, 0.94, 1.24, { z, cols: 3, rows: 4, sash: true })
  door(k, 0.54, grade(0.54, z), 0.8, 1.96, soot, { z, kind: 'half', knob: 1 })
  k.box(0.66, 2.16, z + 0.32, 1.5, 0.12, 0.72, '#54575a')
  k.box(0.66, 2.24, z + 0.32, 1.56, 0.05, 0.78, 'metal:#8d9194')
  downpipe(k, 1.16, 2.1, base, z + 0.01)
  const roof: Section = [
    [0.28, eaves - 0.14],
    [-3.5, 7.45],
    [-7.1, 4.2],
  ]
  pitched(k, roof, {
    x0: 0,
    x1: w + 0.2,
    tint: tile,
    sag: 0.1,
    right: { tint: lime, base: 2 },
    left: { tint: lime, base: 3 },
  })
  gutter(k, 0, w, eaves - 0.19, 0.32)
  along(k, [w + 0.2, -7], [0, -7], (v) => {
    plain(k, 0, v, base, 4.3, 0, lime)
    for (const x of [2, 5, 7.6]) paned(k, x, 2.8, 0.95, 1.15, { lights: 2, cols: 1, rows: 3 })
  })
  along(k, [w, 0], [w, -7], (v) => plain(k, 0, v, base, 4.4, 0, lime))
  // The pebbles of the passage run in below the jetty. See malloryGround.

  // Brick-cased cross wing, painted white toward the passage. Its small
  // shaped gable looks up to Magdalene Street over the roof of 18A.
  const wing: P2[] = [
      [-5.45, 2.29],
      [-0.08, 2.47],
      [0.7, -10.36],
      [-5.12, -11.23],
    ],
    foot = base - 0.1
  // The older house stands against the rear wall. Only the part above its
  // eaves and the last three metres are seen.
  const join: P2 = [0.49, -6.9]
  along(k, [0.04, -0.3], join, (v) => plain(k, 0, v, eaves - 0.5, parapet - 0.3, 0, gault))
  along(k, join, wing[2], (v) => plain(k, 0, v, foot, parapet - 0.3, 0, gault))
  along(k, wing[2], wing[3], (v) => {
    plain(k, 0, v, foot, parapet, 0, gault)
    paned(k, v / 2, 3.3, 0.95, 1.4, { cols: 3, rows: 4, sash: true })
    k.box(v / 2, parapet + 0.04, -0.14, v, 0.09, 0.4, 'stone:#a99f8b')
  })
  along(k, wing[3], wing[0], (v) => {
    const [a, b] = [wing[3], wing[0]],
      u = [(b[0] - a[0]) / v, (b[1] - a[1]) / v]
    lawnFront(k, v, foot, (x, out) => grade(a[0] + x * u[0] - out * u[1], a[1] + x * u[1] + out * u[0]))
    lawnRoofs(k, v)
  })
  // Lead flat under the slates, from the gutters to the rear wall
  const deck = wing.map(([x, y]): [number, number, number] => [x, parapet - 0.42, y])
  k.tri(deck[0], deck[1], deck[2], 'metal:#85888a')
  k.tri(deck[0], deck[2], deck[3], 'metal:#85888a')
  along(k, [-5.45, 2.29], [-0.08, 2.47], (v) => {
    sheet(
      k,
      [
        [0, base - 0.1],
        [v, base - 0.1],
        [v, 5.98],
        [0, parapet],
      ],
      0,
      white
    )
    k.box(v / 2, 5.98, -0.1, v, 0.05, 0.3, '#5c5f61', 0, 0, Math.atan2(5.98 - parapet, v))
    k.box(v / 2, base + 0.24, 0.01, v, 0.6, 0.04, 'matte:#2b2a28')
    k.rod(1.2, 5.6, 0.07, 1.2, base, 0.07, 0.036, black, 7)
  })
  along(k, [-0.08, 2.47], [0, 0], () => {
    const d = 2.48
    sheet(
      k,
      [
        [0, base],
        [d, base],
        [d, 4.2],
        [3.6, 4.6],
        [3.6, 5.75],
        [1.82, 6.66],
        [0.92, 6.0],
        [0, 6.0],
      ],
      0.001,
      white
    )
    paned(k, 1.18, 3.12, 0.94, 1.5, { cols: 3, rows: 4, sash: true })
    paned(k, 1.18, 0.62, 1.02, 1.66, { cols: 3, rows: 4, sash: true, drape: 'net' })
    k.box(1.18, 3.0, 0.03, 1.2, 0.1, 0.13, '#e3dfd3')
    k.box(d / 2, base + 0.22, 0.012, d, 0.46, 0.03, 'matte:#2b2a28')
    // Lead-dressed top of the wall.
    k.box(0.46, 6.02, -0.08, 0.98, 0.05, 0.26, '#5c5f61')
    k.box(1.37, 6.35, -0.08, 1.14, 0.05, 0.26, '#5c5f61', 0, 0, Math.atan2(0.66, 0.9))
    k.box(2.71, 6.22, -0.08, 2.0, 0.05, 0.26, '#5c5f61', 0, 0, -Math.atan2(0.91, 1.78))
  })
  // Short slated roof between the shaped gable and the wing behind it.
  tiled(
    k,
    [
      [-0.05, 5.75, -1.1],
      [-0.02, 6.62, 0.65],
      [-2.6, 6.62, 0.65],
      [-2.6, 5.75, -1.1],
    ],
    slate
  )
  tiled(
    k,
    [
      [-0.02, 6.62, 0.65],
      [-0.06, 5.96, 1.55],
      [-2.6, 5.96, 1.55],
      [-2.6, 6.62, 0.65],
    ],
    slate
  )
  chimney(k, {
    x: -1.35,
    z: 1.92,
    w: 0.62,
    d: 0.6,
    foot: 5.4,
    top: 7.75,
    pots: [1, 1],
    pot: '#a9553c',
    tall: 0.62,
    tint: gault,
  })
}

const model: BuildingDetail = {
  id: 'w137983078',
  name: '18 Magdalene Street',
  aliases: ['18A Magdalene Street'],
  view: [-138.6, -726, -143.4, -714.5, 5.2],
  mass(k, site) {
    front(k, site, 11, 0.15, (f) => {
      eighteen(f)
      setback(k, f, ['w3992970', 'w1447831383'], 0, f.w)
    })
    front(k, site, 6, -0.05, eighteenA)
    return true
  },
}
export default model
