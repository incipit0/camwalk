import { createContext, type RefObject } from 'react'
import type { Pose } from '@camwalk/shared'
import type { tipCoins } from './tipCoins'

export type Conditions = { night: boolean; rain: boolean }
export type StreetScene = Conditions & {
  listener?: RefObject<Pose>
  walkers?: Map<string, RefObject<Pose>>
  tips?: ReturnType<typeof tipCoins>
  servedAt?: ReadonlyMap<number, number>
  servedTo?: ReadonlyMap<number, string>
}
export const StreetConditions = createContext<StreetScene>({
  night: false,
  rain: false,
})
