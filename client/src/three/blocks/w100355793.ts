import { jesusLanePair } from '../regional/jesusLanePair'
import type { BuildingDetail } from './types'

const model: BuildingDetail = {
  id: 'w100355793',
  name: '34 Jesus Lane',
  view: [303, -515.5, 301, -503.6, 5.4],
  mass: (k, site) => jesusLanePair(k, site, 34),
}
export default model
