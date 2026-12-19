import { createContext, type RefObject } from 'react'
import type { Pose } from '@camwalk/shared'

export type Conditions = { night: boolean; rain: boolean }
export const StreetConditions = createContext<Conditions & { listener?: RefObject<Pose> }>({
  night: false,
  rain: false,
})
