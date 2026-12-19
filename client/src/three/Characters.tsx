import { type MutableRefObject, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { clamp, saxCase, type Item, type Player, type Pose, type PuntPose } from '@camwalk/shared'
import { useTravelTransition } from '../travelTransition'
import { poleLength, poleStroke } from './life/poleStroke'
import { coinFlight, tipRelease } from './life/tipCoins'

export type Effects = { bell: number; sip: number; sparkle: number; tip: number }
// Passenger pose and camera share the same origin on the floorboards.
export const passengerEyeHeight = 1.01
type Props = {
  player: Player
  pose: MutableRefObject<Pose>
  local: boolean
  hudHidden: boolean
  speaking: boolean
  third: MutableRefObject<number>
  ages: MutableRefObject<Effects>
}

const ink = '#38232d',
  ivory = '#fff2cc',
  brass = '#f6ae38',
  russet = '#884737',
  cherry = '#d44443'
const tau = Math.PI * 2
const down = new T.Vector3(0, -1, 0)
const mix = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()
type XYZ = [number, number, number]

// Use the same pixel mask on every solid part. Blending a translucent face
// and coat independently would expose the eyes, hair and limbs behind them.
// Keep one program throughout the jump and the normal opaque depth pass.
const fadeCoverage: T.Material['onBeforeCompile'] = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <alphatest_fragment>',
    `#include <alphatest_fragment>
    if (opacity < 1.) {
      float mask = fract(52.982 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715))));
      if (mask >= opacity) discard;
    }`
  )
}

// Bake each rigid body part into one vertex-coloured draw call, including all the small decorations.
class Sculpture {
  private shapes: T.BufferGeometry[] = []
  add(geom: T.BufferGeometry, paint: string, pos: XYZ, scale: XYZ, rot: XYZ = [0, 0, 0]) {
    const color = new T.Color(paint)
    const colors = new Float32Array(geom.getAttribute('position').count * 3)
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i)
    geom.setAttribute('color', new T.BufferAttribute(colors, 3))
    geom.deleteAttribute('uv')
    geom.scale(...scale)
    geom.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)))
    this.shapes.push(geom.translate(...pos))
  }
  oval(color: string, pos: XYZ, radii: XYZ, rot?: XYZ, sides = 9) {
    this.add(new T.SphereGeometry(1, sides, Math.max(5, Math.round(sides * 0.65))), color, pos, radii, rot)
  }
  box(color: string, pos: XYZ, size: XYZ, rot?: XYZ) {
    this.add(new T.BoxGeometry(), color, pos, size, rot)
  }
  tube(color: string, pos: XYZ, top: number, bottom: number, height: number, depth = 1, rot?: XYZ, sides = 12) {
    this.add(new T.CylinderGeometry(top, bottom, height, sides), color, pos, [1, 1, depth], rot)
  }
  ring(color: string, pos: XYZ, r: number, thickness: number, rot: XYZ = [0, 0, 0]) {
    this.add(new T.TorusGeometry(r, thickness, 6, 14), color, pos, [1, 1, 1], rot)
  }
  mesh(luminous = false) {
    const geometry = mergeGeometries(this.shapes)!
    for (const part of this.shapes) part.dispose()
    const material = new T.MeshLambertMaterial({ vertexColors: true })
    material.onBeforeCompile = fadeCoverage
    if (luminous) material.emissive.set('#6b3b0a')
    return new T.Mesh(geometry, material)
  }
}

function portrait(beret: boolean, skin: string) {
  const head = new Sculpture(),
    eyes = new Sculpture()
  const hair = beret ? '#934123' : '#4e2c2c',
    shine = beret ? '#b95b30' : '#653832'
  const blush = beret ? '#fc9283' : '#e8816c'
  head.oval(skin, [0, -0.004, 0], [0.224, 0.209, 0.205], undefined, 20)
  head.oval(skin, [0, -0.045, -0.017], [0.205, 0.157, 0.19], undefined, 16)
  head.oval(skin, [0, -0.005, -0.205], [0.019, 0.014, 0.013])
  // Mouth curves up at both ends.
  for (let n = -3; n <= 3; n++) {
    head.oval('#7e3938', [n * 0.011, -0.052 + 0.0017 * n * n, -0.209 + n * n * 0.00037], [0.008, 0.005, 0.004])
  }
  for (const s of [-1, 1]) {
    head.oval(skin, [s * 0.216, -0.013, 0], [0.045, 0.059, 0.039])
    head.oval(blush, [s * 0.231, -0.014, -0.026], [0.017, 0.029, 0.013])
    head.oval(blush, [s * 0.127, -0.027, -0.17], [0.036, 0.015, 0.006], [0, -s * 0.57, 0])
    head.oval(hair, [s * 0.083, 0.078, -0.179], [0.037, 0.009, 0.009], [0, -s * 0.45, -s * 0.12])
    eyes.oval(ink, [s * 0.082, 0, -0.19], [0.024, 0.034, 0.013], [0, -s * 0.4, 0], 12)
    eyes.oval('#fffafa', [s * 0.082 - 0.006, 0.011, -0.203], [0.008, 0.009, 0.004])
    eyes.oval('#b36a45', [s * 0.082 + 0.004, -0.016, -0.199], [0.008, 0.006, 0.003])
  }
  const hairBase = mix(hair, ink, 0.43)
  head.oval(hairBase, [0, 0.01, 0.074], [0.243, 0.21, 0.17], undefined, 14)
  head.oval(hair, [0, 0.117, 0.015], [0.247, 0.105, 0.228], undefined, 14)
  for (let i = 0; i <= 12; i++) {
    const a = (i - 6) * 0.31
    const h = beret ? 0.15 + 0.02 * Math.cos(i * 2) : 0.103
    const x = 0.184 * Math.sin(a),
      z = 0.184 * Math.cos(a) + 0.007
    head.oval(i % 2 ? hair : hairBase, [x, beret ? -0.042 : 0.033, z], [0.078, h, 0.071], [0.03, a, 0.12])
    if (beret)
      head.oval(i % 3 ? hair : shine, [x * 1.06, -0.14 + 0.021 * Math.sin(i * 4), z], [0.069, 0.088, 0.069])
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.058
    head.oval(
      i % 3 ? hair : shine,
      [x, 0.132 - 0.015 * Math.abs(i) + 0.009 * Math.sin(i * 4), -0.172 + 0.008 * i * i],
      [0.055, i === -2 ? 0.109 : 0.078, 0.051],
      [0.18, -i * 0.2, 0.46]
    )
  }
  if (beret) {
    head.oval('#ffedc6', [0.012, 0.149, 0.012], [0.284, 0.093, 0.261], [0, 0, 0.07], 16)
    head.tube('#e3b47e', [0, 0.127, 0.003], 0.261, 0.253, 0.046, 0.924, undefined, 20)
    head.tube(ivory, [0, 0.129, 0.003], 0.265, 0.258, 0.036, 0.926, undefined, 20)
    for (let i = 0; i < 22; i++) {
      const a = (i * tau) / 22
      head.oval(
        '#f4d29a',
        [0.26 * Math.sin(a), 0.13, 0.243 * Math.cos(a) + 0.003],
        [0.011, 0.021, 0.009],
        [0, a, 0],
        6
      )
    }
    head.oval('#edc18c', [0.023, 0.238, 0.011], [0.027, 0.016, 0.027])
    head.oval('#699453', [0.197, 0.146, -0.169], [0.035, 0.016, 0.013], [-0.2, -0.7, 0.65])
    head.oval('#456d41', [0.222, 0.131, -0.143], [0.017, 0.035, 0.014], [0, -0.9, -0.63])
    head.oval(cherry, [0.207, 0.121, -0.167], [0.018, 0.018, 0.018])
  } else {
    for (let i = -2; i <= 2; i++) {
      head.oval(
        i % 2 ? hair : shine,
        [i * 0.07, 0.192 - i * i * 0.006, 0.014 * i],
        [0.087, 0.045, 0.129],
        [0.12 * i, 0.22 * i, -0.31]
      )
    }
    head.oval(hair, [0.096, 0.205, -0.094], [0.093, 0.028, 0.055], [0, 0.08, 0.44])
  }
  const face = head.mesh(),
    blink = eyes.mesh()
  blink.position.y = 0.03
  face.add(blink)
  return { face, blink }
}

function tailoring(coat: string, skin: string, beret: boolean) {
  const body = new Sculpture()
  const piping = mix(coat, ink, 0.46),
    shade = mix(coat, ink, 0.23),
    trim = mix(coat, ivory, 0.19)
  const scarf = beret ? '#e2882c' : '#cb3741',
    stripe = beret ? '#ffe7a5' : '#ffad67'
  body.tube(skin, [0, 1.375, 0], 0.112, 0.114, 0.17)
  body.tube(coat, [0, 1.015, 0], 0.212, 0.261, 0.612, 0.754, undefined, 18)
  body.oval(coat, [0, 1.279, 0], [0.288, 0.112, 0.171], undefined, 16)
  body.tube(piping, [0, 0.716, 0], 0.261, 0.263, 0.031, 0.76, undefined, 18)
  body.tube(trim, [0, 0.741, 0], 0.26, 0.262, 0.01, 0.761, undefined, 18)
  body.box(shade, [0, 1.016, -0.18], [0.035, 0.585, 0.014], [0.06, 0, 0])
  for (let i = 0; i < 4; i++) {
    body.oval(brass, [0, 0.832 + 0.116 * i, -0.197 + 0.007 * i], [0.023, 0.023, 0.013])
    body.oval('#ffe992', [-0.005, 0.841 + 0.116 * i, -0.209 + 0.007 * i], [0.006, 0.006, 0.003])
  }
  for (const s of [-1, 1]) {
    body.box(shade, [s * 0.145, 0.891, -0.153], [0.114, 0.112, 0.023], [0.07, -s * 0.49, s * 0.1])
    body.box(trim, [s * 0.145, 0.942, -0.155], [0.125, 0.029, 0.02], [0.07, -s * 0.49, s * 0.1])
  }
  body.tube(shade, [0, 1.019, 0], 0.244, 0.246, 0.042, 0.76, undefined, 18)
  body.box(piping, [0, 1.019, 0.178], [0.224, 0.061, 0.022])
  for (const x of [-0.084, 0.084]) body.oval(brass, [x, 1.019, 0.19], [0.016, 0.016, 0.009])
  body.box(scarf, [0.115, 1.171, -0.19], [0.108, 0.338, 0.042], [0.07, 0, 0.16])
  for (const y of [1.032, 1.056, 1.131]) {
    body.box(stripe, [0.116 + (1.17 - y) * 0.162, y, -0.214], [0.109, 0.013, 0.009], [0.07, 0, 0.16])
  }
  for (let i = 0; i < 6; i++)
    body.box(scarf, [0.094 + 0.017 * i, 0.985, -0.199], [0.012, 0.046, 0.027], [0, 0, 0.16])
  body.oval(scarf, [0, 1.334, -0.021], [0.247, 0.089, 0.201], [0, 0, 0.084], 16)
  body.oval(stripe, [0, 1.36, -0.025], [0.24, 0.061, 0.201], [0, 0, -0.1], 16)
  body.oval(scarf, [0, 1.377, -0.026], [0.239, 0.058, 0.203], [0, 0, -0.1], 16)
  body.oval(scarf, [0.09, 1.3, -0.181], [0.069, 0.066, 0.055])
  // The second tail of the scarf is visible over the shoulder in follow view.
  body.box(scarf, [-0.104, 1.22, 0.177], [0.095, 0.264, 0.041], [-0.12, 0, -0.27])
  for (const y of [1.117, 1.146]) {
    body.box(stripe, [-0.104 + (y - 1.22) * 0.273, y, 0.21], [0.096, 0.012, 0.008], [-0.12, 0, -0.27])
  }
  for (let i = 0; i < 5; i++) {
    body.box(scarf, [-0.174 + 0.017 * i, 1.074 - 0.004 * i, 0.196], [0.01, 0.043, 0.023], [0, 0, -0.16])
  }

  const sleeve = new Sculpture(),
    forearm = new Sculpture()
  sleeve.oval(coat, [0, -0.016, 0], [0.103, 0.111, 0.105])
  sleeve.tube(coat, [0, -0.15, 0], 0.104, 0.082, 0.282)
  sleeve.oval(coat, [0, -0.286, 0], [0.083, 0.081, 0.083])
  forearm.tube(coat, [0, -0.111, 0], 0.083, 0.073, 0.23)
  forearm.tube(piping, [0, -0.215, 0], 0.079, 0.08, 0.048)
  forearm.tube(trim, [0, -0.207, 0], 0.081, 0.081, 0.01)
  forearm.oval(skin, [0, -0.275, 0], [0.063, 0.081, 0.062])
  forearm.oval(skin, [0.028, -0.262, -0.043], [0.035, 0.042, 0.034])

  const thigh = new Sculpture(),
    boot = new Sculpture()
  thigh.tube('#4b495a', [0, -0.18, 0], 0.105, 0.08, 0.36)
  thigh.oval('#4b495a', [0, -0.36, 0], [0.08, 0.08, 0.08])
  calf(boot)
  shoe(boot)
  const upper = sleeve.mesh(),
    lower = forearm.mesh(),
    hip = thigh.mesh(),
    knee = boot.mesh()
  return {
    torso: body.mesh(),
    upper: [upper, upper.clone()],
    lower: [lower, lower.clone()],
    hip: [hip, hip.clone()],
    knee: [knee, knee.clone()],
  }
}

function calf(boot: Sculpture) {
  boot.tube('#454357', [0, -0.142, 0], 0.08, 0.064, 0.284)
  boot.tube('#eec493', [0, -0.207, 0], 0.08, 0.08, 0.061)
  boot.tube('#7c4434', [0, -0.309, 0], 0.089, 0.08, 0.172)
  boot.tube('#563036', [0, -0.236, 0], 0.094, 0.093, 0.034)
}

function shoe(boot: Sculpture) {
  boot.oval('#743e31', [0, -0.369, -0.05], [0.091, 0.085, 0.156], undefined, 12)
  boot.oval('#492831', [0, -0.417, -0.055], [0.096, 0.043, 0.162], undefined, 12)
  boot.box('#693832', [0, -0.411, 0.016], [0.148, 0.066, 0.118])
  for (let i = 0; i < 2; i++) boot.box('#cf8650', [0, -0.28 - 0.035 * i, -0.082], [0.075, 0.012, 0.021])
}

// Market food uses the same grip as Pip's gifts. In either camera the
// palm is 9 cm to the right of the centre of the serving.
function marketBurger(b: Sculpture, bean: boolean) {
  b.tube('#d88839', [0, -0.039, 0], 0.095, 0.084, 0.03)
  b.tube('#f4ba65', [0, -0.022, 0], 0.094, 0.096, 0.008)
  b.tube(bean ? '#812f2d' : '#602e21', [0, -0.004, 0], 0.096, 0.098, 0.034)
  if (bean) {
    for (let i = 0; i < 8; i++)
      b.box(i % 2 ? '#ac4680' : '#f1acd2', [0, 0.019, 0], [0.206, 0.017, 0.022], [0, i * 0.39, 0.038])
  } else {
    b.box('#ffc32e', [0, 0.016, 0], [0.169, 0.012, 0.169], [0, 0.37, 0])
    for (const x of [-0.045, 0.045]) b.tube('#67842d', [x, 0.026, 0], 0.042, 0.044, 0.01)
  }
  b.tube(cherry, [0, 0.035, 0], 0.09, 0.092, 0.015)
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9
    b.oval(
      i % 2 ? '#91b438' : '#639d39',
      [Math.sin(a) * 0.078, 0.046, Math.cos(a) * 0.078],
      [0.047, 0.009, 0.032],
      [0.21, a, 0.17],
      6
    )
  }
  b.tube('#edaa4e', [0, 0.061, 0], 0.094, 0.098, 0.027)
  b.oval('#ce7130', [0, 0.07, 0], [0.095, 0.047, 0.095], undefined, 14)
  for (let i = 0; i < 12; i++) {
    const r = 0.021 * Math.sqrt(i + 1),
      a = i * 2.4
    b.oval(
      ivory,
      [r * Math.sin(a), 0.07 + 0.047 * Math.sqrt(1 - (r / 0.095) ** 2), r * Math.cos(a)],
      [0.003, 0.002, 0.008],
      [0.32, a, 0],
      6
    )
  }
}

function marketWrap(b: Sculpture, halloumi: boolean) {
  // Striped paper sleeve around toasted flatbread, open at the top.
  b.tube(ivory, [0, -0.004, 0], 0.063, 0.046, 0.105)
  for (const y of [-0.016, 0.036])
    b.tube(halloumi ? '#25806f' : '#ae374b', [0, y, 0], 0.057 + y * 0.16, 0.055 + y * 0.16, 0.012)
  b.tube('#e3a15a', [0, 0.081, 0], 0.067, 0.06, 0.081)
  b.ring('#f9ce87', [0, 0.121, 0], 0.062, 0.007, [Math.PI / 2, 0, 0])
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    b.oval(
      i % 3 ? '#72a431' : cherry,
      [0.05 * Math.sin(a), 0.135, 0.05 * Math.cos(a)],
      [0.018, 0.024, 0.012],
      [0.45, a, 0.25],
      6
    )
  }
  for (const x of [-0.021, 0.021]) {
    if (halloumi) {
      b.box(ivory, [x, 0.134, 0], [0.032, 0.045, 0.071])
      for (const z of [-0.018, 0.008]) b.box('#ad6329', [x, 0.157, z], [0.033, 0.002, 0.006], [0, 0.25, 0])
    } else b.oval('#9f511c', [x, 0.134, -x * 0.66], [0.027, 0.025, 0.028])
  }
}

function marketPastry(b: Sculpture, bun: boolean) {
  b.box('#ecd3a2', [0, -0.029, 0], [0.212, 0.009, 0.147], [0, -0.11, 0])
  if (bun) {
    b.tube('#a74b24', [0, 0.009, 0], 0.08, 0.078, 0.065)
    // Wind the dough inwards so the sticky spiral reads from above.
    const spiral: T.Vector3[] = []
    for (let i = 0; i <= 48; i++) {
      const a = (i * tau) / 18,
        r = 0.077 - 0.00155 * i
      spiral.push(new T.Vector3(r * Math.sin(a), 0.039 + 0.00024 * i, r * Math.cos(a)))
      if (i % 4 === 1)
        b.oval(
          '#53252b',
          [(r - 0.012) * Math.sin(a), 0.05 + 0.00024 * i, (r - 0.012) * Math.cos(a)],
          [0.007, 0.006, 0.006],
          undefined,
          6
        )
    }
    b.add(new T.TubeGeometry(new T.CatmullRomCurve3(spiral), 54, 0.012, 6), '#de8734', [0, 0, 0], [1, 1, 1])
  } else {
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.32,
        r = 0.048 - Math.abs(i) * 0.008
      const x = 0.092 * Math.sin(a),
        z = 0.072 - 0.092 * Math.cos(a)
      b.oval(i % 2 ? '#e38736' : '#f3ae50', [x, r - 0.024, z], [0.032, r, r * 1.16], [0, -a, 0])
      if (Math.abs(i) < 3) b.oval('#5e2d24', [x, r - 0.022, z], [0.004, r + 0.002, r * 1.2], [0, -a, 0])
    }
  }
}

export function present(item: Item) {
  const label = item.itemName.toLowerCase()
  const name = item.emoji + ' ' + label
  const dish = item.servings === undefined ? '' : label
  const b = new Sculpture()
  const book = /📖|📙|📗|📘|📚|📕|book|novel|journal|diary|poetry/.test(name)
  const scope = /🔭|telescope|spyglass|spy glass/.test(name)
  const sparkler = !book && !scope && /🎇|✨|sparkler|fairy wand/.test(name)
  const hot =
    !book && !scope && !sparkler && /☕|🍵|hot choc|latte|cocoa|coffee|tea|chai|matcha|espresso/.test(name)
  const beer = /🍺|\b(beer|ales?|pint|cider)/.test(name)
  const treat = /scone|croissant|bun|cake|pastry|muffin|🥐/.test(name)
  const cookie = /cookie|biscuit|🍪/.test(name)
  function scone(x: number, y: number, z: number) {
    b.oval('#d98739', [x, y, z], [0.058, 0.026, 0.056])
    b.oval('#a82f42', [x, y + 0.017, z], [0.061, 0.012, 0.055])
    b.oval(ivory, [x, y + 0.027, z], [0.06, 0.009, 0.057])
    b.oval('#f1aa53', [x, y + 0.042, z], [0.058, 0.02, 0.056])
    for (let i = 0; i < 4; i++)
      b.oval(
        russet,
        [x + Math.sin(i * 1.8) * 0.035, y + 0.056, z + Math.cos(i * 1.8) * 0.033],
        [0.006, 0.004, 0.005]
      )
  }
  let bite: 'burger' | 'wrap' | 'pastry' | undefined
  if (book) {
    const cover = '#276e6a'
    b.tube(cover, [-0.065, 0.034, -0.044], 0.022, 0.022, 0.233)
    for (const s of [-1, 1]) {
      // Both halves hinge at the spine. The open pages face the reader.
      const angle = -0.24 * s
      function leaf(color: string, u: number, y: number, z: number, w: number, h: number, d: number) {
        const x = -0.065 + s * u * Math.cos(angle) + z * Math.sin(angle)
        const depth = -0.044 - s * u * Math.sin(angle) + z * Math.cos(angle)
        b.box(color, [x, 0.034 + y, depth], [w, h, d], [0, angle, 0])
      }
      leaf(cover, 0.084, 0, 0, 0.169, 0.235, 0.012)
      leaf('#e4b174', 0.084, 0, 0.016, 0.155, 0.219, 0.021)
      leaf(ivory, 0.084, 0, 0.028, 0.155, 0.217, 0.004)
      leaf(russet, 0.083, 0.076, 0.031, 0.062, 0.008, 0.002)
      for (let i = 0; i < 9; i++) {
        const w = i % 4 === 3 ? 0.066 : 0.117
        leaf('#92704b', 0.084 + (s * (w - 0.117)) / 2, 0.05 - i * 0.015, 0.031, w, 0.003, 0.002)
      }
      for (const k of [-1, 1]) {
        leaf(brass, 0.084, k * 0.099, -0.007, 0.132, 0.004, 0.003)
        leaf(brass, 0.084 + 0.064 * k, 0, -0.007, 0.004, 0.198, 0.003)
      }
      leaf(brass, 0.084, 0, -0.007, 0.044, 0.011, 0.003)
      leaf(brass, 0.084, 0, -0.007, 0.011, 0.057, 0.003)
    }
    b.box(cherry, [-0.047, -0.039, -0.001], [0.016, 0.178, 0.004])
  } else if (scope) {
    // Collapsible brass draw tubes, leather grip and a blue glass objective.
    const bronze = '#ad6b2b',
      midnight = '#142a43'
    for (const [y, r, h, color] of [
      [-0.114, 0.036, 0.039, ink],
      [-0.084, 0.03, 0.041, brass],
      [-0.049, 0.037, 0.037, bronze],
      [0.007, 0.044, 0.081, '#215b57'],
      [0.093, 0.052, 0.1, brass],
      [0.189, 0.062, 0.103, '#daa13d'],
      [0.249, 0.073, 0.042, bronze],
      [0.267, 0.075, 0.015, brass],
      [0.276, 0.063, 0.006, midnight],
      [0.28, 0.055, 0.004, '#428a9a'],
      [-0.135, 0.026, 0.004, '#35648a'],
    ] as const)
      b.tube(color, [0, y, 0], r, r, h, 1, undefined, 18)
    for (const [y, r] of [
      [-0.069, 0.042],
      [-0.03, 0.047],
      [0.049, 0.056],
      [0.14, 0.068],
      [0.225, 0.07],
    ]) {
      b.tube(ink, [0, y, 0], r, r, 0.013)
      b.tube('#ffdc7d', [0, y + 0.006, 0], r + 0.002, r + 0.002, 0.006)
    }
    b.oval('#b5feff', [-0.024, 0.282, 0.019], [0.014, 0.004, 0.007])
    b.oval('#9ae7f5', [-0.009, -0.138, 0.008], [0.007, 0.003, 0.004])
  } else if (sparkler) {
    b.tube('#7c462e', [0.084, 0, 0], 0.016, 0.016, 0.184)
    b.tube(brass, [0.084, 0.083, 0], 0.019, 0.019, 0.019)
    b.tube('#705957', [0.084, 0.193, 0], 0.006, 0.006, 0.217)
    b.tube('#ff8935', [0.084, 0.305, 0], 0.009, 0.007, 0.041)
    b.oval('#fff69b', [0.084, 0.327, 0], [0.022, 0.023, 0.022])
  } else if (hot || beer) {
    const tea = /🍵|tea|chai|matcha/.test(name)
    const color = tea ? '#388674' : beer ? '#e09124' : '#c73a42'
    b.tube(color, [0, 0, 0], 0.076, 0.062, 0.13, 1, undefined, 18)
    b.tube(ivory, [0, -0.057, 0], 0.065, 0.064, 0.008)
    b.ring(ivory, [0, 0.065, 0], 0.074, 0.006, [Math.PI / 2, 0, 0])
    b.ring(color, [0.079, 0.003, 0], 0.041, 0.012)
    const drink = dish === 'tea' ? '#be8350' : tea ? '#65924b' : beer ? '#eeae21' : '#52272a'
    b.tube(drink, [0, 0.066, 0], 0.069, 0.068, 0.004, 1, undefined, 20)
    for (const side of [-1, 1]) {
      for (const s of [-1, 1]) {
        b.oval(ivory, [s * 0.01, 0, side * 0.069], [0.012, 0.025, 0.004], [0, 0, -s * 0.62])
      }
    }
    if (dish === 'flat white') {
      for (const s of [-1, 1]) b.oval(ivory, [s * 0.012, 0.069, 0], [0.017, 0.003, 0.033], [0, -s * 0.5, 0])
    } else if (beer || /choc|cocoa|latte/.test(name)) {
      for (let i = 0; i < (beer ? 8 : 4); i++)
        b.oval(ivory, [0.04 * Math.cos(i * 1.8), 0.07, 0.04 * Math.sin(i * 1.8)], [0.019, 0.015, 0.023])
    }
    if (treat) {
      b.oval('#f9e8c0', [-0.05, -0.074, 0], [0.176, 0.016, 0.105])
      scone(-0.128, -0.042, 0)
    }
  } else if (dish === 'cheeseburger' || dish === 'bean burger') {
    bite = 'burger'
    marketBurger(b, dish === 'bean burger')
  } else if (dish === 'falafel wrap' || dish === 'halloumi wrap') {
    bite = 'wrap'
    marketWrap(b, dish === 'halloumi wrap')
  } else if (dish === 'chelsea bun' || dish === 'chocolate croissant') {
    bite = 'pastry'
    marketPastry(b, dish === 'chelsea bun')
  } else if (/🥤|juice|soda|smoothie|lemonade|milk|water/.test(name)) {
    const fruit = dish === 'orange juice' ? '#f18b22' : dish === 'apple juice' ? '#83b743' : undefined
    b.tube(fruit ?? '#eb7184', [0, 0, 0], 0.069, 0.049, 0.172)
    for (let i = -1; i <= 1; i++) b.tube(ivory, [0, i * 0.045, 0], 0.061 + 0.005 * i, 0.06 + 0.005 * i, 0.016)
    b.tube(ivory, [0, 0.084, 0], 0.075, 0.074, 0.014)
    b.tube('#e14a58', [0, 0.128, 0], 0.007, 0.007, 0.094, 1, [0, 0, 0.29])
    if (fruit) {
      const pulp = dish === 'orange juice' ? '#ffd85b' : ivory
      b.tube(fruit, [0.05, 0.104, 0], 0.034, 0.034, 0.011, 1, [Math.PI / 2, 0, 0])
      b.tube(pulp, [0.05, 0.104, 0], 0.028, 0.028, 0.012, 1, [Math.PI / 2, 0, 0])
    }
  } else if (cookie || treat || /chocolate/.test(name)) {
    b.oval(ivory, [0, -0.035, 0], [0.128, 0.015, 0.106])
    if (treat) scone(0, 0, 0)
    else {
      b.tube('#dc8b45', [0, -0.007, 0], 0.09, 0.09, 0.026)
      for (let i = 0; i < 9; i++) {
        const r = 0.015 + (i % 3) * 0.025
        b.oval('#683225', [Math.sin(i * 2.4) * r, 0.008, Math.cos(i * 2.4) * r], [0.01, 0.008, 0.009])
      }
    }
  } else if (/🍕|pizza|🥪|toast|sandwich/.test(name)) {
    const pizza = /🍕|pizza/.test(name)
    b.tube('#d48a3d', [0, -0.025, 0], 0.128, 0.123, 0.033, 1, undefined, 3)
    b.tube(pizza ? '#f1be44' : '#629a44', [0, 0, 0], 0.126, 0.126, 0.026, 1, undefined, 3)
    for (const x of [-0.044, 0.044, 0])
      b.oval(cherry, [x, 0.017, x === 0 ? 0.054 : -0.019], [0.026, 0.006, 0.026])
    if (!pizza) b.tube('#fbc377', [0, 0.032, 0], 0.121, 0.128, 0.029, 1, undefined, 3)
  } else if (/ice cream|gelato|🍦/.test(name)) {
    b.tube('#da8945', [0.055, 0.022, 0], 0.059, 0.008, 0.184)
    b.oval('#f79b9f', [0.055, 0.139, 0], [0.072, 0.065, 0.072])
    b.oval(ivory, [0.055, 0.2, 0], [0.055, 0.049, 0.055])
    b.oval(cherry, [0.055, 0.248, 0], [0.018, 0.018, 0.018])
  } else if (/umbrella|☂|☔|parasol|balloon|🎈/.test(name)) {
    const balloon = /balloon|🎈/.test(name)
    const r = balloon ? 0.003 : 0.009
    b.tube('#7f4c36', [0.084, 0.43, 0], r, r, 0.99)
    if (balloon) {
      b.oval(cherry, [0.084, 0.984, 0], [0.193, 0.243, 0.195], undefined, 13)
      b.oval('#ff9b93', [0.018, 1.105, 0.137], [0.025, 0.045, 0.024], [0.3, 0.1, -0.3])
      b.tube(cherry, [0.084, 0.741, 0], 0.012, 0.031, 0.04)
    } else {
      b.tube('#be3141', [0.084, 0.92, 0], 0.095, 0.56, 0.224)
      b.tube('#ed755a', [0.084, 0.939, 0], 0.077, 0.47, 0.204)
      b.tube(brass, [0.084, 1.04, 0], 0.021, 0.022, 0.085)
    }
  } else if (/🌸|🌷|💐|🌹|flower|bouquet|rose|tulip/.test(name)) {
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.25,
        x = 0.085 + 0.185 * Math.sin(a),
        z = 0.046 * Math.sin(i * 2),
        y = 0.182 * Math.cos(a)
      b.tube('#458343', [0.085 + 0.064 * Math.sin(a), 0.065, z / 2], 0.007, 0.007, 0.244, 1, [z * 5, 0, -a])
      b.oval('#71a345', [x, 0.12, z], [0.026, 0.065, 0.021], [0, 0.3, 0.59])
      b.oval([cherry, ivory, '#ff9a92'][Math.abs(i)], [x, y, z], [0.043, 0.043, 0.04])
      b.oval(brass, [x, y + 0.023, z + 0.028], [0.017, 0.015, 0.017])
    }
  } else if (/duck|🦆/.test(name)) {
    b.oval('#ffcd33', [0, 0, 0], [0.104, 0.064, 0.079])
    b.oval('#ffcd33', [-0.051, 0.074, 0], [0.065, 0.071, 0.064])
    b.oval('#e3711c', [-0.118, 0.06, 0], [0.04, 0.014, 0.036])
    for (const s of [-1, 1]) {
      b.oval(ink, [-0.082, 0.091, 0.055 * s], [0.008, 0.01, 0.008])
      b.oval('#ffaf22', [0.017, 0, 0.066 * s], [0.06, 0.032, 0.023])
    }
  } else {
    b.box('#368d84', [0, 0, 0], [0.158, 0.137, 0.146])
    b.box('#5fbc9c', [0, 0.066, 0], [0.169, 0.033, 0.153])
    b.box(brass, [0, 0.005, 0], [0.026, 0.16, 0.157])
    b.box(brass, [0, 0.005, 0], [0.171, 0.16, 0.024])
    for (const s of [-1, 1]) b.ring(cherry, [0.025 * s, 0.104, 0], 0.024, 0.009)
  }
  const prop = b.mesh(sparkler)
  if (book) prop.geometry.rotateX(-0.42)
  else if (scope) {
    const axis = new T.Vector3(-0.79, 0.34, -0.48).normalize()
    prop.geometry
      .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis))
      .translate(0.072, 0.012, 0)
  }
  return { prop, hot, sparkler, bite, long: /umbrella|☂|☔|parasol|balloon|🎈/.test(name) }
}

function concierge() {
  const b = new Sculpture()
  b.oval('#ffcb45', [0, 0, 0], [0.195, 0.2, 0.183], undefined, 16)
  b.tube('#b46526', [0, -0.128, 0], 0.176, 0.213, 0.061)
  b.tube('#ffdc6b', [0, -0.143, 0], 0.218, 0.224, 0.032)
  b.tube('#743a2c', [0, -0.172, 0], 0.224, 0.209, 0.027)
  b.oval(brass, [0, -0.183, 0], [0.053, 0.05, 0.053])
  b.tube('#8b4729', [0, 0.204, 0], 0.016, 0.019, 0.058)
  b.oval('#ef9221', [0, 0.239, 0], [0.072, 0.035, 0.061])
  for (const s of [-1, 1]) {
    b.oval(ink, [s * 0.068, 0.028, 0.169], [0.017, 0.032, 0.013])
    b.oval(ivory, [s * 0.068 + 0.003, 0.041, 0.18], [0.008, 0.01, 0.006])
    b.oval('#ff8661', [s * 0.107, -0.015, 0.148], [0.031, 0.014, 0.009], [0, s * 0.62, 0])
    b.oval(cherry, [s * 0.034, -0.154, 0.215], [0.038, 0.028, 0.018], [0, 0, s * 0.29])
  }
  b.oval('#a82937', [0, -0.154, 0.224], [0.022, 0.022, 0.022])
  b.oval(ink, [0, -0.033, 0.18], [0.024, 0.012, 0.006])
  b.oval('#ff7774', [0, -0.04, 0.184], [0.014, 0.006, 0.004])
  const root = b.mesh(true)
  const image = document.createElement('canvas')
  image.width = image.height = 96
  const ctx = image.getContext('2d')!
  const glow = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  glow.addColorStop(0, '#fff094')
  glow.addColorStop(0.45, '#ffb83972')
  glow.addColorStop(1, '#ff952300')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 96, 96)
  const halo = new T.Sprite(
    new T.SpriteMaterial({ map: new T.CanvasTexture(image), depthWrite: false, blending: T.AdditiveBlending })
  )
  halo.scale.set(1.1, 1.1, 1)
  root.add(halo)
  const feather = new Sculpture()
  feather.oval(ivory, [0.086, 0.018, 0], [0.142, 0.049, 0.026], [0, 0, 0.48])
  feather.oval('#ffdda1', [0.082, -0.029, 0], [0.101, 0.034, 0.022], [0, 0, 0.21])
  const wing = feather.mesh(true)
  const wings = [wing, wing.clone()]
  wings[0].scale.x = -1
  wings.forEach((w, i) => w.position.set(i ? 0.154 : -0.154, 0.015, 0))
  root.add(...wings)
  return { root, wings }
}

function label(name: string, coat: string) {
  const canvas = document.createElement('canvas')
  const c = canvas.getContext('2d')!
  const font = 'bold 44px system-ui, sans-serif'
  c.font = font
  canvas.width = Math.ceil(c.measureText(name).width) + 103
  canvas.height = 84
  c.font = font
  c.beginPath()
  c.roundRect(4, 4, canvas.width - 8, 76, 38)
  c.fillStyle = '#282339ef'
  c.fill()
  c.strokeStyle = '#ffe9bc'
  c.lineWidth = 4
  c.stroke()
  c.beginPath()
  c.arc(39, 42, 13, 0, tau)
  c.fillStyle = coat
  c.fill()
  c.fillStyle = '#fff8e1'
  c.textBaseline = 'middle'
  c.fillText(name, 65, 43)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const sprite = new T.Sprite(
    new T.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })
  )
  sprite.scale.set(canvas.width / 440, canvas.height / 440, 1)
  return sprite
}

function voiceBadge() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const c = canvas.getContext('2d')!
  c.beginPath()
  c.arc(48, 48, 44, 0, tau)
  c.fillStyle = '#165748'
  c.fill()
  c.strokeStyle = '#fff2cc'
  c.lineWidth = 5
  c.stroke()
  c.lineCap = 'round'
  c.lineWidth = 7
  for (const [i, half] of [6, 15, 23, 12, 6].entries()) {
    c.beginPath()
    c.moveTo(24 + i * 12, 48 - half)
    c.lineTo(24 + i * 12, 48 + half)
    c.stroke()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false, toneMapped: false }))
}

function particles() {
  const spark = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ color: '#fff190', toneMapped: false }),
    20
  )
  spark.material.onBeforeCompile = fadeCoverage
  const steam = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshBasicMaterial({ color: '#fff3e5', transparent: true, opacity: 0.32, depthWrite: false }),
    12
  )
  spark.frustumCulled = false
  steam.frustumCulled = false
  const matrix = new T.Matrix4()
  const streak = new T.Vector3()
  function update(t: number, age: number, hot: boolean, sparkler: boolean) {
    steam.visible = hot
    if (hot) {
      for (let i = 0; i < steam.count; i++) {
        const f = (t * 0.81 + i / steam.count) % 1
        const r = 0.011 * Math.sin(f * Math.PI)
        matrix.makeScale(r * 0.83, r * 1.48, r)
        matrix.setPosition(
          0.024 * (i % 2 ? 1 : -1) + Math.sin(6 * t - 8 * f) * 0.012,
          0.08 + f * 0.165,
          0.018 * Math.sin(5 * f)
        )
        steam.setMatrixAt(i, matrix)
      }
      steam.instanceMatrix.needsUpdate = true
    }
    spark.visible = sparkler || (age >= 0 && age < 1.6)
    if (sparkler) {
      // Recycle the same twenty instanced sparks at staggered phases.
      for (let i = 0; i < spark.count; i++) {
        const life = t * (1.8 + 0.43 * (i % 4)) + i * 0.382
        const f = life % 1,
          angle = i * 2.4 + Math.floor(life) * 1.718
        const r = 0.185 * f,
          size = 0.013 * (1 - f * f)
        matrix.makeRotationZ(angle).scale(streak.set(size * 0.36, size * 1.84, size * 0.36))
        matrix.setPosition(
          0.084 - r * Math.sin(angle),
          0.327 + r * Math.cos(angle) - f * f * 0.065,
          r * 0.55 * Math.sin(angle * 2.7)
        )
        spark.setMatrixAt(i, matrix)
      }
      spark.instanceMatrix.needsUpdate = true
    } else if (spark.visible) {
      for (let i = 0; i < spark.count; i++) {
        const f = clamp(age * 0.86 - 0.09 * (i % 5), 0, 1),
          a = i * 2.4,
          s = 0.018 * Math.sin(f * Math.PI)
        matrix.makeScale(s * 0.55, s * 1.53, s * 0.55)
        matrix.setPosition(
          0.36 * Math.sin(a) * f,
          0.05 + f * (0.11 + 0.26 * Math.cos(a)) + 0.18 * Math.sin(f * Math.PI),
          0.15 * Math.sin(2 * a) * f
        )
        spark.setMatrixAt(i, matrix)
      }
      spark.instanceMatrix.needsUpdate = true
    }
  }
  return { spark, steam, update }
}

function avatarModel(coat: string, slot: number, name: string, local: boolean) {
  const beret = slot % 2 === 0,
    skin = beret ? '#ffca9e' : '#db9470'
  const body = tailoring(coat, skin, beret),
    head = portrait(beret, skin)
  const root = new T.Group(),
    person = new T.Group(),
    pip = concierge()
  if (!local) root.name = 'Visitor'
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.37, 24),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: '#31202e', opacity: 0.23 })
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.012
  shadow.scale.y = 0.73
  person.add(body.torso, ...body.upper, ...body.lower, ...body.hip, ...body.knee, head.face, shadow)
  // Keep the sun's projected shadow in step with the fading silhouette.
  // The packed depth shader normally omits the material opacity uniform.
  const depth = local ? undefined : new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
  if (depth) {
    depth.onBeforeCompile = (shader, renderer) => {
      shader.fragmentShader = 'uniform float opacity;\n' + shader.fragmentShader
      fadeCoverage(shader, renderer)
    }
  }
  person.traverse((child) => {
    if (child instanceof T.Mesh && child !== shadow) {
      child.castShadow = child.receiveShadow = true
      child.customDepthMaterial = depth
    }
  })
  const tag = local ? null : label(name, coat)
  if (tag) person.add(tag)
  const badge = local ? null : voiceBadge()
  if (badge) {
    badge.visible = false
    person.add(badge)
  }
  root.add(person, pip.root)
  const hand = new T.Group(),
    viewSleeve = body.lower[1].clone()
  viewSleeve.position.set(0.178, -0.165, 0.208)
  viewSleeve.quaternion.setFromUnitVectors(down, new T.Vector3(-0.089, 0.15, -0.193).normalize())
  hand.add(viewSleeve)
  root.add(hand)
  const fx = particles()
  hand.add(fx.spark, fx.steam)
  let deck: ReturnType<typeof deckRig> | undefined
  function aboard(pose: PuntPose | undefined, first: boolean, pitch: number) {
    if (pose && (pose.control || pose.seat !== undefined)) {
      deck ??= deckRig(person, body, head.face)
      if (pose.control) deck.animate(pose, first, pitch)
      else deck.sit()
    } else if (deck?.active()) deck.release()
  }
  // Materials belong to this rig. Both hands and legs reuse materials, so
  // always scale from their original opacity. Include the held prop, name,
  // voice badge and any punt gear attached after the rig was built.
  const shadowAlpha = shadow.material.opacity
  const steamAlpha = fx.steam.material.opacity
  let opacity = 1
  function applyFade(child: T.Object3D) {
    if (child instanceof T.Mesh || child instanceof T.Sprite) child.material.opacity = opacity
  }
  function fade(value: number) {
    if (value === opacity) return
    opacity = value
    root.visible = value > 0
    if (depth) depth.opacity = value
    root.traverse(applyFade)
    shadow.material.opacity = shadowAlpha * value
    fx.steam.material.opacity = steamAlpha * value
  }
  return { root, person, tag, badge, pip, head, body, hand, viewSleeve, fx, aboard, fade }
}

// Punter and passengers both need independent shins and planted boots.
// Build them only when the character first sits or takes the till.
function deckRig(person: T.Group, body: ReturnType<typeof tailoring>, face: T.Object3D) {
  const rig = poleStroke()
  const extras = new T.Group()
  const shaft = new Sculpture()
  shaft.tube('#c5c0ad', [0, poleLength / 2, 0], 0.022, 0.024, poleLength)
  shaft.tube('#514f48', [0, 0.084, 0], 0.027, 0.032, 0.17)
  shaft.tube('#6b4132', [0, poleLength - 0.088, 0], 0.027, 0.026, 0.184)
  shaft.tube(brass, [0, poleLength - 0.155, 0], 0.028, 0.028, 0.017)
  const pole = shaft.mesh()
  const lower = new Sculpture(),
    foot = new Sculpture()
  calf(lower)
  shoe(foot)
  const shin = lower.mesh(),
    boot = foot.mesh()
  const legs = [shin, shin.clone()],
    feet = [boot, boot.clone()]
  extras.add(pole, ...legs, ...feet)
  extras.visible = false
  for (const child of extras.children) {
    child.castShadow = child.receiveShadow = true
    child.customDepthMaterial = body.torso.customDepthMaterial
  }
  person.add(extras)
  const axis = new T.Vector3()
  function link(mesh: T.Mesh, start: T.Vector3, end: T.Vector3) {
    mesh.position.copy(start)
    mesh.quaternion.setFromUnitVectors(down, axis.subVectors(end, start).normalize())
  }
  function leg(i: number, hip: T.Vector3, knee: T.Vector3, ankle: T.Vector3) {
    body.knee[i].visible = false
    link(body.hip[i], hip, knee)
    link(legs[i], knee, ankle)
    feet[i].position.set(ankle.x, 0.46, ankle.z)
  }
  function sit() {
    if (extras.visible && !pole.visible) return
    if (extras.visible) release()
    extras.visible = true
    pole.visible = false
    // The cushions are only 98 mm above the floor. Bring the knees up
    // and plant both heels out beyond the cushion, toes pointing forward.
    for (let i = 0; i < 2; i++) {
      const x = (i ? 1 : -1) * 0.1
      leg(i, new T.Vector3(x, 0.188, 0), new T.Vector3(x, 0.377, -0.307), new T.Vector3(x, 0.15, -0.518))
    }
  }
  function animate({ phase, stroke, drive, steer, low }: PuntPose, first: boolean, pitch: number) {
    rig.sample(phase, stroke, drive, steer, low)
    // The real grip sits beside the eye, outside the first-person frustum.
    // Bring both hands and the pole forward together, keeping their contacts.
    if (first) {
      const reach = 0.39 - 0.24 * low
      rig.heel.z -= reach
      for (const { side, hand, shoulder, elbow } of rig.limbs) {
        shoulder.set(side * 0.16, 1.075 - 0.5 * low, 0.08)
        hand.z -= reach
        elbow
          .set(side * 0.127, -0.159, 0.185)
          .setLength(0.275)
          .add(hand)
      }
    }
    extras.visible = pole.visible = true
    pole.position.copy(rig.heel)
    pole.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, rig.shaft)
    face.visible = body.torso.visible = !first
    face.position.copy(rig.head)
    face.rotation.set(pitch * 0.55 - 0.16 * low, -0.23 - 0.19 * steer, 0)
    body.torso.quaternion.copy(rig.torso)
    body.torso.scale.y = 1
    body.torso.position.set(0, -0.82, 0).applyQuaternion(rig.torso).add(rig.waist)
    for (let i = 0; i < 2; i++) {
      const { hip, ankle, knee, shoulder, elbow, hand } = rig.limbs[i]
      leg(i, hip, knee, ankle)
      link(body.upper[i], shoulder, elbow)
      body.upper[i].scale.y = first ? shoulder.distanceTo(elbow) / 0.286 : 1
      link(body.lower[i], elbow, hand)
      body.lower[i].scale.y = 1
    }
  }
  function release() {
    extras.visible = false
    face.visible = body.torso.visible = true
    face.position.set(0, 0, 0)
    face.rotation.set(0, 0, 0)
    body.torso.position.set(0, 0, 0)
    body.torso.quaternion.identity()
    for (let i = 0; i < 2; i++) {
      body.knee[i].visible = true
      body.hip[i].quaternion.identity()
      body.upper[i].scale.y = 1
    }
  }
  return { animate, sit, release, active: () => extras.visible }
}

// Attached primitives opt out of Fiber disposal. Dispose every shared resource exactly once.
export function dispose(root: T.Object3D) {
  const resources = new Set<{ dispose(): void }>()
  root.traverse((child) => {
    if (child instanceof T.InstancedMesh) resources.add(child)
    if (child instanceof T.Mesh) {
      resources.add(child.geometry)
      resources.add(child.material)
      if (child.customDepthMaterial) resources.add(child.customDepthMaterial)
    }
    if (child instanceof T.Sprite) {
      if (child.material.map) resources.add(child.material.map)
      resources.add(child.material)
    }
  })
  resources.forEach((r) => r.dispose())
}

function rigMotion() {
  return { x: 0, z: 0, boat: -1, move: 0, step: 0, init: false, axis: new T.Vector3(), aim: new T.Vector3() }
}

// Count steps on the boards. A boat translating or turning under a still
// character must not produce a walk cycle, even at the ends of the hull.
function stride(m: ReturnType<typeof rigMotion>, { x, z, punt }: Pose) {
  const boat = punt?.id ?? -1
  if (punt) {
    const dx = x - punt.x,
      dz = z - punt.z
    const c = Math.cos(punt.yaw),
      s = Math.sin(punt.yaw)
    x = dx * c - dz * s
    z = dx * s + dz * c
  }
  const distance = m.init && m.boat === boat ? Math.hypot(x - m.x, z - m.z) : 0
  m.x = x
  m.z = z
  m.boat = boat
  return distance
}

export function Avatar({ player, pose, local, third, ages, hudHidden, speaking }: Props) {
  const transition = useTravelTransition()
  const { coat, slot, name, item } = player
  const rig = useMemo(() => avatarModel(coat, slot, name, local), [coat, slot, name, local])
  const gift = useMemo(
    () => (item ? present(item) : null),
    [item?.itemName, item?.emoji, item?.servings !== undefined]
  )
  const motion = useRef<ReturnType<typeof rigMotion>>()
  if (!motion.current) motion.current = rigMotion()

  useEffect(() => () => dispose(rig.root), [rig])
  useEffect(() => {
    if (!gift) return
    gift.prop.material.opacity = rig.body.torso.material.opacity
    rig.hand.add(gift.prop)
    return () => {
      rig.hand.remove(gift.prop)
      dispose(gift.prop)
    }
  }, [gift, rig])

  useFrame(({ camera, size: viewport }, delta) => {
    const { body, person, tag, badge, head, pip, hand, viewSleeve, fx } = rig
    const { x, y, z, yaw, pitch, bodyYaw = yaw, seated, punt } = pose.current
    const controlling = !!punt?.control
    const passenger = punt?.seat !== undefined
    const eye = passenger ? passengerEyeHeight : seated ? 1.3 : 1.62
    const m = motion.current!
    const now = performance.now()
    const t = now / 1000
    const cameraDistance = Math.hypot(
      camera.position.x - x,
      camera.position.y - y - eye + (controlling ? 0.54 * punt.low : 0),
      camera.position.z - z
    )
    const first = local && (third.current < 0.18 || cameraDistance < 0.64)
    const bell = t - ages.current.bell,
      sipAge = t - ages.current.sip,
      stars = t - ages.current.sparkle
    const sip = clamp(Math.min(sipAge, 1.22 - sipAge) * 3, 0, 1)
    const amount = gift ? sip * sip * (3 - 2 * sip) : 0
    const bite = gift?.bite
    const eating = bite ? amount : 0
    // Two small nods during the pause at the mouth.
    const chew = eating ? eating * Math.sin((sipAge - 0.33) * 11.3) ** 2 : 0
    const distance = stride(m, pose.current)
    // Turn the whole model, including its hand, by the shortest arc. This
    // visual turn is independent of camera input and the physics velocity.
    const tipAge = t - ages.current.tip
    const tipping = !punt && !seated && tipAge < tipRelease + coinFlight
    const facing = tipping ? Math.atan2(x - saxCase.x, z - saxCase.z) : bodyYaw
    const turn = facing - person.rotation.y
    const maxTurn = 4 * Math.PI * delta
    person.rotation.y =
      !m.init || seated || controlling || distance > 5
        ? bodyYaw
        : person.rotation.y + clamp(Math.atan2(Math.sin(turn), Math.cos(turn)), -maxTurn, maxTurn)
    m.init = true
    m.move = T.MathUtils.damp(
      m.move,
      seated || controlling ? 0 : Math.min(distance / Math.max(0.001, delta * 1.48), 1),
      11,
      delta
    )
    if (!controlling) m.step += Math.min(0.52, distance * 3.7)
    const walk = seated || controlling ? 0 : Math.sin(m.step) * m.move
    const bob = seated ? eye - 1.62 : Math.abs(walk) * 0.029
    const height = 1.62 + bob - (controlling ? 0.54 * punt.low : 0)
    const halfY = 1 / camera.projectionMatrix.elements[5],
      halfX = 1 / camera.projectionMatrix.elements[0]
    const worldHand = m.aim
    person.visible = !first || controlling
    person.position.set(x, y, z)
    const look = clamp(pitch, -0.74, 0.86) * Math.max(0, Math.cos(yaw - bodyYaw))
    rig.aboard(punt, first, look)
    if (!local) rig.fade(transition.avatarOpacity(player.id, pose.current, now))
    if (person.visible) {
      head.blink.scale.y = (t + slot * 1.7) % 4.55 < 0.108 ? 0.1 : 1
      if (tag) {
        tag.position.y = height + 0.49
        tag.visible = !hudHidden && camera.position.distanceToSquared(person.position) < 360
      }
      if (badge) {
        badge.visible = speaking && !hudHidden
        badge.position.y = height + 0.75
        badge.scale.setScalar(0.24 + Math.sin(t * 12) * 0.015)
      }
    }
    if (!first && !controlling) {
      head.face.position.y = height - 0.03
      head.face.rotation.set(
        T.MathUtils.lerp(look, -0.08, eating) - 0.045 * chew,
        passenger ? 1.18 * Math.sin(yaw - bodyYaw) * (1 - eating) : 0,
        0
      )
      // Bunch the hem on high benches. In the punt it rests on the cushion.
      body.torso.scale.y = seated && !passenger ? 0.84 : 1
      body.torso.position.y = bob + (1 - body.torso.scale.y) * 1.34
      for (let i = 0; i < 2; i++) {
        const s = i === 0 ? -1 : 1
        if (!passenger) {
          const knee = body.knee[i],
            hip = body.hip[i]
          const angle = seated ? Math.PI / 2 : walk * s * 0.43
          hip.position.set(s * 0.111, seated ? 0.577 : 0.82 + bob, 0)
          hip.rotation.x = angle
          knee.position.set(s * 0.111, hip.position.y - 0.36 * Math.cos(angle), -0.36 * Math.sin(angle))
          knee.rotation.x = seated ? -0.14 : angle * 0.56 - 0.12 * m.move
          knee.scale.y = seated ? 1.25 : 1
        }
        const arm = body.upper[i],
          sleeve = body.lower[i]
        arm.position.set(s * 0.253, 1.284 + bob, 0)
        if (i === 1 && gift) {
          // Bring the near edge of the bun or the open top of a wrap to the mouth.
          if (bite) {
            const tall = bite === 'wrap'
            sleeve.position.set(
              0.305 - (tall ? 0.037 : 0.083) * amount,
              1.012 + (tall ? 0.136 : 0.213) * amount + bob,
              -0.104 - (tall ? 0.144 : 0.168) * amount
            )
            worldHand.set(
              0.297 - 0.181 * amount,
              1.038 + (tall ? 0.332 : 0.457) * amount + bob,
              -0.372 + (bite === 'pastry' ? 0.102 : 0.076) * amount - 0.017 * chew
            )
          } else {
            sleeve.position.set(0.305 - 0.039 * amount, 1.012 + 0.156 * amount + bob, -0.104 - 0.175 * amount)
            worldHand.set(0.297 - 0.155 * amount, 1.038 + 0.422 * amount + bob, -0.372 + 0.092 * amount)
          }
          arm.quaternion.setFromUnitVectors(down, m.axis.subVectors(sleeve.position, arm.position).normalize())
          sleeve.quaternion.setFromUnitVectors(down, m.axis.subVectors(worldHand, sleeve.position).normalize())
          sleeve.scale.y = worldHand.distanceTo(sleeve.position) / 0.275
        } else if (tipping && i === (gift ? 0 : 1)) {
          // Draw the free hand back, release on the upswing and follow through.
          const windup = Math.sin(Math.PI * Math.min(1, tipAge / 0.2))
          const lift =
            T.MathUtils.smoothstep(tipAge, 0.1, tipRelease + 0.08) *
            (1 - T.MathUtils.smoothstep(tipAge, tipRelease + 0.11, 1.04))
          arm.rotation.set(1.3 * lift - 0.36 * windup, 0, s * 0.118)
          sleeve.position.set(
            s * 0.287,
            arm.position.y - 0.28 * Math.cos(arm.rotation.x),
            -0.28 * Math.sin(arm.rotation.x)
          )
          sleeve.rotation.set(0.14 + 1.86 * lift - 0.22 * windup, 0, -s * 0.052)
          sleeve.scale.y = 1
        } else if (passenger) {
          // Fold the forearms inwards to rest the hands on the raised knees.
          sleeve.position.set(s * 0.267, arm.position.y - 0.264, -0.106)
          arm.quaternion.setFromUnitVectors(down, m.axis.subVectors(sleeve.position, arm.position).normalize())
          sleeve.quaternion.setFromUnitVectors(down, m.axis.set(-s * 0.146, 0.087, -0.216).normalize())
          sleeve.scale.y = 1
        } else {
          const swing = seated ? 0.47 : -s * walk * 0.32
          arm.rotation.set(swing, 0, s * 0.118)
          sleeve.position.set(s * 0.287, 1.284 + bob - 0.28 * Math.cos(swing), -0.28 * Math.sin(swing))
          sleeve.rotation.set(seated ? 1.29 : swing + 0.14, 0, -s * 0.052)
          sleeve.scale.y = 1
        }
      }
    }
    hand.visible = !!gift && !controlling
    if (gift && !controlling) {
      viewSleeve.visible = first
      // Shorten long props in first person so even the top stays in the frame.
      const size = first && gift.long ? 0.34 : 1
      gift.prop.scale.setScalar(size)
      gift.prop.position.x = 0.084 * (1 - size)
      if (first) {
        // Keep the wrist and prop inside the frustum on both tall phones and wide desktop windows.
        const d = 0.27
        hand.position.set(
          d * halfX * 0.53 * (1 - amount),
          -d * halfY * (0.57 - (bite ? 0.17 : 0.34) * amount + 0.04 * chew),
          -d + amount * 0.048
        )
        hand.position.applyQuaternion(camera.quaternion).add(camera.position)
        hand.quaternion.copy(camera.quaternion)
        // Keep the first-person sleeve below the near plane during a sip.
        hand.rotateX(amount * (bite ? 0.11 : item?.servings !== undefined ? -0.18 : -0.57))
        hand.scale.setScalar(d * Math.min(halfY * 2.45, halfX * 3.3))
      } else {
        hand.position.copy(worldHand)
        hand.position.x -= 0.09
        hand.position.applyQuaternion(person.quaternion).add(person.position)
        hand.quaternion.copy(person.quaternion)
        hand.rotateX(amount * (bite === 'wrap' ? 0.18 : bite ? 0.05 : 0.56))
        hand.scale.setScalar(1)
      }
      fx.update(t, Math.min(stars, sipAge), gift.hot, gift.sparkler)
    }
    pip.root.visible = bell >= 0 && bell < 6
    if (pip.root.visible) {
      const scale = clamp(Math.min(bell, 6 - bell) * 4, 0, 1)
      if (first) {
        const compact = viewport.width <= 900
        pip.root.position.set(
          compact ? 0 : halfX * 0.133,
          (compact ? halfY * 0.342 : 0.025) + 0.016 * Math.sin(3 * t),
          -0.555
        )
        pip.root.position.applyQuaternion(camera.quaternion).add(camera.position)
        pip.root.scale.setScalar(scale * Math.min(0.36, 0.65 * halfX))
      } else {
        pip.root.position.set(-0.66, height - 0.08 + 0.065 * Math.sin(3 * t), -0.54)
        pip.root.position.applyQuaternion(person.quaternion).add(person.position)
        pip.root.scale.setScalar(scale)
      }
      pip.root.lookAt(camera.position.x, camera.position.y, camera.position.z)
      pip.wings[0].rotation.z = Math.sin(15 * t) * 0.4
      pip.wings[1].rotation.z = -pip.wings[0].rotation.z
    }
  })
  return <primitive object={rig.root} />
}
