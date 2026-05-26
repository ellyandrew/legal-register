export function formatDate(
  date: string | Date | null | undefined
): string {
  if (!date) return "-"

  const d = new Date(date)

  if (isNaN(d.getTime())) return "-"

  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}