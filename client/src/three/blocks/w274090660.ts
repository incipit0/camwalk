import type { BuildingDetail } from './types'
import { bankDisplay } from '../ChristsLane'
import { walks } from '../coveredWalks'
import { ivory, lead, pale, rainPipe, sans, sash, terrace } from '../AndrewWest'

// https://www.geograph.org.uk/photo/7662590
// https://www.geograph.org.uk/photo/7481457
// https://historicengland.org.uk/listing/the-list/list-entry/1068665
// Five bays rather than equal subdivisions: paired at No 5, then three
// over the society and carriage opening. Sizes estimated from both views.
export default {
  id: 'w274090660',
  name: 'KFC',
  aliases: ['5 St Andrew’s Street', '5 Saint Andrew’s Street', 'Kentucky Fried Chicken'],
  view: [330.42, -90.01, 325.07, -87.33, 2.79],
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) < 0.82 || w < 13) return false
    const passage = walks.w274090660
    const right = w / 2 - passage.width
    const split = -0.5 * passage.width
    const span = right - split
    terrace(k, w, h, 'stock:#e1d6b9')
    for (const x of [-0.387 * w, -0.174 * w]) {
      sash(k, x, 5.008, 1.174, 1.825, 3)
      sash(k, x, 7.818, 1.144, 1.469, 3)
      for (const y of [6.028, 8.658]) k.box(x, y, 0.07, 1.493, 0.184, 0.104, 'stock:#ccb990')
    }
    for (const i of [-1, 0, 1]) {
      const x = 3.82 + 3.358 * i,
        wide = !!i
      for (const [y, tall] of [
        [5.034, 1.825],
        [7.819, 1.442],
      ]) {
        const width = wide ? 2.261 : 1.437
        k.box(x, y, 0.088, width + 0.214, tall + 0.312, 0.091, ivory)
        sash(k, x, y, 1.169, tall, 2)
        if (wide) for (const s of [-1, 1]) sash(k, x + s * 0.924, y, 0.434, tall, 1)
        k.box(x, y + tall / 2 + 0.187, 0.164, width + 0.373, 0.116, 0.228, ivory)
        if (y < 6)
          for (const s of [-1, 1])
            k.box(x + s * width * 0.457, y + tall / 2 + 0.021, 0.174, 0.131, 0.272, 0.207, pale)
      }
    }
    rainPipe(k, split, h - 0.453, 3.39)
    k.at(split, 0, 0, 0, () => bankDisplay(k, span - 0.04))
    k.box(right + passage.width / 2, passage.clearance + 0.14, 0.101, passage.width, 0.29, 0.17, ivory)
    k.box(w / 2 - 0.048, passage.clearance / 2, 0.087, 0.225, passage.clearance, 0.241, pale)
    k.box(w / 2 - 0.048, 0.245, 0.11, 0.275, 0.491, 0.282, 'stone:#968d82')
    // A narrow red side door, red-framed glass leaves, then the broad
    // black-framed display with its poster. Keep the covered walk free.
    const ink = '#22232a',
      red = '#942127',
      x = split - span / 2
    k.box(x, 1.413, 0.079, span - 0.046, 2.748, 0.057, 'cafeWindow:#6d6054')
    k.box(x + 0.646, 1.361, 0.201, span - 1.511, 2.604, 0.013, 'plateGlass:#574939')
    k.box(x, 3.118, 0.112, span, 0.765, 0.218, ink)
    for (const y of [2.72, 3.44, 3.517]) k.box(x, y, 0.181, span, 0.076, 0.186, lead)
    k.sign(x - span * 0.354, 3.095, 0.233, 1.731, 0.602, 'KFC', 'transparent', ivory, 0, {
      ...sans,
      weight: 900,
      height: 0.965,
    })
    for (const s of [-1, 1]) k.box(split - 0.713 + s * 0.224, 3.121, 0.233, 0.126, 0.526, 0.017, '#d92729')
    k.sign(split - 0.713, 3.118, 0.246, 0.316, 0.442, 'KFC', ivory, ink, 0, {
      ...sans,
      weight: 900,
      height: 0.445,
    })
    const door = -w / 2 + 0.736
    k.box(door, 1.36, 0.116, 1.342, 2.704, 0.174, '#53211d')
    k.box(door, 1.265, 0.211, 1.023, 2.463, 0.036, red)
    for (const y of [0.704, 1.909]) k.box(door, y, 0.238, 0.821, 0.947, 0.029, '#71171b')
    k.box(door + 0.372, 1.037, 0.262, 0.034, 0.215, 0.041, 'metal:#bc955b')
    for (const side of [-w / 2 + 0.084, split - 0.087]) k.box(side, 1.359, 0.128, 0.172, 2.71, 0.233, pale)
    for (const i of [0, 1, 2, 3, 4, 5]) {
      const u = -w / 2 + 1.412 + (i * (span - 1.556)) / 5
      k.box(u, 1.368, 0.152, 0.084, 2.705, 0.137, i < 3 ? red : ink)
      if (i > 1 && i < 5) k.box(u + 0.61, 0.189, 0.159, 1.273, 0.345, 0.129, ink)
    }
    k.box(x + 0.664, 2.217, 0.167, span - 1.531, 0.071, 0.109, ink)
    k.box(x - 1.184, 2.448, 0.221, 2.333, 0.368, 0.039, '#d5cfbe')
    k.sign(x - 1.184, 2.463, 0.247, 1.59, 0.228, 'COME ON IN', 'transparent', ink, 0, sans)
    k.box(x - 1.184, 0.079, 0.173, 2.436, 0.135, 0.327, 'stone:#a79889')
    for (const s of [-1, 1])
      k.rod(x - 1.184 + s * 0.137, 0.758, 0.24, x - 1.184 + s * 0.137, 1.278, 0.24, 0.024, lead)
    const poster = split - 0.793
    k.box(poster, 1.462, 0.129, 0.921, 1.211, 0.039, '#bd2928')
    for (const i of [-1, 0, 1]) k.box(poster + i * 0.126, 1.968, 0.163, 0.056, 0.19, 0.019, ivory)
    for (const [i, word] of ['WE’RE', 'HIRING'].entries())
      k.sign(poster, 1.593 - i * 0.227, 0.16, 0.825, 0.249, word, 'transparent', ivory, 0, {
        ...sans,
        height: 0.91,
        weight: 900,
      })
    for (const y of [1.072, 1.139]) k.box(poster, y, 0.167, 0.612, 0.024, 0.017, ivory)
    const feast = poster - 2.385
    k.box(feast, 1.453, 0.127, 0.935, 1.218, 0.032, '#8c3028')
    k.sign(feast, 1.823, 0.16, 0.818, 0.192, 'FAMILY FEAST', 'transparent', ivory, 0, sans)
    for (let j = 0; j < 6; j++)
      k.ball(
        feast + ((j % 3) - 1) * 0.148,
        1.478 + Math.floor(j / 3) * 0.095,
        0.152,
        0.1,
        0.089,
        0.029,
        '#c3864e'
      )
    k.tri([feast - 0.248, 1.478, 0.164], [feast - 0.181, 1.038, 0.164], [feast + 0.181, 1.038, 0.164], ivory)
    k.tri([feast - 0.248, 1.478, 0.164], [feast + 0.181, 1.038, 0.164], [feast + 0.248, 1.478, 0.164], ivory)
    for (const side of [-1, 1])
      k.box(feast + side * 0.137, 1.26, 0.174, 0.079, 0.436, 0.027, red, 0, 0, -side * 0.131)
    return true
  },
} satisfies BuildingDetail
