import type { Vec2 } from '../../../geo'
import { brick, dark, stone } from '../burrellsParts'
import type { Place } from '../placePainters'
import { along, pave, shrub } from '../placeParts'
import { tuft } from '../ruralParts'
import { brook, parapets } from './plans/burrellsBrook'

// The Bin Brook and the footbridge between Burrell's Field and the Fellows' Garden.
//   Bridge from the garden, 28 December 2000: https://www.cambridge2000.com/cambridge2000/html/0012/PC282995.html
//   On its deck, 10 November 2011: https://www.geograph.org.uk/photo/3024705
// The line of the brook follows the 1 m ground survey. The walking floor crosses it level, so the
// water lies at the height of the banks. Estimated: its width, the plants and the piers.
const mud = 'grass:#7d7a4d',
  timber = 'matte:#8b8272'

/** Both edges of a band along the brook. */
const bank = (half: number): Vec2[] => {
  const sides = [1, -1].map((s) =>
    brook.map((p, i): Vec2 => {
      const a = brook[Math.max(0, i - 1)],
        b = brook[Math.min(brook.length - 1, i + 1)],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        w = half * (i === 0 || i === brook.length - 1 ? 0.35 : 1 + 0.16 * Math.sin(i * 2.3)) * s
      return [p[0] - ((b[1] - a[1]) / d) * w, p[1] + ((b[0] - a[0]) / d) * w]
    })
  )
  return [...sides[0], ...sides[1].reverse()]
}

const place: Place = {
  *paint(k) {
    pave(k, bank(1.9), -0.036, mud)
    yield
    pave(k, bank(1.15), -0.028, 'water:#3f5a4e')
    yield
    for (const line of parapets)
      along(k, line, 2.5, (w) => {
        k.box(0, 0.5, 0, w, 0.86, 0.06, dark)
        k.box(0, 1.1, 0, w + 0.02, 0.12, 0.22, timber)
        for (const s of [-1, 0, 1]) k.box((s * w) / 2.4, 0.98, 0, 0.07, 0.16, 0.07, dark)
      })
    for (const line of parapets)
      along(k, [line[0], [line[0][0] + 0.45, line[0][1] + 0.54]], 1, () => {
        k.box(0, 0.6, 0, 0.7, 1.4, 0.5, brick)
        k.box(0, 1.34, 0, 0.84, 0.12, 0.62, stone)
      })
    yield
    for (let i = 0; i < 34; i++) {
      const at = ((i * 0.618) % 1) * (brook.length - 1.01),
        j = Math.floor(at),
        t = at - j,
        side = i % 2 ? 1.45 : -1.45
      if (j === 6 || j === 7) continue
      const [a, b] = [brook[j], brook[j + 1]],
        d = Math.hypot(b[0] - a[0], b[1] - a[1])
      const x = a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / d) * side,
        z = a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / d) * side
      tuft(k, x, z, 0.5 + (i % 4) * 0.12, ['#a9ab72', '#8fa05c', '#b8b07e'][i % 3])
      if (i % 6 === 5) yield
    }
    for (const [x, z, size] of [
      [-661.3, -266.8, 1.3],
      [-605.2, -301.4, 1.4],
      [-630.6, -288, 0.9],
      [-625.2, -293.8, 1.2],
      [-632.4, -289.6, 1],
      [-622.6, -296, 1],
      [-645.4, -302.2, 1],
      [-622.4, -308.4, 1.1],
      [-638.8, -284, 0.8],
      [-650.4, -293.2, 1],
    ]) {
      shrub(k, x, z, size, ['#5d7f45', '#7d7443', '#4f7038'][Math.round(Math.abs(z)) % 3])
      yield
    }
  },
}
export default place
