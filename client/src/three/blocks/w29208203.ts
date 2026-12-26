import type { BuildingDetail } from './types'
import { numberPlate, range, retailBay, shutter, spanRoof, vent } from '../regional/histonParts'
import { glazed } from '../regional/placeParts'

// Two stores at 157. Section 1.1 of the 2014 report places unit 2 north
// of unit 1 and the customer frontage east, facing the petrol station.
// OSM points 21591552 and 21591553 corroborate the north–south split.
// https://democracy.cambridge.gov.uk/documents/s25343/140505S73%20-%20Aldi%20planning%20report.pdf#page=1
// The gabled roof, render and two levels are mapped. Heights follow the EA
// 2022 regional composite. Valley, canopies, displays and colours estimated.
// https://democracy.cambridge.gov.uk/documents/s51301/2001901S73%20-%20157%20Histon%20Road.pdf#page=1
// https://www.geograph.org.uk/photo/5223131
// https://www.geograph.org.uk/photo/6663627
const render = 'plaster:#e6deca',
  grey = 'metal:#565c5f',
  brick = 'brick:#a36246'
const model: BuildingDetail = {
  id: 'w29208203',
  name: '157 Histon Road supermarkets',
  view: [-431.5, -1739.84, -449.42, -1730.24, 3.65],
  eaves: 5,
  roofRise: 2.7,
  mass(k, site) {
    const p = site.points
    range(k, site, p, 0, 5, render, 'metal:#68685f', (face, i) => {
      const { w } = face
      k.box(0, 0.74, 0.017, w, 1.83, 0.051, brick)
      k.box(0, 1.66, 0.043, w, 0.112, 0.089, 'stone:#d6c5a8')
      k.box(0, 4.93, 0.06, w, 0.143, 0.158, grey)
      if (i === 2) {
        // A deep canopy for each pair of sliding doors near the valley.
        retailBay(k, site, face, -14.46, 25.78, '#355479', '#394553', 'shelves', 8.94, 1, 3.97)
        retailBay(k, site, face, 13.33, 25.65, '#a94136', '#deded2', 'shelves', -7.5, 5, 3.83)
        for (const [x, width, y] of [
          [-5.52, 6.64, 3.13],
          [5.83, 5.19, 2.99],
        ]) {
          k.box(x, y, 1.06, width, 0.176, 2.3, grey)
          k.box(x, y, 2.19, width, 0.115, 0.075, '#ddd8ca')
          for (const s of [-1, 1]) {
            const edge = x + s * (width / 2 - 0.38)
            k.rod(edge, 4.57, 0.03, edge, y + 0.074, 2.04, 0.047, grey, 6)
            k.box(edge, 4.54, 0.077, 0.158, 0.44, 0.145, grey)
          }
          k.box(x, y - 0.109, 0.946, width - 0.74, 0.056, 0.119, 'light:#f1e3be')
        }
        for (const x of [-0.15, 0.17]) k.cyl(x, 2.41, 0.121, 0.078, 0.078, 5.02, grey, 6)
        numberPlate(k, 0.42, 2.46, 0.15, '157')
        for (const x of [-14.46, 13.33]) vent(k, x, 5.86, 3.25, 0.81)
      } else if (i === 1) {
        // The south access lane runs to the loading yard at the rear.
        glazed(k, w / 2 - 5.22, 1.98, 8.62, 1.39, { lights: 6, frame: grey })
        k.box(w / 2 - 5.26, 3.69, 0.081, 9.14, 0.47, 0.18, '#355479')
        for (const x of [-22, -15.3, -8.6, -1.9, 4.8, 11.5]) {
          k.box(x, 2.39, 0.056, 0.445, 4.86, 0.16, 'stone:#d8d2c2')
          if (x < 0) vent(k, x + 3.35, 3.41, 2.69, 0.94)
        }
      } else if (i === 4 || i === 6 || i === 0) {
        shutter(k, site, face, -2.45, 3.82, 4.12, 'metal:#838482')
        if (i === 6) shutter(k, site, face, 2.21, 3.82, 4.12, 'metal:#838482')
        else vent(k, 3.47, 3.02, 2.47, 1.33)
        if (i === 4) vent(k, 0, 5.73, 3.32, 0.76)
      } else if (w > 9) {
        for (const x of [-0.24 * w, 0.24 * w]) vent(k, x, 3.22, 3.28, 0.82)
      }
      if (w > 5) k.cyl(0.22 - w / 2, 2.41, 0.131, 0.074, 0.074, 5.1, grey, 6)
    })
    // Two unequal spans share the valley as far as the rear of unit 2.
    // The western projection beyond the first span keeps a flat cap.
    const valley: [number, number] = [-449.17, -1731.31]
    spanRoof(k, [p[2], valley, [-496.82, -1741.54], p[1]], 5, 7.7, 'metal:#838180', render)
    spanRoof(k, [valley, p[3], p[4], p[5]], 5, 7.55, 'metal:#888685', render)
    return true
  },
}
export default model
