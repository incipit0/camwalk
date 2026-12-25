import {
  along,
  black,
  both,
  chimney,
  door,
  downpipe,
  flat,
  gutter,
  hood,
  lead,
  leanTo,
  paned,
  pitched,
  plain,
  plinth,
  soffit,
  stock,
  underJetty,
  type Front,
  type Section,
} from './castleEndTimber'

// Cory House, 2 to 6 Northampton Street. Two jettied 16th-century houses and
// the early 18th-century infill between them share one treatment, although
// the survey splits them over two outlines.
// https://www.british-history.ac.uk/rchme/cambs/pp319-358 (monument 212)
// https://www.geograph.org.uk/photo/6539411 (16 July 2020, square to the front)
// https://cambridge2000.com/cambridge2000/html/2020/P51919032m.html (19 May 2020)
const cream = '#e6dcc0',
  shade = '#d9ceb2',
  brickwork = 'paintedStock:#e9dfc4',
  tile = 'slate:#d3b69c',
  frame = '#8f8778',
  setBack = -0.25,
  jetty = 2.34

function jettied(
  k: Front['k'],
  f: Front,
  x0: number,
  x1: number,
  eaves: number,
  gaps: [number, number][] = []
) {
  plain(k, x0, x1, jetty, eaves, 0, cream)
  plain(k, x0, x1, f.base, jetty, setBack, brickwork)
  k.box((x0 + x1) / 2, jetty + 0.05, 0.012, x1 - x0, 0.1, 0.05, '#d8cdb2')
  soffit(
    k,
    [
      [x0, 0],
      [x1, 0],
      [x1, setBack - 0.02],
      [x0, setBack - 0.02],
    ],
    jetty + 0.005,
    '#b8ad94'
  )
  plinth(k, f, x0, x1, setBack, 0.2, gaps)
  underJetty(k, f, [
    [x0, 0],
    [x1, 0],
    [x1, setBack],
    [x0, setBack],
  ])
  // Cheeks of the overhang, seen where the link steps back between the houses.
  along(k, [x0, setBack - 0.1], [x0, 0], (w) => plain(k, 0, w, jetty, eaves - 0.04, 0, cream))
  along(k, [x1, 0], [x1, setBack - 0.1], (w) => plain(k, 0, w, jetty, eaves - 0.04, 0, cream))
}

const x0 = 9,
  x1 = 15.3,
  x2 = 20.13

export function coryEast(f: Front) {
  const { k } = f
  jettied(k, f, x0, x1, 4.5)
  const roof: Section = [
    [0.2, 4.4],
    [-2.6, 7.5],
    [-4.6, 5.2],
  ]
  pitched(k, roof, { x0, x1, tint: tile, sag: 0.09 })
  gutter(k, x0 + 0.05, x1, 4.35, 0.24)
  paned(k, 10.8, 3.02, 1.14, 1.2, { lights: 2, cols: 2, rows: 3, frame, drape: 'sides' })
  paned(k, 13.65, 3.02, 1.24, 1.2, { lights: 2, cols: 2, rows: 3, frame, drape: 'net' })
  paned(k, 10.7, 0.72, 1.08, 1.22, { z: setBack, lights: 2, cols: 2, rows: 3, frame, drape: 'net' })
  paned(k, 13.5, 0.66, 1.92, 1.34, { z: setBack, lights: 2, cols: 3, rows: 3, frame, drape: 'net' })
  for (const [x, w] of [
    [11.1, 0.78],
    [13.75, 1.02],
  ])
    flat(k, roof, {
      x,
      w,
      sill: 5.12,
      head: 6,
      cheek: cream,
      tint: tile,
      cover: lead,
      fall: 0.16,
      paint: (z) =>
        paned(k, x, 5.12, w - 0.04, 0.86, {
          z,
          lights: w > 1 ? 2 : 1,
          cols: w > 1 ? 1 : 2,
          rows: 2,
          frame: cream,
        }),
    })
  // Rear wall over the yard of No. 1, and the low outshut beyond it.
  along(k, [x1, -4.1], [x1, -4.5], (w) => plain(k, 0, w, f.base, 5.3, 0, cream))
  along(k, [x1, -4.5], [x0, -4.5], (w) => plain(k, 0, w, f.base, 5.3, 0, cream))
}

export function coryLink(f: Front) {
  const { k } = f,
    z = -0.2,
    eaves = 4.76
  plain(k, x1, x2, jetty + 0.02, eaves, z, shade)
  plain(k, x1, x2, f.base, jetty + 0.02, z, 'paintedStock:#e2d9c1')
  k.box((x1 + x2) / 2, jetty + 0.03, z + 0.02, x2 - x1, 0.05, 0.05, frame)
  const roof: Section = [
    [-0.02, eaves - 0.12],
    [-0.98, 6.75],
    [-2.6, 8.2],
    [-4, 6.55],
    [-4.42, 5.3],
  ]
  // Brick shows in the gable over the lower east house and plaster on the
  // west side.
  pitched(k, roof, {
    x0: x1,
    x1: x2,
    tint: tile,
    sag: 0.04,
    left: { tint: stock, base: f.base },
    right: { tint: cream, base: f.base },
    flash: '#a9aba6',
  })
  gutter(k, x1, x2, 4.6, 0.03)
  downpipe(k, x1 + 0.03, 4.6, f.base, z + 0.01, 0.03)
  paned(k, 17.3, 2.92, 1.24, 1.54, { z, cols: 4, rows: 4, sash: true, frame, drape: 'sides' })
  paned(k, 19.2, 3.62, 0.56, 0.84, { z, cols: 2, rows: 3, frame, drape: 'net' })
  paned(k, 16.45, 0.72, 1.28, 1.52, { z, cols: 4, rows: 4, sash: true, frame, drape: 'net' })
  const x = 18.7,
    foot = f.grade(x, z)
  door(k, x, foot, 0.94, 2.0, '#8a8272', { z, kind: 'half', set: -0.01, knob: -1 })
  for (const s of both) {
    k.box(x + s * 0.68, (foot + 2.12) / 2, z + 0.06, 0.24, 2.12 - foot, 0.13, frame)
    k.box(x + s * 0.68, 1.92, z + 0.1, 0.29, 0.06, 0.18, frame)
  }
  k.box(x, 2.2, z + 0.07, 1.6, 0.27, 0.14, frame)
  k.sign(x, 2.2, z + 0.146, 1.05, 0.17, 'Cory House', 'transparent', '#e8e2d2', 0, {
    smallCaps: true,
    height: 0.92,
    weight: 500,
    border: false,
  })
  hood(k, x, 2.4, 1.78, 0.36, frame, z)
  flat(k, roof, {
    x: 17.15,
    w: 1.24,
    sill: 5.44,
    head: 6.62,
    cheek: cream,
    tint: tile,
    cover: tile,
    fall: 0.2,
    paint: (v) =>
      paned(k, 17.15, 5.44, 1.2, 1.16, { z: v, lights: 2, cols: 2, rows: 3, frame: cream, drape: 'net' }),
  })
  flat(k, roof, {
    x: 18.75,
    w: 0.5,
    sill: 5.86,
    head: 6.6,
    cheek: cream,
    tint: tile,
    cover: tile,
    fall: 0.2,
    paint: (v) => paned(k, 18.75, 5.86, 0.46, 0.72, { z: v, cols: 1, rows: 2, frame: cream }),
  })
  // The tall shared stack stands almost on the street line.
  chimney(k, {
    x: 14.92,
    z: -0.86,
    w: 0.76,
    d: 1.2,
    foot: 4.1,
    top: 9.55,
    pots: [1, 2],
    pot: '#c39a6d',
    tall: 1.15,
  })
  k.box(14.92, 4.86, -0.22, 0.9, 0.05, 0.14, lead, 0.5)
  k.box(14.92, 9.05, -0.86, 0.84, 0.07, 1.28, stock)
  along(k, [x2, -4.27], [x1, -4.27], (w) => plain(k, 0, w, f.base, 5.45, 0, cream))
  leanTo(
    k,
    [
      [13.05, -4.3],
      [18.3, -4.25],
      [18.36, -5.82],
      [13.05, -6.08],
    ],
    3.9,
    3,
    f.base,
    stock,
    tile
  )
}

// The west house stands on its own outline beside the open service way.
export function coryWest(f: Front) {
  const { k, w } = f,
    eaves = 4.38,
    deep = 5.63
  jettied(k, f, 0, w, eaves)
  const roof: Section = [
    [0.2, eaves - 0.1],
    [-0.78, 6.4],
    [-2.8, 7.72],
    [-4.8, 6.3],
    [-5.74, 4.4],
  ]
  pitched(k, roof, {
    x0: 0,
    x1: w,
    tint: tile,
    sag: 0.07,
    right: { tint: cream, base: f.base },
    flash: '#a39d92',
  })
  gutter(k, 0, w, eaves - 0.15, 0.24)
  // The rainwater pipe crosses the plaster and drops down the brick below.
  downpipe(k, 7.55, eaves - 0.16, jetty + 0.1, 0.01, 0.24)
  k.rod(7.55, jetty + 0.12, 0.08, 7.05, jetty - 0.3, setBack + 0.08, 0.036, black, 7)
  k.rod(7.05, jetty - 0.28, setBack + 0.08, 7.05, f.base, setBack + 0.08, 0.036, black, 7)
  paned(k, 1.95, 2.82, 0.98, 1.4, { cols: 4, rows: 4, sash: true, frame, drape: 0.25 })
  paned(k, 5.3, 2.82, 0.92, 1.4, { cols: 4, rows: 4, sash: true, frame, drape: 0.4 })
  const z = setBack
  paned(k, 0.9, 0.62, 0.8, 1.28, { z, lights: 2, cols: 1, rows: 4, frame, drape: 'net' })
  paned(k, 2.1, 0.62, 0.8, 1.28, { z, cols: 3, rows: 4, sash: true, frame, drape: 'net' })
  paned(k, 4.55, 0.7, 0.96, 1.2, { z, cols: 4, rows: 4, sash: true, frame, drape: 'net' })
  for (const [x, y] of [
    [1.5, 1.26],
    [2.74, 1.26],
    [3.82, 1.3],
    [5.28, 1.3],
  ]) {
    k.box(x, y, z + 0.045, 0.4, 1.24, 0.04, '#a49b88')
    for (const s of both) {
      k.box(x, y + s * 0.3, z + 0.067, 0.29, 0.5, 0.008, '#8b8372')
      for (let i = -4; i <= 4; i++) k.box(x, y + s * 0.3 + i * 0.052, z + 0.072, 0.29, 0.02, 0.012, '#a49b88')
    }
  }
  for (const [x, dw] of [
    [2.05, 1.18],
    [5.45, 1.06],
  ])
    flat(k, roof, {
      x,
      w: dw,
      sill: 4.98,
      head: 6.1,
      cheek: cream,
      tint: tile,
      cover: tile,
      fall: 0.26,
      paint: (v) => {
        paned(k, x, 5.26, dw - 0.06, 0.82, { z: v, lights: 2, cols: 2, rows: 3, frame: cream, drape: 'net' })
      },
    })
  // Finished west gable with two small lights high over the service way.
  along(k, [w, 0], [w, -deep], () => {
    plinthLine(f, deep)
    paned(k, 3.3, 3.3, 0.5, 0.62, { cols: 2, rows: 2, frame })
    paned(k, 2.7, 5.3, 0.44, 0.52, { cols: 2, rows: 2, frame })
    k.rod(1.9, 5.2, 0.06, 1.9, f.base, 0.06, 0.036, black, 7)
  })
  along(k, [0, -deep], [0, -4.1], (v) => plain(k, 0, v, f.base, 4.5, 0, cream))
  along(k, [w, -deep], [0, -deep], (v) => {
    plain(k, 0, v, f.base, 4.6, 0, cream)
    paned(k, 2, 3, 0.95, 1.15, { lights: 2, cols: 1, rows: 3, frame })
    paned(k, 5.9, 3, 0.95, 1.15, { lights: 2, cols: 1, rows: 3, frame })
    paned(k, 2, 0.95, 1.05, 1.15, { lights: 2, cols: 1, rows: 3, frame })
    door(k, 4.1, f.grade(v - 4.1, -deep - 0.2), 0.84, 2.02, '#6d6a5c', { kind: 'plank' })
  })
  // The survey of 1959 records a large projecting stack at the back.
  chimney(k, { x: 5.6, z: -deep - 0.2, w: 1.5, d: 0.7, foot: f.base, top: 8.9, pots: [2, 1] })
}
function plinthLine(f: Front, w: number) {
  f.k.box(w / 2, f.base + 0.16, 0.012, w, 0.55, 0.03, 'matte:#2b2a28')
}
