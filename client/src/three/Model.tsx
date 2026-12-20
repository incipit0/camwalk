import { useMemo, useEffect, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { type Kit, build, disposeGroup, terrain as drape } from './kit'
import { signVisibility } from './signFaces'

type Props = { paint: (k: Kit) => void; terrain?: boolean; prepared?: Group }

export const Model = memo(function Model({ paint, terrain, prepared }: Props) {
  const model = useMemo(
    () => prepared ?? build(terrain ? (k) => drape(k, () => paint(k)) : paint),
    [paint, terrain, prepared]
  )
  const update = useMemo(() => signVisibility(model), [model])
  useFrame(({ camera, gl }) => update(camera, gl.xr.isPresenting))
  useEffect(() => {
    // A prebuilt model belongs to its producer, even if this mount suspends.
    if (!prepared) return () => disposeGroup(model)
  }, [model, prepared])
  return <primitive object={model} />
})
