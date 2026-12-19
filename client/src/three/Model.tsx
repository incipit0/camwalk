import { useMemo, useEffect, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import { type Kit, build, disposeGroup } from './kit'
import { signVisibility } from './signFaces'

type Props = { paint: (k: Kit) => void }

export const Model = memo(function Model({ paint }: Props) {
  const model = useMemo(() => build(paint), [paint])
  const update = useMemo(() => signVisibility(model), [model])
  useFrame(({ camera, gl }) => update(camera, gl.xr.isPresenting))
  useEffect(() => () => disposeGroup(model), [model])
  return <primitive object={model} />
})
