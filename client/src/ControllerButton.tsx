import { Circle, Triangle, X } from 'lucide-react'
import type { GamepadLayout } from './three/gamepad'

const labels = {
  right: { xbox: 'B', playstation: 'Circle', nintendo: 'A', generic: 'the right face button' },
  top: { xbox: 'Y', playstation: 'Triangle', nintendo: 'X', generic: 'the top face button' },
  bottom: { xbox: 'A', playstation: 'Cross', nintendo: 'B', generic: 'the bottom face button' },
  leftBumper: { xbox: 'LB', playstation: 'L1', nintendo: 'L', generic: 'the left bumper' },
  rightBumper: { xbox: 'RB', playstation: 'R1', nintendo: 'R', generic: 'the right bumper' },
}
type Face = keyof typeof labels

export function controllerButtonLabel(layout: GamepadLayout, face: Face) {
  return labels[face][layout]
}

export function ControllerButton({
  layout,
  face,
  className = '',
}: {
  layout: GamepadLayout
  face: Face
  className?: string
}) {
  const bumper = face === 'leftBumper' || face === 'rightBumper'
  const Symbol = face === 'right' ? Circle : face === 'top' ? Triangle : X
  return (
    <span
      aria-hidden="true"
      className={['gamepad-binding', bumper && 'gamepad-bumper', className].filter(Boolean).join(' ')}
    >
      {bumper ? (
        controllerButtonLabel(layout === 'generic' ? 'xbox' : layout, face)
      ) : layout === 'playstation' ? (
        <Symbol size={14} strokeWidth={2.5} />
      ) : layout === 'generic' ? (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="8" cy="3" r={face === 'top' ? 2.5 : 1.5} opacity={face === 'top' ? 1 : 0.45} />
          <circle cx="3" cy="8" r="1.5" opacity=".45" />
          <circle cx="8" cy="13" r={face === 'bottom' ? 2.5 : 1.5} opacity={face === 'bottom' ? 1 : 0.45} />
          <circle cx="13" cy="8" r={face === 'right' ? 2.5 : 1.5} opacity={face === 'right' ? 1 : 0.45} />
        </svg>
      ) : (
        controllerButtonLabel(layout, face)
      )}
    </span>
  )
}
