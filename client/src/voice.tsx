import { useCallback, useEffect, useRef, useState } from 'react'
import { Headphones, Mic, MicOff, PhoneOff } from 'lucide-react'
import type { Player, Pose, Signal, Room } from '@camwalk/shared'
import type { Connection } from './App'

type Peer = {
  pc: RTCPeerConnection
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
  private positions = new Map<string, Pose>()
  private me: Pose
  private team: Player[] = []
  private nearby: Player[] = []
  constructor(
    private socket: Connection,
    private ctx: AudioContext,
    private stream: MediaStream,
    local: Player,
    private count: (n: number) => void,
    private fallback: () => void
  ) {
    this.me = local
    socket.on('room', this.roomChanged)
    socket.on('nearby', this.nearbyChanged)
    socket.on('moved', this.moved)
    socket.on('signal', this.signal)
    socket.emit('voice', true)
  }

  setMuted(muted: boolean) {
    for (const track of this.stream.getAudioTracks()) track.enabled = !muted
  }

  moved = (id: string, p: Pose) => {
    if (id === this.socket.id) this.me = p
    else if (this.peers.has(id)) this.positions.set(id, p)
    else return
    this.adjust()
  }

  private adjust() {
    for (const [id, peer] of this.peers) {
      const pos = this.positions.get(id)
      const target = pos ? volumeAt(Math.hypot(this.me.x - pos.x, this.me.y - pos.y, this.me.z - pos.z) / 2) : 0
      peer.gain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.09)
    }
  }

  private refresh = () => {
    this.count([...this.peers.values()].filter((peer) => peer.pc.connectionState === 'connected').length)
  }

  // Reconcile on the socket event itself. The next packet may contain an
  // offer, which can arrive before React commits a new list of visitors.
  private roomChanged = (room: Room) => {
    const me = room.members.find((p) => p.id === this.socket.id)
    const previous = this.team.find((p) => p.id === this.socket.id)
    if (me && me.zone !== previous?.zone) this.me = me
    this.team = room.members
    for (const p of this.team) if (p.id !== this.socket.id) this.positions.set(p.id, p)
    this.update()
  }

  private nearbyChanged = (nearby: Player[]) => {
    this.nearby = nearby
    for (const p of this.nearby) if (p.voice) this.positions.set(p.id, p)
    this.update()
  }

  private update() {
    const local = this.team.find((p) => p.id === this.socket.id)
    if (!local?.voice) return
    const others = local.public ? [...this.team, ...this.nearby] : this.team
    const active = others.filter((p) => p.id !== local.id && p.voice && p.zone === local.zone)
    for (const id of this.peers.keys()) {
      if (!active.some((p) => p.id === id)) this.drop(id)
    }
    for (const p of active) {
      if (!this.peers.has(p.id)) {
        this.positions.set(p.id, p)
        this.connect(p.id)
      }
    }
    this.adjust()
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
    const peer: Peer = { pc, gain, audio, pending: [] }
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
    for (const track of this.stream.getAudioTracks()) pc.addTrack(track, this.stream)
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
    this.positions.delete(id)
  }

  stop() {
    this.socket.off('room', this.roomChanged)
    this.socket.off('nearby', this.nearbyChanged)
    this.socket.off('moved', this.moved)
    this.socket.off('signal', this.signal)
    if (this.socket.connected) this.socket.emit('voice', false)
    for (const id of this.peers.keys()) this.drop(id)
    for (const track of this.stream.getTracks()) track.stop()
    void this.ctx.close()
  }
}

export function useVoice(socket: Connection, me: Player, fallback: (reason: string) => void) {
  const session = useRef<VoiceRoom>()
  const alive = useRef(true)
  const [status, setStatus] = useState<'off' | 'asking' | 'open' | 'muted'>('off')
  const [connected, setConnected] = useState(0)
  const localMove = useCallback((p: Pose) => session.current?.moved(socket.id!, p), [socket])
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
      session.current = new VoiceRoom(socket, ctx, stream, me, setConnected, () => {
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
  return { controls, localMove }
}
