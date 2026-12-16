import { useMemo, useEffect, memo } from 'react'
import { type Kit, build, disposeGroup } from './kit'
export const Model = memo(function Model({ paint }: { paint: (k: Kit) => void }) {
  const model = useMemo(() => build(paint), [paint])
  useEffect(() => () => disposeGroup(model), [model])
  return <primitive object={model} />
})
