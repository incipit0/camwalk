import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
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
  render,
  room,
  sash,
  slate,
  sooty,
  stack,
  white,
  type Opening,
  type Quad,
} from '../regional/millTenisonShops'
import type { BuildingDetail } from './types'

// 86 Mill Road, at the Tenison Road corner. Craven's ironmongery in 1913 and
// Boots from 1937 to 1970. White render, a heavy black eaves moulding and a
// blue signboard round the corner. The shop was empty in the December 2020
// view and no later tenant is confirmed, so the signboard stays blank.
// https://www.geograph.org.uk/photo/6713635
// https://www.geograph.org.uk/photo/1632837
const grey = '#92989a',
  paint = '#8d9394',
  dusk = '#4c5356',
  navy = 'enamel:#365fa6',
  sky = 'enamel:#56a0d0'
const { datum, eaves, ridge } = cornerRow

/** Eared architrave with a small cornice, standing off the render. */
function surround(k: Kit, o: Opening) {
  const y = (o.sill + o.head) / 2,
    h = o.head - o.sill
  for (const s of [-1, 1]) {
    k.box(o.x + s * (o.w / 2 + 0.09), y, 0.015, 0.18, h, 0.07, white)
    k.box(o.x + s * (o.w / 2 + 0.17), o.head - 0.02, 0.015, 0.1, 0.32, 0.07, white)
  }
  k.box(o.x, o.head + 0.1, 0.015, o.w + 0.44, 0.2, 0.07, white)
  k.box(o.x, o.head + 0.24, 0.05, o.w + 0.54, 0.08, 0.17, white)
  k.box(o.x, o.head + 0.3, 0.07, o.w + 0.64, 0.045, 0.22, white)
  sash(k, o, 2, { head: 0, curtain: 0.35 })
}

/** Signboard, dark cornice and the plain grey frieze below them. */
function board(k: Kit, l: number, r: number, tint: string) {
  const x = (l + r) / 2,
    w = r - l
  k.box(x, 3.29, 0.02, w, 0.52, 0.12, tint)
  k.box(x, 3.0, 0.02, w, 0.06, 0.15, paint)
  k.box(x, 3.6, 0.05, w, 0.09, 0.22, dusk)
  k.box(x, 3.69, 0.09, w, 0.08, 0.3, dusk)
  k.box(x, 3.76, 0.11, w, 0.06, 0.38, dusk)
}

function screen(k: Kit, o: Opening, tint: string) {
  // Plain sheet hung inside an empty window.
  panel(k, o.x, (o.sill + o.head) / 2 - 0.14, -0.2, o.w - 0.06, o.head - o.sill - 0.3, tint)
  k.at(o.x, 0, -0.07, 0, () => glazing(k, o.w, o.sill, o.head, paint, { stile: 0.05, rail: 0.05, deep: 0.07 }))
  k.box(o.x, o.sill - 0.02, 0.02, o.w + 0.08, 0.06, 0.12, paint)
}

const model: BuildingDetail = {
  id: 'w135032817',
  name: '86 Mill Road',
  aliases: ['Mill Road Tenison Road corner'],
  view: [1319.9, 417.2, 1315.4, 424.9, 3.8],
  wall: render,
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
      wall: render,
      crest: '#75706f',
      lining: '#c9c5bb',
      rear: [opening(-1.7, 0.85, 4.3, 5.7, 0.1), opening(1.9, 0.85, 4.3, 5.7, 0.1)],
      left: {
        holes: [...gable, ...clear],
        paint: (w) => {
          for (const o of gable) surround(k, o)
          // The grey shop colour returns as a separate skin over the render.
          k.at(0, 0, 0.012, 0, () => {
            masonry(k, w, -0.16, 2.99, grey, [window, service, small], '#8b8f8f')
            panel(k, window.x, 1.6, -0.24, 1.8, 2.6, '#5c6264')
            screen(k, window, '#90aeb3')
            doorway(k, service.x, service.w, 2.1, '#d9dcdc', {
              leaf: '#e6e7e5',
              solid: true,
              transom: 2.1,
              z: -0.1,
            })
            sash(k, small, 2, { head: 0 })
            for (const [l, r, tint] of [
              [-w / 2, 0.55, sky],
              [0.55, w / 2 + 0.06, navy],
            ] as const)
              board(k, l, r, tint)
          })
          // Raking white verge.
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
              white,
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
    elevation(k, site, a, b, (w, base) => {
      const lights = [-1.9, 1.8].map((x) => opening(x, 0.86, 3.98, 5.55, 0.14))
      const door = opening(-1.7, 1.62, 0.03, 2.75, 0.14),
        shown = [opening(0.42, 1.5, 0.52, 2.75, 0.14), opening(2.16, 1.36, 0.52, 2.75, 0.14)]
      k.at(0, up, 0, 0, () => {
        masonry(k, w, 2.9, eaves, render, lights, '#c9c5bb')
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
        masonry(k, w, base, 2.99, grey, [door, ...shown], '#8b8f8f')
        room(k, { l: -2.7, r: 2.95, depth: 2.6, head: 2.85, tint: '#8c8e8b', floor: '#8e897f' })
        for (const [i, o] of shown.entries()) screen(k, o, i ? '#90aeb3' : '#7d8788')
        doorway(k, door.x, door.w, 2.75, '#a7adae', {
          double: true,
          transom: 2.24,
          kick: 0.16,
          z: -0.08,
          glass: 'glass:#3d4648',
        })
        board(k, -w / 2 - 0.06, w / 2 - 0.3, navy)
      })
      // Fluted block that closes the signboard at the 84 end.
      const x = w / 2 - 0.16
      k.box(x, 1.48, 0.06, 0.26, 2.98, 0.14, grey)
      k.box(x, 3.36, 0.13, 0.3, 0.72, 0.3, dusk)
      for (const d of [-0.08, 0, 0.08]) panel(k, x + d, 3.3, 0.284, 0.026, 0.5, '#7d8486')
      k.box(x, 3.78, 0.15, 0.38, 0.12, 0.4, dusk)
    })
    apron(k, site, a, b, 'w1530338643', [0.9, 0])
    apron(k, site, p[0], p[1], 'w143954797')
    return true
  },
}
export default model
