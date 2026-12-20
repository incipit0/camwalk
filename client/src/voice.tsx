import { useEffect, useRef, useState } from 'react'
import { AudioLines, HeadphoneOff, Headphones, Mic, MicOff, Volume2, VolumeX, X } from 'lucide-react'
import { voiceRadius, type Room, type VoiceScope } from '@camwalk/shared'
import type { Connection } from './App'
import { audioContext, saveVoice, voiceOn } from './sound'
import { VoiceRoom, type Listener, type MicState } from './VoiceRoom'

export function useVoice(socket: Connection, room: Room, notify: (text: string) => void) {
  const team = !!room.team
  const waiting = !!room.lobby
  const session = useRef<VoiceRoom>()
  const muted = useRef(new Set<string>())
  const [enabled, setEnabled] = useState(voiceOn)
  const [people, setPeople] = useState<Listener[]>([])
  const [nearbyListeners, setNearbyListeners] = useState(0)
  const [channel, setChannel] = useState<{ code: string; scope: VoiceScope }>()
  const scope = !team ? 'nearby' : channel?.code === room.code ? channel.scope : 'team'
  const [mic, setMic] = useState<MicState>('off')
  const [localSpeaking, setLocalSpeaking] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    if (!enabled || waiting) return
    let ctx: AudioContext
    try {
      if (!window.RTCPeerConnection || !window.AudioContext?.prototype.createStereoPanner) throw Error()
      ctx = audioContext()
      session.current = new VoiceRoom(
        socket,
        ctx,
        scope,
        muted.current,
        setPeople,
        setMic,
        notify,
        setLocalSpeaking
      )
    } catch {
      setUnavailable(true)
      return
    }
    socket.on('nearbyListeners', setNearbyListeners)
    const resume = () => {
      if (ctx.state !== 'running') void ctx.resume()
    }
    resume()
    window.addEventListener('pointerdown', resume)
    window.addEventListener('keydown', resume)
    return () => {
      socket.off('nearbyListeners', setNearbyListeners)
      setNearbyListeners(0)
      window.removeEventListener('pointerdown', resume)
      window.removeEventListener('keydown', resume)
      session.current?.stop()
      session.current = undefined
    }
    // Release the old microphone and peer connections even on team-to-team switches.
  }, [socket, enabled, room.code, waiting])

  function toggle() {
    if (enabled) session.current?.stop()
    session.current = undefined
    setEnabled(!enabled)
    saveVoice(!enabled)
  }
  function changeChannel(next: VoiceScope) {
    session.current?.setScope(next)
    setChannel({ code: room.code, scope: next })
  }
  // The host stays mounted when a friend accepts a solo walk invitation.
  useEffect(() => {
    if (scope === 'team') setNearbyListeners(0)
    session.current?.setScope(scope)
  }, [scope])
  function muteNearby() {
    if (scope === 'nearby' && mic !== 'off') session.current?.muteMic()
  }
  function toggleMic() {
    if (mic === 'off') void session.current?.enableMic()
    else session.current?.muteMic()
  }
  return {
    enabled: enabled && !unavailable,
    unavailable,
    team,
    scope,
    changeChannel,
    toggle,
    mic,
    localSpeaking,
    toggleMic,
    muteNearby,
    people,
    nearbyListeners,
    togglePerson: (id: string) => session.current?.togglePerson(id),
    speaking: new Set(people.filter((p) => p.speaking).map((p) => p.id)),
  }
}

type Voice = ReturnType<typeof useVoice>

export function VoiceControls({ voice, visible, open }: { voice: Voice; visible: boolean; open: () => void }) {
  const { enabled, mic, scope, people } = voice
  const live = mic === 'live'
  const publicMic = visible && scope === 'nearby'
  const micLabel = live ? 'Mute microphone' : mic === 'asking' ? 'Cancel microphone' : 'Enable microphone'
  const count = scope === 'nearby' ? voice.nearbyListeners : people.filter((p) => p.connected).length
  return (
    <>
      <button className="key voice-channel" title="Voice settings" aria-haspopup="dialog" onClick={open}>
        {enabled ? <Headphones size={19} /> : <HeadphoneOff size={19} />}
        {!enabled ? 'Voice off' : scope === 'team' ? 'Team' : 'Nearby'}
        {enabled && (
          <small aria-label={scope === 'nearby' ? 'Listeners in range' : 'Connected listeners'}>{count}</small>
        )}
      </button>
      {enabled && (visible || voice.team) && (
        <button
          className="tool mic"
          data-mic-alert={(publicMic && live) || mic === 'asking' || undefined}
          title={micLabel}
          aria-label={micLabel}
          aria-description={
            publicMic
              ? 'Public to nearby walkers within ' + voiceRadius + ' metres'
              : 'Only teammates can hear you'
          }
          aria-pressed={live}
          aria-busy={mic === 'asking'}
          onClick={voice.toggleMic}
        >
          {mic === 'off' ? <MicOff size={20} /> : <Mic size={20} />}
          {live && <span>Live · {publicMic ? 'Public' : 'Team'}</span>}
          {mic === 'asking' && <span>Cancel</span>}
        </button>
      )}
    </>
  )
}

export function VoiceSettings({
  voice,
  visible,
  close,
}: {
  voice: Voice
  visible: boolean
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])
  const { enabled, unavailable, team, scope, people } = voice
  return (
    <dialog
      ref={dialog}
      className="camera-menu voice-menu"
      aria-label="Voice settings"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="paper panel">
        <h2>Voice settings</h2>
        <button className="close" aria-label="Close voice settings" onClick={close}>
          <X />
        </button>
        <button
          className="camera-row comfort-switch"
          role="switch"
          aria-checked={enabled}
          disabled={unavailable}
          onClick={voice.toggle}
        >
          Voice audio <span aria-hidden="true" />
        </button>
        {!enabled ? (
          <p className="fine">
            {unavailable
              ? 'Voice is unavailable in this browser.'
              : 'Voice and microphone are off. You can still use text chat.'}
          </p>
        ) : (
          <>
            {team && (
              <div className="voice-scopes" role="group" aria-label="Voice channel">
                <button aria-pressed={scope === 'team'} onClick={() => voice.changeChannel('team')}>
                  Team
                </button>
                <button aria-pressed={scope === 'nearby'} onClick={() => voice.changeChannel('nearby')}>
                  Nearby
                </button>
              </div>
            )}
            <p className="fine">
              {scope === 'team'
                ? 'Your mic reaches only teammates, anywhere on the map.'
                : visible
                  ? 'Nearby is public. Other Nearby walkers can hear you within ' +
                    voiceRadius +
                    ' metres when your mic is on.'
                  : team
                    ? 'Only teammates within ' + voiceRadius + ' metres can hear your mic.'
                    : 'Switch to Public to hear or speak to nearby walkers.'}
              {scope === 'nearby' &&
                (visible || team) &&
                ' The badge counts listeners in range even when all mics are off.'}
              {team && ' Switching channels turns your mic off.'}
            </p>
            <h3>Walkers in voice</h3>
            {!people.length && (
              <p className="fine">
                {voice.mic !== 'live'
                  ? 'No active microphones in range.'
                  : voice.nearbyListeners
                    ? 'No voice connections yet.'
                    : 'No other listeners in range.'}
              </p>
            )}
            {people.map(({ id, name, muted, connected, speaking }) => (
              <div key={id} className="voice-person">
                <span>{name}</span>
                {speaking ? (
                  <AudioLines size={19} aria-label="Speaking" />
                ) : (
                  !connected && <small>Connecting…</small>
                )}
                <button
                  onClick={() => voice.togglePerson(id)}
                  aria-label={(muted ? 'Unmute ' : 'Mute ') + name + ' for me'}
                >
                  {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                  {muted ? 'Unmute' : 'Mute'}
                </button>
              </div>
            ))}
          </>
        )}
      </div>
    </dialog>
  )
}
