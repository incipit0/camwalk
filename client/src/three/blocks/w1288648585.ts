import type { BuildingDetail } from './types'
import { front, upper, iron } from '../GreenSouth'

// https://capturingcambridge.org/centre/green-street/30-31-green-street/
// https://www.geograph.org.uk/photo/4983651
// The painted trade name survives above the former bindery's loading opening.
export default {
  id: 'w1288648585',
  name: 'Stoakley & Son bookbinders',
  aliases: ['30 Green Street', '31 Green Street', '30–31 Green Street', 'Stoakley and Son'],
  view: [111.34, -298.35, 114.34, -293.42, 3.94],
  wall: 'stock:#c2ae92',

  facade(k, face) {
    const { w } = face
    if (!front(face)) return false
    upper(k, face, [-0.32, 0.004, 0.349], 'stock:#c2ae92')
    const panel = w * 0.174
    k.box(panel, 5.084, 0.069, 2.2, 2.053, 0.084, 'plaster:#d8c79d')
    for (const [i, title] of ['STOAKLEY', '& SON', 'General &', 'Artistic', 'Bookbinders'].entries()) {
      k.sign(panel, 5.846 - i * 0.368, 0.115, 1.959, 0.396, title, 'transparent', '#843429', 0, {
        border: false,
        weight: 600,
        height: i === 1 ? 0.714 : 0.961,
      })
    }
    k.box(0, 3.125, 0.119, w, 0.508, 0.257, iron)
    k.box(0, 3.426, 0.157, w, 0.115, 0.339, iron)
    k.box(0, 1.489, 0.035, w, 2.856, 0.065, '#14161a')
    for (let i = 0; i < 25; i++)
      k.box(
        -1.15,
        0.238 + i * 0.096,
        0.081,
        w - 0.12 - 2.3,
        0.089,
        0.042,
        i % 4 ? 'metal:#474445' : 'metal:#545152'
      )
    for (const x of [-w / 2 + 0.141, w / 2 - 2.128, w / 2 - 0.145])
      k.box(x, 1.439, 0.154, 0.28, 2.871, 0.35, 'stock:#b3a58d')
    for (const x of [-w / 2 + 0.355, w / 2 - 2.341]) {
      k.box(x, 1.426, 0.125, 0.106, 2.782, 0.137, 'metal:#746d63')
      k.box(x, 0.595, 0.217, 0.094, 1.184, 0.094, 'metal:#e2a349')
      for (const y of [0.377, 0.804]) k.box(x, y, 0.227, 0.102, 0.147, 0.092, iron)
    }
    k.box(w / 2 - 1.128, 1.098, 0.098, 1.19, 2.193, 0.079, 'metal:#2c3036')
    k.box(w / 2 - 1.585, 1.019, 0.167, 0.117, 0.156, 0.052, iron)
    k.box(w / 2 - 1.126, 1.859, 0.149, 0.581, 0.185, 0.019, '#d3cfc5')
    for (const x of [-3.16, 0.79]) k.box(x, 2.726, 0.086, 0.747, 0.042, 0.086, '!#e9ca8a')
    k.rod(1.247, 8.518, 0.041, 1.247, 8.527, 0.843, 0.032, iron)
    k.cyl(1.247, 8.477, 0.831, 0.106, 0.261, 0.126, iron, 14)
    return true
  },
} satisfies BuildingDetail
