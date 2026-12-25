import { hostelRange } from '../regional/stEdmundsNorfolkRange'
import { penthouse, stairBlock, tower } from '../regional/stEdmundsNorfolkTower'
import { gardenLink, hallWing } from '../regional/stEdmundsNorfolkWing'
import { collegeYaw } from '../regional/stEdmundsShell'
import type { BuildingDetail } from './types'

// Three builds meet beside the drive: the 1880s hostel, the mid-century hall
// wing and the 1989-93 tower by Roderick Gradidge with the Charter Partnership.
// Each part has its own axes in metres. Evidence, survey heights and estimates
// are in tools/buildings/sites/w60375445.json.
// https://www.st-edmunds.cam.ac.uk/about-st-edmunds-college/a-history-of-st-edmunds/
const model: BuildingDetail = {
  id: 'w60375445',
  name: 'Norfolk Building, St Edmund’s College',
  aliases: [
    'St Edmund’s College',
    'St Edmund’s College Porters’ Lodge',
    'St Edmund’s College Dining Hall',
    'St Edmund’s College Bar',
    'St Edmund’s Porters’ Lodge',
    'St Edmund’s Lodge',
    'St Edmund’s College Lodge',
    'St Edmund’s Reception',
    'St Edmund’s Dining Hall',
    'St Edmund’s Bar',
    'Eddies',
    'Norfolk Building',
    'Okinaga Tower',
  ],
  view: [-545.2, -959.5, -543.5, -978, 7],
  mass(k) {
    k.at(-584.5, 0, -1035.6, collegeYaw, () => {
      hostelRange(k)
      tower(k)
      stairBlock(k)
      penthouse(k)
      hallWing(k)
      gardenLink(k)
    })
    return true
  },
}
export default model
