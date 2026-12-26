import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// The garage and store at the mouth of the private drive w126289964.
// Fit the apron at w1354963647 between the Oxford Road footway (w4076081)
// and the drive on the 16 December 2026 map. Leave the first bay inside
// the w161649405 garden wall. Concrete and edge positions are estimated.
export default {
  *paint(k) {
    pave(
      k,
      [
        [-750.443, -1765.268],
        [-747.11, -1769.35],
        [-745.374, -1767.752],
        [-742.166, -1766.242],
        [-745.964, -1762.114],
        [-749.466, -1764.987],
        [-750.098, -1764.987],
      ],
      -0.029,
      'asphalt:#bcb6aa'
    )
    yield
    // Keep the sill of the enclosed bay inside the garden. Stop short
    // of the returning wall and leave the bins and the public walk clear.
    pave(
      k,
      [
        [-750.53, -1765.16],
        [-752.07, -1763.28],
        [-751.19, -1762.56],
        [-749.65, -1764.44],
      ],
      -0.029,
      'asphalt:#bcb6aa'
    )
  },
} satisfies Place
