import type { Kit } from '../kit'
import { sash } from './trumpingtonSashes'
import { iron } from './garretWindows'

// Six panes in each sash on the Mill Lane corner.
export function sixOverSix(k: Kit, x: number, y: number, w: number, h: number) {
  sash(k, x, y, w, h, 0, 3)
}

export function fanDoor(k: Kit, x: number, paint: string, trim: string) {
  k.at(x, 0, 0, 0, () => {
    k.cyl(0, 2.256, 0.064, 0.731, 0.731, 0.114, trim, 24, Math.PI / 2)
    k.cyl(0, 2.256, 0.119, 0.545, 0.545, 0.081, 'glass:#413e37', 24, Math.PI / 2)
    for (let i = 1; i < 4; i++) {
      const t = (i * Math.PI) / 4
      k.rod(0, 2.256, 0.165, 0.543 * Math.cos(t), 2.256 + 0.543 * Math.sin(t), 0.165, 0.013, trim, 5)
    }
    for (const side of [-1, 1]) {
      k.box(side * 0.631, 1.13, 0.104, 0.202, 2.26, 0.207, trim)
      k.box(side * 0.631, 2.235, 0.118, 0.265, 0.138, 0.249, trim)
      for (const y of [0.57, 1.5, 1.961])
        k.box(side * 0.218, y, 0.123, 0.36, y === 1.961 ? 0.281 : 0.72, 0.032, paint)
    }
    k.box(0, 1.143, 0.033, 1.067, 2.286, 0.127, paint)
    k.box(0, 2.218, 0.125, 1.331, 0.124, 0.163, trim)
    k.box(0, 1.026, 0.167, 0.303, 0.058, 0.043, 'metal:#b3935a')
    k.ball(0.396, 1.18, 0.172, 0.044, 0.045, 0.049, 'metal:#c19959')
    k.box(0, 0.105, 0.16, 1.421, 0.207, 0.424, 'stone:#a89980')
  })
}
export function cellar(k: Kit, x: number, w: number) {
  k.box(x, 0.234, 0.088, w, 0.415, 0.074, '#252523')
  for (let i = -6; i <= 6; i++) k.box(x + (i * w) / 13, 0.251, 0.137, 0.027, 0.445, 0.047, iron)
}
