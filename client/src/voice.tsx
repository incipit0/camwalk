import { useCallback, useEffect, useRef, useState } from 'react'
import { HeadphoneOff, Headphones, Mic, MicOff, X } from 'lucide-react'
import { voiceRadius, type Room, type VoiceScope } from '@camwalk/shared'
import type { Connection } from './App'
import { audioContext, saveVoice, voiceOn } from './sound'
import { VoiceRoom, type MicState } from './VoiceRoom'
import type { PipListener } from './audio/pipCapture'

export function useVoice(socket: Connection, room: Room, notify: (text: string) => void) {
  const team = !!room.team
  const waiting = !!room.lobby
  const session = useRef<VoiceRoom>()
  const listenToPip = useCallback((listener: PipListener) => session.current?.listenToPip(listener), [])
  // Keep walk mutes available to chat even with no microphone or voice session.
  const [muted, setMuted] = useState(() => new Map<string, string>())
  const [preference, setPreference] = useState(voiceOn)
  // Leave a solo exclusive walk quiet without changing the player's saved preference.
  const quiet = !!room.exclusive && room.members.length === 1
  const enabled = preference && !quiet
  const [speaking, setSpeaking] = useState(() => new Set<string>())
  const [channel, setChannel] = useState<{ code: string; startNearby?: true; scope: VoiceScope }>()
  const defaultScope = !team || room.startNearby ? 'nearby' : 'team'
  const scope: VoiceScope = room.exclusive
    ? 'team'
    : channel?.code === room.code && channel.startNearby === room.startNearby
      ? channel.scope
      : defaultScope
  const [mic, setMic] = useState<MicState>('off')
  const meter = useRef<SVGCircleElement>(null)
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
        new Set(muted.keys()),
        setSpeaking,
        setMic,
        notify,
        setLocalSpeaking,
        (level) => {
          // Updating only the SVG avoids rerendering the walk for every audio sample.
          if (meter.current) meter.current.style.strokeDashoffset = String(1 - level)
        }
      )
    } catch {
      setUnavailable(true)
      return
    }
    const resume = () => {
      if (ctx.state !== 'running') void ctx.resume()
    }
    resume()
    window.addEventListener('pointerdown', resume)
    window.addEventListener('keydown', resume)
    return () => {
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
    setPreference(!enabled)
    saveVoice(!enabled)
  }
  function changeChannel(next: VoiceScope) {
    if (room.exclusive) return
    session.current?.setScope(next, 'manual')
    setChannel({ code: room.code, startNearby: room.startNearby, scope: next })
  }
  // Only the host who stays in the same walk carries a live mic into Team.
  const directWalk = useRef<string>()
  useEffect(() => {
    const firstFriend = directWalk.current === room.code && !room.startNearby
    directWalk.current = room.startNearby ? room.code : undefined
    session.current?.setScope(scope, firstFriend ? 'firstFriend' : 'automatic')
  }, [scope, room.code, room.startNearby])
  function toggleMic() {
    if (mic === 'off') void session.current?.enableMic()
    else session.current?.muteMic()
  }
  const togglePerson = useCallback(
    (id: string, name: string) => {
      const next = new Map(muted)
      const mute = !next.has(id)
      if (mute) next.set(id, name)
      else next.delete(id)
      setMuted(next)
      session.current?.setMuted(id, mute)
      notify((mute ? 'Muted ' : 'Unmuted ') + name + '’s voice and chat messages.')
    },
    [muted, notify]
  )
  return {
    enabled: enabled && !unavailable,
    unavailable,
    team,
    quiet,
    canChangeChannel: team && !room.exclusive,
    scope,
    changeChannel,
    toggle,
    mic,
    meter,
    localSpeaking,
    toggleMic,
    listenToPip,
    speaking,
    muted,
    togglePerson,
  }
}

export type Voice = ReturnType<typeof useVoice>

export function VoiceControls({ voice, open }: { voice: Voice; open: () => void }) {
  const { enabled, mic, scope } = voice
  const live = mic === 'live'
  const speaking = live && voice.localSpeaking
  const publicMic = scope === 'nearby'
  const micLabel = live ? 'Mute microphone' : mic === 'asking' ? 'Cancel microphone' : 'Enable microphone'
  return (
    <>
      <button className="key voice-channel" title="Voice settings" aria-haspopup="dialog" onClick={open}>
        {enabled ? <Headphones size={19} /> : <HeadphoneOff size={19} />}
        {!enabled ? 'Voice off' : scope === 'team' ? 'Team' : 'Nearby'}
      </button>
      {enabled && (
        <button
          className="tool mic"
          data-speaking={speaking || undefined}
          data-mic-alert={(publicMic && live) || mic === 'asking' || undefined}
          title={micLabel}
          aria-label={micLabel}
          aria-description={
            (speaking ? 'You’re speaking. ' : '') +
            (publicMic
              ? 'Public to nearby walkers within ' + voiceRadius + ' metres'
              : 'Only teammates can hear you')
          }
          aria-pressed={live}
          aria-busy={mic === 'asking'}
          onClick={voice.toggleMic}
        >
          <i className="mic-icon" aria-hidden="true">
            {mic === 'off' ? <MicOff size={20} /> : <Mic size={20} />}
            {live && (
              <svg className="mic-level" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="22" />
                <circle
                  ref={voice.meter}
                  cx="24"
                  cy="24"
                  r="22"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset="1"
                />
              </svg>
            )}
          </i>
          {live && <span>Live · {publicMic ? 'Public' : 'Team'}</span>}
          {mic === 'asking' && <span>Cancel</span>}
        </button>
      )}
    </>
  )
}

export function VoiceSettings({ voice, close }: { voice: Voice; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])
  const { enabled, unavailable, canChangeChannel, scope } = voice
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
        <button className="close" aria-label="Close voice settings" onClick={close}>
          <X />
        </button>
        <button
          className="camera-row settings-switch"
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
            {canChangeChannel && (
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
                : `Walkers using Nearby can hear you within ${voiceRadius} metres when your mic is on.`}
            </p>
          </>
        )}
      </div>
    </dialog>
  )
}
