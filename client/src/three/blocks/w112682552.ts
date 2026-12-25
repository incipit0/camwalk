import { mastersLodge } from '../regional/selwynLodge'
import type { BuildingDetail } from './types'

// Sir Arthur Blomfield, 1883–4. David Iliff’s July 2014 panorama and Duncan
// Grey’s September 2008 view show the court front. N Chadwick photographed
// the garden gables from Sidgwick Avenue in 2017 and 2018.
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Old_Court,_Cambridge,_UK_-_Diliff.jpg
// https://www.geograph.org.uk/photo/980576
// https://www.geograph.org.uk/photo/6433907
const model: BuildingDetail = {
  id: 'w112682552',
  name: 'Master’s Lodge, Selwyn College',
  partOf: 'w112682557',
  view: [-757, 357.4, -748, 358.5, 3.4],
  mass(k, site) {
    mastersLodge(k, site)
    return true
  },
}

export default model
