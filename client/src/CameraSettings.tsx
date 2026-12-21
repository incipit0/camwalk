import { useEffect, useRef, useSyncExternalStore } from 'react'
import { X } from 'lucide-react'
import { gameVolume, voiceVolume } from './audio/volume'
import { LeaveWalkLink } from './ProjectLinks'

type CameraValues = {
  sensitivity: number
  walkingSpeed: number
}
export type CameraPreferences = CameraValues & { beforeComfort?: CameraValues }
const comfortPreset: CameraValues = { sensitivity: 40, walkingSpeed: 2 }
const key = 'cc-camera'
const min = 10
const max = 200

function readValues(value?: Partial<CameraValues>): CameraValues | undefined {
  const sensitivity = value?.sensitivity
  if (typeof sensitivity !== 'number' || sensitivity < min || sensitivity > max) return
  const speed = value?.walkingSpeed
  return { sensitivity, walkingSpeed: typeof speed === 'number' && speed >= 1 && speed <= 8 ? speed : 4 }
}

export function loadCameraPreferences(): CameraPreferences {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null')
    const current = readValues(value)
    if (current) return { ...current, beforeComfort: readValues(value.beforeComfort) }
  } catch {
    // Preferences are optional in browsers that restrict local storage.
  }
  return { sensitivity: 100, walkingSpeed: 4 }
}

type Props = {
  value: CameraPreferences
  onChange: (next: CameraPreferences) => void
  sound: boolean
  voice?: boolean
  close: () => void
}

function VolumeSlider({ channel, enabled }: { channel: 'game' | 'voice'; enabled: boolean }) {
  const volume = channel === 'game' ? gameVolume : voiceVolume
  const percent = useSyncExternalStore(volume.subscribe, volume.percent)
  const id = channel + '-volume'
  const text = (enabled ? '' : 'Off · ') + percent + '%'
  return (
    <>
      <div className="camera-row">
        <label htmlFor={id}>{channel === 'game' ? 'Game volume' : 'Voice volume'}</label>
        <output htmlFor={id}>{text}</output>
      </div>
      <input
        type="range"
        id={id}
        min={0}
        max={100}
        value={percent}
        aria-valuetext={text}
        onChange={(e) => volume.set(e.target.valueAsNumber)}
      />
    </>
  )
}

export function CameraSettings({ value, onChange, sound, voice, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])

  const previous = value.beforeComfort
  function save(next: CameraPreferences) {
    onChange(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Still apply the change for this walk.
    }
  }

  return (
    <dialog
      ref={dialog}
      className="camera-menu"
      aria-label="Camera and audio settings"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="paper panel settings-panel">
        <button className="close" aria-label="Close settings" onClick={close}>
          <X />
        </button>
        <button
          className="camera-row settings-switch"
          role="switch"
          aria-checked={!!previous}
          aria-describedby="comfort-info"
          onClick={() => save(previous ?? { ...comfortPreset, beforeComfort: value })}
        >
          Comfort Mode <span aria-hidden="true" />
        </button>
        <p className="fine" id="comfort-info">
          {previous
            ? `Switch off to restore ${previous.sensitivity}% sensitivity and ${previous.walkingSpeed.toFixed(1)} m/s.`
            : `Sets look sensitivity to ${comfortPreset.sensitivity}% and walking speed to ${comfortPreset.walkingSpeed} m/s.`}
        </p>
        <div className="camera-row">
          <label htmlFor="sensitivity">Look sensitivity</label>
          <output htmlFor="sensitivity">{value.sensitivity}%</output>
        </div>
        <input
          id="sensitivity"
          type="range"
          min={min}
          max={max}
          step={5}
          value={value.sensitivity}
          aria-valuetext={value.sensitivity + '%'}
          onChange={(e) => save({ ...value, sensitivity: e.target.valueAsNumber })}
        />
        <div className="camera-row">
          <label htmlFor="walking-speed">Walking speed</label>
          <output htmlFor="walking-speed">{value.walkingSpeed.toFixed(1)} m/s</output>
        </div>
        <input
          id="walking-speed"
          type="range"
          min={1}
          max={8}
          step={0.5}
          value={value.walkingSpeed}
          aria-valuetext={value.walkingSpeed + ' metres per second'}
          onChange={(e) => save({ ...value, walkingSpeed: e.target.valueAsNumber })}
        />
        <p className="fine">Also sets your auto-walk pace. Hold Shift to go faster.</p>
        <VolumeSlider channel="game" enabled={sound} />
        {voice !== undefined && (
          <>
            <VolumeSlider channel="voice" enabled={voice} />
            <p className="fine">Voice volume only affects what you hear. Your mic stays as you set it.</p>
          </>
        )}
        <LeaveWalkLink className="settings-leave" />
      </div>
    </dialog>
  )
}
