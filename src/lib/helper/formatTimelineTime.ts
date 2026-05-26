export function formatTimelineTime(date: string | Date) {
  const now = new Date()
  const input = new Date(date)

  const diffMs = now.getTime() - input.getTime()

  const seconds = Math.floor(diffMs / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 10) return "now"
  if (seconds < 60) return `${seconds}s ago`
  if (minutes < 60) return `${minutes} min ago`
  if (hours < 24) return `${hours} hr ago`
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`

  // fallback  is full date
  return input.toLocaleString()
}