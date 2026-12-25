import { bensonTerrace } from '../regional/magdaleneVillageGround'
import type { Kit } from '../kit'
import {
  casement,
  climber,
  downpipe,
  opening,
  panel,
  plinth,
  saddle,
  stack,
  wall,
  white,
  type Opening,
} from '../regional/magdaleneVillage'
import type { BuildingDetail } from './types'

// Benson Court, staircases F and G, by David Roberts, 1955-56. The two
// slate sundials look down the path from the timber-framed houses.
// https://cambridge2000.com/cambridge2000/html/0008/P8152088.html
// https://www.geograph.org.uk/photo/5679743
// https://www.geograph.org.uk/photo/5342307
const brick = 'stock:#f3e4c0',
  slate = '#4d5357',
  timber = '#8f7252'
export const eaves = 8.2,
  ridge = 9.15

const step = 'stone:#bfb8aa'

function light(k: Kit, o: Opening, lights = 2) {
  casement(k, o, lights, {
    glass: 'glass:#46535a',
    sill: slate,
    curtain: o.w > 1.2 && Math.round(o.x * 3) % 2 ? '#a09d92' : undefined,
  })
}

// A pair of full-height lights opens on to a shallow white balcony.
function french(k: Kit, o: Opening) {
  casement(k, o, 4, { glass: 'glass:#46535a', curtain: '#8f8d84' })
  k.box(o.x, o.sill - 0.05, 0.11, o.w + 0.16, 0.1, 0.36, white)
  const z = 0.26,
    top = o.sill + 1.06,
    half = o.w / 2 + 0.05
  for (const y of [o.sill + 0.08, top]) k.box(o.x, y, z, half * 2, 0.05, 0.05, white)
  const n = Math.round((half * 2) / 0.115)
  for (let i = 0; i <= n; i++)
    k.box(o.x + (i / n - 0.5) * half * 2, (o.sill + top) / 2, z, 0.024, top - o.sill, 0.024, white)
  for (const s of [-1, 1])
    for (const y of [o.sill + 0.08, top]) k.box(o.x + s * half, y, z / 2, 0.04, 0.04, z, white)
  k.box(o.x, o.head + 0.05, 0.13, o.w + 0.24, 0.05, 0.32, '#6b6f70', 0.16)
}

function door(k: Kit, o: Opening, base: number, dark: boolean) {
  const h = o.head - o.sill
  panel(k, o.x, o.sill + h / 2, -o.depth, o.w, h, dark ? '#26282a' : timber, 0.8, 0.6)
  const z = -o.depth + 0.02
  if (dark) k.box(o.x, o.sill + h / 2, z, 0.05, h, 0.04, '#17191b')
  else {
    k.box(o.x - o.w * 0.24, o.sill + h / 2, z, o.w * 0.44, h - 0.08, 0.04, '#836544')
    k.box(o.x + o.w * 0.24, o.sill + h / 2, z, o.w * 0.44, h - 0.08, 0.03, 'glass:#39444a')
    k.box(o.x, o.sill + h / 2, z + 0.02, 0.07, h, 0.05, white)
  }
  for (const s of [-1, 1]) k.box(o.x + s * (o.w / 2 - 0.03), o.sill + h / 2, z + 0.01, 0.06, h, 0.06, white)
  k.box(o.x, o.head - 0.03, z + 0.01, o.w, 0.06, 0.06, white)
  k.box(o.x, (o.sill + base) / 2, 0.1, o.w + 0.2, o.sill - base, 0.5, step)
}

// The gnomons and the figured lines stand proud of two square slates.
function sundials(k: Kit, x: number, y: number) {
  for (const s of [-1, 1]) {
    const u = x + s * 0.65
    k.box(u, y, 0.05, 1.22, 1.36, 0.06, '#3d434a')
    for (let i = 0; i < 7; i++) {
      const t = -Math.PI / 2 + ((i - 3) * Math.PI) / 8
      k.box(
        u + 0.36 * Math.cos(t),
        y + 0.24 + 0.52 * Math.sin(t) * 0.9,
        0.083,
        0.42,
        0.012,
        0.004,
        '#a9aeb0',
        0,
        0,
        t
      )
    }
    k.cyl(u, y + 0.36, 0.09, 0.055, 0.055, 0.03, '#c0a368', 10, Math.PI / 2)
    k.rod(u, y + 0.38, 0.08, u, y + 0.08, 0.34, 0.014, '#c0a368', 5)
    k.box(u, y - 0.6, 0.083, 0.9, 0.014, 0.004, '#a9aeb0')
  }
}

const model: BuildingDetail = {
  id: 'w26216792',
  name: 'Benson Court, staircases F and G',
  aliases: ['Benson Court', 'Benson Court, Magdalene College'],
  view: [-141, -651, -137.5, -666.6, 4.6],
  wall: brick,
  roof: 'slate:#8b9093',
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    // Second-floor lights are level on both fronts, below a white board.
    const front: Opening[] = []
    const bays = [2.4, 5.8, 9.45, 14.1, 17.7, 21.3]
    bays.forEach((x, i) => {
      const large = i !== 1 && i !== 4
      front.push(opening(x, large ? 1.8 : 1.6, 6.7, 8, 0.1))
      if (large) front.push(opening(x, 2.3, 2.96, 5.5, 0.16), opening(x, 2.2, 1.07, 2.65, 0.12))
      else front.push(opening(x, 1.55, 3.75, 5, 0.1), opening(x, 1.36, 0.02, 2.44, 0.26))
    })
    const board = (w: number) => k.box(0, eaves - 0.05, 0.13, w + 0.3, 0.2, 0.05, white)
    wall(k, site, p[3], p[0], eaves, brick, front, (holes, w, base, grade) => {
      for (const o of holes) {
        if (o.sill > 6) light(k, o)
        else if (o.sill > 3.5) light(k, o)
        else if (o.sill > 2) french(k, o)
        else if (o.sill > 0.5) light(k, o, 3)
        else door(k, { ...o, sill: Math.max(0.03, grade(o.x) + 0.1) }, base, false)
      }
      board(w)
      plinth(k, w, base, grade, 0.12, 'stock:#b3a489')
      for (const s of [-1, 1]) downpipe(k, s * (w / 2 - 0.12), eaves - 0.1, base, white, 0.09)
      // Roses fill the border between the two doors.
      for (const [i, x] of [2.3, 8.4, 10.6, 13.6, 15.2, 20.2, 22.2].entries())
        climber(
          k,
          x - w / 2,
          1.8,
          grade(x - w / 2),
          grade(x - w / 2) + 1.05,
          71 + i,
          22,
          i % 3 ? '#c94a35' : '#eee2cf'
        )
    })
    wall(k, site, p[0], p[1], eaves, brick, [], (_, w, base, grade) => {
      sundials(k, 3.12 - w / 2, 7.05)
      climber(k, 0.1, 3.7, grade(0), 5.9, 83, 74)
      // The lantern hangs beside the path at the corner.
      const x = 0.55 - w / 2
      k.box(x, 4.4, 0.2, 0.05, 0.05, 0.4, '#25272a')
      k.cyl(x, 4.46, 0.42, 0.16, 0.1, 0.36, 'glass:#c9c5ad', 4, 0, Math.PI / 4)
      k.cyl(x, 4.72, 0.42, 0.03, 0.2, 0.18, '#25272a', 4, 0, Math.PI / 4)
      k.box(x, 4.26, 0.42, 0.18, 0.05, 0.18, '#25272a')
      downpipe(k, w / 2 - 0.14, eaves - 0.1, base, white, 0.09)
      plinth(k, w, base, grade, 0.12, 'stock:#b3a489')
    })
    // Large study windows and small service lights repeat on the back.
    const rear: Opening[] = []
    const run = [1.9, 4.3, 6.6, 8.9, 11, 13.26, 15.36, 17.66, 19.96, 22.36]
    run.forEach((x, i) => {
      const large = i % 2 === (i < 5 ? 0 : 1)
      for (const y of [0.95, 3.75, 6.55]) {
        if (y < 1 && (i === 2 || i === 7)) rear.push(opening(x, 1.05, 0.02, 2.2, 0.24))
        else if (large) rear.push(opening(x, 1.5, y, y + 1.4, 0.09))
        else rear.push(opening(x, 0.72, y + 0.55, y + 1.4, 0.09))
      }
    })
    wall(k, site, p[1], p[2], eaves, brick, rear, (holes, w, base, grade) => {
      for (const o of holes) {
        if (o.sill > 0.5) light(k, o, o.w > 1 ? 2 : 1)
        else {
          door(k, { ...o, sill: Math.max(0.05, grade(o.x) + 0.06) }, base, true)
          // A low brick wall screens the bins beside each door.
          k.box(o.x - 1.45, base + 0.8, 0.62, 0.22, 1.75, 1.24, brick)
          k.box(o.x - 1.45, base + 1.7, 0.62, 0.28, 0.06, 1.3, step)
        }
      }
      board(w)
      for (const s of [-1, 1]) downpipe(k, s * (w / 2 - 0.12), eaves - 0.1, base, white, 0.09)
      plinth(k, w, base, grade, 0.12, 'stock:#b3a489')
    })
    wall(k, site, p[2], p[3], eaves, brick, [], (_, w, base, grade) =>
      plinth(k, w, base, grade, 0.12, 'stock:#b3a489')
    )
    saddle(k, [p[3], p[0], p[1], p[2]], eaves, ridge, {
      tint: 'slate:#8b9093',
      wall: brick,
      over: 0.17,
      verge: 0.05,
      crest: 'slate:#6d7275',
      under: white,
      gutter: white,
    })
    const [a, b, c, d] = p,
      yaw = Math.atan2(b[0] - c[0], b[1] - c[1])
    for (const t of [0.024, 0.5, 0.976]) {
      const x = (a[0] + b[0]) / 2 + t * ((c[0] + d[0] - a[0] - b[0]) / 2),
        z = (a[1] + b[1]) / 2 + t * ((c[1] + d[1] - a[1] - b[1]) / 2)
      stack(k, x, z, 1.1, 1.1, eaves - 0.4, 10.85, brick, { yaw, cap: 'stock:#d6c6a2' })
    }
    if (k.scope !== 'building') bensonTerrace(k)
    return true
  },
}
export default model
