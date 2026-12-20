import { useMemo, useEffect, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import { type Kit, build, disposeGroup, terrain as drape } from './kit'
import { signVisibility } from './signFaces'

type Props = { paint: (k: Kit) => void; terrain?: boolean }

export const Model = memo(function Model({ paint, terrain }: Props) {
  const model = useMemo(() => build(terrain ? (k) => drape(k, () => paint(k)) : paint), [paint, terrain])
  const update = useMemo(() => signVisibility(model), [model])
  useFrame(({ camera, gl }) => update(camera, gl.xr.isPresenting))
  useEffect(() => () => disposeGroup(model), [model])
  return <primitive object={model} />
})
