import { useEffect, useMemo } from 'react'
import * as T from 'three'
import type { Vec2 } from '../geo'
import { build, disposeGroup, paintedSheet, type Kit } from './kit'
import { buildingLevel } from './foundations'
import { Panels } from './MarketPhoto'
import { nightGlow } from './materials'
import { sidneyPhotos } from './sidneyPhotos'
import { trackReflection } from './textureDetail'
import { length, yawOf } from './streetPlan'

// Two faces of the former Joshua Taylor block. All dimensions are metres
// along the surveyed wall. The glazing turns the actual corner of the lane.
type Wall = [Vec2, Vec2]
const paint = '#242933',
  bronze = 'metal:#bc965f',
  alabaster = '#ece3d4'
const sash = '#392f2b',
  soot = '#272426'
const widthOfOptician = 5.9
const rear: Vec2 = [179.55, -266.92]

function arch(
  k: Kit,
  x: number,
  y: number,
  depth: number,
  r: number,
  rise: number,
  width: number,
  tint: string
) {
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 16,
      b = ((i + 1) * Math.PI) / 16
    const u = x + r * Math.cos(a),
      v = y + rise * Math.sin(a)
    const U = x + r * Math.cos(b),
      V = y + rise * Math.sin(b)
    k.box(
      (u + U) / 2,
      (v + V) / 2,
      depth,
      Math.hypot(U - u, V - v) + 0.008,
      width,
      width * 1.17,
      tint,
      0,
      0,
      Math.atan2(V - v, U - u)
    )
  }
}

// Double-hung sashes. Glazing is inset behind stepped joinery so the
// highlights on each meeting rail move independently of the glass.
function windowBay(k: Kit, x: number, y: number, w: number, h: number, pale: boolean, arched = false) {
  const wood = pale ? '#f4ebd8' : sash
  k.box(x, y, 0.155, w + 0.12, h + 0.12, 0.125, soot)
  k.box(x, y, 0.218, w - 0.066, h - 0.05, 0.03, pale ? 'sash:#eeecde' : 'sash:#a99584')
  for (const dx of [-1, 1]) {
    k.box(x + dx * (w / 2 - 0.025), y, 0.243, 0.083, h, 0.116, wood)
    k.box(x + dx * (w / 2 + 0.082), y, 0.198, 0.095, h + 0.11, 0.254, pale ? alabaster : '#ac6145')
  }
  for (const dy of [-1, 1]) k.box(x, y + dy * h * 0.489, 0.244, w, 0.078, 0.122, wood)
  k.box(x, y + 0.021, 0.245, w, 0.049, 0.082, wood)
  if (arched) k.box(x, y, 0.251, 0.061, h, 0.085, sash)
  k.box(x, y - h / 2 - 0.09, 0.21, w + 0.43, 0.138, 0.43, pale ? '#cfbfa6' : '#67534b')
  k.box(x, y - h / 2 - 0.03, 0.277, w + 0.49, 0.063, 0.346, pale ? alabaster : '#514441')
  if (arched) {
    arch(k, x, y + h * 0.43, 0.233, w * 0.5 + 0.085, 0.378, 0.128, '#95462e')
    k.box(x, y + h / 2 + 0.126, 0.26, 0.21, 0.318, 0.21, '#71412e')
  } else {
    k.box(x, y + h / 2 + 0.106, 0.201, w + 0.35, 0.137, 0.267, pale ? alabaster : '#c28c76')
    k.box(x, y + h / 2 + 0.199, 0.239, w + 0.423, 0.059, 0.304, pale ? '#dacdb9' : '#e8b298')
  }
}

function upperFloors(k: Kit, width: number) {
  const g = width - widthOfOptician
  // The Environment Agency surface rises to 14.3 m behind the four-storey
  // red brick parapet, then steps down to the painted corner at No. 57.
  k.box(g / 2, 8.655, -0.216, g, 9.846, 0.696, 'brick:#dfb09a')
  for (let i = 0; i < 5; i++) {
    const x = (g * (i + 0.5)) / 5
    windowBay(k, x, 5.32, 1.58, 2.43, false, true)
    windowBay(k, x, 8.878, 1.49, 2.31, false)
    windowBay(k, x, 11.89, 1.426, 1.89, false)
  }
  for (const y of [7.086, 10.569, 13.294, 13.59]) k.box(g / 2, y, 0.082, g + 0.046, 0.133, 0.387, '#934e38')
  for (const x of [0.104, g - 0.105]) {
    for (let i = 0; i < 18; i++)
      k.box(x, 4.14 + i * 0.532, 0.147, i % 2 ? 0.27 : 0.385, 0.231, 0.122, '#e1aa91')
    k.cyl(x, 8.563, 0.284, 0.066, 0.066, 9.742, 'metal:#362b26', 10)
    for (const y of [5.346, 8.154, 10.784, 13.22]) k.cyl(x, y, 0.284, 0.088, 0.088, 0.102, '#3b302b', 10)
  }
  k.box(g / 2, 13.7, -0.244, g + 0.152, 0.163, 1.157, 'stone:#cfbd9b')
  k.at(g, 0, 0, 0, () => {
    const w = widthOfOptician
    k.box(w / 2, 6.96, -0.21, w, 6.399, 0.682, 'stone:#fff5d9')
    for (const x of [w * 0.26, w * 0.71]) {
      windowBay(k, x, 5.282, 1.25, 2.165, true)
      windowBay(k, x, 8.31, 1.222, 1.93, true)
    }
    for (const y of [6.709, 6.843, 9.769, 9.96, 10.141])
      k.box(w * 0.5, y, 0.095, w + 0.067, 0.107, y > 9 ? 0.475 : 0.316, alabaster)
    for (let j = 0; j < 22; j++) k.box(0.129 + j * 0.266, 9.858, 0.241, 0.11, 0.157, 0.124, '#ddcfb7')
    k.box(w * 0.5, 11.18, -0.612, w, 2.36, 0.14, 'slate:#89919e', -0.523)
    for (const x of [1.663, 4.1]) {
      k.box(x, 10.951, -0.401, 1.334, 1.455, 1.031, '#48413b')
      k.box(x, 10.923, 0.123, 1.119, 1.241, 0.067, 'sash:#f2e6da')
      k.box(x, 11.72, -0.41, 1.563, 0.136, 1.454, 'slate:#77767d')
    }
  })
}

function optician(k: Kit, w: number, side: boolean) {
  if (!side) {
    k.cyl(0, 3.066, 0.902, 0.356, 0.356, 0.13, paint, 40, 0, 0, Math.PI / 2)
    k.rod(0, 3.068, 0.24, 0, 3.068, 0.607, 0.036, paint)
    k.rod(0, 3.578, 0.19, 0, 3.405, 0.945, 0.029, paint)
    k.rod(0, 3.404, 0.902, 0, 3.465, 0.902, 0.025, paint)
  }
  const cut = side ? [0, w * 0.39, w * 0.661, w] : [0, w * 0.342, w * 0.658, w]
  k.box(w / 2, 3.405, 0.114, w, 0.747, 0.39, paint)
  for (const [y, h, d] of [
    [2.997, 0.115, 0.383],
    [3.099, 0.062, 0.351],
    [3.706, 0.076, 0.366],
    [3.811, 0.091, 0.424],
    [3.889, 0.048, 0.465],
  ]) {
    k.box(w / 2, y, 0.183, w + 0.067, h, d, paint)
  }
  for (let i = 0; i < 3; i++) {
    const a = cut[i],
      b = cut[i + 1],
      x = (a + b) / 2,
      s = b - a
    const door = !side && i === 1
    if (!door) {
      if (!side) eyewear(k, x, s)
      k.box(x, 0.247, 0.164, s, 0.475, 0.376, paint)
      for (const y of [0.085, 0.392, 0.465]) k.box(x, y, 0.293, s, 0.058, 0.174, '#343942')
      k.box(x, 0.245, 0.355, s - 0.25, 0.176, 0.028, '#30343b')
    } else {
      // Recessed threshold, top light, returns and brass pull.
      k.box(x, 0.034, 0.19, s, 0.051, 0.518, 'stone:#c4bab1')
      k.box(x, 2.433, 0.164, s, 0.089, 0.128, paint)
      k.box(x, 0.147, 0.027, s, 0.298, 0.034, '#655c55')
      k.box(x, 1.29, 0.124, 0.056, 2.327, 0.042, '#494648')
      for (const dx of [-0.48, 0.48]) k.box(x + dx, 2.804, 0.083, 0.611, 0.021, 0.081, '!#ffebca')
      k.box(x, 0.143, 0.147, s, 0.147, 0.135, paint)
      for (const y of [0.82, 1.34]) k.rod(b - 0.28, y, 0.111, b - 0.28, y, 0.26, 0.014, bronze)
      k.rod(b - 0.28, 0.77, 0.26, b - 0.28, 1.39, 0.26, 0.023, bronze)
    }
    if (!side) arch(k, x, 2.459, 0.273, s / 2 - 0.044, 0.49, 0.061, paint)
    if (side) k.box(x, 1.718, 0.263, 0.041, 2.522, 0.068, '#242432')
  }
  for (const x of cut) {
    const heavy = x === 0 || x === w
    k.box(x, 1.535, 0.212, heavy ? 0.189 : 0.106, 3.026, heavy ? 0.341 : 0.229, paint)
    k.box(x, 1.568, 0.324, heavy ? 0.084 : 0.039, 2.81, heavy ? 0.139 : 0.04, '#373c44')
    if (heavy) {
      k.box(x, 3.382, 0.319, 0.234, 0.79, 0.275, paint)
      for (const [y, d] of [
        [0.21, 0.305],
        [2.949, 0.248],
        [3.668, 0.285],
        [3.863, 0.329],
      ])
        k.box(x, y, 0.303, d, 0.105, d, paint)
      k.cyl(x, 3.867, 0.371, 0.124, 0.124, 0.198, paint, 14, Math.PI / 2)
    }
  }
}

function passage(k: Kit, w: number) {
  const stop = 8.02
  k.box(2.38, 6.971, -0.063, 4.76, 6.453, 0.374, 'stone:#fff5e2')
  for (const x of [1.24, 3.45])
    for (const y of [5.31, 8.341]) {
      k.box(x, y, 0.142, 1.664, 2.282, 0.064, '#e4d7c0')
      k.box(x, y, 0.176, 1.539, 2.093, 0.021, '#f7e9cd')
      k.box(x, y - 1.118, 0.177, 1.75, 0.096, 0.157, alabaster)
    }
  k.box(2.387, 10.056, 0.085, 4.89, 0.229, 0.429, alabaster)
  k.box((w + 4.76) / 2, 6.26, -0.102, w - 4.76, 5.412, 0.416, 'stone:#d1aa76')
  for (let j = 0; j < 8; j++) {
    const x = 5.714 + ((w - 4.76) / 8) * j
    for (const y of [4.948, 7.567]) windowBay(k, x, y, 0.881, 1.717, true)
  }
  k.box(w / 2 + 2.323, 8.997, 0.097, w - 4.63, 0.134, 0.301, 'stone:#c1a177')
  optician(k, stop, true)
  k.box((w + stop) / 2, 1.766, -0.035, w - stop, 3.56, 0.225, 'brick:#caa284')
  for (let j = 0; j < 5; j++) {
    const x = stop + ((j + 0.5) * (w - stop)) / 5
    k.box(x, 1.598, 0.096, 2.325, 3.187, 0.113, paint)
    k.box(x, 1.743, 0.157, 2.066, 2.46, 0.071, 'shopWindow:#c1b7a4')
    k.box(x, 1.75, 0.215, 0.074, 2.64, 0.12, paint)
  }
  k.box((w + stop) / 2, 3.462, 0.126, w - stop, 0.636, 0.23, '#433a34')
  k.box((w + stop) / 2, 3.808, 0.175, w - stop, 0.12, 0.365, '#5a4c42')
}

// The storefront reference shows the shelves but does not resolve individual
// packaging. Make one deterministic strip of stock and light it in the recess.
function shelves(c: CanvasRenderingContext2D) {
  const palette = [
    '#bba47d',
    '#f8efe0',
    '#af5371',
    '#518686',
    '#dad5c4',
    '#423e4e',
    '#d9b4b3',
    '#a36247',
    '#88a478',
    '#eee9d6',
  ]
  c.fillStyle = '#242126'
  c.fillRect(0, 0, 1536, 768)
  for (let row = 0; row < 6; row++) {
    const y = 764 - row * 116
    for (let j = 0; j < 48; j++) {
      const t = Math.floor(j / 4) * 31 + row * 7
      const h = 58 + (t % 34)
      const x = j * 32 + 3
      const tint = palette[(t + Math.floor(j / 2)) % palette.length]
      const wash = c.createLinearGradient(x, 0, x + 26, 0)
      wash.addColorStop(0, '#615458')
      wash.addColorStop(0.17, tint)
      wash.addColorStop(0.74, tint)
      wash.addColorStop(1, '#3f3a42')
      c.fillStyle = wash
      c.beginPath()
      c.roundRect(x, y - h, 26, h, t % 3 === 1 ? 7 : 1)
      c.fill()
      c.fillStyle = t % 3 ? '#353031' : '#ece1c9'
      c.fillRect(x + 4, y - h - 7, 18, 8)
      c.fillStyle = 'rgba(255,245,227,.83)'
      c.fillRect(x + 4, y - h * 0.68, 17, h * 0.41)
      c.fillStyle = '#67434e'
      for (let n = 0; n < 3; n++) c.fillRect(x + 6, y - h * 0.61 + 4 * n, n === 2 ? 7 : 12, 2)
    }
    c.fillStyle = '#b9b5af'
    c.fillRect(0, y, 1536, 9)
    c.fillStyle = '#f3eddb'
    for (let n = 0; n < 24; n++) c.fillRect(64 * n + 8, y, 22, 8)
    const shade = c.createLinearGradient(0, y - 106, 0, y)
    shade.addColorStop(0, 'rgba(255,229,194,.26)')
    shade.addColorStop(1, 'rgba(0,0,0,.41)')
    c.fillStyle = shade
    c.fillRect(0, y - 107, 1536, 107)
  }
  for (let n = 0; n < 5; n++) {
    c.fillStyle = '#423a40'
    c.fillRect(n * 384 - 4, 0, 9, 768)
    c.fillStyle = '#f9e4cc'
    c.fillRect(n * 384 + 9, 54, 366, 7)
  }
}

// Trace the view through the glass to a shelf, ceiling or floor behind
// the door. The building collision surface can remain at the shop entrance.
function interior(geometry: T.BufferGeometry) {
  const { map, onBeforeRender } = paintedSheet(1536, 768, shelves)
  map.wrapS = T.RepeatWrapping
  const material = new T.MeshBasicMaterial({ map })
  material.onBeforeRender = onBeforeRender
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 pos,wall,eyeRay;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\npos=position;wall=normal;eyeRay=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;'
      )
    shader.fragmentShader =
      'varying vec3 pos,wall,eyeRay;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
       vec3 ray=normalize(eyeRay);
       float shelf=2.95/max(.23,dot(-ray,wall));
       float floorOrCeiling=(ray.y<0.?pos.y:2.94-pos.y)/max(.0001,abs(ray.y));
       float dist=min(shelf,floorOrCeiling);
       vec3 q=pos+dist*ray;
       float across=dot(q.xz,wall.zx*vec2(1.,-1.));
       vec3 merchandise=texture2D(map,vec2(across*.155,q.y/2.94)).rgb;
       vec2 tiles=fract(vec2(across,dist)*1.53);
       float bulb=step(.17,tiles.x)*step(tiles.x,.86)*step(.38,tiles.y)*step(tiles.y,.58);
       vec3 ceiling=vec3(.24,.233,.21)+vec3(.82,.83,.78)*bulb;
       vec3 floorColor=vec3(.19,.17,.15)*(.68+.32*smoothstep(.0,.027,min(tiles.x,tiles.y)));
       vec3 room=mix(merchandise,ray.y>0.?ceiling:floorColor,step(floorOrCeiling,shelf));
       diffuseColor.rgb*=room*vec3(.78,.84,.94);
    `
      )
  }
  return new T.Mesh(geometry, material)
}

// The brass rims, bridge and velvet display steps sit just behind the
// reflective surface. Keep the small components in the existing batches.
function eyewear(k: Kit, x: number, w: number) {
  const span = w - 0.32
  for (let r = 0; r < 2; r++) {
    const y = 0.61 + r * 0.236
    k.box(x, y, 0.201, span, 0.059, 0.163, '#47372f')
    k.box(x, y - 0.022, 0.284, span, 0.016, 0.006, '!#e0ba7f')
    for (let i = 0; i < 5; i++) {
      const u = x + (i - 2) * span * 0.197
      const metal = (r + i) % 2 === 1 ? 'metal:#d8a970' : '#231f22'
      k.box(u, y + 0.046, 0.223, 0.178, 0.038, 0.099, '#cdbda9')
      for (const side of [-1, 1]) {
        const cx = u + side * 0.038
        for (let n = 0; n < 10; n++) {
          const a = (n * Math.PI) / 5,
            b = a + Math.PI / 5
          k.rod(
            cx + 0.031 * Math.cos(a),
            y + 0.096 + 0.023 * Math.sin(a),
            0.261,
            cx + 0.031 * Math.cos(b),
            y + 0.096 + 0.023 * Math.sin(b),
            0.261,
            0.0033,
            metal,
            5
          )
        }
        k.rod(cx + 0.031 * side, y + 0.099, 0.26, cx + 0.026 * side, y + 0.09, 0.172, 0.0034, metal, 5)
      }
      k.rod(u - 0.01, y + 0.103, 0.261, u + 0.01, y + 0.103, 0.261, 0.0034, metal, 5)
    }
  }
}

const shopBays = [0, 0.208, 0.393, 0.584, 0.785, 1]
function pharmacy(k: Kit, w: number) {
  k.box(w / 2, 3.409, 0.113, w, 0.627, 0.387, '#201e21')
  for (const y of [3.065, 3.75, 3.832]) k.box(w / 2, y, 0.209, w, 0.085, 0.347, '#29282a')
  k.box(w / 2, 2.834, 0.118, w, 0.44, 0.317, '#e6ded1')
  for (let i = 0; i < shopBays.length - 1; i++) {
    const x0 = w * shopBays[i],
      x1 = w * shopBays[i + 1],
      x = (x0 + x1) / 2,
      s = x1 - x0
    const door = i === 1 || i === 4
    k.box(x, 1.475, 0.051, s, 2.8, 0.092, '#383433')
    if (!door) {
      k.box(x, 0.181, 0.167, s, 0.327, 0.321, '#28282b')
      // Street-facing display cases with product and shelf edges at different depths.
      for (let shelf = 0; shelf < 5; shelf++) {
        const y = 0.405 + shelf * 0.312
        k.box(x, y, 0.223, s - 0.14, 0.032, 0.159, shelf % 2 ? '#dbd5d0' : '#ede7e2')
        for (let j = 0; j < 12; j++) {
          const t = Math.floor(j / 3) + shelf * 4 + i
          const c = ['#324b75', '#f6e7d4', '#af6587', '#dbdcc5', '#59989c', '#b79a7d', '#e5dbda'][t % 7]
          const u = x + ((j - 5.5) * (s - 0.42)) / 12
          const h = 0.167 + 0.031 * (t % 4)
          k.box(u, y + h / 2 + 0.019, 0.212, 0.112, h, 0.11, c)
          k.box(u, y + 0.074, 0.272, 0.104, 0.046, 0.012, '#f0eadd')
          for (const v of [0.068, 0.08]) k.box(u, y + v, 0.279, 0.058, 0.004, 0.003, '#6e6570')
          if (t % 2) k.box(u, y + h + 0.034, 0.218, 0.086, 0.034, 0.074, '#303336')
        }
      }
    } else {
      k.box(x, 0.029, 0.203, s, 0.04, 0.5, 'stone:#747371')
      for (const dx of [-0.035, 0.035]) {
        k.box(x + dx, 1.329, 0.214, 0.037, 2.6, 0.1, 'metal:#c7bcab')
        k.rod(x + dx * 5.1, 0.798, 0.308, x + dx * 5.1, 1.535, 0.308, 0.021, 'metal:#dfdacf')
      }
      k.box(x, 1.231, 0.259, s, 0.063, 0.074, '#a6a29c')
    }
    k.box(x, 2.575, 0.217, s, 0.104, 0.26, '#b7afa3')
    k.box(x, 2.522, 0.237, s - 0.28, 0.017, 0.058, '!#fff6d6')
  }
  for (const f of shopBays) {
    const x = f * w
    k.box(x, 1.537, 0.174, 0.237, 3.052, 0.321, alabaster)
    k.box(x, 0.208, 0.169, 0.26, 0.412, 0.397, '#2f2c2d')
  }
  const x = w * 0.752
  k.rod(x, 4.68, 0.1, x, 4.68, 1.207, 0.032, paint)
  k.rod(x, 4.39, 0.16, x, 4.68, 1.122, 0.022, paint)
  for (const d of [0.535, 1.06]) k.rod(x, 4.68, d, x, 4.494, d, 0.014, paint)
  k.box(x, 4.013, 0.8, 0.108, 0.992, 0.815, '#282728')
}

// A projecting roundel is visible from both ends of the street in the
// shop photograph. Use the same strokes on each outward-facing disc.
function roundel(x: number, z: number, yaw: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 384
  const c = canvas.getContext('2d')!
  c.translate(192, 192)
  c.fillStyle = '#f6f4e9'
  c.fillRect(-192, -192, 384, 384)
  c.fillStyle = c.strokeStyle = '#212636'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 32px Georgia'
  for (const [word, direction] of [
    ['OPTICIANS', 1],
    ['DAVID CLULOW', -1],
  ] as const) {
    for (let i = 0; i < word.length; i++) {
      c.save()
      c.rotate(direction * (i - (word.length - 1) * 0.5) * 0.207)
      c.fillText(word[i], 0, -direction * 147)
      c.restore()
    }
  }
  c.lineWidth = 6
  for (const dx of [-56, 56]) {
    c.beginPath()
    c.ellipse(dx, 2, 44, 38, 0, 0, Math.PI * 2)
    c.stroke()
  }
  c.beginPath()
  c.arc(0, 6, 14, -Math.PI, 0)
  c.stroke()
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const mat = new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0x58534a, roughness: 0.39 })
  const wall = new T.Group()
  wall.position.set(x, 0, z)
  wall.rotation.y = yaw
  for (const side of [-1, 1]) {
    const mesh = new T.Mesh(new T.CircleGeometry(0.318, 40), mat)
    mesh.rotation.y = (side * Math.PI) / 2
    mesh.position.set(side * 0.067, 3.066, 0.902)
    wall.add(mesh)
  }
  return wall
}

function labelSheet(c: CanvasRenderingContext2D, scale: number) {
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#1e2530'
  c.fillRect(0, 0, 2048, 320)
  c.shadowColor = '#080a10'
  c.shadowBlur = 6 * scale
  c.shadowOffsetY = 8 * scale
  c.font = 'bold 142px Georgia,serif'
  const brass = c.createLinearGradient(0, 96, 0, 232)
  brass.addColorStop(0, '#fff7d3')
  brass.addColorStop(0.57, '#d3ac64')
  brass.addColorStop(1, '#f5d299')
  c.fillStyle = brass
  c.fillText('David Clulow', 702, 164, 838)
  c.font = 'bold 80px Georgia,serif'
  c.fillStyle = '#a8d1cf'
  c.fillText('O P T I C I A N S', 1503, 184, 574)
  c.fillStyle = '#221f22'
  c.fillRect(0, 320, 2048, 384)
  c.font = 'italic 206px "Segoe Script", cursive'
  c.fillStyle = '#fefbf7'
  c.fillText('Superdrug', 934, 520, 1692)
  c.lineWidth = 9
  c.strokeStyle = '#faf8f1'
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2,
      r = i % 2 ? 39 : 79
    c.lineTo(1712 + r * Math.cos(a), 517 + r * Math.sin(a))
  }
  c.closePath()
  c.stroke()
  c.shadowColor = 'transparent'
  c.fillStyle = '#77b44e'
  c.fillRect(0, 704, 256, 320)
  c.fillStyle = '#fff'
  c.fillRect(100, 802, 56, 163)
  c.fillRect(45, 856, 165, 56)
  c.font = 'bold 33px Arial'
  c.fillText('PHARMACY', 128, 753)
  c.fillStyle = '#f1eadd'
  c.fillRect(256, 704, 1792, 320)
  c.fillStyle = '#659849'
  c.font = '219px "Segoe UI",sans-serif'
  c.fillText('✚ pharmacy', 1145, 862)
}

// Project the corresponding opposite frontage into the window along the
// reflected eye ray. Display stock and the reflection have different parallax.
// This uses the bookshop plate already loaded by NorthSidney, no second render.
function glazing(geometry: T.BufferGeometry, lane: boolean) {
  const opposite = sidneyPhotos.get(lane ? '/sidney-north/market-passage.jpg' : '/sidney-north/books.jpg')
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      opposite: { value: opposite },
      distanceToWall: { value: lane ? 4.42 : 9.4 },
      oppositeLevel: { value: buildingLevel(lane ? 'w1288648590' : 'w135595983') },
      night: nightGlow,
    },
    vertexShader: `
      varying vec3 at,n;
      void main(){
        at=(modelMatrix*vec4(position,1.)).xyz;
        n=normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
      }`,
    fragmentShader: `
      uniform sampler2D opposite;
      uniform float distanceToWall,oppositeLevel,night;
      varying vec3 at,n;
      void main(){
        vec3 ray=reflect(normalize(at-cameraPosition),n);
        float incidence=max(.075,dot(ray,n));
        vec3 q=at+ray*distanceToWall/incidence;
        q.y-=oppositeLevel;
        float x=distanceToWall>6. ? dot(q.xz-vec2(212.12,-267.60),vec2(.335,.942)) : dot(q.xz-vec2(178.13,-272.75),vec2(.922,-.382));
        // Beyond the bookshop reflect the adjacent wall, avoiding repeated shop signs.
        vec2 st=vec2(x/16.,.23+q.y*.086);
        float outside=1.-smoothstep(-.09,.035,st.x)+smoothstep(.968,1.11,st.x);
        st.y+=.4*outside;
        st=1.-abs(mod(st,2.)-1.);
        vec3 reflected=texture2D(opposite,st).rgb;
        float sky=smoothstep(8.6,14.,q.y);
        vec3 color=mix(reflected,vec3(.71,.83,1.1),sky);
        color=mix(color,vec3(.24,.21,.18),1.-smoothstep(-2.,.1,q.y));
        float fresnel=.087+.58*pow(clamp(1.-incidence,0.,1.),3.);
        gl_FragColor=vec4((color+.024)*(1.-night*.73),fresnel);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  trackReflection(mat, opposite)
  return new T.Mesh(geometry, mat)
}

const rect = [0, 0, 1, 0, 1, 1, 0, 1] as const
function street(start: Vec2, corner: Vec2) {
  const front: Wall = [start, corner],
    lane: Wall = [corner, rear]
  const W = length(start, corner),
    L = length(corner, rear),
    g = W - widthOfOptician
  const root = build((k) => {
    k.at(start[0], 0, start[1], yawOf(...front), () => {
      upperFloors(k, W)
      pharmacy(k, g)
      k.at(g, 0, 0, 0, () => optician(k, widthOfOptician, false))
    })
    k.at(corner[0], 0, corner[1], yawOf(...lane), () => passage(k, L))
  })

  const boards = new Panels(2048, 1024)
  const gold: [number, number, number, number, number, number, number, number] = [
    8, 6, 2040, 6, 2040, 313, 8, 313,
  ]
  boards.patch(front, (g + 0.24) / W, 1 - 0.24 / W, 3.116, 3.698, gold, 0.312)
  boards.patch(lane, 0.26 / L, 7.76 / L, 3.115, 3.7, gold, 0.313)
  for (const u of [0.222, 0.731])
    boards.patch(
      front,
      (g * u - 1.991) / W,
      (g * u + 1.991) / W,
      3.122,
      3.718,
      [6, 326, 2042, 326, 2042, 697, 6, 697],
      0.312
    )
  boards.patch(front, 0.012, (g * 0.197) / W, 2.636, 3.012, [264, 712, 2040, 712, 2040, 1017, 264, 1017], 0.281)
  const point = (x: number, z: number): Vec2 => [
    start[0] + ((corner[0] - start[0]) * x - (corner[1] - start[1]) * z) / W,
    start[1] + ((corner[1] - start[1]) * x + (corner[0] - start[0]) * z) / W,
  ]
  for (const side of [-1, 1]) {
    const x = g * 0.752 + 0.057 * side
    boards.patch(
      [point(x, 0.8 + 0.383 * side), point(x, 0.8 - 0.383 * side)],
      0,
      1,
      3.555,
      4.482,
      [7, 711, 249, 711, 249, 1016, 7, 1016],
      0
    )
  }
  const [x, z] = point(g, 0)
  root.add(roundel(x, z, yawOf(...front)))
  const { map, onBeforeRender } = boards.paint(labelSheet)
  const signs = new T.MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: 0xcccccc,
    emissiveIntensity: 0.68,
    roughness: 0.44,
  })
  signs.onBeforeRender = onBeforeRender
  root.add(new T.Mesh(boards.geometry(), signs))

  // Rectify only portions unobstructed by the bicycle and pedestrians.
  // The entrance image sits behind the plane of the two display bays.
  const p = new Panels(960, 720) // Landmarks measured on a 960 px proof of the 1024 px original.
  const f = (u: number) => (g + u * widthOfOptician) / W
  p.patch(front, f(0.334), f(0.668), 0.229, 2.999, [435, 222, 706, 260, 712, 446, 437, 482], 0.041)
  p.patch(front, f(0.007), f(0.341), 0.417, 2.998, [438, 252, 620, 279, 617, 462, 441, 482], 0.151)
  p.patch(front, f(0.658), f(0.994), 0.418, 2.998, [682, 283, 896, 306, 900, 493, 685, 493], 0.152)
  p.patch(lane, 0, 3.129 / L, 0.412, 2.999, [441, 251, 671, 274, 668, 452, 437, 460], 0.155)
  p.patch(lane, 3.121 / L, 5.312 / L, 0.412, 2.999, [681, 281, 799, 291, 798, 503, 682, 488], 0.152)
  p.patch(lane, 5.289 / L, 8.02 / L, 0.411, 2.999, [814, 299, 912, 310, 918, 490, 814, 505], 0.157)
  const stock = sidneyPhotos.get('/sidney-south/59.jpg')
  root.add(
    new T.Mesh(
      p.geometry(),
      new T.MeshStandardMaterial({
        map: stock,
        emissiveMap: stock,
        emissive: 0xffead6,
        emissiveIntensity: 0.94,
        roughness: 0.43,
      })
    )
  )

  const cases = new Panels(1, 1)
  cases.patch(front, 0, g / W, 0.046, 2.583, [...rect], 0.119)
  root.add(interior(cases.geometry()))
  const glass = new Panels(1, 1)
  for (let i = 0; i < shopBays.length - 1; i++) {
    const door = i === 1 || i === 4
    glass.patch(
      front,
      (shopBays[i] * g + 0.118) / W,
      (shopBays[i + 1] * g - 0.118) / W,
      door ? 0.105 : 0.343,
      2.52,
      [...rect],
      door ? 0.195 : 0.304
    )
  }
  glass.patch(front, f(0.011), f(0.989), 0.455, 2.965, [...rect], 0.301)
  const side = new Panels(1, 1)
  side.patch(lane, 0.124 / L, 7.92 / L, 0.455, 2.96, [...rect], 0.23)
  root.add(glazing(glass.geometry(), false), glazing(side.geometry(), true))
  return root
}

export function MarketPassage({ start: [x, z], corner: [a, b] }: { start: Vec2; corner: Vec2 }) {
  const model = useMemo(() => street([x, z], [a, b]), [x, z, a, b])
  useEffect(() => () => disposeGroup(model), [model])
  return <primitive object={model} />
}
