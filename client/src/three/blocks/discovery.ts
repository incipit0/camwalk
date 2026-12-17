/// <reference types="vite/client" />
import type { BuildingDetail } from './types'
import type { PackSource } from './detailPacks'

// client/buildingPacks.ts supplies this module to the game at dev/build
// time. Standalone Vite tools without the plugin get the entire catalogue.
export const eager = import.meta.glob<BuildingDetail>('./[wr]*[0-9].ts', { eager: true, import: 'default' })
export const deferred: PackSource[] = []
