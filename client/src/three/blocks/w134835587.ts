import { mix } from './botolphMasonry'
import type { Kit } from '../kit'
import { gableWall, casement, leaf, lunette, plate, ring, type Part } from '../regional/mawsonJoinery'
import { plain, range } from '../regional/mawsonTerraces'
import { opening, panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Abubakr Siddiq Islamic Centre, 1A Mawson Road. A chapel in the 1901 and
// 1913 directories. The painted brick gable, narrow lights, great round
// hood and nameplate follow the centre's own frontal photograph of
// 16 August 2018, with the 2022 surface for the roofs. Openings on the
// alley and the rear are plain estimates.
// https://www.cambridgemosque.com/
const cream = 'paintedStock:#f2e2bf',
  smooth = '#eedcb8',
  brick = 'stock:#cdbfa6',
  frame = '#f0f0ec',
  green = '#1f5a3c',
  timber = '#5e3a22'
const eaves = 3.9,
  rise = 3,
  mainDoor = 1.36

// Obscured glass in white plastic frames.
const pane = { paint: frame, depth: 0.12, glass: 'glass:#6f8f92' }

// Varnished leaf with an arched panel round a leaded oval.
function varnished(k: Kit, x: number, y: number, z: number, w: number, h: number) {
  k.box(x, y + h / 2, z, w, h, 0.05, timber)
  const l = w * 0.36
  const crown = (r: number, top: number): [number, number][] => [
    [x - r, y + 0.86],
    [x + r, y + 0.86],
    [x + r, top - 0.14],
    [x + r * 0.55, top - 0.03],
    [x, top],
    [x - r * 0.55, top - 0.03],
    [x - r, top - 0.14],
  ]
  plate(k, crown(l, y + h - 0.13), z + 0.02, z + 0.034, '#3d2415')
  plate(k, crown(l - 0.035, y + h - 0.17), z + 0.03, z + 0.043, '#70462a')
  k.box(x, y + 0.45, z + 0.028, 2 * l, 0.56, 0.02, '#3d2415')
  k.box(x, y + 0.45, z + 0.034, 2 * l - 0.07, 0.49, 0.022, '#70462a')
  k.cyl(x, y + 1.37, z + 0.045, 0.16, 0.16, 0.014, '#4a2d1a', 18, Math.PI / 2)
  k.ball(x, y + 1.37, z + 0.043, 0.15, 0.36, 0.022, '#4a2d1a')
  k.ball(x, y + 1.37, z + 0.047, 0.118, 0.32, 0.024, 'glass:#93a7a3')
}

function doorway(x: number, w: number, top: number, floor: number, base: number, leaves: number): Part {
  // The main doors stand under a blind half round, covered by the hood.
  return {
    hole: opening(x, w, base, leaves > 1 ? top + w / 2 : top, 0.16),
    draw(k) {
      const step = floor + 0.05,
        head = leaves > 1 ? 0.2 : 0.07
      k.box(x, top - head / 2, -0.1, w, head, 0.1, '#70462a')
      for (const s of [-1, 1])
        k.box(x + s * (w / 2 - 0.03), (top + step) / 2, -0.1, 0.06, top - step, 0.1, '#4f311d')
      const span = (w - 0.12) / leaves
      for (let i = 0; i < leaves; i++)
        varnished(k, x + (i - (leaves - 1) / 2) * span, step, -0.12, span - 0.012, top - head - step)
      for (const s of leaves > 1 ? [-1, 1] : [1])
        k.box(x + s * (leaves > 1 ? 0.07 : -0.32), step + 1.02, -0.07, 0.035, 0.2, 0.05, 'metal:#c9b27a')
      k.box(x, (step + base) / 2, -0.02, w + 0.06, step - base, 0.24, 'stone:#a9a094')
    },
  }
}

// A narrow light with a plaster roll above and a deep sill. The sills run
// just under the line of the shoulders.
const gableSill = 3.74
function light(x: number, w: number, h: number, round = false): Part {
  const part = casement(x, gableSill, w, h, 1, 0.48, { ...pane, sill: smooth })
  return {
    hole: part.hole,
    draw(k) {
      part.draw(k)
      const top = gableSill + h
      if (round) {
        // A blind half round over the middle light, with a hood on stops.
        const y = top + 0.12
        k.box(x, top + 0.06, 0.006, w, 0.12, 0.012, smooth)
        lunette(k, x, y, w / 2, 0.012, smooth)
        ring(k, x, y, w / 2, w / 2 + 0.075, 0, 0.06, smooth)
        for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.05), y - 0.025, 0.03, 0.12, 0.05, 0.07, smooth)
      } else k.box(x, top + 0.045, 0.012, w + 0.1, 0.09, 0.07, smooth)
    },
  }
}

// Angular green squares at either end of the nameplate. An abstract
// labyrinth, with no attempt to reproduce the lettering.
function square(k: Kit, x: number, y: number, z: number) {
  const bar = (u: number, v: number, w: number, h: number) => panel(k, x + u, y + v, z, w, h, green)
  for (const s of [-1, 1]) {
    bar(0, s * 0.17, 0.165, 0.014)
    bar(s * 0.076, 0, 0.014, 0.34)
    bar(s * 0.026, s * 0.03, 0.013, 0.2)
  }
  for (const [u, v, w] of [
    [-0.02, 0.137, 0.09],
    [0.024, 0.104, 0.08],
    [-0.026, 0.066, 0.05],
    [0.01, 0.03, 0.07],
    [-0.01, -0.012, 0.09],
    [0.03, -0.05, 0.05],
    [-0.022, -0.088, 0.08],
    [0.02, -0.128, 0.09],
  ])
    bar(u, v, w, 0.013)
}

function nameplate(k: Kit) {
  const y = 3.27,
    z = 0.075
  k.box(0, y, 0.035, 2.96, 0.55, 0.06, '#e9edec')
  for (const s of [-1, 1]) {
    k.box(0, y + s * 0.262, 0.045, 2.98, 0.028, 0.064, 'metal:#c3c7c8')
    k.box(s * 1.475, y, 0.045, 0.028, 0.55, 0.064, 'metal:#c3c7c8')
    square(k, s * 1.33, y + 0.03, z)
  }
  const style = { font: '"Barlow Condensed","Arial Narrow",Arial,sans-serif', border: false }
  k.sign(0, y + 0.165, z, 1.72, 0.17, 'CAMBRIDGE MASJID', 'transparent', green, 0, {
    ...style,
    weight: 700,
    height: 0.86,
    tracking: 0.16,
    pixelsPerMetre: 460,
  })
  k.sign(0, y + 0.035, z, 1.72, 0.09, 'ABUBAKR SIDDIQ ISLAMIC CENTRE', 'transparent', '#22322b', 0, {
    ...style,
    weight: 600,
    height: 0.84,
    tracking: 0.2,
    pixelsPerMetre: 560,
  })
  k.sign(0, y - 0.09, z, 1.1, 0.14, 'مركز ابوبكر الصديق الاسلامي', 'transparent', '#22322b', 0, {
    font: '"Noto Naskh Arabic","Times New Roman",serif',
    border: false,
    weight: 500,
    height: 0.66,
    pixelsPerMetre: 560,
  })
  k.sign(-1.21, y - 0.215, z, 0.5, 0.07, '1A, MAWSON ROAD', 'transparent', '#22322b', 0, {
    ...style,
    weight: 600,
    height: 0.78,
    tracking: 0.08,
    pixelsPerMetre: 560,
  })
  k.sign(0, y - 0.2, z, 0.8, 0.06, 'WWW.CAMBRIDGEMOSQUE.COM', 'transparent', '#22322b', 0, {
    ...style,
    weight: 500,
    height: 0.82,
    tracking: 0.06,
    pixelsPerMetre: 620,
  })
}

// The verge has a flat band over a row of small painted blocks. Both
// ends turn into three-step corbels above the shoulders.
function verge(k: Kit, w: number) {
  const half = w / 2,
    long = Math.hypot(half, rise),
    angle = Math.atan2(rise, half)
  for (const s of [-1, 1]) {
    const along = (d: number, drop: number): [number, number] => [
      s * (d * Math.cos(angle) - drop * Math.sin(angle)),
      eaves + rise - d * Math.sin(angle) - drop * Math.cos(angle),
    ]
    for (const [drop, deep, z, thick] of [
      [-0.03, 0.09, 0.06, 0.34],
      [0.075, 0.13, 0.035, 0.1],
      [0.15, 0.03, 0.05, 0.12],
    ]) {
      const [x, y] = along((long + 0.1) / 2, drop)
      k.box(x, y, z, long + 0.14, deep, thick, smooth, 0, 0, -s * angle)
    }
    for (let i = 1; i < 18; i++) {
      const [x, y] = along(0.1 + (i * (long - 0.42)) / 17.5, 0.205)
      k.box(x, y, 0.022, 0.1, 0.09, 0.075, smooth, 0, 0, -s * angle)
    }
    const x = s * (half - 0.16)
    k.box(x, eaves - 0.06, 0.05, 0.34, 0.14, 0.13, smooth)
    k.box(x, eaves - 0.16, 0.035, 0.34, 0.06, 0.09, smooth)
    for (const u of [-0.12, 0, 0.12]) k.box(x + u, eaves - 0.225, 0.025, 0.09, 0.08, 0.07, smooth)
  }
  k.box(0, eaves + rise + 0.05, 0.05, 0.2, 0.12, 0.36, smooth)
}

// Bead, plain field and outer roll of the round hood, on small stops.
const spring = 2.04
function hood(k: Kit) {
  const y = spring
  panel(k, 0, y + 0.34, -0.1, mainDoor, 0.7, '#d9c6a2', 0.95, 0.8)
  ring(k, 0, y, 0.66, 0.735, -0.1, 0.085, smooth)
  ring(k, 0, y, 0.73, 0.87, 0, 0.03, cream)
  ring(k, 0, y, 0.86, 0.975, 0.02, 0.17, smooth)
  for (const s of [-1, 1]) {
    k.box(s * 0.925, y - 0.03, 0.06, 0.2, 0.09, 0.16, smooth)
    k.box(s * 0.925, y - 0.1, 0.035, 0.14, 0.07, 0.1, smooth)
  }
}

export default {
  id: 'w134835587',
  name: 'Abubakr Siddiq Islamic Centre',
  aliases: ['Cambridge Masjid', 'Abu Bakr Mosque', 'Mawson Road Mosque'],
  view: [1260.1, 416.4, 1262.6, 418.8, 2.5],
  mass(k, site) {
    const [ne, nw, sw, se] = [site.points[1], site.points[2], site.points[3], site.points[0]]
    const split = 0.37,
      r = mix(nw, ne, split),
      l = mix(sw, se, split)
    range(k, site, {
      plan: [nw, sw, l, r],
      eaves,
      rise,
      ridge: 'across',
      wall: brick,
      verge: smooth,
      ridgeTile: '#7b6a60',
      attic: 'front',
      front(w, base, h, grade) {
        gableWall(
          k,
          w,
          base,
          h,
          rise,
          cream,
          [
            light(-0.8, 0.44, 1.33),
            light(0, 0.47, 1.6, true),
            light(0.84, 0.44, 1.33),
            ...[-1, 1].map((s) => casement(s * 1.83, 2.52, 0.66, 0.92, 1, 0, { ...pane, sill: smooth })),
            casement(-1.86, 1.02, 0.7, 0.98, 1, 0.68, { ...pane, sill: smooth }),
            doorway(0, mainDoor, spring, grade(0), base, 2),
            doorway(2.3, 0.9, 1.94, grade(2.3), base, 1),
          ],
          smooth
        )
        for (const s of [-1, 1]) k.box(s * 1.83, 3.49, 0.012, 0.8, 0.08, 0.07, smooth)
        hood(k)
        nameplate(k)
        verge(k, w)
        // Noticeboards beside the doors, left without a dated notice.
        for (const s of [-1, 1]) {
          k.box(s * 1.09, 1.2, 0.03, 0.64, 0.8, 0.05, 'metal:#b9bdbd')
          k.box(s * 1.09, 1.2, 0.045, 0.57, 0.73, 0.035, '#e6e8e4')
          k.box(s * 1.09, 1.51, 0.05, 0.5, 0.055, 0.03, green)
          k.box(s * 2.36, 2.46, 0.07, 0.2, 0.045, 0.14, '#d5d6d2')
        }
        // Air bricks beside the gable lights and over the left board.
        for (const [x, y, tint] of [
          [-1.4, 4.74, '#d9ccad'],
          [-1.4, 4.43, '#d9ccad'],
          [-1.07, 1.78, '#8d7f69'],
        ] as const) {
          k.box(x, y, 0.012, 0.15, 0.14, 0.04, tint)
          for (const d of [-0.035, 0.01]) k.box(x, y + d, 0.034, 0.12, 0.012, 0.004, '#5f5749')
        }
        k.cyl(w / 2 - 0.07, (h + base) / 2 - 0.1, 0.09, 0.048, 0.048, h - base - 0.2, '#2b2c2e', 8)
        k.box(w / 2 - 0.08, h - 0.12, 0.12, 0.2, 0.2, 0.18, '#2b2c2e')
      },
      left: plain(k, brick, (_g, _b, w) =>
        [-0.28, 0.02, 0.32].map((t) =>
          casement(w * t, 2.05, 0.9, 1.1, 2, 0, { paint: frame, sill: 'stone:#b9ad98' })
        )
      ),
      back: plain(k, brick),
    })
    // The prayer hall behind is lower, under a shallow roof.
    range(k, site, {
      plan: [r, l, se, ne],
      eaves: 3.05,
      rise: 0.62,
      ridge: 'across',
      wall: brick,
      front: false,
      left: plain(k, brick, (_g, _b, w) =>
        [-0.34, -0.12, 0.1, 0.32].map((t) =>
          casement(w * t, 1.55, 1.3, 0.95, 2, 0, { paint: frame, sill: 'stone:#b9ad98' })
        )
      ),
      back: plain(k, brick, (grade, base) => [
        {
          hole: opening(1.2, 0.95, base, 2.05, 0.12),
          draw(k) {
            leaf(k, 1.2, grade(1.2) + 0.05, -0.1, 0.93, 1.98 - grade(1.2), '#5d3a2c')
          },
        },
        casement(-1, 1.05, 1.1, 1.05, 2, 0, { paint: frame, sill: 'stone:#b9ad98' }),
      ]),
    })
    return true
  },
} satisfies BuildingDetail
