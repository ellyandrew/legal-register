export function formatDateTime(
  date: string | Date | null | undefined
): string {
  if (!date) return "-"

  const d = new Date(date)

  if (isNaN(d.getTime())) return "-"

  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
}