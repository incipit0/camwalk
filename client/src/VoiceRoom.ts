import { voiceRadius, type Signal, type VoiceLink, type VoiceScope } from '@camwalk/shared'
import type { Connection } from './App'
import { listenToPip, type PipListener } from './audio/pipCapture'
import { voiceVolume } from './audio/volume'

type Meter = {
  analyser: AnalyserNode
  speakingUntil: number
  speaking: boolean
}

type Peer = Meter & {
  pc: RTCPeerConnection
  link: VoiceLink
  sender?: RTCRtpSender
  track?: MediaStreamTrack
  source?: MediaStreamAudioSourceNode
  gain: GainNode
  pan: StereoPannerNode
  audio: HTMLAudioElement
  pending: RTCIceCandidateInit[]
}

export function volumeAt(metres: number) {
  const d = Math.max(0, metres - 3)
  return Math.max(0, 1 - d / (voiceRadius - 3)) / (1 + 0.01125 * d * d)
}

export type MicState = 'off' | 'asking' | 'live'

export class VoiceRoom {
  private peers = new Map<string, Peer>()
  private mic?: MediaStreamTrack
  private local?: Meter & { source: MediaStreamAudioSourceNode }
  private stopPip?: () => void
  private request = 0
  private timer?: number
  private samples = new Float32Array(512)

  constructor(
    private socket: Connection,
    private ctx: AudioContext,
    private scope: VoiceScope,
    private muted: Set<string>,
    private setSpeaking: (speakers: Set<string>) => void,
    private micState: (state: MicState) => void,
    private notify: (message: string) => void,
    private setLocalSpeaking: (speaking: boolean) => void,
    private setMicLevel: (level: number) => void
  ) {
    socket.on('voiceLinks', this.update)
    socket.on('signal', this.signal)
    socket.emit('voice', true, scope, false)
  }

  async enableMic() {
    if (this.mic) return
    const request = ++this.request
    this.micState('asking')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      })
      const track = stream.getAudioTracks()[0]
      if (request !== this.request || !track || track.readyState !== 'live') {
        stream.getTracks().forEach((t) => t.stop())
        if (request === this.request) throw Error()
        return
      }
      this.mic = track
      track.onended = () => {
        if (this.mic !== track) return
        this.muteMic()
        this.notify('Microphone disconnected. You can still listen.')
      }
      this.monitorMic(stream)
      this.micState('live')
      this.socket.emit('voice', true, this.scope, true)
    } catch {
      if (request !== this.request) return
      this.micState('off')
      this.notify('Microphone unavailable. You can still listen.')
    }
  }

  private monitorMic(stream: MediaStream) {
    // Tap the already authorised track for local ducking. Leave the analyser's
    // output disconnected so we never play the microphone back to its owner.
    try {
      const analyser = this.ctx.createAnalyser()
      analyser.fftSize = this.samples.length
      const source = this.ctx.createMediaStreamSource(stream)
      source.connect(analyser)
      this.local = { source, analyser, speakingUntil: 0, speaking: false }
      this.syncMeter()
    } catch {
      // WebRTC can still send the track if this browser cannot analyse it.
    }
  }

  // Only the local player can offer their own microphone to Pip. Never
  // record the received audio mix, even for other members of the team.
  listenToPip(listener: PipListener) {
    this.stopPip?.()
    if (!this.local || !this.mic) {
      listener.error()
      return
    }
    const stop = listenToPip(this.ctx, this.local.source, this.mic, listener)
    this.stopPip = stop
    return () => {
      if (this.stopPip === stop) this.stopPip = undefined
      stop()
    }
  }

  // Stop sharing with the old audience before requesting routes for a new one.
  private stopSending() {
    for (const peer of this.peers.values()) {
      peer.link.send = false
      this.routeMic(peer)
    }
  }

  private releaseMic() {
    this.stopPip?.()
    this.stopPip = undefined
    this.stopSending()
    // A permission prompt can outlive the walk or a channel change.
    this.request++
    this.mic?.stop()
    this.mic = undefined
    if (this.local) {
      this.local.source.disconnect()
      this.local.analyser.disconnect()
      if (this.local.speaking) this.setLocalSpeaking(false)
      this.setMicLevel(0)
      this.samples.fill(0)
      this.local = undefined
      this.syncMeter()
    }
    this.micState('off')
  }

  muteMic() {
    this.releaseMic()
    this.socket.emit('voice', true, this.scope, false)
  }

  setScope(scope: VoiceScope, change: 'automatic' | 'manual' | 'firstFriend' = 'automatic') {
    if (scope === this.scope) return
    this.scope = scope
    // A pending permission request must never open the mic in another channel.
    const keepMic = change === 'manual' || (change === 'firstFriend' && scope === 'team')
    if (!keepMic || this.mic?.readyState !== 'live') return this.muteMic()
    this.stopSending()
    this.socket.emit('voice', true, scope, true)
  }

  setMuted(id: string, muted: boolean) {
    if (muted) this.muted.add(id)
    else this.muted.delete(id)
    const peer = this.peers.get(id)
    if (!peer) return
    this.mix(peer)
    this.refresh()
  }

  private refresh() {
    const speaking = new Set<string>()
    for (const [id, peer] of this.peers) if (peer.speaking) speaking.add(id)
    this.setSpeaking(speaking)
  }

  private mix(peer: Peer) {
    const { id, hear, pan } = peer.link
    const now = this.ctx.currentTime
    if (this.muted.has(id) || hear === null) {
      peer.gain.gain.cancelScheduledValues(now)
      peer.gain.gain.setValueAtTime(0, now)
      peer.speaking = false
      peer.speakingUntil = 0
    } else {
      peer.gain.gain.setTargetAtTime(hear === 'team' ? 1 : volumeAt(hear), now, 0.06)
      peer.pan.pan.setTargetAtTime(pan * 0.85, now, 0.055)
    }
  }

  private syncMeter() {
    if (this.local || this.peers.size) this.timer ??= window.setInterval(this.meter, 80)
    else if (this.timer !== undefined) {
      window.clearInterval(this.timer)
      this.timer = undefined
    }
  }

  // The same threshold and short hold bridge pauses between syllables on both
  // sides of a call. Only send state changes to React. Levels stay local.
  private speechChanged(input: Meter, now: number, enabled = true) {
    let power = 0
    if (enabled && this.ctx.state === 'running') {
      input.analyser.getFloatTimeDomainData(this.samples)
      for (const v of this.samples) power += v * v
      power /= this.samples.length
      if (power > 0.0001) input.speakingUntil = now + 240
    } else input.speakingUntil = 0
    const speaking = now < input.speakingUntil
    if (input === this.local) {
      // Map -40 to -12 dBFS onto the ring. Keep a short arc visible
      // between syllables, then clear it with the speech indicator.
      const level = power > 0.0001 ? Math.min(1, (10 * Math.log10(power) + 40) / 28) : 0
      this.setMicLevel(speaking ? 0.14 + 0.86 * level : 0)
    }
    if (input.speaking === speaking) return false
    input.speaking = speaking
    return true
  }

  private meter = () => {
    let changed = false
    const now = performance.now()
    if (this.local && this.speechChanged(this.local, now, !!this.mic?.enabled && !this.mic.muted)) {
      this.setLocalSpeaking(this.local.speaking)
    }
    for (const p of this.peers.values()) {
      if (!p.source || p.link.hear === null || this.muted.has(p.link.id)) continue
      if (this.speechChanged(p, now)) changed = true
    }
    if (changed) this.refresh()
  }

  // A single negotiated audio slot can start empty and later carry a mic
  // without a second offer. Stop each clone synchronously on loss of access.
  private routeMic(peer: Peer) {
    if (!peer.sender) return
    const track = peer.link.send ? this.mic : undefined
    if (!!track === !!peer.track) return
    peer.track?.stop()
    peer.track = track?.clone()
    void peer.sender.replaceTrack(peer.track ?? null).catch(() => this.failed(peer))
  }

  private update = (scope: VoiceScope, links: VoiceLink[]) => {
    if (scope !== this.scope) return
    const ids = new Set(links.map((l) => l.id))
    let changed = false
    for (const id of this.peers.keys()) {
      if (ids.has(id)) continue
      this.drop(id)
      changed = true
    }
    for (const link of links) {
      let peer = this.peers.get(link.id)
      if (!peer) {
        peer = this.connect(link)
        changed = true
      }
      const speaking = peer.speaking
      peer.link = link
      this.routeMic(peer)
      this.mix(peer)
      if (speaking !== peer.speaking) changed = true
    }
    if (changed) this.refresh()
  }

  private connect(link: VoiceLink) {
    const { id } = link
    const stun = import.meta.env.VITE_STUN_URL || 'stun:stun.l.google.com:19302'
    const pc = new RTCPeerConnection({ iceServers: [{ urls: stun }] })
    const gain = this.ctx.createGain()
    const pan = this.ctx.createStereoPanner()
    const analyser = this.ctx.createAnalyser()
    analyser.fftSize = this.samples.length
    gain.gain.value = 0
    analyser.connect(gain).connect(pan).connect(voiceVolume.output(this.ctx))
    // Chromium needs a media element sink. Only the spatial mix is audible.
    const audio = new Audio()
    audio.muted = true
    audio.autoplay = true
    const peer: Peer = { pc, link, gain, pan, analyser, audio, pending: [], speaking: false, speakingUntil: 0 }
    this.peers.set(id, peer)
    this.syncMeter()
    pc.ontrack = (e) => {
      const stream = e.streams[0] ?? new MediaStream([e.track])
      audio.srcObject = stream
      peer.source?.disconnect()
      peer.source = this.ctx.createMediaStreamSource(stream)
      peer.source.connect(analyser)
    }
    pc.onicecandidate = (e) => {
      if (e.candidate) this.socket.emit('signal', id, { candidate: e.candidate.toJSON() })
    }
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed') this.failed(peer)
    }
    // Only the offerer creates a transceiver. The answerer reuses it.
    if (this.socket.id && this.socket.id < id) {
      peer.sender = pc.addTransceiver('audio', { direction: 'sendrecv' }).sender
      this.routeMic(peer)
      void this.describe(peer).catch(() => this.failed(peer))
    }
    return peer
  }

  private async describe({ pc, link }: Peer) {
    await pc.setLocalDescription()
    if (pc.localDescription && pc.signalingState !== 'closed')
      this.socket.emit('signal', link.id, { description: pc.localDescription.toJSON() })
  }

  private signal = async (id: string, data: Signal) => {
    const peer = this.peers.get(id)
    if (!peer) return
    const { pc, pending } = peer
    try {
      if (data.description) {
        await pc.setRemoteDescription(data.description)
        if (data.description.type === 'offer') {
          const audio = pc.getTransceivers().find((t) => t.receiver.track.kind === 'audio')
          if (!audio) throw Error()
          audio.direction = 'sendrecv'
          peer.sender = audio.sender
          this.routeMic(peer)
          await this.describe(peer)
        }
        for (const ice of pending.splice(0)) await pc.addIceCandidate(ice)
      } else if (data.candidate) {
        if (pc.remoteDescription) await pc.addIceCandidate(data.candidate)
        else pending.push(data.candidate)
      }
    } catch {
      this.failed(peer)
    }
  }

  private failed(peer: Peer) {
    if (this.peers.get(peer.link.id) !== peer) return
    this.drop(peer.link.id)
    this.refresh()
    this.notify('Couldn’t connect to ' + peer.link.name + '. Text chat is still available.')
  }

  private drop(id: string) {
    const peer = this.peers.get(id)!
    peer.pc.onconnectionstatechange = null
    peer.pc.onicecandidate = null
    peer.pc.ontrack = null
    peer.pc.close()
    peer.source?.disconnect()
    peer.analyser.disconnect()
    peer.gain.disconnect()
    peer.pan.disconnect()
    peer.audio.srcObject = null
    peer.track?.stop()
    this.peers.delete(id)
    this.syncMeter()
  }

  stop() {
    this.socket.off('voiceLinks', this.update)
    this.socket.off('signal', this.signal)
    if (this.socket.connected) this.socket.emit('voice', false)
    for (const id of this.peers.keys()) this.drop(id)
    this.releaseMic()
    this.refresh()
  }
}
