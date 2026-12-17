import type { BuildingDetail } from './types'
import { iron, near, forecourt } from './regionalDetails'

// West Hub, J J Thomson Avenue. The metal veil runs around the dogleg
// corners of the footprint, with two high strips of louvers and glazing.
// https://www.geograph.org.uk/photo/7300118
// https://www.concretecentre.com/Case-Studies/West-Hub%2C-Cambridge.aspx
const model: BuildingDetail = {
  id: 'w1064052676',
  name: 'West Hub',
  view: [-1888, -675, -1886, -690, 1.68],
  eaves: 13.08,
  roofRise: 0,
  wall: 'metal:#aaa8a4',
  facade(k, { a, w }) {
    const aluminium = 'metal:#b9b5b2',
      glass = 'glass:#4b636b'
    const door = near(a, -1887.8, -689.8) || near(a, -1892.9, -690.4)
    for (let row = 0; row < 3; row++) {
      const y = row * 4.282 + 2.108
      const n = Math.max(1, Math.round(w / 5.23))
      const span = w / n
      k.box(0, y, 0.042, w, 4.232, 0.068, glass)
      for (let j = 0; j < n; j++) {
        const x = span * (j - n / 2 + 0.5)
        const open = row === 0 && (door || j % 3 === 0)
        const panel = span * (open ? 0.081 : row === 2 ? 0.562 : 0.71)
        const gap = span - panel
        k.box(x + gap / 2, y, 0.122, panel, 4.099, 0.14, aluminium)
        const flutes = Math.max(1, Math.round(panel / 0.216))
        for (let i = 0; i < flutes; i++)
          k.box(
            x + gap / 2 + panel * ((i + 0.5) / flutes - 0.5),
            y,
            0.224,
            0.049,
            4.099,
            0.065,
            'metal:#c7c4bd'
          )
        const u = x - panel / 2
        k.box(u, y + 0.998, 0.102, gap, 0.061, 0.121, aluminium)
        k.box(x - span / 2, y, 0.111, 0.066, 4.132, 0.214, aluminium)
        if (open) {
          k.box(u, y - 0.608, 0.131, 0.087, 3.014, 0.167, aluminium)
          k.box(u, y - 1.024, 0.144, gap, 0.062, 0.078, '#dad8c5')
          if (door)
            for (const side of [-1, 1]) k.cyl(u + side * 0.136, 1.123, 0.218, 0.021, 0.021, 0.674, iron, 6)
        }
      }
      k.box(0, y + 2.08, 0.138, w + 0.066, 0.42, 0.414, 'metal:#dbdedb')
    }
    const n = Math.max(1, Math.round(w / 0.463))
    for (let i = 0; i < n; i++)
      k.box(w * ((i + 0.5) / n - 0.5), 13.706, 0.032, (w / n) * 0.941, 1.754, 0.223, aluminium)
    if (near(a, -1887.8, -689.8)) {
      forecourt(k, -w / 2 - 4, w / 2 + 1, 12)
      k.sign(0, 3.618, 0.262, 3.735, 0.623, 'West Hub', '#2a3d46', '#e4e7e2', 0, { font: 'Arial', weight: 500 })
      k.box(0, 4.183, 0.751, w, 0.193, 1.637, 'metal:#bfbeb9')
    }
    return true
  },
}

export default model
