import { useMemo, useEffect, Suspense } from 'react'
import { usePhoto, useProjectionCleanup } from './usePhoto'
import { usePrepareShader } from './Optics'
import * as T from 'three'
import { build, disposeGroup, type Kit } from './kit'
import { buildingLevel } from './foundations'
import { Panels } from './MarketPhoto'
import { nightGlow } from './materials'
import { sidneyPhotos } from './sidneyPhotos'
import { trackReflection } from './textureDetail'
import { length, yawOf } from './streetPlan'
import type { Vec2 } from '../geo'

// Frontage of OSM way 229676051. Local +X runs from Petty Cury towards
// the gallery. The adjoining 23 Petty Cury building has a different bearing.
export const bootsFront: [Vec2, Vec2] = [
  [243.34, -166.12],
  [225.3, -196],
]
const width = length(...bootsFront)
const edge: [Vec2, Vec2] = [
  [0, 0],
  [width, 0],
]
const ashlar = 'portland:#ffeac6',
  trim = '#d4b990',
  weathered = 'portland:#b39975'
const lead = 'metal:#524c43',
  iron = 'metal:#282b31',
  bronze = 'metal:#876339'
const bay = [3.36, 8.15, 12.94, 17.73, 22.52, 27.31, 32.1]
const pier = [0.03, 3.04, 8.03, 14.31, 21.36, 24.95, width - 0.19]
type Crop = Parameters<Panels['patch']>[5]
const source = (file: string) => sidneyPhotos.get('/sidney-south/' + file + '.jpg')

function plate(root: T.Group, p: Panels, img: T.Texture, gain = 1, emission = 0, lit = false) {
  const material = new T.MeshStandardMaterial({
    map: img,
    color: new T.Color().setScalar(gain),
    roughness: lit ? 0.34 : 0.81,
    emissiveMap: emission ? img : null,
    emissive: 0xffffff,
    emissiveIntensity: emission,
  })
  if (lit)
    material.onBeforeCompile = (shader) => {
      shader.uniforms.night = nightGlow
      shader.fragmentShader =
        'uniform float night;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
      #include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*night*vec3(.41,.30,.155);
    `
        )
    }
  const mesh = new T.Mesh(p.geometry(), material)
  mesh.receiveShadow = true
  root.add(mesh)
  return material
}

function patch(p: Panels, a: number, b: number, y: number, Y: number, crop: Crop, z: number) {
  p.patch(edge, a / width, b / width, y, Y, crop, z)
}

function gable(k: Kit, x: number) {
  const y = 11.145,
    rise = 1.794,
    r = 1.625
  k.tri([x - r, y, 0.134], [x + r, y, 0.134], [x, y + rise, 0.134], ashlar)
  for (const dir of [-1, 1]) {
    const end = x + dir * r
    k.tri([end, y, 0.121], [x, y + rise, 0.121], [x, y + rise, -1.88], 'slate:#8c8374')
    k.tri([end, y, 0.121], [x, y + rise, -1.88], [end, y, -1.9], 'slate:#81786d')
    k.box(
      x + (dir * r) / 2,
      y + rise / 2,
      0.166,
      Math.hypot(r, rise) + 0.143,
      0.112,
      0.281,
      weathered,
      0,
      0,
      -dir * Math.atan2(rise, r)
    )
  }
  k.box(x, y + rise, 0.121, 0.225, 0.221, 0.217, trim)
  k.cyl(x, y + rise + 0.304, 0.121, 0.046, 0.117, 0.481, weathered, 8)
  k.ball(x, y + rise + 0.568, 0.056, 0.084, 0.082, 0.087, trim)
}

function casement(k: Kit, windows: Panels, x: number, y: number, count: number, top: boolean, index: number) {
  const h = top ? 1.294 : 2.082
  const slot = top ? 0.648 : 0.703
  const w = count * slot + (count === 4 ? 0.075 : 0)
  // Stone surrounds stand forward of the metal frames. Use one pane per
  // opening from the front-on plate so the glazing stays square at oblique angles.
  const rects = top
    ? [
        [241, 212, 262, 254],
        [278, 212, 297, 254],
        [321, 215, 341, 256],
        [357, 214, 376, 256],
        [482, 217, 502, 260],
        [518, 218, 535, 261],
      ]
    : [
        [236, 342, 256, 443],
        [274, 343, 294, 445],
        [318, 344, 337, 447],
        [355, 345, 376, 448],
        [484, 350, 503, 449],
        [518, 350, 539, 452],
      ]
  k.box(x, y + h / 2, 0.147, w + 0.096, h + 0.095, 0.096, '#554935')
  let x0 = x - w / 2
  for (let i = 0; i < count; i++) {
    if (count === 4 && i === 2) x0 += 0.075
    const a = x0 + 0.085,
      b = x0 + slot - 0.085
    const [l, t, r, d] = rects[(index * 3 + i + (index % 3)) % rects.length]
    // Give the lower and upper lights their own mullion. Avoid duplicating
    // the horizontal member already present in the reference.
    if (top) patch(windows, a, b, y + 0.078, y + h - 0.072, [l, t, r, t, r, d, l, d], 0.207)
    else {
      patch(windows, a, b, y + 0.07, y + h * 0.524, [l, t + 54, r, t + 54, r, d, l, d], 0.207)
      patch(windows, a, b, y + h * 0.586, y + h - 0.07, [l, t, r, t, r, t + 38, l, t + 38], 0.207)
      k.box(x0 + slot / 2, y + h * 0.556, 0.239, slot, 0.118, 0.168, trim)
    }
    for (const u of [a, b]) k.box(u, y + h / 2, 0.213, 0.034, h - 0.127, 0.05, '#d3cab7')
    for (const v of [y + 0.077, y + h - 0.074]) k.box((a + b) / 2, v, 0.217, b - a, 0.038, 0.057, '#d0c7b4')
    if (i) {
      const main = i === 2 && count === 4
      k.box(x0 - (main ? 0.0375 : 0), y + h / 2, 0.219, main ? 0.186 : 0.107, h, 0.189, trim)
    }
    x0 += slot
  }
  for (const side of [-1, 1]) {
    k.box(x + (side * w) / 2, y + h / 2, 0.185, 0.128, h + 0.072, 0.245, ashlar)
    if (top) k.box(x + side * (w / 2 + 0.122), y + h - 0.104, 0.219, 0.141, 0.117, 0.264, weathered)
  }
  k.box(x, y + 0.014, 0.217, w + 0.224, 0.11, 0.28, 'portland:#dec8a9')
  k.box(x, y + h + 0.035, 0.202, w + 0.215, 0.115, 0.228, weathered)
  if (top) k.box(x, y + h + 0.128, 0.196, w + 0.256, 0.09, 0.359, 'portland:#a78d6a')
}

function upper(k: Kit, windows: Panels) {
  // The survey samples the setback roof behind the three gables. The tops
  // of the real parapet and sills are taken from the front elevation.
  k.box(width / 2, 7.69, -0.074, width, 7.047, 0.393, ashlar)
  // Individual courses catch the raking light. Preserve one physical stone
  // scale up the whole wall rather than stretching stone between the bays.
  for (let row = 0; row < 23; row++) {
    const y = 4.373 + row * 0.302
    const first = row % 2 ? -0.445 : 0
    for (let u = first; u < width; u += 0.89) {
      const a = Math.max(u, 0),
        b = Math.min(width, u + 0.89)
      if (b - a < 0.013) continue
      const variation = Math.sin(row * 17 + u * 5131.8)
      const finish = variation > 0.74 ? 'portland:#fff8e3' : variation < -0.65 ? 'portland:#f3d7ac' : ashlar
      k.box((a + b) / 2, y, 0.117, b - a, 0.301, 0.042 + variation * 0.001, finish)
    }
  }
  k.box(width / 2, 12.147, -0.954, width, 2.759, 0.127, 'slate:#82786a', -0.794)
  for (let j = 0; j < bay.length; j++) {
    const x = bay[j],
      a = j ? x - 2.397 : 0,
      b = j === bay.length - 1 ? width : x + 2.397
    const gabled = j < 3
    casement(k, windows, x, 5.87, gabled ? 2 : 4, false, j)
    casement(k, windows, x, 8.96, gabled ? 2 : j === 3 || j === 6 ? 3 : 4, true, j)
    if (gabled) gable(k, x)
    if (j > 2) {
      k.box(x, 11.18, 0.103, b - a, 0.162, 0.278, weathered)
      for (let t = -5; t <= 5; t++) k.box(x + t * 0.413, 11.03, 0.155, 0.114, 0.159, 0.101, trim)
    }
  }
  for (const [y, h, z, d] of [
    [4.055, 0.149, 0.146, 0.546],
    [4.218, 0.192, 0.236, 0.568],
    [4.375, 0.117, 0.222, 0.615],
    [5.124, 0.116, 0.21, 0.379],
    [8.117, 0.082, 0.187, 0.314],
  ]) {
    k.box(width / 2, y, z, width, h, d, y === 5.124 || y === 8.117 ? weathered : ashlar)
    k.box(width / 2, y - h / 2, 0.17, width, 0.029, d * 0.86, '#8a785e')
  }
  const pipe = 15.31
  k.cyl(pipe, 7.76, 0.393, 0.062, 0.068, 6.762, lead, 10)
  k.box(pipe, 10.945, 0.353, 0.346, 0.33, 0.274, 'metal:#484136')
  for (const y of [5.481, 7.683, 8.374, 10.238]) {
    k.cyl(pipe, y, 0.395, 0.079, 0.079, 0.064, lead, 10)
    k.box(pipe, y, 0.242, 0.191, 0.053, 0.171, lead)
  }
  k.rod(pipe, 4.54, 0.395, pipe, 4.31, 0.061, 0.062, lead, 10)
  // Globe lamp fixed to the downpipe bracket.
  k.rod(pipe, 8.418, 0.213, pipe, 8.418, 1.07, 0.044, iron)
  k.rod(pipe, 8.284, 0.323, pipe, 8.42, 0.828, 0.024, iron)
  k.ball(pipe, 8.404, 1.235, 0.327, 0.301, 0.327, '#dadbd5')
  k.cyl(pipe, 8.421, 1.235, 0.347, 0.347, 0.082, iron, 20)
}

// The sign, its edge lights and the oval tablet are separate surfaces.
// Render the lettering once at close-up resolution for the 4x lens.
function signAtlas(c: CanvasRenderingContext2D, scale: number) {
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  for (let i = 0; i < 4; i++) {
    const y = 256 * i,
      fill = c.createLinearGradient(0, y, 0, y + 256)
    fill.addColorStop(0, '#0a1d59')
    fill.addColorStop(0.21, '#112873')
    fill.addColorStop(0.8, '#173887')
    fill.addColorStop(1, '#08235e')
    c.fillStyle = fill
    c.fillRect(0, y, 2048, 256)
  }
  c.fillStyle = '#f2f9ff'
  c.shadowColor = '#a6caff'
  c.shadowBlur = 7 * scale
  c.font = 'bold 106px Arial,sans-serif'
  c.fillText('pharmacy', 524, 133, 539)
  c.fillText('beauty', 1505, 133)
  c.fillText('beauty', 754, 387)
  c.fillText('pharmacy', 1116, 645)
  c.shadowBlur = 0
  // Cobalt and chrome elliptical face. Vector strokes follow the lettering
  // of the photographed fascia rather than magnifying its 43-pixel crop.
  c.fillStyle = '#061238'
  c.fillRect(0, 768, 1024, 256)
  c.save()
  c.translate(143, 806)
  c.scale(2.08, 1.02)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.strokeStyle = '#fffdfa'
  c.lineWidth = 10
  c.stroke(
    new Path2D(
      'M10 103 C18 54 165 42 313 7 M81 71 C70 82 47 155 13 161 M34 115 C60 109 166 74 117 57 M57 107 C161 60 102 159 57 151 M161 82 C141 69 100 149 129 143 C148 140 171 82 155 89 C143 97 154 119 186 92 M213 68 C195 56 151 135 184 131 C199 129 225 71 207 76 C196 82 212 100 243 80 M274 26 C251 70 204 157 260 104 L310 45 C289 72 327 82 278 112 C316 94 331 82 344 64 M241 61 L293 48'
    )
  )
  c.restore()
}

function greenCross(k: Kit, x: number, y: number, z: number, size: number, projecting = false) {
  k.at(x, y, z, projecting ? Math.PI / 2 : 0, () => {
    for (const [i, color] of ['metal:#aeb2b4', '!#d7f2e5', '#008958'].entries()) {
      const l = size * (1 - i * 0.083),
        b = size * (0.374 - i * 0.069)
      k.box(0, 0, 0, l, b, 0.098 + i * 0.016, color)
      k.box(0, 0, 0, b, l, 0.1 + i * 0.016, color)
    }
  })
}

function doorway(k: Kit, left: number, right: number) {
  const x = (left + right) / 2,
    w = right - left
  k.box(x, 0.075, 0.202, w, 0.119, 0.479, weathered)
  k.box(x, 0.148, 0.134, w, 0.047, 0.32, 'metal:#aea590')
  for (const f of [0, 0.227, 0.5, 0.773, 1]) {
    const u = left + w * f
    k.box(u, 1.377, 0.167, 0.066, 2.489, 0.121, iron)
    k.box(u, 1.377, 0.231, 0.013, 2.453, 0.019, 'metal:#8a8783')
  }
  for (const y of [0.265, 2.55]) k.box(x, y, 0.18, w, 0.104, 0.127, iron)
  k.box(x, 2.677, 0.234, w, 0.095, 0.428, '#e1d8bd')
  for (const s of [-1, 1]) {
    const u = x + s * 0.227
    for (const y of [0.92, 1.33]) k.rod(u, y, 0.16, u, y, 0.316, 0.021, 'metal:#b6ada2')
    k.rod(u, 0.859, 0.319, u, 1.387, 0.319, 0.022, 'metal:#c7bbb2')
    k.box(x + s * w * 0.26, 1.238, 0.216, w * 0.465, 0.03, 0.023, '#97958c')
    k.box(x + s * w * 0.26, 2.61, 0.36, 0.563, 0.013, 0.084, '!#fbf0d5')
  }
}

// The hanging ribbons and gift plinth in the narrow bay are partly hidden
// by the bench and passers-by in the photograph. Model them behind the glass.
function giftWindow(k: Kit, x: number, w: number) {
  k.box(x, 1.621, 0.061, w, 2.1, 0.018, '#f7efde')
  k.box(x, 2.631, 0.15, w - 0.11, 0.023, 0.132, '!#fff1d5')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.052), 1.621, 0.138, 0.064, 2.09, 0.181, '#ddd3be')
    for (let i = 0; i < 4; i++) {
      const u = x + s * (0.173 + i * 0.211)
      const count = [4, 7, 10, 13][i]
      k.rod(u, 2.648, 0.119, u, 2.63 - count * 0.146, 0.119, 0.004, bronze)
      for (let j = 0; j < count; j++) {
        const tilt = s * (j % 2 ? 0.78 : -0.63)
        const y = 2.561 - j * 0.146
        k.box(u, y, 0.115, 0.093, 0.125, 0.021, '#86102a', tilt / 2, 0.38, tilt)
        k.box(
          u + 0.027,
          y - 0.037,
          0.143,
          0.082,
          0.093,
          0.014,
          j % 3 ? '#d43943' : '#f28059',
          0.21,
          -tilt,
          -tilt
        )
      }
    }
  }
  k.box(x, 1.044, 0.124, 0.574, 0.884, 0.127, '#192037')
  k.box(x, 1.489, 0.135, 0.619, 0.029, 0.159, bronze)
  k.box(x, 1.621, 0.146, 0.394, 0.229, 0.13, '#b6102a')
  k.box(x, 1.621, 0.21, 0.049, 0.229, 0.011, bronze)
  for (const s of [-1, 1]) k.box(x + s * 0.059, 1.787, 0.152, 0.158, 0.048, 0.077, '#e0ae63', 0, 0, s * 0.579)
}

function shop(k: Kit, p: Panels, f: Panels, side: Panels, sign: Panels) {
  // Keep the central cut-down opening and full-height entrance separate.
  // Use unoccluded portions of the 2015 display behind the retail cards.
  for (let i = 0; i < pier.length - 1; i++) {
    const l = pier[i] + 0.194,
      r = pier[i + 1] - 0.194,
      x = (l + r) / 2,
      w = r - l
    k.box(x, 2.054, 0.017, w, 4.112, 0.063, '#51493e')
    k.box(x, 3.354, 0.122, w, 1.296, 0.159, '#102962')
    const row = [3, 3, 2, 1, 3, 0][i]
    const start = row === 3 ? 1031 : 3
    patch(
      sign,
      l,
      r,
      2.704,
      3.991,
      [start, 256 * row + 3, 2044, 256 * row + 3, 2044, 256 * row + 251, start, 256 * row + 251],
      0.209
    )
    k.box(x, 2.69, 0.153, w, 0.068, 0.193, iron)
    if (i === 5) {
      greenCross(k, l + 0.598, 3.328, 0.273, 0.695)
      k.box(r - 0.458, 3.422, 0.713, 0.091, 0.072, 0.928, lead)
      greenCross(k, r - 0.458, 3.348, 1.033, 0.587, true)
      doorway(k, l + 0.09, l + 3.25)
      patch(p, l + 0.05, l + 3.304, 0.137, 2.628, [467, 695, 672, 695, 674, 838, 465, 837], 0.107)
      const a = l + 3.345
      const b = a + (r - a) * 0.374
      display(k, 31.478, 1.204, 3)
      patch(side, a, b, 0.556, 2.677, [380, 334, 417, 322, 418, 457, 381, 443], 0.111)
      patch(side, b, r, 0.556, 2.677, [417, 326, 497, 299, 496, 467, 417, 458], 0.112)
      for (const u of [a, b, b + (r - b) * 0.42, r]) k.box(u, 1.607, 0.186, 0.046, 2.179, 0.131, iron)
      k.box((a + r) / 2, 0.276, 0.122, r - a, 0.55, 0.267, ashlar)
      k.box((a + r) / 2, 0.549, 0.142, r - a, 0.069, 0.32, lead)
      continue
    }
    if (i === 1) {
      k.box(x, 1.343, 0.083, w, 2.692, 0.102, '#142859')
      for (let n = 0; n < 4; n++)
        k.box(l + (w * (n + 0.5)) / 4, 2.067, 0.152, w / 4 - 0.023, 1.074, 0.059, '#bdb6ab')
    } else {
      k.box(x, 0.26, 0.108, w, 0.536, 0.263, ashlar)
      k.box(x, 0.563, 0.128, w, 0.07, 0.332, bronze)
      if (i === 0) {
        patch(f, l, r, 0.57, 2.67, [416, 335, 461, 334, 462, 389, 416, 387], 0.133)
        greenCross(k, x, 3.366, 0.261, 0.641)
      }
      if (i === 2) {
        patch(f, l, l + w * 0.402, 0.573, 2.669, [130, 341, 162, 336, 162, 374, 131, 368], 0.122)
        patch(f, l + w * 0.4, r, 0.575, 2.674, [202, 331, 269, 327, 269, 383, 202, 374], 0.123)
        greenCross(k, l + 0.447, 3.354, 0.258, 0.51)
      }
      if (i === 3) {
        k.box(x, 1.621, 0.064, w, 2.1, 0.018, '#e7e3db')
        for (const dir of [-1, 1]) {
          const u = x + dir * 2.182
          k.box(u, 2.592, 0.147, 1.995, 0.033, 0.095, '!#fff3e2')
          k.box(u, 1.655, 0.085, 1.866, 1.811, 0.019, '#495161')
          for (let j = 0; j < 3; j++) {
            const y = 1.149 + j * 0.454
            display(k, u, 1.703, i + dir + j, y)
          }
        }
        greenCross(k, r - 1.287, 3.349, 0.255, 0.568)
      }
      if (i === 4) giftWindow(k, x, w)
      if (i < 3) display(k, x, Math.min(w - 0.283, 2.299), i)
      if (i === 3) for (const dir of [-1, 1]) display(k, x + dir * 2.182, 1.703, i + dir)
      const n = i === 4 ? 1 : i === 3 ? 3 : Math.round(w / 1.84)
      for (let j = 0; j <= n; j++) k.box(l + (j * w) / n, 1.625, 0.161, 0.043, 2.11, 0.125, iron)
    }
  }
  for (const u of pier) {
    const x = Math.max(u, 0.116)
    k.box(x, 2, 0.162, 0.368, 4, 0.327, ashlar)
    k.box(x, 0.329, 0.189, 0.444, 0.651, 0.366, weathered)
    for (const y of [0.669, 3.903, 3.983]) k.box(x, y, 0.158, 0.447, 0.086, 0.383, trim)
  }
}

// Frame the in-store notices separately from the glass. The historical
// photograph only resolves a few pixels of text at the main entrance.
function windowCards(c: CanvasRenderingContext2D) {
  c.textAlign = 'right'
  c.fillStyle = '#0c2362'
  c.fillRect(0, 0, 512, 1024)
  c.fillStyle = '#fff'
  c.font = 'bold 83px Arial'
  c.fillText('welcome', 464, 127)
  c.font = '53px Arial'
  ;['pharmacy', 'beauty', 'health', 'food & drink', 'photo'].forEach((s, i) => c.fillText(s, 464, 215 + i * 66))
  c.fillStyle = '#266499'
  c.fillRect(0, 557, 512, 147)
  c.fillStyle = '#ffffff'
  c.font = 'bold 51px Arial'
  c.fillText('Opticians &', 464, 616)
  c.fillText('Hearingcare', 464, 679)
  c.fillStyle = '#e8edec'
  c.fillRect(90, 726, 374, 68)
  c.fillStyle = '#194577'
  c.font = 'bold 39px Arial'
  c.fillText('First floor', 425, 773)
  c.strokeStyle = '#fff'
  c.lineWidth = 33
  c.beginPath()
  c.moveTo(333, 829)
  c.lineTo(258, 903)
  c.lineTo(333, 977)
  c.stroke()
  const gradient = c.createLinearGradient(550, 100, 984, 854)
  gradient.addColorStop(0, '#0c0b0e')
  gradient.addColorStop(0.68, '#302835')
  gradient.addColorStop(1, '#16131c')
  c.fillStyle = gradient
  c.fillRect(512, 0, 512, 1024)
  c.fillStyle = '#f6ecdc'
  c.textAlign = 'center'
  c.font = '58px Georgia'
  ;['Rewrite', 'the rules', 'on wrinkles'].forEach((s, i) => c.fillText(s, 768, 187 + i * 72))
  c.font = 'italic 116px Georgia'
  c.fillText('No7', 768, 838)
  const red = c.createLinearGradient(1024, 0, 1536, 1024)
  red.addColorStop(0, '#801631')
  red.addColorStop(1, '#d95054')
  c.fillStyle = red
  c.fillRect(1024, 0, 512, 1024)
  c.fillStyle = '#fff8ee'
  c.font = 'bold 121px Arial'
  c.fillText('beauty', 1280, 474, 462)
  c.font = '48px Arial'
  c.fillText('skin care', 1280, 571)
  c.fillText('& fragrance', 1280, 632)
  c.fillStyle = '#171d35'
  c.fillRect(1536, 0, 512, 1024)
  c.fillStyle = '#f6e5bf'
  c.font = '96px Georgia'
  c.fillText('YOUR', 1792, 268)
  c.font = '140px Georgia'
  c.fillText('GIFT', 1792, 402)
  c.fillRect(1600, 468, 384, 4)
}

function addCards(root: T.Group) {
  const posters = new Panels(2048, 1024)
  function card(x: number, w: number, y: number, h: number, col: number, z = 0.183) {
    const a = col * 512 + 2,
      b = a + 508
    patch(posters, x - w / 2, x + w / 2, y, y + h, [a, 2, b, 2, b, 1022, a, 1022], z)
  }
  card(29.65, 2.19, 0.575, 2.077, 0)
  card(33.294, 1.268, 0.683, 1.85, 1)
  card(17.722, 1.622, 0.728, 1.811, 2)
  card((pier[4] + pier[5]) / 2, 0.567, 0.621, 0.851, 3, 0.194)
  const { map, onBeforeRender } = posters.paint(windowCards)
  plate(root, posters, map, 0.81, 0.167, true).onBeforeRender = onBeforeRender
}

// Boxed displays on shallow stands. Keep the coloured packs staggered,
// leaving gaps to see the posters and the reflections behind them.
function display(k: Kit, x: number, w: number, variant: number, y = 0.636) {
  k.box(x, y, 0.173, w, 0.084, 0.098, '#e2dfd3')
  k.box(x, y + 0.049, 0.181, w, 0.014, 0.076, '!#e0c99c')
  for (let i = 0; i < 9; i++) {
    const u = x + (i - 4) * w * 0.099
    const n = (i + variant) % 5
    const h = 0.138 + n * 0.045
    const tone = ['#9c4651', '#e0c497', '#708990', '#efe7ce', '#334575'][n]
    k.box(u, y + 0.056 + h / 2, 0.183, 0.085, h, 0.064, tone)
    k.box(u, y + 0.091 + h * 0.36, 0.217, 0.077, 0.041, 0.005, '#e7e3d7')
    if (n % 2) k.cyl(u, y + 0.079 + h, 0.181, 0.024, 0.024, 0.047, bronze, 8)
  }
}

function createWall() {
  const p = new Panels(683, 1024),
    windows = new Panels(683, 1024)
  const f = new Panels(640, 453),
    side = new Panels(960, 720)
  const sign = new Panels(2048, 1024)
  const root = build((k) => {
    upper(k, windows)
    shop(k, p, f, side, sign)
  })
  const doc = source('boots-darwin-facade')
  plate(root, p, doc, 0.946, 0.122)
  plate(root, windows, doc, 1, 0.112, true)
  plate(root, f, source('boots-front'), 1.09, 0.31, true)
  plate(root, side, source('east-cambridge'), 1.18, 0.255, true)
  const { map, onBeforeRender } = sign.paint(signAtlas)
  plate(root, sign, map, 1, 0.366, true).onBeforeRender = onBeforeRender
  addCards(root)
  addTablet(root, map).onBeforeRender = onBeforeRender
  addPlaques(root)
  return root
}

export function SidneyBoots() {
  const model = useMemo(createWall, [])
  useEffect(() => () => disposeGroup(model), [model])
  return (
    <group position={[bootsFront[0][0], 0, bootsFront[0][1]]} rotation={[0, yawOf(...bootsFront), 0]}>
      <primitive object={model} />
      <Suspense fallback={null}>
        <Reflections />
      </Suspense>
    </group>
  )
}

function emblem(
  root: T.Group,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  texture: T.Texture,
  uv: [number, number, number, number],
  shape?: Vec2[]
) {
  const rim =
    shape ??
    Array.from({ length: 48 }, (_, i): Vec2 => [Math.cos((i * Math.PI) / 24), Math.sin((i * Math.PI) / 24)])
  const outline = new T.Shape(rim.map(([u, v]) => new T.Vector2(u * rx, v * ry)))
  const metal = new T.Mesh(
    new T.ExtrudeGeometry(outline, { depth: 0.062, bevelSegments: 2, bevelSize: 0.012, bevelThickness: 0.006 }),
    new T.MeshStandardMaterial({ color: 0x50565d, metalness: 0.56, roughness: 0.31 })
  )
  metal.position.set(x, y, z - 0.063)
  metal.castShadow = true
  root.add(metal)
  const geo = new T.ShapeGeometry(outline),
    pts = geo.attributes.position
  for (let i = 0; i < pts.count; i++) {
    geo.attributes.uv.setXY(i, uv[0] + (pts.getX(i) / rx) * uv[2], 1 - uv[1] + (pts.getY(i) / ry) * uv[3])
  }
  const face = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      map: texture,
      emissiveMap: texture,
      emissive: 0xffffff,
      emissiveIntensity: rx > 0.5 ? 0.675 : 0.133,
      roughness: 0.44,
    })
  )
  face.position.set(x, y, z + 0.009)
  root.add(face)
  return face.material
}
function addPlaques(root: T.Group) {
  // Both markers are visible from the bench. Project the original letterforms
  // onto the octagonal enamel and oval plate, excluding the photographed wall.
  emblem(
    root,
    bay[4],
    5.534,
    0.211,
    0.293,
    0.179,
    source('boots-darwin-high'),
    [0.5, 0.529, 0.319, 0.288],
    [
      [1, -0.5],
      [1, 0.5],
      [0.49, 1],
      [-0.5, 1],
      [-1, 0.5],
      [-1, -0.5],
      [-0.49, -1],
      [0.51, -1],
    ]
  )
  emblem(root, pier[4], 2.296, 0.388, 0.154, 0.104, source('boots-darwin-low'), [0.535, 0.51, 0.431, 0.446])
}
function addTablet(root: T.Group, atlas: T.Texture) {
  const x = (pier[5] + pier[6]) / 2
  const ring = new T.Mesh(
    new T.TorusGeometry(1, 0.055, 8, 60),
    new T.MeshStandardMaterial({ color: 0xdad8c8, metalness: 0.52, roughness: 0.24 })
  )
  ring.position.set(x, 3.352, 0.327)
  ring.scale.set(0.865, 0.538, 0.862)
  root.add(ring)
  return emblem(root, x, 3.35, 0.318, 0.858, 0.533, atlas, [0.25, 0.875, 0.25, 0.125])
}
// Sample the same bank photograph as the facing elevation. Loading the
// reflection separately keeps a slow image from holding up the shop.
function Reflections() {
  const bank = usePhoto('/sidney-south/221.jpg')
  const ref = usePrepareShader()
  const glass = useMemo(() => reflections(bank), [bank])
  useProjectionCleanup(glass.geometry, glass.material)
  return <primitive ref={ref} object={glass} />
}
function reflections(bank: T.Texture) {
  const glass = new Panels(1, 1)
  for (let i = 0; i < pier.length - 1; i++) {
    if (i === 1) continue
    patch(
      glass,
      pier[i] + 0.216,
      pier[i + 1] - 0.216,
      i === 5 ? 0.23 : 0.594,
      2.651,
      [0, 0, 1, 0, 1, 1, 0, 1],
      0.226
    )
  }
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      opposite: { value: source('99') },
      bank: { value: bank },
      levels: { value: new T.Vector2(buildingLevel('w229676052'), buildingLevel('w229676053')) },
      night: nightGlow,
    },
    vertexShader: `
      varying vec3 pane,front;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        pane=p.xyz;
        front=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: `
      varying vec3 pane,front;
      uniform sampler2D opposite,bank;
      uniform vec2 levels;
      uniform float night;
      vec2 rayCast(vec3 dir,vec2 origin,vec2 edge){
        vec2 tangent=normalize(edge);
        vec2 n=vec2(tangent.y,-tangent.x);
        vec3 p=pane+dir*dot(origin-pane.xz,n)/max(.009,dot(dir.xz,n));
        return vec2(dot(p.xz-origin,tangent)/length(edge),p.y);
      }
      void main(){
        vec3 ray=reflect(normalize(pane-cameraPosition),front);
        vec2 a=rayCast(ray,vec2(237.7,-210.63),vec2(13.63,31.44));
        vec2 b=rayCast(ray,vec2(251.33,-179.19),vec2(14.06,15.67));
        a.y-=levels.x;
        b.y-=levels.y;
        vec2 uv=vec2(.066+1.24*a.x,.06+(a.y+1.)/(10.8+4.*a.x));
        // Fade each photographed frontage at its own edge. Clamping a
        // single texel across the next shop produces horizontal streaks.
        vec3 m=texture2D(opposite,uv).rgb;
        vec3 l=texture2D(bank,vec2(.07+.77*b.x,.4+.025*b.y)).rgb;
        float wa=smoothstep(0.,.09,uv.x)*(1.-smoothstep(.91,1.,uv.x));
        float wb=smoothstep(-.08,.08,b.x)*(1.-smoothstep(.82,1.12,b.x));
        vec3 color=mix(vec3(.21,.229,.246),m,wa);
        color=mix(color,l,wb);
        color=mix(vec3(.23,.185,.15),color,smoothstep(-1.4,.01,a.y));
        color=mix(color,vec3(.73,.82,.94),smoothstep(10.,14.,a.y));
        float f=pow(1.-clamp(dot(front,ray),0.,1.),3.);
        gl_FragColor=vec4((color+.015)*(1.-.84*night),.104+.637*f);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  trackReflection(mat, bank)
  return new T.Mesh(glass.geometry(), mat)
}
