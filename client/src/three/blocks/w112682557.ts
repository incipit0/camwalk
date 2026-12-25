import { selwynChapel } from '../regional/selwynChapel'
import type { BuildingDetail } from './types'

// Selwyn College Chapel, Sir Arthur Blomfield, 1893–5. The west front and
// north side follow Huangcjz’s June 2010 photograph and David Iliff’s July
// 2014 panorama. N Chadwick’s views from Sidgwick Avenue show the south side.
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Cambridge_Chapel_Exterior.jpg
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Old_Court,_Cambridge,_UK_-_Diliff.jpg
// https://www.geograph.org.uk/photo/6433907
const model: BuildingDetail = {
  id: 'w112682557',
  name: 'Selwyn College Chapel',
  aliases: ['Selwyn College', 'Selwyn College Old Court'],
  view: [-803.9, 327, -746.5, 337, 8],
  mass(k, site) {
    selwynChapel(k, site)
    return true
  },
}

export default model
