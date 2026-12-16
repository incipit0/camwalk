import type { Kit } from './kit'

// Keith Edkins, 2017. Both sides are visible across the two views of CB2 10.
// https://theedkins.co.uk/postboxes/images/CB2_10a.jpg
// https://theedkins.co.uk/postboxes/images/CB2_10b.jpg
// OSM n66560273. Two adjacent doors along the long face of the oval.
// No current collection times are inferred from the old notice.
export function trinityPillar(k: Kit) {
  const enamel = 'enamel:#bb1523',
    edge = 'enamel:#d82a32',
    shade = 'enamel:#791121',
    foot = 'enamel:#252326'
  const rim = (bottom: number, top: number, r: number, material: string) => {
    const h = top - bottom,
      y = bottom + h / 2
    k.box(0, y, 0, 0.334, h, r * 2, material)
    for (const s of [-1, 1]) k.cyl(s * 0.167, y, 0, r, r, h, material, 32)
  }
  rim(0.032, 0.417, 0.249, foot)
  rim(0.418, 0.435, 0.254, 'metal:#393537')
  rim(0.435, 1.316, 0.246, enamel)
  rim(1.309, 1.332, 0.259, shade)
  rim(1.331, 1.351, 0.275, enamel)
  rim(1.351, 1.396, 0.302, enamel)
  rim(1.395, 1.412, 0.307, edge)
  rim(1.412, 1.428, 0.268, enamel)
  rim(1.428, 1.446, 0.214, edge)
  rim(1.446, 1.458, 0.151, enamel)
  for (const s of [-1, 1]) {
    for (let j = -5; j <= 5; j++) k.box(j * 0.031, 1.374, s * 0.3, 0.012, 0.039, 0.013, shade)
    for (let i = 0; i < 29; i++) {
      const a = ((i + 0.5) * Math.PI) / 29
      k.cyl(s * (0.167 + 0.299 * Math.sin(a)), 1.375, 0.299 * Math.cos(a), 0.006, 0.006, 0.039, shade, 6)
    }
    // Raised seam, shutter and door hinge on the curved return.
    k.cyl(s * 0.389, 0.824, 0.097, 0.012, 0.012, 0.767, shade)
    for (const y of [0.56, 1.089]) k.cyl(s * 0.389, y, 0.097, 0.022, 0.022, 0.085, edge)
  }
  k.box(0, 0.867, 0.246, 0.005, 0.86, 0.005, shade)
  for (const s of [-1, 1]) {
    const x = s * 0.173
    k.box(x, 1.212, 0.23, 0.332, 0.142, 0.069, enamel)
    k.box(x, 1.201, 0.268, 0.269, 0.069, 0.009, '#4c1117')
    k.box(x, 1.206, 0.274, 0.259, 0.048, 0.006, '#160f10')
    k.box(x, 1.253, 0.262, 0.303, 0.021, 0.053, edge, 0.152)
    k.box(x, 1.156, 0.264, 0.344, 0.016, 0.041, edge)
    k.box(x, 0.967, 0.244, 0.185, 0.264, 0.038, shade)
    k.box(x, 0.967, 0.262, 0.175, 0.251, 0.013, edge)
    k.box(x, 0.969, 0.27, 0.128, 0.208, 0.005, s > 0 ? '#e4dcca' : '#dbd5c7')
    k.cyl(x, 1.109, 0.254, 0.01, 0.01, 0.016, 'metal:#a4906f', 8, Math.PI / 2)
    k.box(0.029 * s, 0.831, 0.249, 0.011, 0.026, 0.009, '#391319')
    if (s < 0) {
      for (let i = 0; i < 8; i++)
        k.box(
          x,
          0.891 + i * 0.021,
          0.275,
          i % 3 === 0 ? 0.067 : 0.106,
          i === 7 ? 0.009 : 0.004,
          0.004,
          '#55473f'
        )
      k.sign(x, 0.876, 0.278, 0.101, 0.02, 'CB2 10', 'transparent', '#423835', 0, { border: false })
    }
    // Shallow cast lettering below the collection plate.
    for (const [j, word] of ['EⅡR', 'ROYAL', 'MAIL'].entries()) {
      const y = [0.681, 0.58, 0.518][j]
      for (const side of [0, 1])
        k.sign(
          x,
          y + 0.004 * side,
          0.249 + side * 0.002,
          j === 1 ? 0.252 : 0.183,
          j === 0 ? 0.099 : 0.069,
          word,
          'transparent',
          side ? '#d3373a' : '#721321',
          0,
          { border: false, font: 'Georgia, serif', height: 0.97, weight: 600 }
        )
    }
    k.box(x, 0.752, 0.247, 0.113, 0.012, 0.013, edge)
    for (const t of [-1, 1]) {
      k.rod(x + t * 0.049, 0.753, 0.25, x + t * 0.067, 0.788, 0.25, 0.006, edge, 6)
      k.rod(x + t * 0.067, 0.788, 0.25, x, 0.773, 0.25, 0.006, edge, 6)
    }
    k.rod(x, 0.754, 0.25, x, 0.809, 0.25, 0.006, edge, 6)
    k.rod(x - 0.013, 0.798, 0.25, x + 0.013, 0.798, 0.25, 0.005, edge, 6)
  }
}

export function trinityBin(k: Kit) {
  const iron = 'metal:#292b2b'
  k.box(0, 0.413, 0, 0.566, 0.748, 0.566, '#181a19')
  for (const s of [-1, 1]) for (const t of [-1, 1]) k.box(0.283 * s, 0.52, 0.283 * t, 0.043, 0.951, 0.043, iron)
  k.cyl(0, 1.033, 0, 0.164, 0.451, 0.113, 'metal:#485151', 4, 0, Math.PI / 4)
  k.box(0, 1.094, 0, 0.235, 0.026, 0.235, iron)
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      k.box(0, 0.371, 0.288, 0.529, 0.633, 0.017, 'perforated:#3d403f')
      k.box(0, 0.735, 0.29, 0.567, 0.116, 0.028, iron)
      k.box(0, 0.685, 0.306, 0.565, 0.017, 0.006, 'metal:#c7a769')
      k.sign(0, 0.746, 0.306, 0.214, 0.071, 'Litter', 'transparent', '#c69254', 0, {
        font: 'Georgia, serif',
        border: false,
        height: 0.88,
      })
      k.box(0, 0.986, 0.287, 0.581, 0.044, 0.032, iron)
    })
}
