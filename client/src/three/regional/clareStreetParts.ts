import { terrainHeight } from '@camwalk/shared'
import type { Feature } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { facing } from './carlyleParts'
import { sheet } from './homeFinish'

const black = '#23262a'

/**
 * Black porch of an office in Castle Park, square to one edge of its outline with its
 * middle at x metres from the left. Two broad cheeks with white hexagons at the foot, a
 * deep fascia and the number in white. After the owner's photographs of numbers 4, 5
 * and 9 (November 2024). Sizes are estimates.
 */
export function officePorch(k: Kit, site: Feature, edge: number, x: number, label: string) {
  const p = site.points,
    a = p[edge],
    b = p[(edge + 1) % p.length],
    out = 1.35
  facing(k, a, b, (w) => {
    const [ux, uz] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
    const ground = terrainHeight(a[0] + ux * x - uz * out, a[1] + uz * x + ux * out) - foundationLevel(site)
    const [half, top] = [1.75, ground + 3.05]
    k.box(x, top + 0.02, out / 2, 2 * half, 0.62, out, black)
    k.box(x, top - 0.31, out / 2, 2 * half - 0.5, 0.03, out - 0.1, '#8a5a3a')
    for (const s of [-1, 1]) {
      k.box(x + s * (half - 0.16), ground + 1.3, out / 2, 0.32, 2.9, out, black)
      // Three rows of hexagons on the front of each cheek.
      for (let i = 0; i < 6; i++)
        k.at(x + s * (half - 0.16) + (i % 2 ? 0.075 : -0.075), 0, out + 0.006, 0, () =>
          sheet(k, -0.055, 0.055, ground + 0.2 + i * 0.1, ground + 0.29 + i * 0.1, 0, '#dcdcd6')
        )
    }
    k.sign(x + half - 0.6, top + 0.05, out + 0.012, 0.95, 0.34, label, black, '#f4f4f0', 0, {
      font: 'Arial,sans-serif',
      weight: 600,
      height: 0.72,
      border: false,
    })
    k.box(x, ground + 0.02, out / 2 + 0.2, 2 * half, 0.08, out + 0.4, 'flags:#a9a59b')
  })
}
