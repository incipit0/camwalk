import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { adkinsWest } from './adkinsWest'
import { gables } from './perneGables'
import { terrace } from './perneTerrace'
import { villas } from './perneVillas'

/** Outline ID and the complete building, with its garden in the district. */
export type Scenery = { id: string; paint: (k: Kit, building: Feature) => void }

// Modelled buildings that stand beyond the edge of the walk. A model under
// blocks/ also puts a pin on the map, and nobody can land on one out there.
export const scenery = new Map([adkinsWest, gables, terrace, villas].map((s) => [s.id, s.paint]))
