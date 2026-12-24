import { BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Mesh } from 'three'
import { paintedSheet, type Kit } from '../kit'

// Original, illustrative jackets for the changing displays. One small
// print sheet serves both streets and all three bookshop footprints.
const titles = [
  'Botany',
  'Geometry',
  'The Cam',
  'The Planets',
  'Flight',
  'Cambridge',
  'Trees',
  'Patterns',
  'Fenland',
  'Night Sky',
  'The Swift',
  'The Chapel',
  'Wildflowers',
  'Symmetry',
  'The Backs',
  'Astronomy',
  'Water Birds',
  'The Colleges',
]
const paper = ['#d9b768', '#faf0d6', '#eee5cd', '#f8dcaa', '#cdbb9d', '#fff3d6']
export const bindings = [
  '#225949',
  '#9f4330',
  '#3e6979',
  '#1e2a49',
  '#364638',
  '#7b3934',
  '#ad642f',
  '#655d78',
  '#1e6768',
  '#6d3049',
  '#24486b',
  '#395048',
  '#835d67',
  '#263955',
  '#576e46',
  '#344959',
  '#963d27',
  '#815e37',
]

function print(ctx: CanvasRenderingContext2D) {
  ctx.textAlign = 'center'
  const dot = (x: number, y: number, r: number) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  titles.forEach((title, i) => {
    const subject = i % 6
    ctx.save()
    ctx.translate(84 * subject, 128 * Math.floor(i / 6))
    ctx.fillStyle = bindings[i]
    ctx.fillRect(0, 0, 84, 128)
    ctx.fillStyle = ctx.strokeStyle = paper[subject]
    ctx.font = 'bold 13px Georgia,serif'
    ctx.fillText(title, 42, 24, 66)
    ctx.fillRect(31, 31, 22, 0.8)
    ctx.font = '6px Georgia,serif'
    ctx.fillText('C A M B R I D G E', 42, 113)
    ctx.translate(42, 68)
    if (subject === 0) {
      ctx.rotate(-0.32)
      ctx.fillRect(-0.7, -25, 1.4, 52)
      for (let j = 0; j < 7; j++) {
        ctx.beginPath()
        const s = j % 2 ? -1 : 1,
          y = 21 - j * 6
        ctx.moveTo(0, y)
        ctx.quadraticCurveTo(3 * s, y - 12, 16 * s, y - 13)
        ctx.quadraticCurveTo(12 * s, y, 0, y)
        ctx.fill()
      }
    } else if (subject === 1) {
      for (let j = 0; j < 9; j++) {
        const r = 7 + j * 1.71
        ctx.rotate(Math.PI / 13)
        ctx.strokeRect(-r, -r, 2 * r, 2 * r)
      }
    } else if (subject === 2) {
      dot(12, -12, 9)
      for (let j = 0; j < 6; j++) {
        ctx.beginPath()
        ctx.moveTo(-32, j * 4)
        ctx.bezierCurveTo(-12, 9 + j * 4, 12, -9 + j * 4, 32, j * 4)
        ctx.stroke()
      }
    } else if (subject === 3) {
      ctx.rotate(-0.593)
      dot(0, 0, 16)
      ctx.beginPath()
      ctx.ellipse(0, 0, 30, 5, 0, 0, Math.PI * 2)
      ctx.stroke()
      for (let j = 0; j < 8; j++) dot(26 * Math.sin(2.7 * j), 27 * Math.cos(2.7 * j), 1)
    } else if (subject === 4) {
      for (let j = 0; j < 3; j++) {
        ctx.beginPath()
        ctx.moveTo(-21, -18)
        ctx.quadraticCurveTo(-8, -18, 0, -9)
        ctx.quadraticCurveTo(7, -21, 22, -23)
        ctx.quadraticCurveTo(11, -19, 0, -3)
        ctx.fill()
        ctx.translate(-5, 16)
        ctx.scale(0.78, 0.78)
      }
    } else {
      ctx.fillRect(-24, -12, 48, 32)
      for (let j = -3; j <= 3; j++) ctx.fillRect(j * 8 - 1, -17 - 4 * (j % 3 === 0 ? 1 : 0), 2, 41)
      ctx.fillStyle = bindings[i]
      for (let j = -3; j < 3; j++) {
        dot(j * 8 + 4, -4, 2)
        ctx.fillRect(j * 8 + 2, -4, 4, 20)
      }
    }
    ctx.restore()
  })
  ctx.fillStyle = '#fff5da'
  ctx.font = 'bold 58px Georgia,serif'
  ctx.fillText('CAMBRIDGE', 256, 449, 457)
  ctx.font = 'bold 36px Georgia,serif'
  ctx.fillText('UNIVERSITY PRESS', 256, 492, 432)
}

const materials = new WeakMap<Kit, MeshStandardMaterial>()

// Keep the front faces together in wall space. Each elevation can then
// be culled from the back, including the two sides of the bend at No. 2.
export class BookPrints {
  private positions: number[] = []
  private uv: number[] = []
  private indices: number[] = []
  panel(x: number, y: number, z: number, w: number, h: number, i?: number, lean = 0) {
    const n = this.positions.length / 3
    this.positions.push(
      x - w / 2,
      y,
      z,
      x + w / 2,
      y,
      z,
      x + w / 2,
      y + h,
      z - lean,
      x - w / 2,
      y + h,
      z - lean
    )
    this.indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
    const u = i === undefined ? 0 : 84 * (i % 6),
      v = i === undefined ? 384 : 128 * Math.floor(i / 6)
    const l = (u + 3) / 512,
      r = (u + (i === undefined ? 509 : 81)) / 512,
      b = 1 - (v + 125) / 512,
      t = 1 - (v + 3) / 512
    this.uv.push(l, b, r, b, r, t, l, t)
  }
  hang(k: Kit) {
    let material = materials.get(k)
    if (!material) {
      const { map, onBeforeRender } = paintedSheet(512, 512, print, { metresPerTexel: 0.0066 })
      material = new MeshStandardMaterial({
        map,
        alphaTest: 0.291,
        roughness: 0.53,
        emissiveMap: map,
        emissive: 0x736852,
      })
      material.onBeforeRender = onBeforeRender
      materials.set(k, material)
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('uv', new Float32BufferAttribute(this.uv, 2))
    geometry.setIndex(this.indices)
    geometry.computeVertexNormals()
    k.mountSign(new Mesh(geometry, material))
  }
}
