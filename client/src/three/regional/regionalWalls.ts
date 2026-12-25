import { castleEndSolids } from './castleEndPlan'
import { emmanuelSolids } from './emmanuelPlan'
import { jesusLaneSolids } from './jesusLanePlan'
import { magdaleneSolids } from './magdalenePlan'
import { mawsonSolids } from './mawsonPlan'
import { newnhamSolids } from './newnhamPlan'
import { selwynSolids } from './selwynPlan'
import { sidgwickSolids } from './sidgwickPlan'
import type { Solid } from './solidSpans'

// What walkers and routes have to go round in the eight newer districts:
// walls, hedges, railings, shut gates, posts and seats. None is on the map.
// Every list comes from the plan that its own painters read. This file is
// loaded with streetPlan.ts, so it must not import any drawing code.
export const districtWalls: Record<string, Solid[]> = {
  castleEnd: castleEndSolids,
  emmanuel: emmanuelSolids,
  jesusLane: jesusLaneSolids,
  magdalene: magdaleneSolids,
  mawson: mawsonSolids,
  newnham: newnhamSolids,
  selwyn: selwynSolids,
  sidgwick: sidgwickSolids,
}
export const regionalWalls = Object.values(districtWalls).flat()
