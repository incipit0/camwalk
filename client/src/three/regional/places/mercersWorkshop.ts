import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Mercers Row workshops. Estimate the aprons and paths from the modelled doors to
// service drive w120447130 and the pavement of w3875389 on the 16 December 2026 map.
// The estate appears in the council’s 2024 pre-application briefing.
// https://democracy.cambridge.gov.uk/mgAi.aspx?ID=33524
const concrete = 'pavement:#bcb9af'
const flags = 'flags:#cfc8ba'

export default {
  *paint(k) {
    // w146612222, the single bay and side door.
    pave(
      k,
      [
        [2119.562, -1189.329],
        [2114.433, -1195.611],
        [2121.385, -1201.287],
        [2126.7, -1195.157],
      ],
      -0.028,
      concrete
    )
    yield
    // The other two shutters on the same wall. The apron tapers at the outer corner.
    pave(
      k,
      [
        [2108.128, -1203.334],
        [2101.518, -1211.428],
        [2105.806, -1214.929],
        [2109.578, -1214.885],
        [2114.847, -1208.82],
      ],
      -0.028,
      concrete
    )
    yield
    // w146612221, the front office.
    pave(
      k,
      [
        [2123.587, -1166.128],
        [2124.836, -1167.191],
        [2128.395, -1163.004],
        [2127.133, -1161.957],
      ],
      -0.029,
      flags
    )
    yield
    // A narrow walk from the glazed shopfront of w137344396 to the Mercers Row pavement.
    pave(
      k,
      [
        [2106.71, -1120.321],
        [2105.203, -1119.164],
        [2098.461, -1127.944],
        [2099.968, -1129.101],
      ],
      -0.029,
      flags
    )
    yield
    // Estimate a small concrete loading pad immediately outside the
    // shutter at the back. Leave the lawn to the public footpath intact.
    pave(
      k,
      [
        [2126.28, -1104.2],
        [2122.86, -1101.57],
        [2124.58, -1099.32],
        [2128.01, -1101.96],
      ],
      -0.028,
      concrete
    )
  },
} satisfies Place
