import { jesusLanePair } from '../regional/jesusLanePair'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w100355792',
  name: '33 Jesus Lane',
  view: [296, -516.5, 293.6, -504.75, 5.4],
  mass: (k, site) => jesusLanePair(k, site, 33),
}
export default model
