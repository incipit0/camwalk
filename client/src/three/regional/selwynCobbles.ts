import { terrainHeight } from '@camwalk/shared'
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, RepeatWrapping } from 'three'
import type { Vec2 } from '../../geo'
import { paintedSheet, type Kit } from '../kit'
import { chance } from './selwynRange'

// Rounded river cobbles set on edge around the lawn of Selwyn College Old
// Court. No shared scan has rounded stones, so this sheet is drawn. Sizes and
// tints follow the photograph of June 2022, where they are about 6 cm long.
// https://commons.wikimedia.org/wiki/File:Selwyn_College_North_Range_(Geograph_7254892).jpg
const size = 1024,
  metres = 1.5
const tints = ['#aba596', '#bdb5a2', '#959286', '#b3a58a', '#c8bfa9', '#a08f74', '#87857d', '#bfb7a5']

function draw(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#5a554b'
  ctx.fillRect(0, 0, size, size)
  const rows = 34,
    across = 26
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < across; i++) {
      const n = j * across + i,
        r = chance(n, 2.3),
        q = chance(n, 8.9)
      const x = ((i + (j % 2) / 2 + (r - 0.5) * 0.36) * size) / across,
        y = ((j + 0.5 + (q - 0.5) * 0.36) * size) / rows
      const long = (size / across) * (0.47 + 0.1 * q),
        broad = (size / rows) * (0.46 + 0.1 * r),
        turn = (chance(n, 5.1) - 0.5) * 1.5
      const tint = tints[Math.floor(chance(n, 12.7) * tints.length)]
      // Stones across an edge of the sheet come back on the other side.
      for (const u of [-size, 0, size])
        for (const v of [-size, 0, size]) {
          if (x + u < -50 || x + u > size + 50 || y + v < -50 || y + v > size + 50) continue
          ctx.save()
          ctx.translate(x + u, y + v)
          ctx.rotate(turn)
          ctx.scale(long, broad)
          ctx.beginPath()
          ctx.arc(0, 0, 1, 0, 2 * Math.PI)
          ctx.fillStyle = tint
          ctx.fill()
          const round = ctx.createRadialGradient(0, 0, 0.15, 0, 0, 1)
          round.addColorStop(0, 'rgba(255,252,242,.24)')
          round.addColorStop(0.55, 'rgba(120,114,102,.04)')
          round.addColorStop(1, 'rgba(40,36,30,.62)')
          ctx.fillStyle = round
          ctx.fill()
          ctx.restore()
        }
    }
}

/** A cobbled strip from a to b along one edge and d to c along the other. */
export type Strip = { corners: [Vec2, Vec2, Vec2, Vec2]; start: number }

/** Lay every strip in one draw, at a height above the ground. The strips
 * are in plan metres around a middle that the caller maps to the world. */
export function cobbles(k: Kit, strips: Strip[], toWorld: (u: number, v: number) => Vec2, lift: number) {
  const positions: number[] = [],
    uv: number[] = []
  const middle = toWorld(0, 0)
  for (const { corners, start } of strips) {
    const [a, b, c, d] = corners
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]),
      deep = Math.hypot(d[0] - a[0], d[1] - a[1])
    const n = Math.max(1, Math.ceil(w / 0.7))
    const vertex = (s: number, t: number) => {
      const p = [0, 1].map((i) => (1 - t) * ((1 - s) * a[i] + s * b[i]) + t * ((1 - s) * d[i] + s * c[i]))
      const [x, z] = toWorld(p[0], p[1])
      positions.push(x - middle[0], terrainHeight(x, z) + lift, z - middle[1])
      uv.push((start + s * w) / metres, (t * deep) / metres)
    }
    const flip = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0
    for (let i = 0; i < n; i++) {
      const s = i / n,
        e = (i + 1) / n
      const ring: Vec2[] = [
        [s, 0],
        [e, 0],
        [e, 1],
        [s, 1],
      ]
      if (flip) ring.reverse()
      for (const j of [0, 1, 2, 0, 2, 3]) vertex(...ring[j])
    }
  }
  const { map, onBeforeRender } = paintedSheet(size, size, draw, {
    anisotropy: 12,
    metresPerTexel: metres / size,
  })
  map.wrapS = map.wrapT = RepeatWrapping
  const material = new MeshStandardMaterial({ map, roughness: 0.78 })
  material.onBeforeRender = onBeforeRender
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.computeVertexNormals()
  // Signs face local +Z. Lay this one on its back, so that it is drawn from
  // every side of the court.
  geometry.rotateX(Math.PI / 2)
  geometry.computeBoundingSphere()
  const mesh = new Mesh(geometry, material)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(middle[0], 0, middle[1])
  k.mountSign(mesh)
}
