import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Magnolia Close. The 2008 report describes the six bungalows and
// their plots. The private paving is an estimate between the mapped
// ends of the two ways and the gate openings in streets/w4235903.
// https://democracy.cambridge.gov.uk/Data/South%20Area%20Committee/20081218/Agenda/Item%2010.2%20-%205%20Magnolia%20Close.pdf
const place: Place = {
  *paint(k) {
    // A short shared turn from the end of the close to w172265184 and
    // w172265159. Bend south between the beds and the neighbouring
    // bungalow, picking up both existing drive openings.
    pave(
      k,
      [
        [1991.77, 1984.46],
        [1992.96, 1984.68],
        [1995.64, 1984.1],
        [1997.83, 1984.49],
        [1997.24, 1987.49],
        [1997.01, 1988.04],
        [1996.22, 1992.3],
        [1997.14, 1995.82],
        [1996.87, 1997.25],
        [1995.23, 1996.93],
        [1994.64, 1999.82],
        [1994.15, 1999.72],
        [1993.7, 1998.66],
        [1994.41, 1995.34],
        [1993.21, 1990.31],
        [1992.17, 1988.84],
        [1991, 1988.63],
      ],
      -0.03,
      'aggregate:#b8a98e'
    )
    yield
    // w172265140 faces the side of the turning head. Continue only
    // the metre-wide entrance strip to the back of the flags.
    pave(
      k,
      [
        [1983.79, 1991.49],
        [1984.82, 1991.66],
        [1985.09, 1990.14],
        [1984.07, 1989.96],
      ],
      -0.03,
      'flags:#cfc8ba'
    )
    // At the western end, the gravel drive of w172265141 turns east
    // just outside the hedge to meet the side of lane w176968141.
    pave(
      k,
      [
        [1941.52, 2002.54],
        [1938.54, 2003.12],
        [1938.19, 2001.27],
        [1939.09, 1999.85],
        [1942.2, 1999.22],
        [1942.76, 2002.06],
        [1941.48, 2002.32],
      ],
      -0.03,
      'aggregate:#cdb892'
    )
    yield
    // The narrow garage w172265175 opens behind w172265152. Estimate
    // the gravel drive from the 16 December map. Follow the side of
    // the bungalow and bend west of its beds to the flags of w4235903.
    pave(
      k,
      [
        [1968.25, 2003.57],
        [1964.82, 2003.13],
        [1964.24, 2001.55],
        [1962.95, 1991.66],
        [1963.66, 1986.17],
        [1966.51, 1986.7],
        [1965.88, 1991.62],
        [1967.23, 2001.99],
      ],
      -0.027,
      'aggregate:#cdb892'
    )
    yield
  },
}
export default place
