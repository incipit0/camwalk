export const zones = {
  court: 'Pembroke College',
  rose: 'The Little Rose',
  museum: 'Fitzwilliam Museum',
  terraces: 'Museum Terraces',
  centre: 'Cambridge city centre',
  parade: 'King’s Parade',
  market: 'Market Square',
  river: 'River Cam',
  trumpington: 'Trumpington Street',
  // Old clients may still send these zone IDs. All three now resolve to the Parade.
  pub: 'King’s Parade',
  observatory: 'King’s Parade',
  cavendish: 'King’s Parade',
} as const
export type Zone = keyof typeof zones
export const games = { punting: 'river', telescope: 'observatory', cavendish_prism: 'cavendish' } as const
export type GameType = keyof typeof games
export const coats = {
  Rose: '#DF7567',
  Honey: '#E5A339',
  Moss: '#7CA36A',
  Lagoon: '#4D9D9A',
  Sky: '#6A97C9',
  Lilac: '#AA82BE',
}
export type Point = { x: number; y: number }
// Metres with Y up, radians with zero facing -Z. yaw/pitch control the view.
// At spawn and for older clients, the initial body heading defaults to yaw.
export type Pose = {
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  bodyYaw?: number
  seated?: boolean
}
export type Profile = { name: string; coat: string }
export type Walker = { playerId: string; name: string }
export type FriendState = 'incoming' | 'outgoing' | 'friends'
export type ConnectionEntry = Walker & { state: FriendState; unread: number }
export const directMessageLimit = 500
export const messageHistoryDays = 30
export type DirectMessage = { id: number; sender: string; text: string; sentAt: number }
export type MessageHistory = { messages: DirectMessage[]; hasOlder: boolean; cutoff: number }
export type FriendAction = 'request' | 'accept' | 'decline' | 'cancel' | 'remove'
export const teamSize = 6
export const voiceRadius = 25
export type Team = 'match' | 'invite'
export type VoiceScope = 'team' | 'nearby'
// The two directions can differ when only one teammate has selected team voice.
export type VoiceLink = { id: string; send: boolean; hear: 'team' | number | null }
export type Item = { itemName: string; emoji: string; description: string }
export type PipAction =
  | ({ kind: 'spawn_item'; targetPlayers: 'me' | 'both' | 'partner' } & Item)
  | { kind: 'tell_cambridge_lore'; topic: string }
  | { kind: 'start_minigame'; gameType: GameType }
export type PipReply = { message: string; action: PipAction }
export type Player = Profile &
  Pose & {
    id: string
    playerId?: string
    zone: Zone
    public: boolean
    slot: number
    item?: Item
    voice: boolean
    voiceScope?: VoiceScope
  }
export type Chat = { id: string; by: string; text: string; name: string }
export type GameState = {
  type: GameType
  host: string
  partner?: string
  progress: number
  lane: number
  bot: boolean
  pan: Point
  focus: number
  mirrors: [Point, Point]
}
export type GameInput = Partial<Pick<GameState, 'bot' | 'pan' | 'focus' | 'lane'>> & {
  pole?: boolean
  mirror?: Point & { index: number }
}
export type Signal = { description?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit }
export type Lobby = { ready: string[]; chat: Chat[] }
export type Room = {
  code: string
  team?: Team
  // Only waiting teams have a lobby. The first member in join order is the leader.
  lobby?: Lobby
  members: Player[]
  fire: boolean
  game: GameState | null
}
export type Join = Profile & { room?: string; public: boolean; zone?: Zone; team?: Team }
export type Welcome = { room: Room; token: string } | { error: string }
export interface ClientEvents {
  join: (options: Join, done: (reply: Welcome) => void) => void
  ready: (value: boolean) => void
  lobbyChat: (text: string) => void
  startWalk: (done: (started: boolean) => void) => void
  move: (point: Pose, teleport?: boolean) => void
  follow: (id: string | null, done?: (leader: Pose | false) => void) => void
  drop: () => void
  mingle: (value: boolean) => void
  fire: (value: boolean) => void
  chat: (text: string) => void
  bell: () => void
  sip: () => void
  play: (type: GameType) => void
  input: (event: GameInput) => void
  end: () => void
  voice: (active: boolean, scope?: VoiceScope) => void
  signal: (id: string, data: Signal) => void
}
export interface ServerEvents {
  friendsChanged: () => void
  warp: (point: Pose) => void
  room: (room: Room) => void
  nearby: (players: Player[]) => void
  moved: (id: string, point: Pose, teleport?: boolean) => void
  voiceLinks: (scope: VoiceScope, links: VoiceLink[]) => void
  dropped: (id: string, item: Item, origin: Pose) => void
  chat: (message: Chat) => void
  effect: (id: string, kind: 'bell' | 'sparkle' | 'sip') => void
  notice: (text: string) => void
  game: (game: GameState) => void
  signal: (id: string, data: Signal) => void
}
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
// All locations share the same local metre grid. X points east and Z points south.
// The old rectangular edge cut St Andrew's Street lengthwise. Only open the
// extra strip backed by mapped pavement, shops and the Grand Arcade approach.
export const cityBounds = { west: -427, east: 358, north: -428, south: 316 }
const extension = { north: -87, south: -10, east: 380 }
export function eastLimit(z: number, inset = 0) {
  return z >= extension.north + inset && z <= extension.south - inset ? extension.east : cityBounds.east
}
export function withinCity(x: number, z: number, inset = 0) {
  return (
    x >= cityBounds.west + inset &&
    x <= eastLimit(z, inset) - inset &&
    z >= cityBounds.north + inset &&
    z <= cityBounds.south - inset
  )
}
export function insetCityPoint(x: number, z: number, inset: number): [number, number] {
  const segment = x > cityBounds.east && eastLimit(z) === extension.east ? extension : cityBounds
  return [
    clamp(x, cityBounds.west + inset, segment.east - inset),
    clamp(z, segment.north + inset, segment.south - inset),
  ]
}
export const cityBoundary: [number, number][] = [
  [cityBounds.west, cityBounds.north],
  [cityBounds.east, cityBounds.north],
  [cityBounds.east, extension.north],
  [extension.east, extension.north],
  [extension.east, extension.south],
  [cityBounds.east, extension.south],
  [cityBounds.east, cityBounds.south],
  [cityBounds.west, cityBounds.south],
]
export const mapEast = extension.east

export const cityStops = {
  parade: { name: "King's Parade", x: 5.45, z: -10, yaw: 0.16, pitch: -0.025 },
  chapel: { name: "King's College Chapel", x: 10, z: -97, yaw: Math.atan2(40, 4), pitch: 0.32 },
  senate: { name: 'Senate House Hill', x: 21, z: -128, yaw: -0.72, pitch: 0.36 },
  square: { name: 'Market Square', x: 88.6, z: -133.5, yaw: -0.86, pitch: 0.02 },
  bridge: { name: 'Silver Street', x: -144.85, z: 229.1, yaw: 0.67, pitch: -0.055 },
  backs: { name: 'The Backs', x: -231, z: 23.8, yaw: -1.05, pitch: 0.12 },
} as const
export type CityStop = keyof typeof cityStops
export function spawn(zone: Zone, slot: number, stop: CityStop = 'parade'): Pose {
  // Old venue IDs fall through to a street spawn when reconnecting.
  if (zone === 'court') return { x: 61 + slot, z: 237, y: 0, yaw: -2, pitch: 0, seated: false }
  if (zone === 'trumpington') return { x: 4 + slot, z: 70, y: 0, yaw: 0, pitch: 0, seated: false }
  if (zone === 'river') {
    // Both visitors arrive on the Silver Street approach, clear of The Anchor.
    const x = -134.5 + slot * 1.5,
      z = 229.75
    return { x, z, y: 0, yaw: Math.atan2(x + 131.8, z - 234.4), pitch: -0.16, seated: false }
  }
  if (zone === 'market') stop = 'square'
  const { x, z, yaw, pitch } = cityStops[stop]
  if (slot === 1 && stop === 'parade') return { x: 7.15, y: 0, z: -13.55, yaw: 2.72, pitch: 0, seated: false }
  if (slot >= 2 && stop === 'parade')
    return { x: 4.6 + (slot % 2) * 2, y: 0, z: -11.8 + (slot >= 4 ? 3.4 : 0), yaw, pitch, seated: false }
  return { x: x + slot * Math.cos(yaw), y: 0, z: z - slot * Math.sin(yaw), yaw, pitch, seated: false }
}
// Area names drive Pip and proximity chat. Walking never swaps scenes.
export function area(x: number, z: number): Zone {
  if (x > 49 && x < 125 && z > 198 && z < 284 && x > 0.52 * (z - 243) + 50) return 'court'
  if (x > 77 && x < 138 && z < -113 && z > -195) return 'market'
  if (x < -110 && (z > 183 || x < -193)) return 'river'
  if (z > 24 && z < 315 && x > -8 && x < 82) return 'trumpington'
  if (x > -23 && x < 33 && z >= -126 && z <= 24) return 'parade'
  return 'centre'
}
