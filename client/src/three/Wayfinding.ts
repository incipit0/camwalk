import type { Vec2 } from '../geo'
import type { Kit } from './kit'
import { yawOf } from './streetPlan'

const iron = 'metal:#262728',
  lip = 'metal:#474646',
  enamel = '#201f1d',
  ivory = '#fff7e5'

// Distances along the mapped walls keep the plates on the right side of the
// corner. Heights / sizes estimated from the two elevations of 1 King's Parade
// (Commons, 1126171 II 1 KING'S PARADE, May 2026) and the Caius passage photo.
export function nameplate(
  k: Kit,
  a: Vec2,
  b: Vec2,
  along: number,
  y: number,
  depth: number,
  w: number,
  h: number,
  name: string,
  pale = false
) {
  const paint = pale ? '#272639' : ivory
  const border = pale ? '#2c2b39' : '#efe6d4'
  k.at(a[0], 0, a[1], yawOf(a, b), () =>
    k.at(along, y, depth, 0, () => {
      k.box(0, 0, -0.041, w - 0.022, h - 0.014, 0.078, iron)
      k.box(0, 0, -0.007, w, h, 0.014, lip)
      k.sign(0, 0, 0.002, w - 0.022, h - 0.017, name, pale ? '#f3eedf' : enamel, paint, 0, {
        font: 'Georgia, serif',
        weight: 700,
        height: 1.13,
        smallCaps: true,
        border: false,
        pixelsPerMetre: 930,
        tracking: 0.012,
        raised: true,
      })
      for (const side of [-1, 1]) {
        k.box(0, side * (h / 2 - 0.009), 0.004, w - 0.016, 0.005, 0.004, border)
        k.box(side * (w / 2 - 0.009), 0, 0.004, 0.005, h - 0.018, 0.004, border)
        for (const dy of [-1, 1])
          k.ball(side * (w / 2 - 0.021), dy * (h / 2 - 0.023), 0.004, 0.006, 0.006, 0.005, 'metal:#97856c')
      }
    })
  )
}

export const directionPost: Vec2 = [21.11, -181.51],
  restrictionPost: Vec2 = [22.7, -180.9],
  chopPost: Vec2 = [8.4, 18.78],
  benetPost: Vec2 = [14.41, 17.74],
  passageLamp: Vec2 = [19.63, -181.75]

function shaft(k: Kit, height: number) {
  k.cyl(0, height / 2, 0, 0.045, 0.053, height, iron)
  k.cyl(0, 0.228, 0, 0.074, 0.096, 0.66, iron)
  for (const y of [0.058, 0.48, 0.56]) k.cyl(0, y, 0, 0.095, 0.098, 0.03, lip)
  k.cyl(0, 0.596, 0, 0.053, 0.082, 0.06, iron)
}

// The red disc near the gate is a freestanding road sign, not part of
// Waterhouse's stonework. Its face points out towards King's Parade.
function noEntry(k: Kit, [x, z]: Vec2, yaw: number, lit = false) {
  k.at(x, 0, z, yaw, () => {
    shaft(k, lit ? 2.92 : 2.7)
    // The Bene’t Street corner has a hooded lamp over each face.
    if (lit) {
      k.box(0, 2.937, 0, 0.074, 0.055, 0.463, lip)
      for (const s of [-1, 1]) {
        k.cyl(0, 2.914, s * 0.22, 0.083, 0.099, 0.058, iron, 14)
        k.cyl(0, 2.884, s * 0.22, 0.073, 0.071, 0.009, '!#fff0d4', 14)
      }
    }
    for (const y of [2.31, 2.61]) {
      k.cyl(0, y, 0, 0.054, 0.054, 0.042, 'metal:#8c8b82')
      k.box(0, y, 0.055, 0.48, 0.036, 0.025, 'metal:#868580')
    }
    const disc = (r: number, z: number, colour: string) =>
      k.cyl(0, 2.46, z, r, r, 0.01, colour, 48, Math.PI / 2)
    disc(0.32, 0.074, 'metal:#8b8a85')
    disc(0.315, 0.084, '#fffdf4')
    disc(0.301, 0.094, '#da1221')
    k.box(0, 2.46, 0.101, 0.49, 0.108, 0.007, '#fffdf8')
    for (const x of [-0.255, 0.255]) k.ball(x, 2.46, 0.101, 0.006, 0.006, 0.004, lip)
  })
}

function fingerpost(k: Kit, [x, z]: Vec2, arms: [number, string, string][]) {
  k.at(x, 0, z, 0, () => {
    shaft(k, 3.08)
    k.cyl(0, 3.077, 0, 0.084, 0.062, 0.056, lip)
    k.ball(0, 3.168, 0, 0.069, 0.091, 0.069, iron)
    for (const y of [2.29, 2.64, 2.99]) k.cyl(0, y, 0, 0.076, 0.076, 0.044, lip)
    arms.forEach(([yaw, top, bottom], i) =>
      k.at(0, i === 2 ? 2.46 : 2.812, 0, yaw, () => {
        const w = 1.28,
          mid = w / 2 + 0.065
        k.box(mid, 0, 0, w, 0.302, 0.044, iron)
        k.box(mid, 0.15, 0, w, 0.009, 0.05, lip)
        k.box(0.06, 0, 0, 0.055, 0.31, 0.064, lip)
        for (const face of [0, Math.PI]) {
          k.at(mid, 0, 0, face, () => {
            for (const [name, y] of [
              [top, 0.071],
              [bottom, -0.071],
            ] as const)
              k.sign(-0.06 * (face === 0 ? 1 : -1), y, 0.024, w - 0.174, 0.139, name, '#252424', ivory, 0, {
                font: 'Arial, sans-serif',
                weight: 600,
                height: 0.68,
                border: false,
                pixelsPerMetre: 640,
              })
            const direction = face === 0 ? 1 : -1
            for (const dy of [-1, 1])
              k.box(
                direction * (w / 2 - 0.076),
                dy * 0.033,
                0.026,
                0.104,
                0.017,
                0.008,
                ivory,
                0,
                0,
                -direction * dy * 0.74
              )
          })
        }
      })
    )
  })
}

export function wayfinding(k: Kit) {
  nameplate(k, [8.82, 6.61], [8.94, 16.52], 9.368, 4.43, 0.095, 1.036, 0.229, 'King’s Parade')
  nameplate(k, [13.67, 15.96], [25.03, 12.25], 1.12, 3.69, 0.125, 1.38, 0.218, 'Bene’t Street')
  // https://www.cai.cam.ac.uk/sites/default/files/hero-images/Senate%20House%20Passage.JPG
  nameplate(k, [-9.37, -182.95], [5.82, -183.62], 13.87, 2.92, 0.17, 1.86, 0.214, 'Senate House Passage', true)
  // April 2019 view towards Trinity Lane. The second plate is low
  // on the brick wall below the westernmost Bateman window.
  nameplate(k, [-78.8, -179.64], [-51.72, -180.48], 2.25, 1.855, 0.073, 1.764, 0.221, 'Senate House Passage', true)
  noEntry(k, restrictionPost, -0.2)
  noEntry(k, benetPost, -1.27, true)
  fingerpost(k, directionPost, [
    [-1.48, 'King’s College Chapel', 'Great St Mary’s'],
    [Math.PI - 1.48, 'The Round Church', 'Quayside & River'],
    [0.42, 'Market Square', 'Tourist Information'],
  ])
  fingerpost(k, chopPost, [
    [1.62, 'King’s College Chapel', 'Great St Mary’s'],
    [1.62 - Math.PI, 'Fitzwilliam Museum', 'The Backs & River'],
  ])
}
