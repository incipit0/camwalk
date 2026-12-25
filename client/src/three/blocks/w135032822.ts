import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import {
  apron,
  along,
  buff,
  doorway,
  downpipe,
  elevation,
  fascia,
  glazing,
  gutter,
  mainRange,
  masonry,
  mix,
  opening,
  panel,
  pendant,
  room,
  run,
  sash,
  slate,
  sooty,
  stack,
  white,
  wing,
  type Quad,
} from '../regional/millTenisonShops'
import type { BuildingDetail } from './types'

// 76 Mill Road. Three storeys of dark gault between two-storey neighbours,
// each pair of sashes under one continuous white lintel. The December 2020
// view had a rust shopfront. The December 2023 photograph shows it repainted
// black and white, which is the scheme used here.
// https://www.geograph.org.uk/photo/6713675
// https://capturingcambridge.org/mill-road-area/mill-road/78-mill-road/
const black = '#1b1c1e',
  joinery = '#ebe9e3'
const eaves = 9,
  ridge = 11
const datum = 9.97

function shop(k: Kit, w: number) {
  const l = -w / 2 + 0.36,
    r = w / 2 - 0.36
  room(k, { l, r, depth: 2.5, head: 2.86, tint: '#4b4a49', floor: '#7f7669' })
  // Barber's chairs, lit mirrors and one tall plant.
  for (const x of [-1.5, 0.4, 1.5]) {
    k.box(x, 1.6, -2.44, 0.7, 1.05, 0.03, 'glass:#9fb0b8')
    k.box(x, 2.2, -2.42, 0.74, 0.04, 0.05, 'light:#fff2d2')
    k.box(x, 0.84, -2.28, 0.9, 0.05, 0.3, '#77583d')
    k.cyl(x, 0.24, -1.5, 0.05, 0.05, 0.42, 'metal:#b8b8b6', 8)
    k.cyl(x, 0.05, -1.5, 0.26, 0.28, 0.05, 'metal:#b8b8b6', 12)
    k.box(x, 0.54, -1.5, 0.54, 0.14, 0.5, '#5a2f25')
    k.box(x, 0.9, -1.25, 0.5, 0.6, 0.11, '#5a2f25')
  }
  k.cyl(-1.75, 0.8, -0.35, 0.15, 0.11, 0.28, '#d8d5cc', 10)
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4
    k.rod(
      -1.75,
      0.92,
      -0.35,
      -1.75 + 0.27 * Math.cos(a),
      1.35 + 0.06 * (i % 5),
      -0.35 + 0.2 * Math.sin(a),
      0.018,
      'grass:#4f6d3a',
      5
    )
  }
  for (const x of [-0.9, 0.9]) pendant(k, x, -1.1, 2.86, 0.55)
  const light = (s: number) => {
    k.box(0, 0.28, 0.0, s, 0.58, 0.14, black)
    glazing(k, s, 0.56, 2.86, joinery, { stile: 0.07, rail: 0.07 })
  }
  run(k, [l, 0.02], [-0.98, 0.02], light)
  run(k, [-0.02, 0.02], [r, 0.02], light)
  doorway(k, -0.5, 0.96, 2.86, joinery, { leaf: black, transom: 2.42, kick: 0.3, hand: -1 })
  fascia(k, l - 0.04, r + 0.04, 2.86, 3.5, joinery, { out: 0.12 })
  panel(k, 0, 3.18, 0.182, r - l - 0.22, 0.48, black)
  k.sign(0.02, 3.19, 0.187, 1.75, 0.36, 'TIDDIS', 'transparent', '#eceae4', 0, {
    font: '"Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif',
    weight: 700,
    height: 0.8,
    tracking: 0.08,
    border: false,
    pixelsPerMetre: 340,
  })
  // Fluted end piers, black in the grooves, each with a small box above.
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.18)
    k.box(x, 1.4, 0.03, 0.3, 2.8, 0.16, joinery)
    k.box(x, 0.24, 0.05, 0.34, 0.5, 0.2, black)
    for (const d of [-0.09, -0.03, 0.03, 0.09]) panel(k, x + d, 1.62, 0.112, 0.03, 2.05, '#2a2a2b')
    k.box(x, 2.79, 0.05, 0.34, 0.07, 0.22, joinery)
    k.box(x, 3.17, 0.08, 0.31, 0.7, 0.26, joinery)
    panel(k, x, 3.17, 0.212, 0.19, 0.5, black)
    k.box(x, 3.55, 0.09, 0.36, 0.07, 0.32, joinery)
  }
}

const model: BuildingDetail = {
  id: 'w135032822',
  name: 'Tiddis',
  aliases: ['76 Mill Road', 'Tiddis Barber'],
  view: [1294.15, 401.85, 1290.05, 408.15, 4.4],
  wall: sooty,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    const main: Quad = [p[3], p[4], along(p[4], p[5], 8.9), p[2]]
    const up = datum - foundationLevel(site)
    const { left, right } = mainRange(k, site, main, {
      eaves: eaves + up,
      ridge: ridge + up,
      wall: sooty,
      gables: [buff, sooty],
      rear: [opening(0.9, 0.85, 4.2, 5.7, 0.1), opening(0.9, 0.75, 6.9, 8.1, 0.1)],
    })
    const yaw = yawOf(p[3], p[4])
    // Two brick stacks stand on the gable towards 78, one behind the ridge.
    const back = mix(p[2], main[2], 0.5)
    const spec = { w: 0.56, brick: sooty, pots: 4, pot: '#c9ad84' }
    stack(k, mix(mix(left, right, 0.06), mix(p[3], p[4], 0.06), 0.18), yaw, {
      ...spec,
      d: 1.3,
      foot: ridge - 1.1,
      top: ridge + 1.15,
    })
    stack(k, mix(mix(left, right, 0.06), mix(p[2], back, 0.12), 0.62), yaw, {
      ...spec,
      d: 0.9,
      foot: ridge - 1.9,
      top: ridge + 0.35,
      pots: 3,
    })
    wing(k, site, [p[1], main[2], p[5], p[0]], {
      eaves: 3.8,
      ridge: 5,
      brick: sooty,
      form: 'right',
      lights: [[], [[0.8, 0.95, 0.8, 1.2]], [[0.2, 0.95, 0.9, 1.2]]],
      doors: [-0.7],
    })
    elevation(k, site, p[3], p[4], (w) => {
      k.at(0, up, 0, 0, () => {
        const low = [-0.6, 0.62].map((x) => opening(x, 0.93, 4.05, 5.85, 0.1)),
          high = [-0.58, 0.6].map((x) => opening(x, 0.76, 6.95, 8.24, 0.1))
        masonry(k, w, 2.9, eaves, sooty, [...low, ...high], '#6d675e')
        for (const o of low) sash(k, o, 1, { head: 0 })
        for (const o of high) sash(k, o, 1, { head: 0, curtain: 0.7 })
        k.box(0.01, 5.96, -0.01, 2.6, 0.24, 0.12, white)
        k.box(0.01, 8.35, -0.01, 2.24, 0.24, 0.12, white)
        k.box(0, eaves - 0.1, 0.03, w, 0.12, 0.09, sooty)
        gutter(k, w, eaves - 0.03)
        downpipe(k, -w / 2 + 0.12, eaves - 0.03, 3.75)
        k.box(1.55, 4.95, 0.05, 0.24, 0.34, 0.1, '#e3e2dc')
        k.box(1.52, 4.9, 0.104, 0.14, 0.05, 0.01, '#8b2f2d')
      })
      shop(k, w)
    })
    apron(k, site, p[3], p[4], 'w1530338643')
    return true
  },
}
export default model
