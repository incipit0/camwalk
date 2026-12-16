import type { BuildingDetail } from './types'
import { sash } from './trumpingtonSashes'

// 52 Trumpington Street. The original café frontage with separate house
// entrance, curved transom and paired, glazed display cases under the blind.
// https://www.fitzbillies.com/cdn/shop/files/trumpington.jpg
const oak = '#553729',
  brass = 'metal:#b9864a',
  gilt = '#edd09a'
export default {
  id: 'w149032878',
  name: 'Fitzbillies · 52 Trumpington Street',
  view: [30.82, 217.01, 39.09, 213.775, 3.58],
  eaves: 8.5,
  wall: 'stock:#d6c1a1',
  facade(k, { x, w, z }) {
    if (x > 40 || z < 213 || z > 215 || w < 7) return false
    k.box(0, 8.42, 0.097, w, 0.129, 0.246, 'stock:#d4c1a7')
    for (const u of [-1.338, 1.154]) {
      sash(k, u, 4.888, 0.92, 1.427)
      sash(k, u, 7.012, 0.93, 1.555)
    }
    k.rod(-w / 2 + 0.086, 0, 0.103, -w / 2 + 0.086, 8.41, 0.103, 0.064, 'metal:#292622')
    k.box(0, 1.551, 0.058, w, 3.101, 0.147, 'restaurantWindow:#d3a77c')
    k.box(0, 3.368, 0.166, w, 0.633, 0.345, oak)
    k.box(0, 3.723, 0.168, w, 0.096, 0.473, '#3c281c')
    k.sign(0, 3.356, 0.346, 3.919, 0.556, 'Fitzbillies', oak, gilt, 0, {
      font: '"Segoe Script", "Brush Script MT", cursive',
      height: 0.932,
      border: false,
    })
    for (const s of [-1, 1])
      k.sign(s * 2.599, 3.355, 0.347, 0.728, 0.438, '52', oak, gilt, 0, { border: false })
    for (const u of [-w / 2 + 0.146, -2.37, -0.062, 1.183, w / 2 - 0.146]) {
      k.box(u, 1.516, 0.202, 0.133, 3.065, 0.235, oak)
      k.box(u, 0.21, 0.221, 0.194, 0.456, 0.296, oak)
    }
    k.box(-2.938, 1.277, 0.182, 1.019, 2.553, 0.122, oak)
    k.box(-2.938, 1.422, 0.251, 0.686, 1.391, 0.042, '#6f4b36')
    k.box(-2.938, 0.841, 0.292, 0.44, 0.081, 0.066, brass)
    k.box(-2.938, 2.806, 0.186, 1.015, 0.478, 0.121, 'glass:#745b46')
    for (const u of [-3.211, -2.938, -2.665]) k.box(u, 2.811, 0.253, 0.028, 0.463, 0.056, oak)
    for (const s of [-1, 1]) {
      const x = 0.55 + s * 1.761
      k.box(x, 0.269, 0.172, 2.218, 0.538, 0.244, oak)
      k.box(x, 0.534, 0.235, 2.247, 0.083, 0.339, oak)
      k.sign(x, 0.773, 0.308, 0.851, 0.227, s < 0 ? 'CAFÉ' : 'CAKES', oak, gilt, 0, { border: false })
      for (const u of [-0.59, 0.51]) {
        k.rod(x + u, 3.031, 0.223, x + u, 2.368, 0.223, 0.009, brass)
        k.cyl(x + u, 2.346, 0.225, 0.034, 0.103, 0.151, 'light:#f9e3b5')
        k.cyl(x + u, 0.618, 0.256, 0.175, 0.143, 0.063, brass)
        for (let i = 0; i < 3; i++)
          k.cyl(x + u, 0.714 + i * 0.133, 0.251, 0.146 - i * 0.031, 0.146 - i * 0.031, 0.13, '#f6e4c3')
      }
    }
    // Rolled blind, traced arch across the glazing, and fanlight bars.
    k.rod(-w / 2 + 0.07, 3.779, 0.42, w / 2 - 0.07, 3.779, 0.42, 0.071, '#342b24')
    const top = (u: number) => 1.183 + 1.719 * Math.sqrt(Math.max(0, 1 - u * u))
    for (let i = 0; i < 24; i++) {
      const a = -1 + i / 12,
        b = a + 1 / 12
      k.rod(0.55 + 2.867 * a, top(a), 0.245, 0.55 + 2.867 * b, top(b), 0.245, 0.019, brass)
      if (i % 2 === 0) k.rod(0.55 + 2.867 * a, top(a), 0.241, 0.55 + 2.867 * a, 3.064, 0.241, 0.018, oak)
    }
    k.box(0.55, 1.324, 0.179, 1.113, 2.622, 0.094, oak)
    k.box(0.55, 1.381, 0.236, 0.911, 1.917, 0.067, 'glass:#583e29')
    k.rod(0.972, 0.902, 0.326, 0.972, 1.438, 0.326, 0.023, brass)
    k.box(0.55, 0.07, 0.288, 1.196, 0.129, 0.472, 'stone:#c7b598')
    return true
  },
} satisfies BuildingDetail
