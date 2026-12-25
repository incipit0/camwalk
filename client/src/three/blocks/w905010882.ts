import * as T from 'three'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { brick, capping, clump, joint, metal, stone, storeyWall, zinc, type Pane } from '../regional/camFoundry'
import { sheet } from '../regional/homeFinish'
import { alongEdge } from '../regional/homeRoof'
import { foundryBeds as edges } from '../regional/millVineryEdges'
import { block, deck, framed, onPlot, opening, plain, rect } from '../regional/millRoadWork'
import { bush, laurel } from '../regional/newnhamPlanting'
import { rigid, terrain, type Kit } from '../kit'
import type { BuildingDetail } from './types'

// The Cam Foundry, block B, beside the mosque. Three brick storeys with a
// flat roof and a set-back top storey in zinc and timber. The long sides
// alternate between projecting bays and narrow recesses.
// John Sutton, 21 September 2018, https://www.geograph.org.uk/photo/5914314
// N Chadwick, 3 October 2020, https://www.geograph.org.uk/photo/6923018
// The south end was scaled from the 2018 view. Windows of the long sides
// follow the rhythm seen past the mosque and are an estimate in their detail.
const top = 9.2,
  lid = 8.95,
  crown = 12.05
const timber = '#a9876a'

/** Two storeys of windows joined by a timber panel. */
const joined = (x: number, w: number, swap = false): Pane => ({
  x,
  w,
  low: 3.33,
  top: 8.08,
  lights: swap ? [0.8, 1] : [1, 0.8],
  bars: [
    [0.42, 3.2],
    [0.42, 3.2],
  ],
  solid: [{ from: 2.05, to: 2.72, tint: metal, inset: timber }],
  seed: Math.round(x * 7),
})
const slim = (x: number, w = 0.8): Pane[] => [
  { x, w, low: 3.3, top: 5.28, bars: [0.7], seed: 2 },
  { x, w, low: 5.92, top: 7.9, bars: [0.7], seed: 3 },
]

/** Paving with raised brick beds between the drive and the mosque. */
function beds(k: Kit) {
  const random = rng(23)
  const lay = ([a, b]: Vec2, [c, d]: Vec2, tint: string) =>
    k.convexGround(
      rect(a, b, c, d).map(([u, v]): Vec2 => [u, -v]),
      -0.012,
      tint
    )
  lay([-4.2, 7.3], [-20, 0], 'pavement:#c9c6bf')
  for (const { u, v, high } of edges.beds) {
    const [w, d] = [u[1] - u[0], v[1] - v[0]]
    const mid = [(u[0] + u[1]) / 2, (v[0] + v[1]) / 2]
    rigid(k, k.ground(mid[0], -mid[1]), () => {
      block(k, [...u, ...v], -0.3, high - 0.06, brick)
      deck(k, ...u, ...v, high - 0.1, '#4d4336')
      // Pale coping in short lengths, so that it follows the ground.
      for (const s of [-1, 1]) {
        const across = Math.ceil(w / 1.6),
          back = Math.ceil((d - 0.6) / 1.6)
        for (let i = 0; i < across; i++)
          k.box(
            u[0] + ((i + 0.5) * w) / across,
            high - 0.03,
            -(mid[1] + s * (d / 2 - 0.13)),
            w / across,
            0.07,
            0.32,
            stone
          )
        for (let i = 0; i < back; i++)
          k.box(
            mid[0] + s * (w / 2 - 0.13),
            high - 0.03,
            -(v[0] + 0.29 + ((i + 0.5) * (d - 0.58)) / back),
            0.32,
            0.07,
            (d - 0.58) / back,
            stone
          )
      }
      // Low evergreen planting and round lamps.
      for (let x = u[0] + 0.6; x < u[1] - 0.4; x += 0.72)
        for (let y = v[0] + 0.6; y < v[1] - 0.4; y += 0.72)
          clump(k, random, x, high - 0.12, -y, 0.34 + random(0.18))
      for (const x of [u[0] + 0.55, u[1] - 0.55])
        for (const y of [v[0] + 0.55, v[1] - 0.55]) {
          k.cyl(x, 0.75, -y, 0.085, 0.085, 0.9, 'metal:#4c5155', 10)
          k.cyl(x, 1.25, -y, 0.075, 0.075, 0.12, 'glass:#dfe3e2', 10)
          k.ball(x, 1.31, -y, 0.095, 0.07, 0.095, 'metal:#4c5155')
        }
    })
    for (const [x, y] of [
      [0.3, 0.34],
      [0.68, 0.72],
    ])
      bush(k, random, u[0] + x * w, -(v[0] + y * d), 1.05, 2.1 + random(0.5), laurel)
  }
}

const model: BuildingDetail = {
  id: 'w905010882',
  name: 'The Cam Foundry, Block B',
  partOf: 'w651715770',
  view: [2404.6, 800.6, 2406.2, 783.6, 5],
  wall: 'stock:#e0d6c6',
  roof: 'metal:#777b7d',
  eaves: top,
  mass(k, site) {
    const { points } = site
    onPlot(k, site, ...edges.front(points), (plot) => {
      if (k.scope !== 'building') terrain(k, () => beds(k))
      const { frame } = plot
      const plan = points.map(([x, z]): Vec2 => {
        const [a, b] = [x - frame.x, z - frame.z]
        // V runs into the building, to the left of the front.
        return [a * frame.dx + b * frame.dz, a * frame.dz - b * frame.dx]
      })
      const n = plan.length
      plan.forEach((p, i) => {
        const q = plan[(i + 1) % n]
        const w = Math.hypot(q[0] - p[0], q[1] - p[1])
        const panes: Pane[] = []
        let entry = 0
        if (i === 1)
          panes.push(
            ...slim(1.44, 0.8),
            joined(5.05, 1.52, true),
            { x: 1.7, w: 1.4, low: 0.75, top: 2.45, lights: [1, 0.7], seed: 1 },
            { x: 5.35, w: 2.1, low: 0.75, top: 2.45, lights: [1, 0.5], seed: 5 }
          )
        else if (Math.abs(q[1] - p[1]) > 2 && p[1] > 1) {
          // A bay stands about 0.8 m in front of the recesses beside it.
          const mid = (p[0] + q[0]) / 2
          const bay = mid > 7 ? mid > 13 : mid < 1.8
          if (bay)
            panes.push(joined(w / 2, 1.5), {
              x: w / 2,
              w: 1.5,
              low: 0.75,
              top: 2.45,
              lights: [1, 0.8],
              seed: i,
            })
          else {
            panes.push(...slim(w / 2, 0.85))
            if (mid > 7 && i % 4 === 1) entry = w / 2
            else panes.push({ x: w / 2, w: 0.85, low: 0.75, top: 2.45, seed: i })
          }
        } else if (w > 6)
          for (const x of [w * 0.18, w * 0.5, w * 0.82])
            panes.push(...slim(x, 0.95), { x, w: 0.95, low: 0.75, top: 2.45, seed: i })
        const door: Pane[] = entry
          ? [
              {
                x: entry,
                w: 1.05,
                low: Math.max(0, plot.floor(p[0] + 0.6, p[1] + w / 2)),
                top: 2.45,
                solid: [{ from: 0, to: 2.35, tint: '#5f6366' }],
              },
            ]
          : []
        storeyWall(plot, p, q, top, [...panes, ...door], () => {
          k.box(w / 2, top + 0.03, -0.12, w + 0.04, 0.09, 0.34, capping)
          sheet(k, 0, w, top - 0.03, top + 0.0, 0.05, zinc)
          if (i === 1) {
            joint(k, 3, 3, 9.1)
            joint(k, 6.85, 3, 9.1)
          }
          if (entry) k.box(entry, 2.62, 0.4, 1.5, 0.07, 0.8, zinc)
        })
        // Inside of the parapet.
        alongEdge(k, q, p, (d) => sheet(k, 0, d, lid - 0.05, top, 0.24, capping))
      })
      // Flat roof inside the stepped outline.
      const cover = 'metal:#777b7d'
      const outline = plan.map(([u, v]) => new T.Vector2(u, v))
      for (const t of T.ShapeUtils.triangulateShape(outline, [])) {
        const [p, q, r] = t.map((i): [number, number, number] => [plan[i][0], lid, -plan[i][1]])
        k.tri(p, q, r, cover)
      }
      // Top storey of seamed zinc with timber between its windows.
      const [u0, u1, v0, v1] = [5.6, 12.05, 8, 47.3]
      block(k, [u0, u1, v0, v1], lid - 0.05, crown, plain(zinc))
      k.box((u0 + u1) / 2, crown + 0.03, -(v0 + v1) / 2, u1 - u0 + 0.36, 0.12, v1 - v0 + 0.36, zinc)
      k.box((u0 + u1) / 2, crown + 0.1, -(v0 + v1) / 2, u1 - u0 + 0.2, 0.05, v1 - v0 + 0.2, cover)
      const ring = rect(u0, u1, v0, v1)
      ring.forEach((p, i) =>
        alongEdge(k, p, ring[(i + 1) % 4], (w) => {
          for (let x = 0.4; x < w; x += 0.45)
            k.box(x, (lid + crown) / 2, 0.012, 0.022, crown - lid, 0.024, '#7c8082')
          const count = Math.max(1, Math.round(w / 6.6))
          for (let j = 0; j < count; j++) {
            const x = ((j + 0.5) * w) / count
            const o = opening(x, 1.5, lid + 0.25, crown - 0.45, -0.04)
            framed(k, o, { paint: metal, lights: [1, 0.8], bar: 0.07, seed: i + j })
            k.box(x + 1.5, lid + 1.4, 0.03, 1.4, 2.3, 0.05, timber)
            for (let t = 0; t < 14; t++)
              k.box(x + 0.85 + t * 0.1, lid + 1.4, 0.058, 0.02, 2.3, 0.012, '#77583f')
          }
        })
      )
    })
    return true
  },
}
export default model
