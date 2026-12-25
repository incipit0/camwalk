import { houseGarden } from '../regional/kettlesGround'
import { ridgeTile, smallPanes, tile, white } from '../regional/kettlesYard'
import { slope, surveyFrame, type Wall } from '../regional/surveyFrame'
import type { Kit } from '../kit'
import { chimneyPot, masonry, opening } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Kettle’s Yard House, the home of Jim and Helen Ede. OpenStreetMap calls it
// “Kettle’s Yard Gallery”. Cottages of the late 18th or early 19th century
// were joined and given their bows and round corner in 1957.
// https://historicengland.org.uk/listing/the-list/list-entry/1126115
// https://cambridge2000.com/cambridge2000/html/0002/P2260173.html (26 February 2000)
// https://www.geograph.org.uk/photo/6308667 (29 October 2019)
// https://www.geograph.org.uk/photo/2199602 (north side, 17 December 2010)
const brick = 'stock:#cfc3a6',
  newer = 'stock:#dcbf9c',
  lining = '#a89d86',
  gutter = '#2c2a28',
  leadRoof = 'metal:#8d9498'
const eaves = 4.7,
  kink = 6.68,
  ridge = 7.75
// Plan from the churchyard front. The link to the old cottage is u 0–2.4.
const east = 2.4,
  west = 13.22,
  front = 5.3,
  inset = 0.92,
  axis = front / 2
const sides = [-1, 1]

function sashBars(k: Kit, x: number, sill: number, w: number, h: number) {
  smallPanes(k, x, sill + h / 2, -0.09, w, h, 1, 3, 4)
  k.box(x, sill + h / 2, -0.03, w - 0.06, 0.06, 0.06, white)
  k.box(x, sill - 0.04, 0.02, w + 0.16, 0.08, 0.26, white)
}

// A shallow bow of five white casements under a lead cap.
function bow(k: Kit, x: number, base: number) {
  const chord = 2.74,
    sag = 0.62,
    R = (chord * chord) / (8 * sag) + sag / 2,
    half = Math.asin(chord / 2 / R),
    n = 5
  const low = 0.95,
    high = 2.62
  const rim = (i: number, r: number): [number, number] => {
    const a = -half + (2 * half * i) / n
    return [x + r * Math.sin(a), sag - R + r * Math.cos(a)]
  }
  for (let i = 0; i < n; i++) {
    const a = -half + (2 * half * (i + 0.5)) / n,
      r = R * Math.cos(half / n),
      w = 2 * R * Math.sin(half / n)
    k.at(x + r * Math.sin(a), 0, sag - R + r * Math.cos(a), a, () => {
      k.box(0, (base + low) / 2, -0.09, w + 0.02, low - base, 0.18, brick)
      k.box(0, low + 0.03, -0.02, w + 0.05, 0.08, 0.26, white)
      smallPanes(k, 0, (low + 0.07 + high) / 2, -0.06, w, high - low - 0.07, 1, 2, 4)
      k.box(0, high + 0.08, -0.03, w + 0.05, 0.17, 0.2, white)
      k.box(0, high + 0.185, 0, w + 0.09, 0.05, 0.3, leadRoof)
    })
    const [p, q] = [rim(i, R + 0.14), rim(i + 1, R + 0.14)]
    k.tri([p[0], high + 0.2, p[1]], [q[0], high + 0.2, q[1]], [x, high + 0.42, 0], leadRoof)
  }
  for (const s of sides) {
    const p = rim(s < 0 ? 0 : n, R + 0.14)
    const a: [number, number, number] = [p[0], high + 0.2, p[1]],
      b: [number, number, number] = [p[0], high + 0.2, 0],
      c: [number, number, number] = [x, high + 0.42, 0]
    if (s < 0) k.tri(b, a, c, leadRoof)
    else k.tri(a, b, c, leadRoof)
  }
}

function south(k: Kit, put: Wall) {
  put([west, front], [east, front], (w, base) => {
    const u = (v: number) => (west + east) / 2 - v
    const holes = [opening(u(11.45), 1.16, 3.42, 4.42, 0.1), opening(u(7.5), 1.86, 3.42, 4.42, 0.1)]
    masonry(k, w, base, eaves, brick, holes, lining)
    smallPanes(k, holes[0].x, 3.92, -0.07, 1.16, 1, 2, 2, 3)
    smallPanes(k, holes[1].x, 3.92, -0.07, 1.86, 1, 3, 2, 3)
    for (const { x, w } of holes) {
      k.box(x, 3.38, 0.03, w + 0.24, 0.07, 0.2, white)
      k.box(x, 4.46, 0.02, w + 0.24, 0.07, 0.1, white)
    }
    for (const v of [11.05, 7.5]) bow(k, u(v), base)
    k.box(0, eaves - 0.06, 0.2, w + 0.1, 0.1, 0.13, gutter)
    k.cyl(-w / 2 + 0.12, eaves / 2, 0.08, 0.045, 0.045, eaves, gutter, 8)
    // White board along the change of pitch, stopping at the dormer.
    for (const [a, b] of [
      [12.95, 8.05],
      [7.05, 2.45],
    ])
      k.box(u((a + b) / 2), kink - 0.09, -inset + 0.115, a - b, 0.14, 0.06, white)
    // One flat dormer sits in the steep lower tiles.
    k.box(u(7.55), 6.05, -1, 0.98, 1.24, 1.3, 'slate:#8b7663')
    k.at(u(7.55), 0, -0.34, 0, () => {
      smallPanes(k, 0, 6.08, 0, 0.98, 1.12, 2, 2, 4)
      k.box(0, 5.48, 0.03, 1.08, 0.08, 0.2, white)
      k.box(0, 6.7, -0.3, 1.14, 0.08, 1, leadRoof)
    })
  })
}

function churchyardFront(k: Kit, put: Wall) {
  put([east, 0], [west, 0], (w, base, grade) => {
    const xs = [-3.55, 0, 3.55]
    const sill = Math.max(...xs.map(grade)) + 0.72
    const holes = xs.flatMap((x) => [
      opening(x, 0.96, 3.1, 4.42, 0.1),
      opening(x, 0.96, sill, sill + 1.42, 0.1),
    ])
    masonry(k, w, base, eaves, brick, holes, lining)
    for (const o of holes) sashBars(k, o.x, o.sill, o.w, o.head - o.sill)
    // Louvred shutters stand open beside each ground-floor window.
    for (const x of xs) shutters(k, x, sill, 0.74)
    k.box(0, eaves - 0.06, 0.2, w + 0.1, 0.1, 0.13, gutter)
    for (const x of [-2.1, 2.1]) {
      k.box(x, 6.05, -1, 0.9, 1.2, 1.2, 'slate:#8b7663')
      k.at(x, 0, -0.38, 0, () => {
        smallPanes(k, 0, 6.08, 0, 0.9, 1.08, 2, 1, 3)
        k.box(0, 6.68, -0.3, 1.04, 0.08, 1, leadRoof)
      })
    }
  })
}

// Brick end walls follow the double pitch of the tiles.
function gambrel(k: Kit, w: number, base: number, tint: string) {
  const p: [number, number, number][] = [
    [-w / 2, base, 0],
    [w / 2, base, 0],
    [w / 2, eaves, 0],
    [w / 2 - inset, kink, 0],
    [0, ridge, 0],
    [-w / 2 + inset, kink, 0],
    [-w / 2, eaves, 0],
  ]
  for (let i = 2; i < p.length; i++) k.tri(p[0], p[i - 1], p[i], tint)
}

function turret(k: Kit, base: number) {
  // Round corner of 1957 with a tall narrow window and a low lead cone.
  const r = 1.22,
    n = 18,
    top = 4.72
  k.at(3.5, 0, -5.28, 0, () => {
    // Lay the courses round the drum in metres, facet by facet.
    const rim = (i: number): [number, number] => {
      const a = (2 * Math.PI * i) / n
      return [r * Math.sin(a), r * Math.cos(a)]
    }
    const step = (2 * Math.PI * r) / n
    for (let i = 0; i < n; i++) {
      const [a, c] = rim(i),
        [b, d] = rim(i + 1),
        s = i * step
      k.tri([a, base, c], [b, base, d], [b, top, d], newer, [
        [s, base],
        [s + step, base],
        [s + step, top],
      ])
      k.tri([a, base, c], [b, top, d], [a, top, c], newer, [
        [s, base],
        [s + step, top],
        [s, top],
      ])
    }
    k.cyl(0, top + 0.03, 0, r + 0.13, r + 0.1, 0.1, gutter, n)
    k.cyl(0, top + 0.36, 0, 0.02, r + 0.18, 0.62, leadRoof, 12)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      k.rod(
        (r + 0.16) * Math.sin(a),
        top + 0.09,
        (r + 0.16) * Math.cos(a),
        0,
        top + 0.69,
        0,
        0.016,
        '#7b8286',
        5
      )
    }
    // The frame of the house looks north, so the street side is at PI.
    k.at(0, 0, 0, Math.PI + 0.62, () => {
      k.box(0, 3.3, r - 0.12, 0.78, 2.32, 0.24, white)
      smallPanes(k, 0, 3.3, r - 0.01, 0.72, 2.24, 1, 3, 8)
      k.box(0, 2.12, r - 0.02, 0.86, 0.08, 0.2, white)
    })
  })
}

// The east end steps down to a flat lead roof. A narrow bridge joins it to
// the old cottage over the lane and is drawn with that building.
function link(k: Kit, put: Wall) {
  const top = 4.85
  put([2.95, 6.38], [0.64, 4.61], (w, base) => {
    const window = opening(0.2, 1.9, 3.2, 4.4, 0.08)
    masonry(k, w, base, top, brick, [window], lining)
    smallPanes(k, window.x, 3.8, -0.05, 1.9, 1.2, 3, 2, 3)
    k.box(window.x, 3.16, 0.03, 2.06, 0.08, 0.18, white)
    k.box(0, top + 0.03, 0.06, w + 0.2, 0.1, 0.3, leadRoof)
  })
  put([0, 0], [east, 0], (w, base, grade) => {
    const sill = grade(0) + 0.8
    const window = opening(0, 0.86, sill, sill + 1.36, 0.1)
    masonry(k, w, base, top, brick, [window], lining)
    sashBars(k, window.x, sill, window.w, 1.36)
    shutters(k, window.x, sill, 0.69)
    k.box(0, top + 0.03, 0.06, w + 0.1, 0.1, 0.3, leadRoof)
  })
  put([0.64, 4.61], [0, 0], (w, base) => masonry(k, w, base, top, brick, [], lining))
  k.tri([0, top, 0], [0.64, top, -4.61], [2.95, top, -6.38], leadRoof)
  k.tri([0, top, 0], [2.95, top, -6.38], [2.6, top, 0], leadRoof)
}

function shutters(k: Kit, x: number, sill: number, reach: number) {
  for (const s of sides) {
    const v = x + s * reach
    k.box(v, sill + 0.71, 0.035, 0.44, 1.46, 0.05, '#e9e6dc')
    for (let i = 0; i < 9; i++) k.box(v, sill + 0.1 + i * 0.152, 0.064, 0.33, 0.04, 0.012, '#c4c1b6')
  }
}

// Tiled lean-to at the west end, with its own small gable.
function outshot(k: Kit, put: Wall) {
  const end = 15.36,
    a = 1,
    b = 4.92,
    low = 2.72,
    high = 5.15,
    mid = (a + b) / 2
  put([end, b], [west, b], (w, base) => {
    const o = opening(0.1, 1, 0.95, 1.9, 0.1)
    masonry(k, w, base, low, brick, [o], lining)
    smallPanes(k, o.x, 1.425, -0.06, 1, 0.95, 2, 2, 3)
    k.box(o.x, 0.91, 0.02, 1.12, 0.07, 0.18, white)
    k.box(0, low - 0.04, 0.2, w, 0.1, 0.12, gutter)
  })
  put([west, a], [end, a], (w, base) => masonry(k, w, base, low, brick, [], lining))
  put([end, a], [end, b], (w, base) => {
    const o = opening(0.2, 0.62, 2.95, 3.75, 0.08)
    masonry(k, w, base, low, 'stock:#d6b496', [], lining)
    k.tri([-w / 2, low, 0], [w / 2, low, 0], [0, high, 0], 'stock:#d6b496')
    smallPanes(k, o.x, 3.35, 0.01, 0.62, 0.8, 1, 2, 3)
    const d = opening(-0.9, 0.62, 1.1, 1.95)
    smallPanes(k, d.x, 1.52, 0.01, 0.62, 0.85, 1, 2, 3)
  })
  slope(k, west - 0.05, end + 0.12, [-b - 0.2, low - 0.12], [-mid, high + 0.05], tile)
  slope(k, west - 0.05, end + 0.12, [-a + 0.2, low - 0.12], [-mid, high + 0.05], tile)
  k.box((west + end) / 2 + 0.05, high + 0.07, -mid, end - west + 0.2, 0.12, 0.22, ridgeTile)
}

const model: BuildingDetail = {
  id: 'w146626438',
  name: 'Kettle’s Yard House',
  partOf: 'w146626435',
  view: [-243.4, -755.2, -237.6, -765.4, 3.6],
  wall: brick,
  roof: tile,
  roofRise: 0,
  mass(k, site) {
    surveyFrame(k, site, 11, (put, ground) => {
      south(k, put)
      churchyardFront(k, put)
      put([west, 0], [west, front], (w, base) => {
        gambrel(k, w, base, brick)
        smallPanes(k, 0, 6.02, 0.02, 1.95, 1.22, 4, 1, 2)
        k.box(0, 6.68, 0.04, 2.15, 0.11, 0.12, white)
        k.box(0, 5.38, 0.05, 2.1, 0.08, 0.16, white)
        k.cyl(-w / 2 + 0.7, 2.9, 0.08, 0.05, 0.05, 5.6, gutter, 8)
      })
      put([east, front], [east, 0], (w, base) => gambrel(k, w, base, brick))
      const l = east - 0.1,
        r = west + 0.1
      for (const [d, s] of [
        [front, 1],
        [0, -1],
      ]) {
        const z = (v: number) => -(d - s * v)
        slope(k, l, r, [z(-0.2), eaves - 0.16], [z(inset), kink], tile)
        slope(k, l, r, [z(inset - 0.09), kink - 0.03], [-axis, ridge + 0.04], tile)
      }
      k.box((l + r) / 2, ridge + 0.06, -axis, r - l, 0.13, 0.24, ridgeTile)
      // Central stack with red pots.
      k.box(9.75, 7.95, -axis, 1, 1.25, 0.72, 'stock:#c9bfa8')
      k.box(9.75, 8.61, -axis, 1.12, 0.12, 0.84, 'stock:#b5ab93')
      k.box(9.75, 7.55, -axis, 1.08, 0.12, 1.1, leadRoof)
      for (const x of [9.42, 9.75, 10.08]) chimneyPot(k, x, 8.66, -axis)
      turret(k, ground(3.5, 6.8) - 0.3)
      link(k, put)
      outshot(k, put)
    })
    if (k.scope !== 'building') houseGarden(k)
    return true
  },
}
export default model
