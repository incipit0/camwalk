import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { terrain, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import {
  apron,
  cornerRow,
  doorway,
  downpipe,
  elevation,
  glazing,
  gutter,
  mainRange,
  masonry,
  mix,
  opening,
  panel,
  quad,
  room,
  sash,
  slate,
  sooty,
  stack,
  type Opening,
  type Quad,
} from '../regional/millTenisonShops'
import type { BuildingDetail } from './types'

// 86 Mill Road, at the Tenison Road corner. Craven's ironmongery in 1913 and
// Boots from 1937 to 1970. It was white with a blue signboard in July 2023. By
// 19 October 2026 it was dark green, with MAZA in gold on the Tenison Road
// signboard and two lead dormers in the rear slope.
// https://www.geograph.org.uk/photo/8438726
// The shapes of both fronts come from the views of 25 December 2020 and 2009.
// https://www.geograph.org.uk/photo/6713635
// https://www.geograph.org.uk/photo/1632837
const green = '#4f5a40',
  shop = '#444f35',
  shade = '#2c3524',
  deep = '#35412f',
  sheeting = 'metal:#8d9197',
  gold = '#cdb983'
const { datum, eaves, ridge } = cornerRow

/** Eared architrave with a small cornice, standing off the render. */
function surround(k: Kit, o: Opening) {
  const y = (o.sill + o.head) / 2,
    h = o.head - o.sill
  for (const s of [-1, 1]) {
    k.box(o.x + s * (o.w / 2 + 0.09), y, 0.015, 0.18, h, 0.07, green)
    k.box(o.x + s * (o.w / 2 + 0.17), o.head - 0.02, 0.015, 0.1, 0.32, 0.07, green)
  }
  k.box(o.x, o.head + 0.1, 0.015, o.w + 0.44, 0.2, 0.07, green)
  k.box(o.x, o.head + 0.24, 0.05, o.w + 0.54, 0.08, 0.17, shop)
  k.box(o.x, o.head + 0.3, 0.07, o.w + 0.64, 0.045, 0.22, shop)
  sash(k, o, 2, { head: 0, curtain: 0.35, sill: green })
}

/** Dark signboard and its cornice over the plain frieze. */
function board(k: Kit, l: number, r: number) {
  const x = (l + r) / 2,
    w = r - l
  k.box(x, 3.29, 0.02, w, 0.52, 0.12, `enamel:${deep}`)
  k.box(x, 3.0, 0.02, w, 0.06, 0.15, shop)
  k.box(x, 3.6, 0.05, w, 0.09, 0.22, shade)
  k.box(x, 3.69, 0.09, w, 0.08, 0.3, shade)
  k.box(x, 3.76, 0.11, w, 0.06, 0.38, shade)
}

/** Flat-topped lead dormer with two sashes, seen from behind the building. */
function dormer(k: Kit, x: number, w: number) {
  const pitch = (ridge - eaves) / 4.07,
    front = -0.5,
    foot = eaves - front * pitch,
    top = ridge - 0.2,
    back = -(top - eaves) / pitch
  const l = x - w / 2,
    r = x + w / 2
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 2
    const [a, b, c]: [number, number, number][] = [
      [u, foot - 0.05, front],
      [u, top, back],
      [u, top, front],
    ]
    if (s > 0) k.tri(a, b, c, sheeting)
    else k.tri(a, c, b, sheeting)
    // Standing seams, one lead's width apart.
    for (let z = front - 0.55; z > back + 0.4; z -= 0.6) {
      const y = eaves - z * pitch
      k.box(u, (y + top) / 2, z, 0.03, top - y, 0.025, sheeting)
    }
  }
  k.box(x, top + 0.03, (front + back) / 2 + 0.06, w + 0.14, 0.08, front - back + 0.12, sheeting)
  const head = top - 0.14,
    sill = foot + 0.36,
    lights = [-0.36, 0.36].map((d) => opening(x + d, 0.7, sill, head, 0.05))
  k.at(0, 0, front, 0, () => {
    k.box(x, (foot + sill) / 2 - 0.05, -0.03, w, sill - foot + 0.1, 0.06, sheeting)
    k.box(x, (head + top) / 2, -0.03, w, top - head, 0.06, sheeting)
    for (const [a, b] of [
      [l, x - 0.71],
      [x + 0.71, r],
    ])
      k.box((a + b) / 2, (sill + head) / 2, -0.03, b - a, head - sill, 0.06, sheeting)
    for (const o of lights) sash(k, o, 2, { head: 0 })
  })
}

const model: BuildingDetail = {
  id: 'w135032817',
  name: '86 Mill Road',
  aliases: ['Mill Road Tenison Road corner'],
  view: [1319.9, 417.2, 1315.4, 424.9, 3.8],
  wall: green,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    const [a, b]: Vec2[] = [p[1], p[2]]
    const main: Quad = [a, b, p[3], p[0]]
    const up = datum - foundationLevel(site)
    const gable = [-2.6, 1.7].map((x) => opening(x, 0.84, 3.98 + up, 5.55 + up, 0.14))
    const window = opening(1.7, 1.42, 0.55, 2.72, 0.14),
      service = opening(-3.45, 0.84, 0.03, 2.1, 0.14),
      small = opening(-2.55, 0.66, 1.2, 2.12, 0.14)
    // The render behind stops just clear of the grey reveals.
    const clear = [window, service, small].map((o) =>
      opening(o.x, o.w + 0.06, o.sill - 0.03, o.head + 0.03, 0.02)
    )
    const ends = mainRange(k, site, main, {
      eaves: eaves + up,
      ridge: ridge + up,
      wall: green,
      crest: '#75706f',
      lining: green,
      lintel: 0,
      rear: [opening(-1.7, 0.85, 4.3, 5.7, 0.1), opening(1.9, 0.85, 4.3, 5.7, 0.1)],
      left: {
        holes: [...gable, ...clear],
        paint: (w) => {
          for (const o of gable) surround(k, o)
          // The darker shop colour returns as a separate skin over the wall.
          k.at(0, 0, 0.012, 0, () => {
            masonry(k, w, -0.16, 2.99, shop, [window, service, small], shade)
            k.box(0, 0.02, 0.012, w, 0.34, 0.03, '#23261f')
            // The big window is covered by a printed yellow sheet. Its small
            // lettering cannot be read.
            k.box(window.x, 1.62, -0.05, window.w, 2.22, 0.03, '#a8913f')
            k.sign(window.x, 1.72, -0.028, 0.96, 0.3, 'MAZA', 'transparent', '#efe6c4', 0, {
              font: 'Georgia,serif',
              weight: 700,
              height: 0.9,
              border: false,
              pixelsPerMetre: 260,
            })
            doorway(k, service.x, service.w, 2.1, '#1e211e', {
              leaf: '#1b1d1c',
              solid: true,
              transom: 2.1,
              z: -0.1,
            })
            sash(k, small, 2, { head: 0, sill: shop })
            board(k, -w / 2 + 0.36, w / 2 + 0.06)
            // Moulded pilaster that stops the signboard at the hall end.
            k.box(-w / 2 + 0.17, 1.86, 0.04, 0.24, 3.7, 0.1, shop)
            k.box(-w / 2 + 0.17, 3.74, 0.1, 0.36, 0.14, 0.26, shop)
            k.sign(-1.0, 3.33, 0.084, 1.66, 0.34, 'MAZA', 'transparent', gold, 0, {
              font: 'Georgia,serif',
              weight: 700,
              height: 0.92,
              border: false,
              pixelsPerMetre: 260,
            })
          })
          // Raking verge.
          const rise = ridge - eaves,
            slope = Math.hypot(w / 2, rise)
          for (const s of [-1, 1])
            k.box(
              (s * w) / 4,
              eaves + up + rise / 2 - 0.05,
              0.02,
              slope + 0.04,
              0.13,
              0.09,
              green,
              0,
              0,
              -s * Math.atan2(rise, w / 2)
            )
          k.box(3.12, 5.32, 0.03, 1.34, 0.22, 0.03, '#2b2b2b')
          k.sign(3.12, 5.32, 0.048, 1.3, 0.18, 'TENISON ROAD', '#f0eee6', '#1d1d1d', 0, {
            font: 'Arial,sans-serif',
            weight: 700,
            height: 0.66,
            border: false,
            pixelsPerMetre: 420,
          })
        },
      },
    })
    stack(k, mix(mix(ends.right, ends.left, 0.05), mix(b, a, 0.05), 0.22), yawOf(a, b), {
      w: 0.6,
      d: 1.95,
      foot: eaves + 0.6,
      top: ridge + 1.45,
      brick: sooty,
      pots: 0,
    })
    elevation(k, site, p[3], p[0], (w) =>
      k.at(0, up, 0, 0, () => {
        for (const x of [w / 2 - 5.1, w / 2 - 2.1]) dormer(k, x, 2.2)
      })
    )
    elevation(k, site, a, b, (w, base) => {
      const lights = [-1.9, 1.8].map((x) => opening(x, 0.86, 3.98, 5.55, 0.14))
      const door = opening(-1.7, 1.62, 0.03, 2.75, 0.14),
        shown = [opening(0.42, 1.5, 0.52, 2.75, 0.14), opening(2.16, 1.36, 0.52, 2.75, 0.14)]
      k.at(0, up, 0, 0, () => {
        masonry(k, w, 2.9, eaves, green, lights, green)
        for (const o of lights) surround(k, o)
        // Deep black eaves moulding.
        for (const [y, h, z] of [
          [6.42, 0.08, 0.05],
          [6.5, 0.09, 0.1],
          [6.6, 0.11, 0.17],
          [6.71, 0.1, 0.25],
        ])
          k.box(0.03, y, z / 2, w + 0.06, h, z, '#222426')
        k.at(0, 0, 0.14, 0, () => gutter(k, w + 0.1, 6.78))
        // Three rooflights lie flat in the front slope.
        const pitch = (ridge - eaves) / 4.07,
          angle = Math.atan(pitch)
        for (const x of [-1.7, 0.15, 1.75]) {
          const z = -1.75,
            y = eaves - z * pitch
          k.box(x, y + 0.035, z, 0.72, 0.09, 1.0, '#33363a', angle)
          k.box(x, y + 0.07, z + 0.01, 0.58, 0.05, 0.84, 'glass:#8494a0', angle)
        }
        downpipe(k, w / 2 - 0.1, 6.72, 3.75)
      })
      k.at(0, 0, 0.012, 0, () => {
        // No view shows this front in its new paint. The openings are those
        // of 2020 with the boarding down, and the signboard is left plain.
        masonry(k, w, base, 2.99, shop, [door, ...shown], shade)
        room(k, { l: -2.7, r: 2.95, depth: 2.6, head: 2.85, tint: '#8c8e8b', floor: '#8e897f' })
        for (const o of shown) {
          k.at(o.x, 0, -0.07, 0, () =>
            glazing(k, o.w, o.sill, o.head, shop, { stile: 0.05, rail: 0.05, deep: 0.07 })
          )
          k.box(o.x, o.sill - 0.02, 0.02, o.w + 0.08, 0.06, 0.12, shop)
        }
        doorway(k, door.x, door.w, 2.75, shop, {
          double: true,
          transom: 2.24,
          kick: 0.16,
          z: -0.08,
          glass: 'glass:#3d4648',
        })
        board(k, -w / 2 - 0.06, w / 2 - 0.3)
      })
      // Fluted block that closes the signboard at the 84 end.
      const x = w / 2 - 0.16
      k.box(x, 1.48, 0.06, 0.26, 2.98, 0.14, shop)
      k.box(x, 3.36, 0.13, 0.3, 0.72, 0.3, shade)
      for (const d of [-0.08, 0, 0.08]) panel(k, x + d, 3.3, 0.284, 0.026, 0.5, shop)
      k.box(x, 3.78, 0.15, 0.38, 0.12, 0.4, shade)
    })
    apron(k, site, a, b, 'w1530338643', [0.9, 0])
    apron(k, site, p[0], p[1], 'w143954797')
    // Flags between the two footways where the corner stands clear of both.
    if (k.scope === 'district')
      terrain(k, () => {
        const y = -0.041
        const [f, g, h, i] = [p[1], [1317.15, 423.68], [1318.6, 424.7], [1318.1, 425.95]].map(
          ([x, z]): [number, number, number] => [x, y, z]
        )
        quad(k, i, h, g, f, 'pavement:#cbc5b9')
      })
    return true
  },
}
export default model
