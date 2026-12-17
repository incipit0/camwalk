import type { BuildingDetail } from './types'
import { pale, near } from './regionalDetails'

// The low garden frontage faces Mill Road. The taller rear prayer hall
// turns towards the qibla. Dimensions and grid from the architects (p.41).
// https://cambridgecentralmosque.org/wp-content/uploads/2021/10/Cambridge-Mosque-Press-Pack-v1.pdf
// https://www.blumer-lehmann.com/en/references/referencetimber-mosque-made-of-timber-cambridge-mosque.html
const model: BuildingDetail = {
  id: 'w674380818',
  name: 'Cambridge Central Mosque',
  view: [2369, 801, 2377, 770, 4.08],
  eaves: 3.5,
  roofRise: 0,
  wall: 'stock:#e4cfac',
  facade(k, { a, w }) {
    const stock = 'stock:#e4cfac',
      timber = '#cda271',
      gold = 'metal:#edbd56'
    k.box(0, 3.52, 0, w, 0.2, 0.32, pale)
    if (!near(a, 2355.8, 772.6)) return true
    // Recessed glazing, alternating timber ribs and a shallow portico.
    k.box(0, 1.75, 0.03, w - 0.32, 3.62, 0.08, 'glass:#363630')
    k.box(0, 3.65, 1.42, w + 0.3, 0.39, 3.26, stock)
    k.box(0, 3.406, 1.42, w, 0.11, 3.23, timber)
    for (let i = -12; i <= 12; i++) {
      k.box(i * 1.35, 1.705, 0.103, 0.084, 3.42, 0.134, timber)
      k.box(i * 1.35, 3.356, 1.45, 0.071, 0.132, 3.07, timber)
    }
    k.box(0, 2.471, 0.107, w, 0.122, 0.151, timber)
    for (let i = -2; i <= 2; i++) {
      const x = i * 8.1
      for (let j = 0; j < 12; j++) {
        const u = Math.cos((j * Math.PI) / 6),
          v = Math.sin((j * Math.PI) / 6)
        const point = (t: number): [number, number, number] => [
          x + u * (0.207 + 2.88 * (1 - Math.cos(t))),
          1.097 + 2.246 * Math.sin(t),
          1.688 + v * (0.207 + 1.092 * (1 - Math.cos(t))),
        ]
        k.rod(x + u * 0.207, 0, 1.688 + v * 0.207, ...point(0), 0.067, timber)
        if (Math.abs(i) === 2 && i * u > 0) continue
        for (let n = 0; n < 7; n++)
          k.rod(...point((n * Math.PI) / 14), ...point(((n + 1) * Math.PI) / 14), 0.079, timber)
      }
    }
    // Centre of the mapped circular garden path and four quarter beds.
    k.cyl(-0.2, 0.16, 6.76, 1.24, 1.16, 0.35, pale, 32)
    k.cyl(-0.2, 0.339, 6.76, 1.067, 1.067, 0.033, 'glass:#6c898c', 32)
    for (const s of [-1, 1])
      for (const z of [3.8, 10.11]) {
        for (const u of [4.17, 11.67]) {
          const x = s * u - 0.17
          k.box(x, 0.088, z, 5.24, 0.19, 2.74, pale)
          k.box(x, 0.191, z, 5.01, 0.122, 2.55, 'grass:#576633')
          for (let j = -4; j <= 4; j++)
            k.ball(
              x + j * 0.531,
              0.354,
              z + 0.4 * Math.sin(3 * j + x),
              0.505,
              0.24 + 0.09 * Math.cos(x + j),
              0.641,
              j % 2 ? '#678042' : '#495c31'
            )
        }
      }
    k.at(4.1, 0, -55.6, -0.3, () => {
      k.box(0, 5.88, 0, 31.7, 4.82, 31.7, stock)
      k.box(0, 8.29, 0, 31.84, 0.28, 31.84, pale)
      for (let i = -21; i <= 21; i++) k.box(0.729 * i, 8.69, 15.698, 0.427, 0.576, 0.31, stock)
      // Gold cap, standing seams, drum and finial.
      const cx = 5
      k.cyl(cx, 9.188, 0, 5.83, 5.83, 1.56, 'metal:#6d6761', 48)
      const cap = (t: number, p: number): [number, number, number] => [
        cx + 5.89 * Math.cos(t) * Math.cos(p),
        9.945 + 5.816 * Math.sin(t),
        5.89 * Math.cos(t) * Math.sin(p),
      ]
      for (let i = 0; i < 48; i++) {
        const p = (i * Math.PI) / 24,
          q = ((i + 1) * Math.PI) / 24
        for (let j = 0; j < 10; j++) {
          const t = (j * Math.PI) / 20,
            u = ((j + 1) * Math.PI) / 20
          k.tri(cap(t, p), cap(u, p), cap(t, q), gold)
          if (j !== 9) k.tri(cap(u, p), cap(u, q), cap(t, q), gold)
          if (i % 2 === 0) k.rod(...cap(t, p), ...cap(u, p), 0.042, 'metal:#c08e36', 5)
        }
      }
      k.cyl(cx, 16.34, 0, 0.017, 0.116, 1.32, gold)
      k.ball(cx, 16.212, 0, 0.183, 0.192, 0.183, gold)
    })
    return true
  },
}

export default model
