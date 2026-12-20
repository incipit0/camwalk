const turnsPerMinute = 10
const maxAddresses = 4096

// Share one budget across rooms. Counts reset at UTC midnight or on server restart.
export function pipBudget(now = Date.now, configured = process.env.CAMWALK_PIP_DAILY_LIMIT) {
  const value = configured?.trim() ?? '0'
  const dailyLimit = /^[0-9]+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : 0
  const counts = new Map<string, number>()
  let minute = -1
  let day = -1
  let used = 0

  function hasQuota(time: number) {
    const currentDay = Math.floor(time / 86_400_000)
    if (currentDay > day) {
      day = currentDay
      used = 0
    }
    return used < dailyLimit
  }

  function allow(ip: string) {
    const time = now()
    if (!hasQuota(time)) return false
    const currentMinute = Math.floor(time / 60_000)
    if (currentMinute > minute) {
      minute = currentMinute
      counts.clear()
    }
    const count = counts.get(ip) ?? 0
    if (count >= turnsPerMinute || (count === 0 && counts.size >= maxAddresses)) return false
    counts.set(ip, count + 1)
    used++
    return true
  }

  return { allow, available: () => hasQuota(now()) }
}
