import { useEffect, useRef, useState } from 'react'
import { Headphones, Mic, MicOff, PhoneOff } from 'lucide-react'
import type { Signal, VoiceLink, VoiceScope } from '@camwalk/shared'
import type { Connection } from './App'

type Peer = {
  pc: RTCPeerConnection
  track: MediaStreamTrack
  send: boolean
  gain: GainNode
  audio: HTMLAudioElement
  source?: MediaStreamAudioSourceNode
  pending: RTCIceCandidateInit[]
}

// The same radius is used for every listener. Disconnecting a peer also
// disconnects its Web Audio nodes, even when leaving through a doorway.
export function volumeAt(tiles: number) {
  const d = Math.max(0, tiles - 1.5)
  return Math.max(0, 1 - d / 11) / (1 + 0.045 * d * d)
}
class VoiceRoom {
  private peers = new Map<string, Peer>()
  private muted = false
  constructor(
    private socket: Connection,
    private ctx: AudioContext,
    private stream: MediaStream,
    private scope: VoiceScope,
    private count: (n: number) => void,
    private fallback: () => void
  ) {
    socket.on('voiceLinks', this.update)
    socket.on('signal', this.signal)
    socket.emit('voice', true, scope)
  }

  setMuted(muted: boolean) {
    this.muted = muted
    for (const track of this.stream.getAudioTracks()) track.enabled = !muted
    for (const peer of this.peers.values()) peer.track.enabled = peer.send && !muted
  }

  setScope(scope: VoiceScope) {
    this.scope = scope
    // Silence existing senders immediately, even before the server round-trip.
    for (const peer of this.peers.values()) peer.track.enabled = peer.send = false
    this.socket.emit('voice', true, scope)
  }

  private refresh = () => {
    this.count([...this.peers.values()].filter((peer) => peer.pc.connectionState === 'connected').length)
  }

  // Reconcile on the socket event itself. The next packet may contain an
  // offer, which can arrive before React commits a new list of visitors.
  private update = (scope: VoiceScope, links: VoiceLink[]) => {
    if (scope !== this.scope) return
    for (const id of this.peers.keys()) {
      if (!links.some((l) => l.id === id)) this.drop(id)
    }
    for (const link of links) {
      const peer = this.peers.get(link.id) ?? this.connect(link.id)
      peer.send = link.send
      peer.track.enabled = link.send && !this.muted
      const volume = link.hear === 'team' ? 1 : link.hear === null ? 0 : volumeAt(link.hear / 2)
      peer.gain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.09)
    }
    this.refresh()
  }

  private connect(id: string) {
    const stun = import.meta.env.VITE_STUN_URL || 'stun:stun.l.google.com:19302'
    const pc = new RTCPeerConnection({ iceServers: [{ urls: stun }] })
    const gain = this.ctx.createGain()
    gain.gain.value = 0
    gain.connect(this.ctx.destination)
    // Chromium needs an audio sink attached to the inbound stream. Only the
    // Web Audio path is audible, so the raw stream cannot bypass attenuation.
    const audio = new Audio()
    audio.muted = true
    audio.autoplay = true
    // An out-of-range teammate can still speak to us without receiving our nearby mic.
    const track = this.stream.getAudioTracks()[0].clone()
    track.enabled = false
    const peer: Peer = { pc, gain, audio, track, send: false, pending: [] }
    this.peers.set(id, peer)
    pc.ontrack = (e) => {
      const stream = e.streams[0] ?? new MediaStream([e.track])
      audio.srcObject = stream
      peer.source?.disconnect()
      peer.source = this.ctx.createMediaStreamSource(stream)
      peer.source.connect(gain)
    }
    pc.onicecandidate = (e) => {
      if (e.candidate) this.socket.emit('signal', id, { candidate: e.candidate.toJSON() })
    }
    pc.onconnectionstatechange = () => {
      this.refresh()
      if (pc.connectionState === 'failed') this.fallback()
    }
    pc.addTrack(track, new MediaStream([track]))
    // Exactly one side originates an offer, independent of join order.
    if (this.socket.id && this.socket.id < id) {
      void pc
        .setLocalDescription()
        .then(() => {
          if (pc.localDescription && pc.signalingState !== 'closed')
            this.socket.emit('signal', id, { description: pc.localDescription.toJSON() })
        })
        .catch(() => {
          if (pc.signalingState !== 'closed') this.fallback()
        })
    }
    return peer
  }

  private signal = async (id: string, data: Signal) => {
    const peer = this.peers.get(id)
    if (!peer) return
    const { pc, pending } = peer
    try {
      if (data.description) {
        await pc.setRemoteDescription(data.description)
        if (data.description.type === 'offer') {
          await pc.setLocalDescription()
          this.socket.emit('signal', id, { description: pc.localDescription!.toJSON() })
        }
        for (const ice of pending.splice(0)) await pc.addIceCandidate(ice)
      } else if (data.candidate) {
        if (pc.remoteDescription) await pc.addIceCandidate(data.candidate)
        else pending.push(data.candidate)
      }
    } catch {
      if (pc.signalingState !== 'closed') this.fallback()
    }
  }

  private drop(id: string) {
    const peer = this.peers.get(id)!
    peer.pc.onconnectionstatechange = null
    peer.pc.onicecandidate = null
    peer.pc.ontrack = null
    peer.pc.close()
    peer.source?.disconnect()
    peer.gain.disconnect()
    peer.audio.srcObject = null
    this.peers.delete(id)
    peer.track.stop()
  }

  stop() {
    this.socket.off('voiceLinks', this.update)
    this.socket.off('signal', this.signal)
    if (this.socket.connected) this.socket.emit('voice', false)
    for (const id of this.peers.keys()) this.drop(id)
    for (const track of this.stream.getTracks()) track.stop()
    void this.ctx.close()
  }
}

export function useVoice(socket: Connection, team: boolean, fallback: (reason: string) => void) {
  const session = useRef<VoiceRoom>()
  const alive = useRef(true)
  const [status, setStatus] = useState<'off' | 'asking' | 'open' | 'muted'>('off')
  const [connected, setConnected] = useState(0)
  const [scope, setScope] = useState<VoiceScope>(team ? 'team' : 'nearby')
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      session.current?.stop()
    }
  }, [])
  const leave = () => {
    session.current?.stop()
    session.current = undefined
    setStatus('off')
    setConnected(0)
  }
  async function start() {
    if (session.current || status === 'asking') return
    let ctx: AudioContext | undefined, stream: MediaStream | undefined
    setStatus('asking')
    try {
      if (!window.RTCPeerConnection || !navigator.mediaDevices?.getUserMedia) throw Error()
      ctx = new AudioContext()
      await ctx.resume()
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      })
      if (!alive.current) throw Error()
      session.current = new VoiceRoom(socket, ctx, stream, scope, setConnected, () => {
        leave()
        fallback('Voice couldn’t connect. Text chat is still open.')
      })
      stream.getAudioTracks()[0].onended = () => {
        leave()
        fallback('Microphone disconnected. You can keep typing here.')
      }
      setStatus('open')
    } catch {
      stream?.getTracks().forEach((t) => t.stop())
      void ctx?.close()
      if (alive.current) {
        setStatus('off')
        fallback('Microphone unavailable. You can chat here instead.')
      }
    }
  }
  const muted = status === 'muted'
  const controls =
    status === 'off' || status === 'asking' ? (
      <button className="tool" title="Start voice chat" disabled={status === 'asking'} onClick={start}>
        <Headphones size={20} />
      </button>
    ) : (
      <>
        <button
          className="tool mic"
          aria-pressed={!muted}
          title={muted ? 'Unmute microphone' : 'Mute microphone'}
          onClick={() => {
            session.current?.setMuted(!muted)
            setStatus(muted ? 'open' : 'muted')
          }}
        >
          {muted ? <MicOff size={19} /> : <Mic size={19} />}
          <small aria-label="Connected listeners">{connected}</small>
        </button>
        <button className="tool" title="Leave voice chat" onClick={leave}>
          <PhoneOff size={18} />
        </button>
      </>
    )
  const channel = team ? (
    <button
      className="key voice-channel"
      disabled={status === 'asking'}
      title={
        scope === 'team'
          ? 'Team voice anywhere · Switch to nearby voice'
          : 'Nearby voice within 25 m · Switch to team voice'
      }
      onClick={() => {
        const next = scope === 'team' ? 'nearby' : 'team'
        session.current?.setScope(next)
        setScope(next)
      }}
    >
      {scope === 'team' ? 'Team' : 'Nearby'}
    </button>
  ) : (
    <span className="key voice-channel" title="Voice fades over 25 metres">
      Nearby
    </span>
  )
  return (
    <>
      {channel}
      {controls}
    </>
  )
}
