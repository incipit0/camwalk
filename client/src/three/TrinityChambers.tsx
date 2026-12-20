import { useEffect, useMemo } from 'react'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Vec2 } from '../geo'
import { build, disposeGroup, type Kit } from './kit'
import { buildingLevel } from './foundations'
import { Panels } from './MarketPhoto'
import { nightGlow } from './materials'
import { sidneyPhotos } from './sidneyPhotos'
import { length, yawOf } from './streetPlan'

// No. 62 is the gabled end of the 1959–61 Oakes block. Photo 102 shows
// the gallery and the underside of the oriel. Photo 145 shows the whole
// return, looking past the K6 boxes at Holy Trinity, before the shop changed.
type Wall = [Vec2, Vec2]
const front: Wall = [
  [225.3, -196],
  [223.79, -200.98],
]
const end: Wall = [front[1], [206.04, -196.37]]
const width = length(...front),
  depth = length(...end)
const stone = 'portland:#ffeac6',
  trim = '#d4b990',
  bronze = 'metal:#5c5147',
  frame = '#20232a'
const reveal = '#7b6851'
const center = width / 2

function molding(k: Kit, w: number) {
  for (const [y, h, d] of [
    [4.19, 0.07, 0.287],
    [4.25, 0.063, 0.34],
    [7.878, 0.075, 0.235],
    [7.948, 0.061, 0.299],
    [10.92, 0.123, 0.248],
  ])
    k.box(w / 2, y, d / 2, w + 0.07, h, d, y === 7.878 ? reveal : trim)
}

function leadedWindow(k: Kit, w: number, base: number, h: number, lights: number) {
  const y = base + h / 2
  k.box(0, y, 0.058, w, h, 0.132, reveal)
  k.box(0, y, 0.128, w - 0.092, h - 0.08, 0.029, 'glass:#827961')
  for (const dx of [-1, 1]) {
    k.box(dx * (w / 2 + 0.014), y, 0.12, 0.103, h + 0.1, 0.188, stone)
    k.box(dx * (w / 2 - 0.062), y, 0.149, 0.029, h, 0.049, bronze)
  }
  for (let i = 1; i < lights; i++) k.box((i / lights - 0.5) * w, y, 0.139, 0.104, h, 0.158, trim)
  const rows = Math.round(h / 0.277)
  for (let i = 1; i < rows; i++) k.box(0, base + (i * h) / rows, 0.148, w, 0.012, 0.015, bronze)
  for (let i = 0; i < lights; i++)
    for (let j = 1; j < 3; j++) k.box(((i + j / 3) / lights - 0.5) * w, y, 0.15, 0.012, h, 0.012, bronze)
  if (h > 1.8) k.box(0, y + 0.24, 0.167, w, 0.089, 0.112, trim)
  k.box(0, base - 0.073, 0.138, w + 0.291, 0.135, 0.285, stone)
  k.box(0, base + h + 0.078, 0.136, w + 0.343, 0.129, 0.298, stone)
}

function oriel(k: Kit) {
  // Three real planes keep the side lights visible as the viewer goes around
  // the corner. Return edges span the 59 cm projection of the front face.
  const a = 0.8,
    b = 1.35,
    projection = 0.59
  const planes: Wall[] = [
    [
      [-b, 0],
      [-a, projection],
    ],
    [
      [-a, projection],
      [a, projection],
    ],
    [
      [a, projection],
      [b, 0],
    ],
  ]
  for (const plane of planes) {
    const [[x, z]] = plane,
      w = length(...plane)
    k.at(x, 0, z, yawOf(...plane), () => {
      k.box(w / 2, 7.894, -0.093, w, 5.996, 0.314, stone)
      k.at(w / 2, 0, 0, 0, () => {
        leadedWindow(k, w - 0.167, 5.12, 2.12, plane === planes[1] ? 2 : 1)
        leadedWindow(k, w - 0.167, 8.48, 1.52, plane === planes[1] ? 2 : 1)
        for (const [y, h] of [
          [5.008, 0.087],
          [7.946, 0.083],
          [10.64, 0.073],
        ])
          k.box(0, y, 0.193, w + 0.122, h, 0.169, trim)
      })
      k.box(0.023, 7.888, 0.093, 0.158, 5.832, 0.275, stone)
      k.box(w - 0.023, 7.888, 0.093, 0.158, 5.832, 0.275, stone)
    })
  }
  // Stone corbel tapering back to the wall beneath the bay.
  function profile(t: number): [number, number, number][] {
    const y = 4.352 + t * 0.603
    const d = 0.108 + 0.71 * (1 - Math.cos(t * Math.PI * 0.5))
    return [
      [-1.43, y, 0.1],
      [-0.84, y, d],
      [0.84, y, d],
      [1.43, y, 0.1],
    ]
  }
  for (let i = 0; i < 12; i++) {
    const low = profile(i / 12),
      high = profile((i + 1) / 12)
    for (let j = 0; j < 3; j++) {
      k.tri(low[j], low[j + 1], high[j + 1], stone)
      k.tri(low[j], high[j + 1], high[j], stone)
    }
  }
  // The gable is plain ashlar. The existing roof behind it follows the LiDAR ridge.
  for (const sign of [-1, 1]) {
    k.tri([0, 11.35, 0.13], [sign * center, 11.35, 0.13], [0, 14, 0.13], stone)
    const pitch = Math.atan2(2.66, center)
    k.box(
      sign * center * 0.5,
      12.678,
      0.041,
      Math.hypot(center, 2.66) + 0.129,
      0.141,
      0.352,
      trim,
      0,
      0,
      -sign * pitch
    )
  }
  k.box(0, 11.058, 0.375, 1.766, 0.39, 1.04, stone, -0.322)
  k.box(0, 10.78, 0.376, 1.948, 0.093, 1.153, trim)
}

function streetFace(k: Kit) {
  k.box(center, 7.77, -0.017, width, 7.276, 0.257, stone)
  k.box(center, 3.627, 0.065, width, 0.994, 0.213, stone)
  molding(k, width)
  for (const s of [-1, 1]) {
    const x = center + s * (center - 0.227)
    k.box(x, 2.064, 0.11, 0.454, 4.19, 0.251, stone)
    k.box(x, 0.367, 0.15, 0.473, 0.735, 0.305, 'stone:#cbb296')
    for (const y of [0.321, 0.742, 0.85, 3.25]) k.box(x, y, 0.177, 0.506, 0.056, 0.29, trim)
    k.box(x - s * 0.2, 1.733, 0.236, 0.043, 2.797, 0.062, trim)
  }
  // Pace the steelwork from the left and right shop windows in the photo.
  const span = width - 0.913
  for (const x of [center - span / 2, center - 1.034, center, center + 0.744, center + span / 2]) {
    k.box(x, 1.322, 0.158, 0.068, 2.601, 0.142, frame)
    k.box(x - 0.006, 1.341, 0.229, 0.016, 2.486, 0.016, 'metal:#716557')
  }
  for (const [y, h] of [
    [0.093, 0.126],
    [2.578, 0.084],
    [3.13, 0.068],
  ])
    k.box(center, y, 0.161, span, h, 0.136, frame)
  for (let j = 0; j <= 14; j++) k.box(center + (j / 14 - 0.5) * span, 2.85, 0.15, 0.039, 0.544, 0.108, frame)
  k.box(center - 0.14, 0.146, 0.159, 1.765, 0.209, 0.132, frame)
  for (const s of [-1, 1]) {
    const x = center + s * 0.078
    for (const y of [0.982, 1.337]) k.rod(x, y, 0.191, x, y, 0.313, 0.016, frame)
    k.box(x, 1.161, 0.312, 0.053, 0.446, 0.057, frame)
  }
  k.box(center - 0.14, 0.033, 0.152, 1.858, 0.064, 0.526, 'stone:#c8bcaa')
  // Matching warm downlights and the weathered brass surround.
  for (let i = 0; i < 8; i++) k.box(0.73 + i * 0.532, 3.125, 0.131, 0.122, 0.018, 0.026, '!#ffedc7')
  k.box(center, 3.169, 0.191, span, 0.042, 0.105, bronze)
  k.at(center, 0, 0, 0, () => oriel(k))
  const pipe = width - 0.1
  k.cyl(pipe, 5.458, 0.306, 0.048, 0.048, 10.856, 'metal:#353132', 10)
  for (const y of [0.75, 2.832, 4.307, 6.77, 9.09]) k.cyl(pipe, y, 0.302, 0.066, 0.066, 0.094, frame, 10)
  k.box(pipe - 0.359, 3.934, 0.222, 0.177, 0.344, 0.092, 'metal:#988676')
  k.rod(pipe - 0.359, 3.89, 0.24, pipe - 0.359, 5.396, 1.371, 0.024, 'metal:#b5ac99')
}

function churchSide(k: Kit) {
  k.box(depth * 0.5, 5.692, 0.018, depth, 11.429, 0.184, stone)
  molding(k, depth)
  // The return is masonry with four pairs of upper windows and a single
  // wider window behind the iron fence. There is no second shop here.
  for (const x of [3.98, 7.39, 10.91, 14.37]) {
    k.at(x, 0, 0, 0, () => {
      leadedWindow(k, 1.449, 5.12, 2.12, 2)
      leadedWindow(k, 1.449, 8.48, 1.52, 2)
    })
  }
  k.at(5.657, 0, 0, 0, () => leadedWindow(k, 3.638, 0.87, 2.169, 4))
  for (const x of [1.53, 9.851, 15.369]) {
    k.rod(x, 3.548, 0.11, x, 3.222, 0.506, 0.03, bronze)
    k.box(x, 3.214, 0.52, 0.216, 0.124, 0.296, 'metal:#80725d')
    k.box(x, 3.146, 0.52, 0.172, 0.022, 0.22, '!#f4d3a2')
  }
  const start = 0.628,
    w = depth - start - 0.2
  k.box(start + w / 2, 0.145, 0.208, w, 0.31, 0.369, 'stone:#ad9273')
  for (const y of [0.348, 1.36]) k.box(start + w / 2, y, 0.29, w, 0.042, 0.051, frame)
  for (let j = 0; j <= 109; j++) {
    const x = start + (w * j) / 109
    const r = j % 10 === 0 ? 0.028 : 0.014
    k.cyl(x, 0.909, 0.296, r, r, 1.237, frame, 6)
    k.cyl(x, 1.553, 0.296, 0.004, 0.033, 0.106, frame, 6)
  }
}

// Narrow geometric lettering standing proud of the stone. The baselines
// stay straight even in oblique, magnified views down the street.
function lettering() {
  const m = new T.Shape()
  m.moveTo(-0.26, 0)
  for (const [x, y] of [
    [-0.26, 0.51],
    [-0.196, 0.51],
    [0, 0.196],
    [0.196, 0.51],
    [0.26, 0.51],
    [0.26, 0],
    [0.202, 0],
    [0.202, 0.398],
    [0, 0.077],
    [-0.202, 0.398],
    [-0.202, 0],
  ])
    m.lineTo(x, y)
  m.closePath()
  const o = new T.Shape()
  o.absarc(0, 0.255, 0.263, 0, 2 * Math.PI)
  const counter = new T.Path()
  counter.absarc(0, 0.255, 0.205, 0, 2 * Math.PI, true)
  o.holes.push(counter)
  const d = new T.Shape()
  d.moveTo(-0.21, 0)
  d.lineTo(0, 0)
  d.absarc(0, 0.255, 0.255, -Math.PI / 2, Math.PI / 2)
  d.lineTo(-0.21, 0.51)
  d.closePath()
  const hole = new T.Path()
  hole.moveTo(-0.152, 0.452)
  hole.lineTo(0, 0.452)
  hole.absarc(0, 0.255, 0.197, Math.PI / 2, -Math.PI / 2, true)
  hole.lineTo(-0.152, 0.058)
  hole.closePath()
  d.holes.push(hole)
  const parts = [m, o, d, o].map((path, i) =>
    new T.ExtrudeGeometry(path, {
      depth: 0.025,
      curveSegments: 18,
      bevelSegments: 1,
      bevelSize: 0.003,
      bevelThickness: 0.003,
    }).translate((i - 1.5) * 0.629, 0, 0)
  )
  const geometry = mergeGeometries(parts)
  parts.forEach((g) => g.dispose())
  const letters = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ color: '#1b263f', metalness: 0.37, roughness: 0.43 })
  )
  letters.castShadow = letters.receiveShadow = true
  const yaw = yawOf(...front)
  letters.position
    .set(front[0][0], 3.351, front[0][1])
    .add(new T.Vector3(center, 0, 0.177).applyAxisAngle(new T.Vector3(0, 1, 0), yaw))
  letters.rotation.y = yaw
  return letters
}

function exterior() {
  const root = build((k) => {
    k.at(front[0][0], 0, front[0][1], yawOf(...front), () => streetFace(k))
    k.at(end[0][0], 0, end[0][1], yawOf(...end), () => churchSide(k))
  })
  root.add(lettering())
  // Separate planes for the recessed double door, displays and fanlights.
  const p = new Panels(960, 1236)
  const sample = sidneyPhotos.get('/sidney-south/102.jpg')
  const left = 0.45 / width,
    right = 1 - left,
    jamb = 0.5 - 1.034 / width,
    other = 0.5 + 0.744 / width
  p.patch(front, left, jamb, 0.106, 2.588, [330, 714, 439, 712, 437, 954, 327, 944], 0.125)
  p.patch(front, jamb, 0.5, 0.18, 2.589, [456, 715, 530, 715, 528, 964, 455, 956], 0.064)
  p.patch(front, 0.5, other, 0.18, 2.589, [545, 715, 622, 710, 629, 972, 544, 963], 0.065)
  p.patch(front, other, right, 0.108, 2.588, [639, 699, 794, 695, 803, 988, 645, 968], 0.126)
  for (let j = 0; j < 14; j++) {
    const u = left + ((right - left) * j) / 14
    const x = 331 + j * 33,
      y = 658 - j * 3
    p.patch(
      front,
      u,
      u + (right - left) / 14,
      2.568,
      3.128,
      [x, y, x + 21, y - 2, x + 21, y + 44, x, y + 46],
      0.1
    )
  }
  const glass = new T.MeshStandardMaterial({
    map: sample,
    emissive: 0xfff2db,
    emissiveMap: sample,
    emissiveIntensity: 0.462,
    roughness: 0.19,
    metalness: 0.18,
    envMapIntensity: 1.39,
  })
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.nightGlow = nightGlow
    shader.uniforms.oppositeLevel = { value: buildingLevel('w229676052') }
    shader.uniforms.opposite = { value: sidneyPhotos.get('/sidney-south/99.jpg') }
    shader.vertexShader =
      'varying vec3 pane;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\npane=(modelMatrix*vec4(position,1.)).xyz;'
      )
    shader.fragmentShader =
      'uniform float nightGlow, oppositeLevel; uniform sampler2D opposite; varying vec3 pane;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
      #include <emissivemap_fragment>
      // Intersect the reflected view with the measured M&S frontage.
      // Fade out at the edge of the photograph to avoid repeating its sign.
      vec3 direction=normalize(pane-cameraPosition);
      vec3 facing=normalize(vec3(4.98,0.,-1.51));
      vec3 ray=reflect(direction,facing);
      vec2 span=normalize(vec2(13.63,31.44));
      vec2 ortho=vec2(span.y,-span.x);
      vec2 a=vec2(237.7,-210.63);
      float travel=dot(a-pane.xz,ortho)/max(.09,dot(ray.xz,ortho));
      vec3 hit=pane+ray*travel;
      hit.y-=oppositeLevel;
      float u=dot(hit.xz-a,span)/23.74;
      float v=(hit.y+1.)/(10.8+3.1*u);
      vec2 st=vec2(.056+.94*u,.06+v);
      float mask=smoothstep(-.04,.053,u)*(1.-smoothstep(.888,1.,u))*smoothstep(-1.2,.22,hit.y);
      float f=.229+.49*pow(1.-clamp(dot(ray,facing),0.,1.),3.);
      vec3 reflection=texture2D(opposite,st).rgb;
      totalEmissiveRadiance*=1.+nightGlow*.87;
      totalEmissiveRadiance=mix(totalEmissiveRadiance,reflection*1.59,f*mask*(1.-nightGlow*.89));
      diffuseColor.rgb*=.508;
    `
      )
  }
  const display = new T.Mesh(p.geometry(), glass)
  display.receiveShadow = true
  root.add(display)
  // Project the small exhibition banner shown in the shop photograph onto
  // a folded blade, viewed from either end of Sidney Street.
  const flag = new Panels(960, 1236)
  const at = (z: number, x = width - 0.459): Vec2 => [
    front[0][0] + ((front[1][0] - front[0][0]) * x - (front[1][1] - front[0][1]) * z) / width,
    front[0][1] + ((front[1][1] - front[0][1]) * x + (front[1][0] - front[0][0]) * z) / width,
  ]
  flag.patch([at(0.407), at(1.368)], 0, 1, 3.855, 5.364, [866, 273, 762, 157, 851, 413, 891, 365], 0)
  const surface = flag.geometry()
  const vertices = surface.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const f = flag.uv[i * 2]
    const u = (i % 3) / 2
    const [x, z] = at(0.407 + 0.961 * u, width - 0.459 + (u === 0.5 ? 0.108 : 0) + Math.sin(f * 12) * 0.017)
    vertices.setXYZ(i, x, vertices.getY(i) - (1 - u) * 1.281 + (1 - u) * (5.364 - vertices.getY(i)) * 0.676, z)
  }
  surface.computeVertexNormals()
  const cloth = new T.Mesh(
    surface,
    new T.MeshStandardMaterial({
      map: sample,
      color: new T.Color().setScalar(1.83),
      side: T.DoubleSide,
      roughness: 0.84,
    })
  )
  cloth.castShadow = cloth.receiveShadow = true
  root.add(cloth)
  return root
}

export function TrinityChambers() {
  const model = useMemo(exterior, [])
  useEffect(() => () => disposeGroup(model), [model])
  return <primitive object={model} />
}
