export function FriendStatus({ online }: { online?: boolean }) {
  if (online === undefined) return null
  return (
    <span className="friend-status" data-online={online}>
      {online ? 'Online' : 'Offline'}
    </span>
  )
}
