import type { Kit } from '../kit'
import { iron, near, pale, recess } from '../blocks/regionalDetails'
import type { Elevation } from '../blocks/types'
import { roundel, southArms } from './stationArms'
import { cornice, gault, hip, paint, panel, sash, stone, surround } from './stationJoinery'

// Cambridge City Council, Station Area Conservation Appraisal (2004), E2–E5.
// https://www.cambridge.gov.uk/media/2781/station-area-development-framework.pdf#page=45
// Use the lower service ranges for the common deck. The other elevations
// rise independently, following each change of width in the mapped wall.
export const deck = 4.35

function upper(k: Kit, w: number, d: number, top: number, wall = gault) {
  k.box(0, (deck + top) / 2, -d / 2, w, top - deck, d, wall)
}

function door(k: Kit, x: number, width: number, top: number, type: 'single' | 'double' | 'shop' | 'service') {
  const glazed = type === 'shop'
  surround(k, x, 0.012, top, width)
  const lintel = 2.32
  panel(k, x, lintel / 2, 0.039, width, lintel, '#252628')
  const light = top - lintel
  panel(k, x, top - light / 2, 0.04, width, light, paint)
  panel(k, x, top - light / 2, 0.053, width - 0.174, light - 0.184, 'glass:#425057')
  panel(k, x, top - light / 2, 0.067, 0.052, light - 0.132, paint)
  if (glazed) {
    for (const n of [-2, -1, 1, 2])
      panel(k, x + (n * (width - 0.174)) / 6, top - light / 2, 0.066, 0.029, light - 0.155, paint)
    panel(k, x, top - light * 0.338, 0.075, width - 0.135, 0.042, paint)
  }
  if (type === 'single') {
    panel(k, x, 1.164, 0.052, width - 0.148, 2.221, '#708f9c')
    for (const s of [-1, 1]) {
      panel(k, x + s * 0.246, 0.513, 0.066, 0.396, 0.642, '#507281')
      panel(k, x + s * 0.246, 1.595, 0.066, 0.396, 0.933, '#507281')
    }
    k.box(x + 0.448, 1.059, 0.086, 0.054, 0.178, 0.093, 'metal:#b2a476')
    return
  }
  for (const side of [-1, 1]) {
    const u = x + (side * width) / 4
    if (glazed) k.box(u, 1.232, 0.037, width / 2 - 0.118, 1.98, 0.031, 'cafeWindow:#524b41')
    else panel(k, u, 1.232, 0.052, width / 2 - 0.118, 1.98, type === 'service' ? '#365265' : '#2c4d63')
    panel(k, u, 0.969, 0.067, width / 2 - 0.098, 0.082, '#252628')
    if (glazed) {
      panel(k, u, 1.225, 0.068, 0.04, 2.028, '#1c1d21')
      panel(k, u, 1.958, 0.079, width / 2 - 0.079, 0.041, '#1c1d21')
    }
    k.box(x + side * 0.114, 1.142, 0.091, 0.028, 0.32, 0.084, 'metal:#b1b0a9')
  }
  if (type === 'double') {
    for (const s of [-1, 1]) panel(k, x + s * 0.379, 1.64, 0.06, 0.509, 0.987, 'glass:#456076')
    panel(k, x, 2.902, 0.078, 1.362, 0.046, paint)
  }
}

// Open terracotta cylinders and their thicker collars, without the
// buried ends or a separate shape batch for the six pots.
function pot(k: Kit, x: number, z: number) {
  const p = (i: number, y: number, r: number): [number, number, number] => [
    x + r * Math.cos((i * Math.PI) / 4),
    y,
    z + r * Math.sin((i * Math.PI) / 4),
  ]
  for (let i = 0; i < 8; i++) {
    for (const [a, b, r] of [
      [10.223, 10.698, 0.133],
      [10.683, 10.765, 0.151],
    ]) {
      k.tri(p(i, a, r), p(i + 1, a, r), p(i + 1, b, r), '#a65c42')
      k.tri(p(i + 1, b, r), p(i, b, r), p(i, a, r), '#a65c42')
    }
  }
}

// Ten-bay office range in the south court. Shorter upper sashes rest on
// one continuous drip mould. Bays 3–5 retain the former cart entrance.
// Station Square, June 2017.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=7ekkwt7gOSFhEkhIDVBcyA&heading=118&pitch=6
function southCourt(k: Kit, width: number) {
  const offices = width * 0.59,
    lowWing = width - offices
  k.at(-lowWing / 2, 0, 0, 0, () => {
    const pitch = offices / 10
    upper(k, offices, 9.039, 7.344)
    k.box(0, 7.308, -4.5, offices + 0.12, 0.102, 9.13, '#74645b')
    k.box(0, 7.115, -0.025, offices + 0.059, 0.376, 0.289, 'stock:#deaa8c')
    cornice(k, 0, 6.824, offices + 0.026)
    k.box(0, 4.372, 0.091, offices + 0.084, 0.184, 0.304, stone)
    k.box(0, 4.24, 0.049, offices + 0.043, 0.093, 0.172, recess)
    for (let j = 0; j < 10; j++) {
      const x = (j - 4.5) * pitch
      sash(k, x, 4.495, 6.057, 1.108, stone, 2, j % 3 === 1 ? 'glass:#73828a' : 'glass:#49545a')
      const entry = j === 3 || j === 9
      if (j === 3) door(k, x, 1.248, 3.485, 'single')
      else if (j === 9) door(k, x, 1.488, 3.485, 'double')
      else {
        sash(k, x, 0.847, 3.48, 1.116)
        k.box(x, 0.761, 0.094, 1.503, 0.149, 0.286, stone)
      }
      if (j < 2 || j > 4) cornice(k, x, 3.68, entry ? 1.762 : 1.496)
    }
    cornice(k, -pitch * 1.5, 3.68, pitch * 2.85)
    for (const x of [-2.98 * pitch, 0.07 * pitch, offices / 2 - 0.102])
      k.box(x, 3.389, 0.183, 0.087, 6.834, 0.109, iron)
  })
  // The lower range meets the two-storey extension at a right angle.
  k.at(offices / 2, 0, 0, 0, () => {
    upper(k, lowWing, 9.017, 6.55, 'stock:#f4e2c3')
    k.box(0, 6.54, -4.46, lowWing + 0.13, 0.135, 9.23, '#6a6762')
    cornice(k, 0, 4.67, lowWing + 0.047)
    k.box(0, 5.155, 0.073, lowWing + 0.049, 0.097, 0.214, recess)
    k.box(0, 6.264, 0.071, lowWing + 0.059, 0.098, 0.263, recess)
    k.box(0, 0.26, 0.036, lowWing + 0.024, 0.558, 0.143, recess)
    for (let j = 0; j < 5; j++) {
      const x = ((j - 2) * lowWing) / 5
      if (j === 0) surround(k, x, 0.871, 3.598, 1.327)
      else sash(k, x, 0.871, 3.598, 1.327, stone, 4, 'glass:#504e46')
      cornice(k, x, 3.813, 1.687)
      roundel(k, x, 5.72, 0.001, southArms[j])
    }
    k.at(0, 0, -4.44, 0, () => hip(k, lowWing - 0.09, 8.73, 6.57, 1.02, 3.4))
  })
}

// Twenty-Nine Architecture, 5 November 2021. Follow the existing photo
// for both shutter pairs, the six-over-six sashes and the two stacks.
// July 2024 Street View, the Subway listing and the food hygiene record
// establish the actual occupant in place of the proposed restaurant.
// https://www.29architecture.co.uk/projects/72-cambridge-station-cambridge
// https://restaurants.subway.com/united-kingdom/en/cambridge/unit-2-cambridge-station
// https://ratings.food.gov.uk/business/1589521/subway-cambridge/online-ratings
// https://www.google.com/maps/@?api=1&map_action=pano&pano=Hs-3hmQGSSony02CSya5RA&heading=83&pitch=5
function stationPlace(k: Kit, w: number, centre: boolean) {
  const d = centre ? 7.085 : 8.587,
    eave = centre ? 7.492 : 7.685
  upper(k, w + 0.043, d, eave)
  k.box(0, 2.127, 0.003, w, 4.345, 0.037, 'stock:#fffce6')
  cornice(k, 0, 4.318, w + 0.064)
  k.box(0, eave - 0.077, -d / 2, w + 0.21, 0.167, d + 0.271, pale)
  k.box(0, eave + 0.052, 0.118, w + 0.219, 0.131, 0.174, iron)
  const pitch = w / (centre ? 4 : 2)
  for (const side of [-1, 1]) {
    const x = (centre ? 1.5 : 0.5) * side * pitch
    sash(k, x, 4.512, 6.762, 1.101)
    sash(k, x, 0.942, 3.187, 1.129, stone, 4, centre ? 'cafeWindow:#6d6552' : 'cafeWindow:#585751')
    k.box(x, 0.819, 0.088, 1.512, 0.156, 0.292, stone)
    k.box(x, 3.506, 0.066, 1.458, 0.412, 0.171, pale)
    cornice(k, x, 3.74, 1.664)
    if (centre) {
      sash(k, (side * pitch) / 2, 4.512, 6.762, 1.101)
      door(k, (side * pitch) / 2, 1.933, 3.271, 'shop')
      panel(k, side * pitch, 7.141, 0.018, 0.236, 0.147, '#514b41')
      k.box(side * (w / 2 - 0.066), 3.672, 0.13, 0.093, 7.486, 0.127, iron)
    }
  }
  if (centre) {
    k.box(0, 3.557, 0.067, 4.605, 0.324, 0.169, pale)
    cornice(k, 0, 3.74, 4.832)
    for (const s of [-1, 1]) {
      const tint = s > 0 ? '#ffc835' : '#258653'
      panel(k, 0, 4.082 + s * 0.084, 0.046, 0.212, 0.049, tint)
      panel(k, -s * 0.081, 4.082 + s * 0.043, 0.047, 0.053, 0.062, tint)
      panel(k, -s * 0.036, 4.082 + s * 0.016, 0.049, 0.121, 0.032, tint)
      k.tri(
        [s * 0.101, 4.082 + s * 0.139, 0.051],
        [s * 0.101, 4.082 + s * 0.031, 0.051],
        [s * 0.163, 4.082 + s * 0.084, 0.051],
        tint
      )
    }
    k.at(0, 0, -d / 2, 0, () => hip(k, w + 5.24, d + 0.323, eave, 1.657, 2.379))
    for (const side of [-1, 1]) {
      const x = side * (w / 2 - 0.481)
      k.box(x, 9.127, -3.37, 0.828, 2.101, 1.636, 'stock:#f0d6b2')
      k.box(x, 10.146, -3.37, 0.985, 0.237, 1.75, recess)
      for (const i of [-1, 1]) for (const z of side < 0 ? [-3.891, -3.219] : [-3.361]) pot(k, x + i * 0.19, z)
    }
  } else {
    k.sign(0, 4.078, 0.071, 2.289, 0.357, 'SUBWAY', 'transparent', '#fffdf9', 0, {
      font: 'Arial',
      pixelsPerMetre: 168,
      weight: 900,
      height: 0.976,
      tracking: 0.018,
      raised: true,
    })
    panel(k, 0, 7.332, 0.015, 0.226, 0.135, '#423f39')
    k.at(0, 0, -d / 2, Math.PI / 2, () => hip(k, d + 0.369, w + 0.448, eave, 1.567, 3.01))
  }
}

// Greater Anglia's Bus Stop panorama shows a projecting blind end with
// three fully bricked-up lights, beside a recessed row of three sashes.
// https://virtualtourcompany.co.uk/cms/text_version.php?tour=Anglia#scene_pano_cms_786zyfbncq6n
// Station Place, July 2024.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=XLrrR4Pat1jHAgaw2Db8yw&heading=118&pitch=6
function busStop(k: Kit, w: number, count: number, blind: boolean) {
  const h = blind ? 4.967 : 4.597
  upper(k, w, blind ? 8.284 : 5.815, h)
  k.box(0, h - 0.164, 0.04, w + 0.054, 0.161, 0.174, recess)
  k.box(0, h - 0.035, 0.069, w + 0.096, 0.095, 0.209, '#685e51')
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5 - count / 2) * w) / count
    if (blind || (i === 1 && count === 6)) surround(k, x, 0.796, 3.463, 1.193)
    else if (i === 0 && count === 6) {
      surround(k, x, 0.01, 3.474, 1.147)
      panel(k, x, 1.415, 0.04, 1.139, 2.822, '#292d35')
      panel(k, x, 3.149, 0.04, 1.138, 0.639, paint)
      panel(k, x, 3.151, 0.06, 0.951, 0.466, 'glass:#534b42')
      k.box(x + 0.447, 1.116, 0.069, 0.046, 0.263, 0.09, 'metal:#b9bbb0')
    } else sash(k, x, 0.796, 3.463, 1.193, stone, 4, 'glass:#52606a', 2)
    cornice(k, x, 3.654, 1.677)
  }
}

// Refurbishment statement, existing masonry and adjoining lower ranges,
// pp. 13, 16–19, Robinson Kenning & Gallagher, issued 17 April 2026.
// https://docs.planning.org.uk/20260427/179/TDSF9IDXG8F00/lumdt9f9hkoo9917.pdf#page=17
export function stationWings(k: Kit, { a, w }: Elevation) {
  if (near(a, 1348.1, 1115.9)) southCourt(k, w)
  else if (near(a, 1321.3, 1143.1) || near(a, 1314.8, 1157.4)) stationPlace(k, w, false)
  else if (near(a, 1320.1, 1149.5)) stationPlace(k, w, true)
  else if (near(a, 1313.8, 1163.8)) busStop(k, w, 6, false)
  else if (near(a, 1308.7, 1178.1)) busStop(k, w, 3, false)
  else if (near(a, 1303.2, 1184.3)) busStop(k, w, 3, true)
  else if (near(a, 1329, 1146.5)) {
    // The side of the north pavilion looks back to Station Square.
    // The surveyed return and the front wall are slightly off square.
    k.box(0, 5.975, -0.013, w - 0.008, 3.292, 0.239, gault)
    k.at(0, 0, 0.104, 0, () => {
      for (const sign of [-1, 1]) sash(k, sign * 2.19, 4.569, 6.817, 1.071)
    })
    door(k, -2.184, 1.698, 3.457, 'shop')
    sash(k, 2.19, 0.92, 3.285, 1.175, stone, 4, 'cafeWindow:#69574c')
    cornice(k, 0, 4.344, w)
    k.box(w / 2 - 0.031, 3.726, 0.101, 0.111, 7.563, 0.126, iron)
  } else if (near(a, 1333.9, 1147.7)) {
    sash(k, -0.385, 0.899, 3.285, 1.15)
    cornice(k, -0.385, 3.481, 1.544)
  } else if (near(a, 1399, 1024.1) || near(a, 1393.7, 1021.7) || near(a, 1393.3, 1022.4)) {
    // Return the low link's gutter and plinth around its two short ends.
    // No new openings on the side towards CyclePoint.
    k.box(0, 0.219, 0.021, w + 0.117, 0.497, 0.102, recess)
    k.box(0, deck - 0.042, 0.037, w + 0.231, 0.173, 0.241, iron)
    if (near(a, 1399, 1024.1)) k.box(w / 2 - 0.11, 2.113, 0.056, 0.113, 4.33, 0.136, iron)
  } else if (near(a, 1389.2, 1020.6)) {
    // The earlier British Transport Police wing was earmarked for
    // demolition. Use only the low link appearing in the 2026 roof view.
    // https://democracy.cambridge.gov.uk/documents/s20061/121612LBC%20-%20Committee%20Report.pdf
    k.at(0, 0, -2.183, 0, () => hip(k, w + 0.162, 4.65, deck, 1.179, 2.22))
    k.box(-w / 2 + 0.119, 2.141, 0.091, 0.106, 4.341, 0.149, iron)
    k.box(0, 0.22, 0.026, w, 0.502, 0.095, recess)
    for (const x of [-2.351, 1.53]) {
      panel(k, x, 2.698, 0.029, 1.256, 0.807, stone)
      panel(k, x, 2.698, 0.045, 1.085, 0.651, '#484843')
      for (let j = -2; j <= 2; j++) panel(k, x, 2.698 + j * 0.118, 0.058, 1.061, 0.041, '#777a74')
    }
    k.box(0, deck - 0.038, 0.058, w + 0.115, 0.165, 0.273, iron)
  } else if (near(a, 1376.9, 1054.7) || near(a, 1377.1, 1059.3)) {
    if (w > 5) door(k, -1.485, 1.421, 2.722, 'service')
    else {
      panel(k, -0.236, 2.206, 0.027, 1.103, 1.255, paint)
      panel(k, -0.236, 2.206, 0.042, 1.014, 1.151, '#656562')
      k.box(-0.236, 1.604, 0.057, 1.216, 0.099, 0.177, stone)
    }
    k.box(0, deck, 0.01, w, 0.214, 0.252, iron)
    k.box(0, 0.14, 0.029, w, 0.31, 0.097, recess)
  }
}
