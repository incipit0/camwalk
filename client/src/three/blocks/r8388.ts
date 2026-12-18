import type { Kit } from '../kit'
import { panel, reveal, sheet } from '../regional/westCambridgeLabs'
import type { BuildingDetail } from './types'
import { forecourt, near } from './regionalDetails'

// RMJM's three-storey street, gallery and two courts. Use the avenue views
// for the clay volumes, timber grid and doors either side of the cycle park.
// Council report §19 dates detailed planning approval to 17 January 2000.
// https://www.admin.cam.ac.uk/reporter/2000-01/weekly/5828/1.html
// https://rmjm.com/portfolio/william-gates-building/
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/cl6.jpg
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/1757-134m.jpg
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/1757-146m.jpg
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/1757-159m.jpg
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/courtyard0302.jpg
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/CL-viewfromNWok.jpg
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/CL-viewSW2.jpg
// https://www.cl.cam.ac.uk/newlabphotos/April.2002/eastside0302.jpg
// https://www.cl.cam.ac.uk/newlabphotos/WGBJune.2006/index.html
// https://www.cst.cam.ac.uk/maps/gates1.pdf
// https://www.google.com/maps/@?api=1&map_action=pano&pano=ozbUNpKN9Lc15a5HC3vWfw&heading=88.21&pitch=8
// https://www.accessable.co.uk/university-of-cambridge/west-cambridge-site/access-guides/department-of-computer-science-and-technology-william-s-gates-building
const frame = 'metal:#424646',
  black = 'metal:#232d30',
  silver = 'metal:#d6d9d8',
  glass = 'glass:#66818a',
  brick = 'brick:#edb899',
  clay = '#c57653',
  joint = '#764433',
  wood = '#b57a4e'

// Automatic doors, with the pair of sliding leaves inside fixed sidelights.
// The access survey gives 1.30 m clear between the main entrance jambs.
function entrance(k: Kit, x: number) {
  panel(k, x, 1.552, 0.217, 4.19, 3.104, black)
  // The narrow stone portal is unique to the main entrance. Its lettering
  // is directly on the transom in the access survey.
  const main = x === -18.43
  if (main) {
    for (const s of [-1, 1]) k.box(x + s * 1.44, 1.633, 0.382, 0.19, 3.27, 0.26, '#d6d4c3')
    k.box(x, 3.337, 0.382, 3.071, 0.182, 0.26, '#d6d4c3')
    panel(k, x, 3.167, 0.28, 2.697, 0.216, black)
    panel(k, x, 2.789, 0.257, 2.663, 0.436, 'glass:#465c60')
    k.sign(x, 2.866, 0.32, 2.22, 0.201, 'WILLIAM GATES BUILDING', 'transparent', '#c2c3b8', 0, {
      font: 'Georgia,serif',
      weight: 600,
      pixelsPerMetre: 390,
      border: false,
      tracking: 0.092,
    })
  }
  for (const s of [-1, 1]) {
    panel(k, x + s * 1.326, 1.249, 0.234, 1.24, 2.327, 'glass:#405456')
    panel(k, x + s * 0.326, 1.254, 0.237, 0.59, 2.319, 'glass:#655b51')
    // Timber lining, narrow return and ceiling lights of the inner lobby.
    for (let i = 0; i < 16; i++)
      panel(
        k,
        x + s * 1.596,
        0.156 + i * 0.146,
        0.247,
        0.49,
        0.14,
        main && s > 0 ? '#928777' : i % 3 ? '#805c42' : '#77523a'
      )
    panel(k, x + s * 1.259, 1.246, 0.258, 0.089, 2.329, frame)
    panel(k, x + s * 0.957, 2.129, 0.263, 0.398, 0.038, '#c6bf9d')
    panel(k, x + s * 0.316, 1.763, 0.254, 0.509, 0.104, '#a6987e')
    panel(k, x + s * 0.603, 1.228, 0.265, 0.051, 2.31, frame)
    k.box(x + s * 2.044, 1.566, 0.32, 0.109, 3.132, 0.235, frame)
    k.box(x + s * 0.674, 1.271, 0.292, 0.054, 2.542, 0.106, black)
    for (const y of [0.964, 1.487]) {
      for (let i = 0; i < (main ? 7 : 11); i++)
        panel(k, x + s * (0.098 + i * 0.18), y, 0.349, 0.049, 0.037, '#c8c4ad')
    }
    panel(k, x + s * 0.994, 2.789, 0.241, 1.909, 0.436, 'glass:#465c60')
  }
  k.box(x, 1.238, 0.311, 0.047, 2.474, 0.075, black)
  k.box(x, 2.494, 0.346, 4.142, 0.128, 0.169, black)
  k.box(x, 2.502, 0.453, 0.363, 0.088, 0.091, frame)
  k.box(x, 3.073, 0.315, 4.206, 0.083, 0.242, frame)
  k.box(x, 0.046, 0.282, 4.154, 0.078, 0.208, silver)
  k.box(x + 1.919, 1.19, 0.386, 0.124, 0.229, 0.097, frame)
  panel(k, x + 1.919, 1.236, 0.438, 0.076, 0.021, '#a3b481')
  k.box(x, 1.25, 0.331, 3.957, 2.344, 0.01, 'plateGlass:#c8dfdd')
}

// Broad panel joints are flush, unlike the oversailing curved shells. Keep
// the strip ends aligned across the three bays of the north volume.
function tiles(k: Kit, x: number, w: number, h: number) {
  const n = Math.round(h / 0.254)
  k.box(x, h / 2, 0.293, w, h, 0.33, joint)
  for (let i = 0; i < n; i++) {
    const y = ((i + 0.5) * h) / n
    panel(k, x, y, 0.463, w, h / n - 0.013, [clay, '#c97957', '#c47754', '#c17651', '#c77551'][i % 5])
  }
  const seams = Math.round(w / 1.163)
  for (let j = 1; j < seams; j++) panel(k, x + w * (j / seams - 0.5), h / 2, 0.468, 0.012, h, joint)
  k.box(x, h, 0.319, w + 0.029, 0.044, 0.346, 'metal:#9e6d58')
  k.box(x, 0.126, 0.412, w - 0.019, 0.254, 0.127, '#874f3e')
}

function bow(k: Kit, x: number, y: number) {
  const low = y - 1.213,
    high = y + 1.213
  // The reflected strip dips below its chord when seen from below.
  // The centre of the screen falls back towards the tiled wall.
  const profile = (u: number) => 1.003 + 0.195 * u * u
  panel(k, x, y, 0.481, 3.213, 2.413, '#563428')
  for (let i = 0; i < 6; i++) {
    const t = i / 3 - 1,
      u = (i + 1) / 3 - 1
    const a = x + t * 1.57,
      b = x + u * 1.57,
      z = profile(t),
      d = profile(u)
    sheet(k, [a, low, z], [b, low, d], [b, high, d], [a, high, z], '#d98560')
    // The silver flashing folds down over the top course of each bow.
    sheet(k, [a, low, 0.465], [b, low, 0.465], [b, low, d], [a, low, z], '#784633')
    sheet(k, [a, high, 0.465], [b, high, 0.465], [b, high, d + 0.006], [a, high, z + 0.006], silver)
    sheet(
      k,
      [a, high - 0.046, z + 0.006],
      [b, high - 0.046, d + 0.006],
      [b, high, d + 0.006],
      [a, high, z + 0.006],
      silver
    )
    for (let j = 1; j < 10; j++) {
      const Y = low + j * 0.2426
      sheet(
        k,
        [a, Y, z + 0.006],
        [b, Y, d + 0.006],
        [b, Y + 0.014, d + 0.006],
        [a, Y + 0.014, z + 0.006],
        joint
      )
    }
    if (i % 2) panel(k, a, y, z + 0.008, 0.015, 2.414, joint)
  }
  for (const s of [-1, 1]) {
    const a = x + s * 1.57
    sheet(k, [a, low, 0.465], [a, low, profile(1)], [a, high, profile(1)], [a, high, 0.465], '#975237')
  }
}

function auditorium(k: Kit, left: number) {
  // The lower screen nearest the entrance is absent in both 2002 and
  // April 2026. There is a low recessed ventilation grille instead.
  tiles(k, (left - 21.244) / 2, -21.244 - left, 9.742)
  for (const x of [-37.46, -31.698, -25.936]) {
    bow(k, x, 7.755)
    if (x < -26) bow(k, x, 4.217)
  }
  panel(k, -25.936, 1.632, 0.479, 2.914, 0.971, '#633925')
  for (let j = 0; j < 12; j++) panel(k, -25.936, 1.201 + 0.078 * j, 0.498, 2.908, 0.036, '#a45a40')
}

// The silvered horizontal boards of the low central lecture block meet
// vertical flush service panels. A thin terrace guard runs along the top.
function terrace(k: Kit) {
  const w = 32.02,
    x = 1.973,
    h = 5.947,
    z = 1.827
  k.box(x, h / 2, 0.978, w, h, 1.692, '#776854')
  for (let i = 0; i < 37; i++) {
    const y = (h * (i + 0.5)) / 37
    panel(k, x, y, z + 0.004, w, h / 37 - 0.013, ['#adaba2', '#b4aea4', '#a9a69d', '#afaca5', '#b1ada5'][i % 5])
  }
  for (let i = 1; i < 22; i++) panel(k, x + w * (i / 22 - 0.5), h / 2, z + 0.009, 0.018, h, '#91877a')
  for (const a of [-10.91, 8.363]) {
    panel(k, a, 1.243, z + 0.026, 1.537, 2.486, '#615549')
    for (let i = 0; i < 14; i++)
      panel(k, a + (i - 6.5) * 0.105, 1.254, z + 0.035, 0.097, 2.434, i % 3 ? '#938777' : '#a39684')
    k.box(a + 0.904, 1.212, z + 0.103, 0.127, 0.286, 0.187, frame)
    panel(k, a + 0.904, 1.212, z + 0.202, 0.088, 0.181, '#e2dfce')
  }
  k.box(x, 0.084, z - 0.003, w - 0.021, 0.168, 0.045, '#756e63')
  k.box(x, h, 0.97, w + 0.082, 0.119, 1.849, frame)
  for (let j = 0; j <= 18; j++) k.box(x + w * (j / 18 - 0.5), h + 0.494, 1.672, 0.047, 1.013, 0.048, frame)
  for (const y of [h + 0.373, h + 0.671, h + 0.986]) k.box(x, y, 1.672, w, 0.039, 0.048, frame)
  k.box(x, h + 1.031, 1.676, w + 0.043, 0.064, 0.111, '#c0ae95')
  for (const a of [x - w / 2, x + w / 2]) {
    const side = Math.sign(a - x)
    k.at(a + side * 0.007, 0, 0.978, (side * Math.PI) / 2, () => {
      for (let i = 0; i < 37; i++)
        panel(k, 0, (h * (i + 0.5)) / 37, 0, 1.694, h / 37 - 0.012, side < 0 ? '#a79b89' : '#b77857')
    })
    for (const y of [h + 0.373, h + 0.671, h + 0.986]) k.box(a, y, 0.937, 0.049, 0.041, 1.47, frame)
    k.box(a, h + 1.031, 0.937, 0.111, 0.064, 1.47, '#c0ae95')
  }
}

// The visible canteen and three-storey street have a darker inner wall,
// a mezzanine and a shallow layer of furniture behind the outer glazing.
function galleryGlass(k: Kit, w: number, h: number, door: number[], cafe = false) {
  const bays = Math.round(w / 1.846)
  panel(k, 0, h / 2, 0.018, w, h, glass)
  for (const y of [3.116, 5.883, 7.695, 9.658, 10.709]) {
    k.box(0, y, 0.148, w, 0.067, 0.102, frame)
    if (y === 3.116 || y === 7.695) panel(k, 0, y + 0.212, 0.048, w, 0.32, 'glass:#465b5b')
  }
  for (let i = 0; i <= bays; i++) {
    const x = w * (i / bays - 0.5),
      bottom = door.some((a) => Math.abs(a - x) < 2.07) ? 3.116 : 0
    k.box(x, (h + bottom) / 2, 0.124, 0.062, h - bottom, 0.147, frame)
    if (i === bays) continue
    const u = x + (0.5 * w) / bays
    if (i % 5 !== 1)
      panel(k, u, 8.644, 0.036, w / bays - 0.083, 1.806, i % 3 ? 'glass:#77918d' : 'glass:#728689')
    if (i % 3 === 1) {
      panel(k, u, 6.94, 0.034, w / bays - 0.085, 1.205, 'glass:#475860')
      panel(k, u, 7.381, 0.057, 0.843, 0.036, '#bdbbac')
    }
    if ((!cafe && (w < 80 || u < w / 2 - 6.3)) || door.some((a) => Math.abs(a - u) < 2.91)) continue
    panel(k, u, 1.497, 0.037, w / bays - 0.05, 2.944, 'glass:#384c4c')
    const table = u + 0.113 * Math.sin(i * 1.53)
    panel(k, table, 2.422, 0.065, 0.012, 0.694, frame)
    sheet(
      k,
      [table - 0.127, 2.076, 0.078],
      [table + 0.127, 2.076, 0.078],
      [table + 0.045, 2.217, 0.078],
      [table - 0.045, 2.217, 0.078],
      '#aead97'
    )
    panel(k, table, 2.085, 0.083, 0.206, 0.022, '#e2dabc')
    panel(k, table, 0.792, 0.089, 1.121, 0.057, '#8b7155')
    for (const s of [-1, 1]) {
      panel(k, table + s * 0.371, 0.38, 0.085, 0.034, 0.758, frame)
      panel(k, table + s * 0.586, 0.741, 0.075, 0.251, 0.285, '#66564a')
      panel(k, table + s * 0.583, 0.513, 0.084, 0.278, 0.047, '#746153')
      for (const a of [-0.094, 0.094]) panel(k, table + s * 0.591 + a, 0.309, 0.076, 0.029, 0.608, black)
    }
    k.box(u, 1.492, 0.112, w / bays - 0.039, 2.95, 0.01, 'plateGlass:#cedbd9')
  }
  for (const x of door) entrance(k, x)
}

const roofBeams = [3.944, 10.035, 16.126, 22.217]

function cafe(k: Kit, w: number, h: number) {
  const door = 3.96
  galleryGlass(k, w, h, [door], true)
  // Bring the south columns back to the glass line to keep the footway
  // clear. A short header spans the beam over the sliding doors.
  function support(x: number, top: number) {
    k.cyl(x, top / 2, 0.184, 0.105, 0.105, top, silver, 10)
    k.box(x, top - 0.021, 0.169, 0.262, 0.155, 0.287, frame)
  }
  for (const distance of roofBeams) {
    const x = distance - w / 2
    if (Math.abs(x - door) > 2.31) support(x, h - 0.51)
    else {
      k.box(door, h - 0.578, 0.174, 4.91, 0.206, 0.257, wood)
      for (const s of [-1, 1]) support(door + s * 2.318, h - 0.69)
    }
  }
}

function roofGrid(k: Kit, w: number, h: number) {
  // The main and student approaches must each pass between column centres.
  const step = (w - 0.61) / 15
  k.box(0, h + 0.121, -10.272, w + 5.288, 0.248, 30.172, '#be8e60')
  k.box(0, h + 0.261, -10.272, w + 5.365, 0.079, 30.249, 'metal:#716b65')
  for (const distance of [-2.147, ...roofBeams]) k.box(0, h - 0.247, -distance, w + 4.993, 0.502, 0.207, wood)
  for (let i = 0; i <= 15; i++) {
    const x = (i - 7.5) * step
    k.box(x, h - 0.278, -10.265, 0.213, 0.584, 29.912, wood)
    k.cyl(x, (h - 0.55) / 2, 2.131, 0.119, 0.119, h - 0.55, silver, 10)
    k.box(x, h - 0.557, 2.131, 0.292, 0.2, 0.322, frame)
    k.box(x, h - 0.309, 4.643, 0.233, 0.546, 0.053, '#d29c6d')
  }
  // Plywood joints on the underside, visible between the glulam beams.
  for (let i = 1; i < 78; i++) {
    const x = (w + 5.283) * (i / 78 - 0.5)
    sheet(
      k,
      [x, h - 0.011, -25.3],
      [x + 0.017, h - 0.011, -25.3],
      [x + 0.017, h - 0.011, 4.811],
      [x, h - 0.011, 4.811],
      '#7c533c'
    )
  }
}

function gallery(k: Kit, w: number, h: number) {
  galleryGlass(k, w, h, [-18.43, 28.63])
  roofGrid(k, w, h)
  auditorium(k, -w / 2)
  terrace(k)
  tiles(k, 22.137, 8.301, 5.934)
  tiles(k, 34.074, 6.359, 5.934)
  // Continue the two paths either side of the cycle park to the doors.
  // Keep the cycleway and longitudinal footway above these aprons.
  forecourt(k, -w / 2, w / 2, 5.3)
  k.at(0, 0, 5.3, 0, () => {
    forecourt(k, -29.9, -12.18, 17.08)
    forecourt(k, 27.15, 40.56, 13.04)
  })
}

function landing(k: Kit, x: number) {
  panel(k, x, 5.324, 0.04, 3.041, 10.583, frame)
  for (const y of [1.882, 5.406, 8.93]) {
    for (const s of [-1, 1]) panel(k, x + s * 0.708, y, 0.066, 1.326, 3.174, 'glass:#445b5c')
    panel(k, x, y + 0.846, 0.089, 2.918, 0.068, frame)
    if (y < 2) continue
    const deck = y - 1.724
    k.box(x, deck, 0.65, 3.34, 0.166, 1.319, frame)
    for (const v of [deck + 0.342, deck + 0.679, deck + 1.034]) {
      k.box(x, v, 1.284, 3.305, 0.042, 0.047, frame)
      for (const s of [-1, 1]) k.box(x + s * 1.623, v, 0.658, 0.047, 0.043, 1.289, frame)
    }
    for (const u of [-1.623, 0, 1.623]) k.box(x + u, deck + 0.532, 1.284, 0.051, 1.047, 0.051, frame)
  }
}

function offices(k: Kit, start: [number, number], w: number, h: number) {
  k.box(0, h - 0.04, 0.037, w, 0.17, 0.19, frame)
  // The two inner courts are rendered in pale plaster on three sides.
  const court = [
    [-1748.3, -770],
    [-1721.7, -762.8],
    [-1728, -739.9],
    [-1740.1, -799.3],
    [-1714, -792.1],
    [-1718.6, -775.3],
  ].some(([x, z]) => near(start, x, z))
  if (court) k.box(0, h / 2, -0.023, w, h, 0.07, 'plaster:#e7e5dd')
  const innerGallery = near(start, -1754.6, -747) || near(start, -1744.8, -782.4)
  k.box(
    0,
    0.102,
    0.043,
    w - (innerGallery ? 0.216 : 0.021),
    0.203,
    0.11,
    court || innerGallery ? '#8f8984' : '#895e4d'
  )
  if (w < 3) return
  const north = near(start, -1693.4, -798.7)
  // Punched windows in the brick office bars. The two east re-entrants
  // retain their narrow returns, with paired windows beside each landing.
  const stair = near(start, -1713.6, -723.9) || near(start, -1704.9, -757.9) || near(start, -1696.5, -788)
  if (innerGallery) {
    galleryGlass(k, w, h, [])
    return
  }
  const length = north ? w - 22.73 : w
  const bays = stair ? 4 : Math.max(1, Math.round(length / 2.857))
  for (let i = 0; i < bays; i++) {
    if (stair && (i === 1 || i === 2)) continue
    const x = (length * (i + 0.5)) / bays - w / 2
    for (let j = 0; j < 3; j++) {
      const y = 1.927 + 3.551 * j
      const tint = court ? '#786456' : '#e5d5bd'
      const pane = ['glass:#526364', 'glass:#596b72', 'glass:#47575e', 'glass:#6a7776'][(i + 3 * j) % 4]
      // All three floors share the thin projecting hood. At street height
      // keep the deeper reveals and separate sill visible along each court.
      k.box(x, y + 0.818, 0.103, 1.396, 0.044, 0.233, tint)
      if (!j) {
        panel(k, x, y, 0.017, 1.326, 1.638, black)
        panel(k, x, y, 0.031, 1.209, 1.519, pane)
        for (const side of [-1, 1]) {
          const a = x + 0.663 * side,
            b = x + 0.62 * side
          sheet(
            k,
            [a, y - 0.818, 0.017],
            [b, y - 0.818, 0.177],
            [b, y + 0.81, 0.177],
            [a, y + 0.81, 0.017],
            tint
          )
        }
        k.box(x, y - 0.833, 0.084, 1.34, 0.061, 0.201, tint)
      } else {
        k.box(x, y, 0.043, 1.326, 1.638, 0.099, tint)
        panel(k, x, y, 0.099, 1.218, 1.519, pane)
      }
    }
  }
  if (stair) landing(k, 0)
  if (!north) return
  // The northern lecture wing has two rows of small landscape lights.
  const x = w / 2 - 6.752
  k.at(x - 11.361, 0, 0, 0, () => galleryGlass(k, 9.218, h, []))
  k.box(x, 4.859, 0.024, 13.504, 9.735, 0.071, clay)
  for (let i = 1; i < 38; i++) panel(k, x, (i * 9.735) / 38, 0.069, 13.504, 0.014, joint)
  for (let i = 1; i < 12; i++) panel(k, x + 13.504 * (i / 12 - 0.5), 4.874, 0.073, 0.011, 9.707, joint)
  for (let i = 0; i < 4; i++)
    for (const y of [4.209, 7.716]) reveal(k, x + (i - 1.5) * 3.232, y, 0.096, 1.57, 1.013, 0.102, frame, glass)
  panel(k, x, 10.654, 0.064, 13.504, 1.818, glass)
  for (let j = 0; j < 8; j++) panel(k, x + 13.504 * (j / 7 - 0.5), 10.654, 0.082, 0.084, 1.816, frame)
}

const model: BuildingDetail = {
  id: 'r8388',
  name: 'William Gates Building',
  aliases: ['Computer Laboratory', 'Department of Computer Science and Technology'],
  view: [-1788, -804, -1772.4, -793.1, 4.8],
  wall: brick,
  roof: 'metal:#8a8780',
  eaves: 11.56,
  roofRise: 0,
  // The mapped western edge is the outer column line. Set the gallery back
  // into the footprint, leaving the columns inside that collision line.
  shell(b) {
    return {
      ...b,
      points: b.points.map(([x, z]) =>
        near([x, z], -1765.6, -818.5) || near([x, z], -1788.8, -732.3) ? [x + 2.2, z + 0.59] : [x, z]
      ),
    }
  },
  facade(k, { a, w, h }) {
    if (w > 80) gallery(k, w, h)
    else if (near(a, -1786.6, -731.71)) cafe(k, w, h)
    else if (near(a, -1761.9, -724.9)) galleryGlass(k, w, h, [])
    else offices(k, a, w, h)
    return true
  },
}
export default model
