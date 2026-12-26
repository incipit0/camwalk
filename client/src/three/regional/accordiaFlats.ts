import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel } from '../wallPanel'
import { pierced, type Opening } from './ironworksParts'
import { threshold, walls } from './placeParts'
import {
  boards,
  buff,
  copper,
  deck,
  frame,
  guard,
  oak,
  opening,
  sliders,
  trim,
  windowBay,
} from './accordiaParts'

// The Brass Building, Aberdeen Square. The architects describe pairs of
// corner flats and alternating folded bays on a radial plan.
// https://alisonbrooksarchitects.com/project/accordia-brass-building/
// https://www.cambridge2000.com/cambridge2000/html/2010/P42339221e.html (23 April 2010)
// ACRA, 16 March 2020, pp.17–18 and 20 (both blocks).
// https://www.greatercambridgeplanning.org/media/30wjtk0q/accordia-design-guide.pdf
// The 18.1 m roof is from the EA 2022 composite. Each floor's offsets from
// the mapped folds, pane divisions, brass patina and grilles are estimates.
const brass = 'metal:#aa8455',
  shade = 'metal:#856240'

function lobby(k: Kit, w: number, h: number, deep: number) {
  sliders(3)(k, w, h, deep)
  for (const s of [-1, 1]) k.box(s * 0.12, 1.13, 0.069, 0.037, 0.64, 0.055, 'metal:#d2cfc4')
  k.box(0, h + 0.03, deep + 0.25, w + 0.22, 0.126, 1.24, frame)
}

export function brassBuilding(k: Kit, site: Feature) {
  const shape = (offsets: number[]) =>
    site.points.map(([x, z], i): Vec2 => {
      const dx = x - 746.5,
        dz = z - 1606.8,
        scale = 1 + offsets[i % offsets.length] / Math.hypot(dx, dz)
      return [746.5 + dx * scale, 1606.8 + dz * scale]
    })
  const skirt = shape([-0.75])
  walls(
    k,
    site,
    2.86,
    (face, base, i) => {
      const { w } = face
      if (i === 9) {
        const door = threshold(k, site, face, 0) + 0.025
        pierced(k, [-w / 2, w / 2], [base, 2.86], shade, [
          opening(0, door, 2.95, 2.55 - door, lobby, 0.3, frame),
        ])
        return
      }
      // Perforated screens on the parking level, between exposed stanchions.
      panel(k, 0, (base + 2.86) / 2, 0, w, 2.86 - base, 'metal:#373a39')
      k.box(0.12 - w / 2, (base + 2.86) / 2, -0.02, 0.24, 2.86 - base, 0.23, 'stone:#a6a39a')
      const count = Math.ceil(w / 0.25)
      for (let j = 1; j < count; j++) panel(k, (j / count - 0.5) * w, 1.36, 0.013, 0.036, 2.52, 'metal:#797c76')
      for (let j = 1; j < 6; j++) panel(k, 0, 0.43 * j, 0.017, w, 0.026, 'metal:#6e716f')
    },
    skirt
  )
  deck(k, skirt, 2.86)
  // Each list gives the offset in metres at the thirteen surveyed folds.
  const a = [0.32, 0.18, 0.72, -0.53, 0.38, -0.69, 0.58, 0.38, -0.38, 0.21, 0.55, -0.35, 0.38],
    b = [-0.32, 0.6, -0.45, 0.64, -0.54, 0.77, -0.53, -0.25, 0.46, -0.57, -0.36, 0.45, -0.44],
    crown = [-0.28, -0.24, -0.46, -0.2, -0.42, -0.32, -0.6, -0.43, -0.35, -0.18, -0.37, -0.28, -0.48]
  const floors = [a, b, a, b, crown],
    rise = (18.1 - 2.82) / 5
  floors.forEach((offsets, floor) => {
    const ring = shape(offsets),
      foot = 2.82 + rise * floor,
      top = foot + rise
    deck(k, ring, foot - 0.02, shade, true)
    deck(k, ring, top, floor === 4 ? 'metal:#766756' : brass)
    walls(
      k,
      site,
      top,
      ({ w }, _, i) => {
        const balcony = (floor % 2 ? [1, 4, 6, 9] : [2, 5, 8, 11]).includes(i)
        const left = (i + floor) % 2 === 0
        const skin = left ? 'metal:#a38153' : brass
        const inset = balcony ? 0.46 : Math.min(w * 0.32, 1.63)
        const span = w - inset - 0.24
        const x = ((left ? -1 : 1) * (inset - 0.24)) / 2
        const depth = balcony ? 1.04 : 0.16
        // Glass runs into the folds. Brass piers have folded vertical seams.
        pierced(k, [-w / 2, w / 2], [foot - 0.02, top], skin, [
          opening(
            x,
            foot + (balcony ? 0.13 : 0.28),
            span,
            rise - (balcony ? 0.39 : 0.56),
            (k, width, h, d) => {
              panel(k, 0, h / 2, 0.009, width, h, frame)
              const panes = Math.max(2, Math.ceil(width / 1.65)),
                dx = width / panes
              for (let j = 0; j < panes; j++) {
                const u = (j + 0.5 - panes / 2) * dx
                panel(k, u, h / 2, 0.024, dx - 0.065, h - 0.105, 'glass:#485356')
                if ((floor * 3 + i + j) % 8 === 1)
                  panel(k, u, h - 0.33, 0.031, dx - 0.065, 0.55, 'glass:#a5a297')
              }
              k.box(0, 0.027, d / 2, width, 0.05, d + 0.04, frame)
            },
            depth,
            balcony ? shade : frame
          ),
        ])
        for (let seam = 0.48; seam < inset - 0.11; seam += 0.48)
          panel(k, (left ? 1 : -1) * (w / 2 - seam), foot + rise / 2, 0.007, 0.017, rise, shade)
        panel(k, 0, foot + 0.031, 0.008, w, 0.044, shade)
        if (balcony) guard(k, x, foot + 0.11, -0.08, span - 0.04, true)
      },
      ring
    )
  })
}

// The Light Building at the Brooklands Avenue entrance. ACRA FCB01 records
// oak frames, gabions and copper-clad balcony boxes. The long shared terrace
// faces Brooklands Avenue and the individual balconies look south.
// https://www.onthemarket.com/details/14157432/
// The height is an estimate. No regional fit survives for this outline.
const cage = 'metal:#716e65'
function gabions(k: Kit, x: number, y: number, w: number, h: number) {
  panel(k, x, y, 0.012, w, h, 'rubble:#c6bcaa')
  const count = Math.ceil(w / 0.23)
  for (let j = 0; j <= count; j++) panel(k, x + (j / count - 0.5) * (w - 0.02), y, 0.02, 0.014, h, cage)
  for (let j = 0; j < 12; j++) panel(k, x, y + (j / 11 - 0.5) * (h - 0.08), 0.023, w, 0.013, cage)
}
function loggia(k: Kit, x: number, y: number, w: number, depth: number, shared: boolean) {
  const skin = shared ? frame : copper
  k.box(x, y - 0.1, depth / 2 - 0.03, w, 0.2, depth + 0.06, skin)
  k.box(x, y - 0.211, depth / 2, w - 0.06, 0.025, depth - 0.08, oak)
  guard(k, x, y, depth - 0.054, w - 0.08, true)
  if (!shared)
    for (const s of [-1, 1]) {
      const side = x + (s * (w - 0.09)) / 2
      k.box(side, y + 1.42, depth / 2, 0.09, 2.86, depth, copper)
      k.box(side - s * 0.052, y + 1.4, depth / 2, 0.018, 2.8, depth - 0.1, oak)
    }
}

export function lightBuilding(k: Kit, site: Feature) {
  const roof = 12.36
  walls(k, site, roof, (face, base, i) => {
    const { w } = face,
      l = -w / 2,
      r = w / 2
    const lane = i === 0,
      north = i === 2
    const bays = lane || north ? 8 : 3
    const step = w / bays
    const cuts: Opening[] = []
    for (let j = 0; j < bays; j++) {
      const x = l + (j + 0.5) * step
      if (north && (j === 1 || j === 6)) {
        const entry = threshold(k, site, face, x) + 0.03
        cuts.push(opening(x, entry, 2.96, 2.52 - entry, lobby, 0.53, oak))
        boards(k, x - 2.29, 1.35, 0.019, 1.38, 2.66)
      } else if (lane && j === 1) {
        // Screen to the secure parking.
        cuts.push(
          opening(
            x,
            0.01,
            4.75,
            2.54,
            (k, w, h) => {
              panel(k, 0, h / 2, 0.01, w, h, frame)
              for (let n = 0; n < 32; n++) k.box(w * ((n + 0.5) / 32 - 0.5), h / 2, 0.05, 0.043, h, 0.07, cage)
            },
            0.38,
            copper
          )
        )
      } else if (i === 1 || i === 3 || (lane && j > 4)) gabions(k, x, 1.19, step - 0.15, 2.76)
      else cuts.push(windowBay(x, 0.34, step - 0.93, 2.18, 4))
      for (let f = 1; f <= 3; f++) {
        const y = 3.05 * f + 0.06
        const blind = (f + j) % 4 === 1 ? 0.48 : 0
        if (lane || north) {
          cuts.push(windowBay(x - 0.99, y, 4.09, 2.55, 3, blind), windowBay(x + 2.23, y + 0.49, 1.34, 2.06, 1))
          if (lane) {
            loggia(k, x - 0.99, y, 4.42, 1.43, false)
            boards(k, x + 1.32, y + 1.25, 0.017, 0.39, 2.5, oak)
          } else loggia(k, x, y, step, 1.34, true)
        } else {
          cuts.push(windowBay(x, y + 0.24, 3.04, 2.25, 2, blind))
          if (i === 1 && j === 1) boards(k, x + 1.98, y + 1.36, 0.022, 0.73, 2.49)
        }
      }
      if (lane || north) {
        k.box(l + j * step + 0.05, 7.64, north ? 1.29 : 0.09, 0.16, 9.3, 0.21, oak)
        k.box(x, roof + 0.05, 0.7, 0.14, 0.19, 1.82, oak)
      }
    }
    pierced(k, [l, r], [base, roof], buff, cuts)
    trim(k, w, roof)
    k.box(0, 2.84, 0.055, w + 0.03, 0.26, 0.19, copper)
    if (north || lane) {
      k.box(0, roof - 0.08, 0.78, w + 0.14, 0.16, 1.74, copper)
      k.box(0, roof - 0.18, 0.78, w, 0.05, 1.66, oak)
    }
  })
  deck(k, site.points, roof - 0.03)
}
