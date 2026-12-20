import { useEffect, useRef, type ReactNode } from 'react'
import { AudioLines, Check, UserRoundPlus, Volume2, VolumeX, X } from 'lucide-react'
import { voiceRadius, type NearbyWalker } from '@camwalk/shared'
import type { WalkFriends } from './Friends'
import type { Voice } from './voice'

type Props = {
  others: number
  inRange: NearbyWalker[]
  teammates: NearbyWalker[]
  voice: Voice
  friends?: WalkFriends
  notification: ReactNode
  close: () => void
}

export function WalkersPanel({ others, inRange, teammates, voice, friends, notification, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])

  // Keep distant teammates reachable for muting when Team voice carries across the map.
  const distant = teammates.filter((p) => !inRange.some((near) => near.id === p.id))
  function row({ id, name, playerId, coat }: NearbyWalker) {
    const muted = voice.muted.has(id)
    const speaking = voice.speaking.has(id)
    const state = playerId && friends?.entries.find((entry) => entry.playerId === playerId)?.state
    const incoming = state === 'incoming'
    return (
      <li key={id}>
        <span className="walker-icon" style={{ borderColor: coat }}>
          {speaking ? (
            <AudioLines size={21} aria-label="Speaking" />
          ) : (
            <span aria-hidden>{name.charAt(0).toUpperCase()}</span>
          )}
        </span>
        <div className="walker-name">
          <strong>{name}</strong>
          <small aria-live="polite">
            {state === 'friends' ? 'Friend' : state === 'outgoing' ? 'Request sent' : playerId || 'Guest'}
          </small>
        </div>
        {friends && playerId && (!state || incoming) && (
          <button
            className="walker-add"
            aria-label={incoming ? 'Accept friend request from ' + name : 'Add ' + name + ' as a friend'}
            disabled={friends.busy}
            onClick={() => friends.update({ playerId, name }, incoming ? 'accept' : 'request')}
          >
            {incoming ? <Check size={16} /> : <UserRoundPlus size={16} />}
            {incoming ? 'Accept' : 'Add friend'}
          </button>
        )}
        <button
          aria-label={(muted ? 'Unmute ' : 'Mute ') + name + ' for me'}
          title={muted ? 'Unmute voice and chat messages' : 'Mute voice and chat messages'}
          onClick={() => voice.togglePerson(id, name)}
        >
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          {muted ? 'Unmute' : 'Mute'}
        </button>
      </li>
    )
  }

  return (
    <dialog
      ref={dialog}
      className="camera-menu walkers-menu"
      aria-label="Walkers nearby"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="paper panel">
        <h2 aria-live="polite">
          Walkers nearby{' '}
          <span>
            ({inRange.length}/{others})
          </span>
        </h2>
        <button className="close" aria-label="Close walkers" onClick={close}>
          <X />
        </button>
        <div className="walker-list">
          {inRange.length > 0 ? (
            <ul aria-label="Within range">{inRange.map(row)}</ul>
          ) : (
            <p className="fine">No one else is within {voiceRadius} metres.</p>
          )}
          {distant.length > 0 && (
            <>
              <h3>Teammates farther away</h3>
              <ul aria-label="Teammates farther away">{distant.map(row)}</ul>
            </>
          )}
        </div>
        {friends?.message && <p role="status">{friends.message}</p>}
      </div>
      {notification}
    </dialog>
  )
}
