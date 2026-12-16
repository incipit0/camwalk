import type { Kit } from '../kit'
import { sash } from './trumpingtonSashes'
import { drain, iron } from './garretWindows'

// https://www.greatercambridgeplanning.org/media/yi3imlbj/botolph-lane.pdf
// https://www.greatercambridgeplanning.org/media/oqqn3gfl/tennis-court-terrace.pdf
export function cottages(k: Kit, w: number, h: number, count: number, cream: boolean) {
  const pitch = w / count
  const trim = cream ? '#eceadd' : '#ded9c7'
  k.box(0, h - 0.088, 0.108, w, 0.149, 0.264, iron)
  k.box(0, 0.134, 0.051, w, 0.276, 0.126, cream ? '#594f45' : 'stock:#ae9278')
  for (let i = 0; i < count; i++) {
    const u = pitch * (i + 0.5 - count / 2)
    const s = i % 2 ? 1 : -1
    const door = u + s * pitch * 0.291,
      win = u - s * pitch * 0.148
    k.box(door, 1.221, 0.064, 1.067, 2.46, 0.152, trim)
    const blue = !cream && count === 6 && (i === 2 || i === 3)
    const color = cream ? (i % 2 ? '#294539' : '#ded9c8') : blue ? '#193f72' : i % 2 ? '#345449' : '#313c45'
    if (blue) {
      k.cyl(door, 2.26, 0.073, 0.602, 0.602, 0.091, 'stock:#ead9b6', 18, Math.PI / 2)
      k.cyl(door, 2.26, 0.129, 0.449, 0.449, 0.046, 'glass:#494842', 18, Math.PI / 2)
      k.box(door, 2.274, 0.195, 1.037, 0.094, 0.067, trim)
    }
    k.box(door, 1.113, 0.155, 0.894, 2.17, 0.119, color)
    k.box(door, 2.264, 0.145, 0.851, 0.172, 0.118, 'glass:#414240')
    for (const t of [-1, 1])
      for (const y of [0.627, 1.646]) {
        k.box(door + t * 0.209, y, 0.224, 0.322, 0.825, 0.04, color)
        k.box(door + t * 0.209, y, 0.249, 0.267, 0.762, 0.013, 'metal:' + color)
      }
    k.box(door, 0.986, 0.253, 0.296, 0.07, 0.041, 'metal:#be9b64')
    k.ball(door - s * 0.346, 1.162, 0.288, 0.038, 0.042, 0.041, 'metal:#c2a056')
    k.box(door, 0.063, 0.146, 1.161, 0.123, 0.452, 'stone:#b2ada4')
    const width = Math.min(1.412, pitch * 0.32)
    sash(k, win, 1.509, width, 1.441)
    if (cream)
      for (const t of [-1, 1]) k.box(win + t * (width / 2 + 0.213), 1.517, 0.079, 0.242, 1.541, 0.117, trim)
    const top = h - (cream ? 1.306 : 1.388)
    if (h > 5.13) sash(k, win, top, 1.082, 1.362, cream ? 0.268 : 0)
    if (h > 7.26) sash(k, win, 4.074, 1.088, 1.287)
    if (i % 2 === 0) {
      drain(k, u - pitch / 2 + 0.038, h)
      k.box(u - pitch / 2 + 0.339, h + 1.149, -1.306, 0.692, 2.375, 0.688, 'stock:#b09375')
      for (const t of [-1, 1])
        k.cyl(u - pitch / 2 + 0.339 + t * 0.159, h + 2.47, -1.313, 0.136, 0.164, 0.371, 'brick:#be8a68', 8)
    }
  }
}
