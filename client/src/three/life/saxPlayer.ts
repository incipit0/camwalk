import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type Point = [number, number, number]
const sides = [-1, 1]
const ink = 0x281e27,
  skin = 0xb46b45,
  curls = 0x39282a,
  wool = 0x216568,
  lapel = 0x144446
const honey = 0xd98b39,
  velvet = 0x8d2944,
  gold = 0xffbc42,
  bronze = 0xb36621,
  glint = 0xffdf82
const up = new T.Vector3(0, 1, 0)

// One indexed, vertex-coloured mesh per rigid part. All points are in metres
// measured from the pavement before the joints are centred.
class Part {
  shapes: T.BufferGeometry[] = []

  add(g: T.BufferGeometry, colour: number, at: Point, rot?: Point) {
    if (rot) g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)))
    g.translate(...at)
    g.deleteAttribute('uv')
    const c = new T.Color(colour)
    const paint = new Float32Array(3 * g.attributes.position.count)
    for (let i = 0; i < paint.length; i += 3) c.toArray(paint, i)
    this.shapes.push(g.setAttribute('color', new T.BufferAttribute(paint, 3)))
  }

  box(colour: number, at: Point, size: Point, rot?: Point) {
    this.add(new T.BoxGeometry(...size), colour, at, rot)
  }

  oval(colour: number, at: Point, size: Point, rot?: Point, n = 8) {
    this.add(new T.SphereGeometry(1, n, Math.max(5, n * 0.625)).scale(...size), colour, at, rot)
  }

  rod(colour: number, a: Point, b: Point, r: number, end = r) {
    const v = new T.Vector3(...a),
      w = new T.Vector3(...b)
    const g = new T.CylinderGeometry(end, r, v.distanceTo(w), r < 0.025 ? 7 : 12)
    const mid = v.clone().lerp(w, 0.5)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, w.sub(v).normalize()))
    this.add(g, colour, mid.toArray())
  }

  bend(colour: number, points: Point[], r: number) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    this.add(new T.TubeGeometry(path, points.length * 3, r, r > 0.03 ? 12 : 6), colour, [0, 0, 0])
  }

  mesh(material: T.Material, x = 0, y = 0, z = 0) {
    const merged = mergeGeometries(this.shapes)
    for (const g of this.shapes) g.dispose()
    this.shapes.length = 0
    const mesh = new T.Mesh(merged.translate(-x, -y, -z), material)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
}

function stand(base: Part) {
  for (const s of sides) {
    const x = 0.173 * s,
      z = 0.065 * s
    const knee: Point = [s * 0.147, 0.481, z - 0.065]
    base.rod(0x454258, [0.112 * s, 0.848, 0], knee, 0.117, 0.09)
    base.oval(0x454258, knee, [0.095, 0.095, 0.095], undefined, 12)
    base.rod(0x454258, knee, [x, 0.134, z], 0.09, 0.072)
    base.rod(0x615568, [x, 0.141, z], [x - 0.005 * s, 0.2, z - 0.012], 0.081)
    const toe: Point = [0, -s * 0.25, 0]
    base.oval(0x3b2427, [x + s * 0.019, 0.031, z - 0.066], [0.105, 0.031, 0.182], toe, 12)
    base.oval(0x914432, [x + s * 0.019, 0.082, z - 0.066], [0.1, 0.075, 0.175], toe, 12)
    base.oval(0x69312b, [x, 0.117, z], [0.09, 0.075, 0.111])
    for (const d of [0.058, 0.087, 0.116])
      base.box(0xd08a50, [x + s * 0.25 * d, 0.164 - d * 0.14, z - d], [0.098, 0.009, 0.012], toe)
  }

  // Open leather case. The lid leans back towards the player's shoes.
  const leather = 0x542e27
  base.box(leather, [0, 0.027, -0.817], [0.96, 0.054, 0.323])
  base.box(velvet, [0, 0.056, -0.817], [0.925, 0.018, 0.29])
  base.box(leather, [0, 0.22, -0.614], [0.96, 0.315, 0.06], [0.32, 0, 0])
  base.box(0x752039, [0, 0.232, -0.651], [0.92, 0.274, 0.026], [0.32, 0, 0])
  base.box(velvet, [0, 0.232, -0.666], [0.85, 0.223, 0.016], [0.32, 0, 0])
  for (const s of sides) {
    base.box(leather, [s * 0.469, 0.065, -0.817], [0.023, 0.081, 0.319])
    base.box(leather, [0, 0.064, -0.817 + s * 0.152], [0.945, 0.081, 0.019])
    base.box(0xb67543, [0, 0.101, -0.817 + s * 0.152], [0.942, 0.009, 0.021])
    base.box(gold, [s * 0.347, 0.077, -0.986], [0.046, 0.056, 0.015])
    base.box(bronze, [s * 0.347, 0.092, -0.995], [0.021, 0.024, 0.006])
    base.box(gold, [s * 0.347, 0.368, -0.599], [0.04, 0.028, 0.02])
  }
  base.bend(
    ink,
    [
      [-0.09, 0.053, -0.97],
      [-0.072, 0.05, -1.027],
      [0.072, 0.05, -1.027],
      [0.09, 0.053, -0.97],
    ],
    0.014
  )
}

function jacket(coat: Part) {
  coat.add(new T.CylinderGeometry(0.225, 0.257, 0.61, 16).scale(1, 1, 0.753), wool, [0, 1.044, 0])
  coat.add(new T.CylinderGeometry(0.258, 0.259, 0.03, 16).scale(1, 1, 0.76), lapel, [0, 0.75, 0])
  coat.oval(wool, [0, 1.321, 0], [0.294, 0.098, 0.181], undefined, 14)
  coat.rod(skin, [0, 1.328, 0], [0, 1.475, 0], 0.097)
  coat.box(0xedb562, [0, 1.226, -0.173], [0.165, 0.241, 0.033], [0.087, 0, 0])
  coat.box(lapel, [0, 0.908, -0.187], [0.03, 0.313, 0.017], [0.05, 0, 0])
  for (let i = 0; i < 3; i++) coat.oval(gold, [0, 0.824 + i * 0.116, -0.198 + i * 0.004], [0.016, 0.016, 0.01])
  for (const s of sides) {
    coat.box(lapel, [s * 0.096, 1.213, -0.182], [0.077, 0.38, 0.032], [0.05, -s * 0.26, -s * 0.395])
    coat.box(0x42817d, [s * 0.14, 1.313, -0.169], [0.106, 0.092, 0.045], [0, -s * 0.39, s * 0.59])
    coat.box(lapel, [s * 0.14, 0.891, -0.156], [0.119, 0.049, 0.032], [0, -s * 0.48, s * 0.12])
    // The upper stack is under the left hand. Right elbow stays tucked
    // just behind the upturned bell.
    const left = s > 0
    const shoulder: Point = [s * 0.222, 1.308, 0]
    const elbow: Point = left ? [0.336, 1.077, -0.167] : [-0.331, 1.035, -0.081]
    const wrist: Point = left ? [0.048, 1.211, -0.38] : [-0.235, 1.022, -0.316]
    coat.oval(wool, shoulder, [0.099, 0.104, 0.097])
    coat.rod(wool, shoulder, elbow, 0.097, 0.082)
    coat.oval(wool, elbow, [0.084, 0.084, 0.085])
    const cuff = new T.Vector3(...wrist).lerp(new T.Vector3(...elbow), 0.19).toArray()
    coat.rod(wool, elbow, cuff, 0.083, 0.07)
    coat.rod(0xffddb0, cuff, wrist, 0.065, 0.052)
    coat.rod(lapel, cuff, new T.Vector3(...cuff).lerp(new T.Vector3(...wrist), 0.65).toArray(), 0.075, 0.071)
    coat.oval(skin, left ? [0.005, 1.225, -0.385] : [-0.211, 1.022, -0.359], [0.053, 0.071, 0.053])
    coat.oval(skin, left ? [-0.031, 1.201, -0.352] : [-0.163, 1.043, -0.326], [0.041, 0.027, 0.022])
    coat.rod(ink, [s * 0.132, 1.365, -0.164], [-0.107, 1.112, -0.35], 0.008)
  }
  coat.oval(velvet, [0, 1.369, 0], [0.211, 0.067, 0.189], [0, 0, 0.09], 14)
  coat.oval(0xcc4654, [0, 1.39, -0.007], [0.193, 0.047, 0.171], [0, 0, -0.08], 14)
}

const mouth: Point = [0, 1.531, -0.218]

function portrait(head: Part, eyes: Part) {
  head.oval(skin, [0, 1.594, -0.014], [0.221, 0.205, 0.205], undefined, 20)
  head.oval(curls, [0, 1.63, 0.058], [0.228, 0.201, 0.169], undefined, 12)
  head.oval(0x974e34, [0, 1.573, -0.22], [0.025, 0.02, 0.022])
  head.oval(ink, mouth, [0.03, 0.013, 0.012])
  head.oval(curls, [0, 1.445, -0.15], [0.069, 0.03, 0.027])
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.32
    head.oval(
      i % 2 ? ink : curls,
      [0.183 * Math.sin(a), 1.618, 0.016 + 0.154 * Math.cos(a)],
      [0.067, 0.087, 0.073]
    )
  }
  for (const s of sides) {
    head.oval(skin, [s * 0.218, 1.573, -0.027], [0.043, 0.052, 0.035])
    head.oval(0xe28058, [s * 0.229, 1.57, -0.054], [0.017, 0.024, 0.009])
    head.oval(0xd37559, [s * 0.123, 1.56, -0.182], [0.036, 0.017, 0.008], [0, -s * 0.6, 0])
    head.oval(ink, [s * 0.036, 1.544, -0.219], [0.039, 0.012, 0.011], [0, -s * 0.23, -s * 0.24])
    head.oval(curls, [s * 0.079, 1.676, -0.194], [0.043, 0.011, 0.009], [0, -s * 0.38, s * 0.11])
    eyes.oval(ink, [s * 0.084, 1.614, -0.207], [0.023, 0.031, 0.013], [0, -s * 0.37, 0])
    eyes.oval(0xffefd2, [s * 0.084 - 0.006, 1.625, -0.22], [0.007, 0.008, 0.004])
    head.add(new T.TorusGeometry(0.062, 0.006, 5, 18), glint, [s * 0.089, 1.606, -0.237], [0, -s * 0.14, 0])
    head.rod(bronze, [s * 0.149, 1.615, -0.23], [s * 0.225, 1.63, -0.024], 0.005)
  }
  head.rod(gold, [-0.03, 1.611, -0.247], [0.03, 1.611, -0.247], 0.005)
  // The two seams follow meridians on the slouched cap.
  const centre: Point = [-0.015, 1.749, -0.032]
  const tilt: Point = [-0.07, 0, 0.051]
  const dome = new T.SphereGeometry(1, 20, 8, 0, 2 * Math.PI, 0, Math.PI / 2)
  head.oval(0xa5602d, centre, [0.275, 0.059, 0.285], tilt, 20)
  head.oval(0x733a2c, [0, 1.703, -0.18], [0.214, 0.019, 0.162], [-0.03, 0, 0], 14)
  head.add(dome.scale(0.275, 0.123, 0.285), honey, centre, tilt)
  head.oval(0x925126, [-0.022, 1.869, -0.041], [0.023, 0.014, 0.022])
  for (const column of [13, 17]) {
    const seam = Array.from({ length: 9 }, (_, i) =>
      new T.Vector3().fromBufferAttribute(dome.attributes.position, 21 * i + column).toArray()
    )
    head.bend(0xe99b50, seam, 0.0035)
  }
}

const bore = (y: number): Point => [-0.043 + (y - 1.32) * 0.278, y, -0.391 - (y - 1.32) * 0.085]
const stack = [1.263, 1.225, 1.187, 1.066, 1.028, 0.99]

function tenor(horn: Part) {
  // The crook starts at the tip of the reed and returns towards the body.
  horn.rod(ink, mouth, [0, 1.515, -0.315], 0.012, 0.021)
  horn.rod(gold, [0, 1.521, -0.278], [0, 1.518, -0.296], 0.022)
  horn.bend(
    gold,
    [[0, 1.515, -0.313], [-0.012, 1.498, -0.415], [-0.031, 1.46, -0.452], [-0.04, 1.382, -0.403], bore(1.317)],
    0.018
  )
  horn.rod(gold, bore(1.323), bore(0.735), 0.022, 0.051)
  for (const y of [1.327, 1.305, 0.76]) horn.rod(glint, bore(y), bore(y - 0.011), y > 1 ? 0.028 : 0.055)
  for (const side of sides) {
    horn.rod(glint, [-0.045 + 0.035 * side, 1.284, -0.408], [-0.179 + 0.052 * side, 0.779, -0.388], 0.005)
  }
  // The rods and key cups follow the same centreline as the fingers.
  for (const y of [...stack, 1.143, 1.105, 0.937, 0.878, 0.818]) {
    const [x, , z] = bore(y)
    const r = 0.024 + (1.32 - y) * 0.049
    horn.rod(bronze, [x, y, z - r + 0.004], [x, y, z - r - 0.006], r * 0.62)
    horn.rod(glint, [x, y, z - r - 0.006], [x, y, z - r - 0.011], r * 0.54)
    if (stack.includes(y)) horn.oval(0xfff1cd, [x, y, z - r - 0.013], [0.013, 0.012, 0.005])
  }
  horn.bend(
    gold,
    [
      bore(0.74),
      [-0.223, 0.674, -0.362],
      [-0.297, 0.642, -0.412],
      [-0.367, 0.683, -0.46],
      [-0.388, 0.753, -0.482],
    ],
    0.052
  )
  horn.bend(
    glint,
    [
      [-0.167, 0.736, -0.38],
      [-0.191, 0.645, -0.397],
      [-0.288, 0.583, -0.416],
      [-0.384, 0.62, -0.444],
      [-0.428, 0.69, -0.473],
    ],
    0.008
  )
  horn.rod(bronze, [-0.176, 0.859, -0.35], [-0.362, 0.852, -0.509], 0.01)
  // Revolve two profiles with opposite winding to shade the inside of
  // the flared bell. The rolled lip is visible from either side.
  const base: Point = [-0.386, 0.74, -0.48]
  const tilt: Point = [-0.615, 0, 0.188]
  const profile = (points: number[][]) =>
    new T.LatheGeometry(
      points.map(([r, h]) => new T.Vector2(r, h)),
      22
    )
  horn.add(
    profile([
      [0.052, 0],
      [0.057, 0.145],
      [0.072, 0.219],
      [0.091, 0.255],
      [0.132, 0.29],
    ]),
    gold,
    base,
    tilt
  )
  horn.add(
    profile([
      [0.132, 0.29],
      [0.087, 0.25],
      [0.061, 0.195],
      [0.053, 0.14],
    ]),
    bronze,
    base,
    tilt
  )
  horn.add(
    profile([
      [0.053, 0.14],
      [0.046, 0.065],
      [0, 0],
    ]),
    0x592a20,
    base,
    tilt
  )
  const turn = new T.Euler(...tilt)
  const lip = new T.TorusGeometry(0.132, 0.007, 6, 26).rotateX(Math.PI / 2).translate(0, 0.29, 0)
  horn.add(lip.applyQuaternion(new T.Quaternion().setFromEuler(turn)), glint, base)
}

// Bits 0–2 close the left stack, bits 3–5 the right. A tenor sounds a
// whole step below the written pitch, with the same fingering an octave up.
const fingering = [2, 0, 63, 63, 31, 15, 23, 7, 7, 3, 1, 1]

export function saxPlayer() {
  const group = new T.Group()
  const cloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.81 })
  const metal = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.54, roughness: 0.27 })
  const base = new Part(),
    coat = new Part(),
    head = new Part(),
    eyes = new Part(),
    horn = new Part()
  stand(base)
  jacket(coat)
  portrait(head, eyes)
  tenor(horn)
  const lower = base.mesh(cloth)
  const body = coat.mesh(cloth, 0, 0.846, 0)
  const face = head.mesh(cloth, ...mouth)
  const blink = eyes.mesh(cloth, 0, 1.614, 0)
  const sax = horn.mesh(metal)
  group.add(lower, body)
  for (const part of [face, sax]) {
    part.position.sub(body.position)
    body.add(part)
  }
  blink.position.sub(new T.Vector3(...mouth))
  face.add(blink)

  // Two small segments per finger share a single instance buffer.
  const digits = new T.InstancedMesh(
    new T.SphereGeometry(1, 7, 5),
    new T.MeshStandardMaterial({ color: skin }),
    stack.length * 2
  )
  digits.instanceMatrix.setUsage(T.DynamicDrawUsage)
  digits.boundingSphere = new T.Sphere(new T.Vector3(-0.11, 1.115, -0.415), 0.25)
  sax.add(digits)
  const keys = stack.map((y, i) => {
    const [x, , z] = bore(y)
    const side = i < 3 ? 1 : -1
    return {
      home: new T.Vector3(x + 0.072 * side, y + 0.005, z - 0.013),
      tip: new T.Vector3(x, y, z - 0.05 - (1.32 - y) * 0.049),
      down: 0,
    }
  })
  const joint = new T.Vector3(),
    tip = new T.Vector3(),
    forward = new T.Vector3(0, 0, 1),
    axis = new T.Vector3(),
    segment = new T.Object3D()
  function finger(index: number, a: T.Vector3, b: T.Vector3) {
    segment.position.lerpVectors(a, b, 0.5)
    segment.scale.set(0.015, 0.014, 0.01 + 0.5 * a.distanceTo(b))
    segment.quaternion.setFromUnitVectors(forward, axis.subVectors(b, a).normalize())
    segment.updateMatrix()
    digits.setMatrixAt(index, segment.matrix)
  }
  let last = -Infinity
  function update(seconds: number, intensity: number, note: number, thanks = 0) {
    const t = seconds
    // At 75 bpm the player sways once per bar, lifting on half notes.
    const bar = (t * 2 * Math.PI) / 3.2
    const sway = Math.sin(bar) * (1 + 0.18 * Math.sin(0.5 * bar + 0.32))
    const lift = Math.sin(2 * bar - 0.42)
    body.rotation.set(-0.052 + 0.061 * intensity + 0.011 * lift - 0.13 * thanks, 0.086 * sway, 0.054 * sway)
    body.position.y = 0.846 + 0.008 * lift + 0.011 * intensity
    // Nodding around the reed keeps the lips touching through each stroke.
    face.rotation.set(0.06 * lift + 0.093 * (1 - intensity) - 0.16 * thanks, 0.052 * sway, -0.055 * intensity)
    const open = 1 - 0.89 * Math.max(0, Math.sin(1.61 * t) * intensity, Math.sin(t * 1.32) ** 100)
    blink.scale.y = open
    const mask = note ? fingering[(Math.round(note) + 2) % 12] : 0
    const blend = t > last ? 1 - Math.exp(-35 * (t - last)) : 1
    let changed = false
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i]
      const pressed = (mask >> i) & 1
      if (k.down === pressed && Number.isFinite(last)) continue
      changed = true
      k.down += (pressed - k.down) * blend
      if (Math.abs(pressed - k.down) < 0.01) k.down = pressed
      tip.copy(k.tip)
      tip.z -= 0.026 * (1 - k.down)
      joint.lerpVectors(k.home, tip, 0.47)
      joint.z -= 0.021
      finger(i * 2, k.home, joint)
      finger(i * 2 + 1, joint, tip)
    }
    last = t
    if (changed) digits.instanceMatrix.needsUpdate = true
  }
  update(0, 0, 0)
  function dispose() {
    for (const part of [lower, body, face, blink, sax, digits]) part.geometry.dispose()
    digits.dispose()
    digits.material.dispose()
    cloth.dispose()
    metal.dispose()
  }
  return { group, update, dispose }
}
