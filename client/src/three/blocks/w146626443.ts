import { board, boarding, bronze, glazing, newBrick, white, zinc } from '../regional/kettlesYard'
import { yardGround } from '../regional/kettlesGround'
import { surveyFrame, type Plan, type Wall } from '../regional/surveyFrame'
import type { Kit } from '../kit'
import { masonry, opening, sheet } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Kettle’s Yard galleries. Leslie Martin and David Owers built the blank
// brick wall and the black boarded gallery beside the green in 1969–70.
// Jamie Fobert’s bronze entrance of 2018 opens off the yard to the north.
// https://jamiefobertarchitects.com/work/kettles-yard/
// https://cambridge2000.com/cambridge2000/html/2006/P70314526e.html (3 July 2006)
// https://www.geograph.org.uk/photo/5224701 (18 June 2016)
// https://www.geograph.org.uk/photo/5679728 (14 February 2018)
// https://www.geograph.org.uk/photo/4828895 (16 February 2016)
const brick = 'stock:#cbc3ae',
  lining = '#a89d86',
  coping = '#6d706f',
  deck = '#6f7270'
const wallTop = 3.3,
  strip = 3.86,
  top = 6.6,
  boxEast = 7.6
const low = 3.25,
  middle = 4.25,
  north = 5.1

const flat = (k: Kit, points: Plan[], y: number) => {
  for (let i = 2; i < points.length; i++) {
    const [a, b, c] = [points[0], points[i - 1], points[i]].map(([u, d]): [number, number, number] => [
      u,
      y,
      -d,
    ])
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    if (up > 0) k.tri(a, b, c, deck)
    else k.tri(a, c, b, deck)
  }
}
const cap = (k: Kit, w: number, y: number, tint = coping) =>
  k.box(0, y + 0.02, -0.12, w + 0.04, 0.08, 0.34, tint)

function greenFront(k: Kit, put: Wall) {
  put([0, 0], [18, 0], (w, base) => {
    masonry(k, w, base, wallTop, brick, [], lining)
    k.sign(7.2, 1.95, 0.05, 1.16, 0.2, 'KETTLE’S YARD', '#4b5153', '#f1f0ea', 0, {
      font: 'Arial,Helvetica,sans-serif',
      weight: 600,
      height: 0.66,
      tracking: 0.05,
    })
    k.box(7.2, 1.95, 0.02, 1.22, 0.25, 0.05, '#3c4142')
    k.box(8.05, 0.55, 0.05, 0.58, 0.95, 0.09, '#232627')
    k.box(8.05, 0.55, 0.1, 0.46, 0.82, 0.01, 'glass:#59636a')
    // Leaning glass between the top of the wall and the boarded gallery.
    sheet(
      k,
      [-w / 2 - 1.4, wallTop + 0.04, 0.02],
      [w / 2, wallTop + 0.04, 0.02],
      [w / 2, strip, -1.12],
      [-w / 2 - 1.4, strip, -1.12],
      'glass:#6d7d86'
    )
    const run = Math.hypot(1.14, strip - wallTop),
      pitch = Math.atan2(strip - wallTop, 1.14)
    for (let x = -w / 2; x <= w / 2 + 0.01; x += w / 15)
      k.box(x, (wallTop + strip) / 2 + 0.05, -0.55, 0.05, 0.05, run, zinc, pitch)
    k.box(0, wallTop + 0.03, 0.02, w + 0.06, 0.1, 0.2, zinc)
    // The gallery itself, with two narrow lights in nineteen rows of boards.
    k.at(0.75, 0, -1.13, 0, () => {
      const span = w - 1.9
      boarding(k, span, strip - 0.05, top, 0.22)
      for (const [x, y, h] of [
        [-3.4, 5.1, 1.05],
        [6.2, 5.35, 1.45],
      ]) {
        k.box(x, y, -0.06, 0.42, h, 0.16, '#5d6163')
        k.box(x, y, 0.025, 0.31, h - 0.1, 0.02, 'glass:#7a858c')
      }
      k.box(0, top + 0.03, -0.26, span + 0.1, 0.07, 0.34, zinc)
    })
    // A glass bay fills the gap beside the tiled cottage.
    k.at(-w / 2 - 0.1, 0, -1.2, 0, () => {
      const h = top - strip - 0.14
      k.box(0, strip + h / 2, 0, 3.6, h, 0.03, 'glass:#6d7d86')
      for (let i = 0; i <= 5; i++) k.box(-1.8 + i * 0.72, strip + h / 2, 0.02, 0.05, h, 0.07, zinc)
      k.box(0, top - 0.06, -0.1, 3.7, 0.12, 0.34, zinc)
    })
  })
}

function gallery(k: Kit, put: Wall) {
  put([18, 0], [17.78, 18.39], (w, base) => {
    masonry(k, w, base, wallTop, brick, [], lining)
    cap(k, w, wallTop)
  })
  // Boarded end above the museum extension, and the long face over the
  // entrance. One small light looks down into the visitor yard.
  put([17.72, 1.3], [17.72, boxEast], (w) => boarding(k, w, wallTop, top), 3)
  put(
    [17.72, boxEast],
    [-3.8, boxEast],
    (w) => {
      boarding(k, w, low - 0.1, top)
      const x = w / 2 - 2.6
      k.box(x, 5.15, 0.02, 0.42, 0.95, 0.08, '#5d6163')
      k.box(x, 5.15, 0.065, 0.31, 0.84, 0.01, 'glass:#7a858c')
      k.box(0, top + 0.03, -0.1, w + 0.1, 0.07, 0.34, zinc)
    },
    3
  )
  flat(
    k,
    [
      [-3.8, 1.35],
      [17.72, 1.35],
      [17.72, boxEast],
      [-3.8, boxEast],
    ],
    top - 0.02
  )
  // Wedge rooflights stand on both flat roofs.
  for (const [u, d, y] of [
    [14.6, 4.4, top],
    [6, 4.4, top],
    [5.5, 11, middle],
    [12.5, 11, middle],
  ]) {
    k.box(u, y + 0.13, -d, 2.7, 0.3, 1.9, zinc)
    k.box(u, y + 0.42, -d, 2.6, 0.03, 2, 'glass:#8c9ca2', 0.28)
    k.box(u, y + 0.35, -d - 0.94, 2.7, 0.6, 0.06, zinc)
  }
  // The roof beside the old cottage meets its tiles a little lower.
  const side = 5.85
  flat(
    k,
    [
      [-3.06, -0.59],
      [-3.8, 1.35],
      [-3.8, 5.83],
      [-7.44, 5.77],
    ],
    side
  )
  flat(
    k,
    [
      [-3.06, -0.59],
      [0, 0],
      [0, 1.35],
      [-3.8, 1.35],
    ],
    low + 0.2
  )
  put([-3.8, boxEast], [-3.8, 1.3], (w) => boarding(k, w, low, top), 3)
  put([-3.8, 1.38], [0.9, 1.38], (w) => boarding(k, w, low, top), 3)
  put([-3.06, -0.59], [-3.8, 1.38], (w) => boarding(k, w, low, side), 3)
  put([-3.78, 5.83], [-7.44, 5.77], (w, base) => {
    const o = opening(0.7, 0.52, 0.9, 1.95, 0.16)
    masonry(k, w, base, low, brick, [o], lining)
    k.box(o.x, 1.42, -0.13, 0.5, 1.03, 0.03, 'glass:#596369')
    for (const s of [-1, 1]) k.box(o.x + s * 0.23, 1.42, -0.1, 0.05, 1.05, 0.07, bronze)
    boarding(k, w, low - 0.04, side)
    k.box(0, side + 0.03, -0.1, w + 0.05, 0.07, 0.3, zinc)
    k.cyl(1.55, 1.7, 0.09, 0.05, 0.05, 3.4, '#2a2b2c', 8)
  })
}

function backRooms(k: Kit, put: Wall) {
  // Gallery roofs in steps between the green and the Castle Street wing.
  put([1.8, 14.4], [1.8, boxEast], (w) => boarding(k, w, low - 0.1, middle), 3)
  flat(
    k,
    [
      [1.8, boxEast],
      [17.85, boxEast],
      [17.8, 15],
      [1.8, 15],
    ],
    middle
  )
  put([-2.05, 15], [17.8, 15], (w) => boarding(k, w, low - 0.1, north), 3)
  put([17.78, 15], [17.3, 24.63], (w, base) => {
    masonry(k, w, base, north, brick, [], lining)
    cap(k, w, north)
  })
  put([17.3, 24.63], [-2.22, 21.32], (w, base) => {
    masonry(k, w, base, north, brick, [], lining)
    cap(k, w, north)
  })
  put([-2.22, 21.32], [-2.01, 16.82], (w, base) => {
    masonry(k, w, base, low, newBrick, [], lining)
    boarding(k, w, low - 0.05, north)
    cap(k, w, north, zinc)
  })
  put(
    [-2.03, 16.82],
    [-2.05, 15],
    (w) => {
      boarding(k, w, low - 0.05, north)
      cap(k, w, north, zinc)
    },
    3
  )
  flat(
    k,
    [
      [-2.05, 15],
      [17.8, 15],
      [17.3, 24.6],
      [-2.2, 21.3],
    ],
    north
  )
}

function entrance(k: Kit, put: Wall, ground: (u: number, d: number) => number) {
  // One level fascia runs over the angled panes. The boards above it are
  // the same black as the older gallery.
  const head = 2.72,
    floor = ground(-5, 12) + 0.03
  const face = (from: Plan, to: Plan, cuts: number[], words = false) =>
    put(from, to, (w, base) => {
      k.box(0, (base + floor) / 2, -0.1, w, floor - base, 0.3, '#8b7a69')
      glazing(k, w, floor, head, cuts, 0.9, '#6d6a62')
      k.box(0, (head + low) / 2, 0.06, w + 0.12, low - head, 0.34, board)
      k.box(0, low + 0.03, 0.02, w + 0.2, 0.06, 0.5, zinc)
      if (words) {
        const line = (y: number, w: number, h: number, text: string) =>
          k.sign(-0.42, y, -0.128, w, h, text, 'transparent', '#f4f3ee', 0, {
            font: 'Arial,Helvetica,sans-serif',
            weight: 500,
            height: 0.8,
            border: false,
          })
        line(1.72, 0.62, 0.1, 'Welcome to')
        line(1.56, 0.94, 0.14, 'KETTLE’S YARD')
      }
    })
  face([-2.01, 16.82], [-6.22, 16.66], [-0.7, 0.7])
  face([-6.22, 16.66], [-7.1, 14.12], [0.35], true)
  face([-7.1, 14.12], [-3.91, 14.37], [0])
  face([-3.91, 14.37], [-3.78, 5.83], [-2.5, -0.7, 1.1, 2.8])
  // White vinyl spiral on one pane of the long front.
  put([-3.91, 14.37], [-3.78, 5.83], () => {
    for (let i = 0; i < 26; i++) {
      const a = i * 0.72,
        r = 0.05 + i * 0.0085
      k.box(0.2 + r * Math.cos(a), 1.5 + r * Math.sin(a), -0.128, 0.035, 0.035, 0.004, white)
    }
  })
  flat(
    k,
    [
      [-2.03, 16.8],
      [-6.2, 16.6],
      [-7.05, 14.15],
      [-3.9, 14.37],
      [-3.78, boxEast],
      [1.8, boxEast],
      [1.8, 15],
      [-2.05, 15],
    ],
    low
  )
}

// The low link in front of the cottage was the way in until 2016.
function oldEntrance(k: Kit, put: Wall) {
  const h = 2.95
  put([-2.01, -4.92], [0, 0], (w, base) => {
    masonry(k, w, base, h, brick, [], lining)
    cap(k, w, h)
  })
  put([-4.47, -4.1], [-2.01, -4.92], (w, base) => {
    const low = Math.max(base + 0.18, 0.12)
    k.box(0, (base + low) / 2, -0.1, w, low - base, 0.3, brick)
    glazing(k, w, low, h - 0.12, [-0.35, 0.55], 0.8, '#5c5a54')
    k.box(0, h - 0.06, 0.1, w + 0.2, 0.12, 0.6, zinc)
  })
  put([-5.32, -2.32], [-4.47, -4.1], (w, base) => {
    k.box(0, (base + 0.3) / 2, -0.1, w, 0.3 - base, 0.3, brick)
    glazing(k, w, 0.3, h - 0.12, [0], 0.6, '#5c5a54')
  })
  put([-3.06, -0.59], [-5.32, -2.32], (w, base) => masonry(k, w, base, h, brick, [], lining))
  flat(
    k,
    [
      [-2.01, -4.92],
      [0, 0],
      [-3.06, -0.59],
      [-5.32, -2.32],
      [-4.47, -4.1],
    ],
    h - 0.02
  )
}

const model: BuildingDetail = {
  id: 'w146626443',
  name: 'Kettle’s Yard galleries',
  partOf: 'w146626435',
  view: [-216.2, -776.3, -218.6, -771.4, 1.9],
  wall: brick,
  roofRise: 0,
  mass(k, site) {
    surveyFrame(k, site, 1, (put, ground) => {
      greenFront(k, put)
      gallery(k, put)
      backRooms(k, put)
      entrance(k, put, ground)
      oldEntrance(k, put)
    })
    if (k.scope !== 'building') yardGround(k)
    return true
  },
}
export default model
