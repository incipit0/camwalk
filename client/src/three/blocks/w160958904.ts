import { archClimbers } from '../regional/newnhamClimbers'
import { gatehouse, laterRange, plan } from '../regional/newnhamGate'
import { archGrounds } from '../regional/newnhamGrounds'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w160958904',
  name: 'Pfeiffer Arch',
  partOf: 'w628604790',
  view: [-574, 486, -602, 480.5, 8],
  mass(k) {
    plan(k, () => {
      gatehouse(k)
      laterRange(k, -6.98, 5.55, -20, -7.35, 4, true)
      archClimbers(k)
    })
    archGrounds(k)
    return true
  },
}
export default model
