type SafeJson<T> =
  T extends bigint ? string :
  T extends Date ? string :
  T extends (infer U)[] ? SafeJson<U>[] :
  T extends object ? { [K in keyof T]: SafeJson<T[K]> } :
  T

export function safeJson<T>(data: T): SafeJson<T> {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  )
}