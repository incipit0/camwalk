import { buildingFootprints } from '../../geo/buildingFootprints'
import { eager, deferred } from './discovery'
import { placePacks } from '../regional/placePainters'
import { detailCatalogue } from './detailPacks'

export const buildingDetails = detailCatalogue(buildingFootprints, eager, deferred, placePacks)
