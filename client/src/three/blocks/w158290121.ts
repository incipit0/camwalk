import { facing } from '../regional/castleHillParts'
import type { BuildingDetail } from './types'

// Resurrection Lutheran Church, with the Chapel of St Titus, dedicated in 1977.
// Castle and Victoria Road Conservation Area Appraisal, June 2012: a striking small
// church of painted blockwork, entered from Westfield Lane.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// No photograph was found. The outline is a chain of octagons, and the height survey
// of December 2019 reads 3.9 m at the eaves and 7.3 m at the top. Pointed roofs over
// the octagons, the windows, the door, the cross and the name are estimates.
// Walls and roofs: regional/streets/w108508527.ts.
const timber = '#5a4030'

export default {
  id: 'w158290121',
  name: 'Resurrection Lutheran Church',
  view: [-543.5, -1265.1, -549.15, -1258.15, 2.4],
  extra(k, { points: P }) {
    facing(k, P[12], P[13], () => {
      k.sign(0, 3.05, 0.06, 3.4, 0.34, 'Resurrection Lutheran Church', 'transparent', '#3f3a34')
    })
    facing(k, P[9], P[10], () => {
      k.box(0, 2.35, 0.08, 0.13, 2, 0.1, timber)
      k.box(0, 2.75, 0.08, 1.1, 0.13, 0.1, timber)
    })
  },
} satisfies BuildingDetail
