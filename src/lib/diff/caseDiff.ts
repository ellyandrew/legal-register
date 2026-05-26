type AnyRecord = Record<string, any>

export type ChangeItem = {
  field: string
  label?: string
  from?: any
  to?: any
}

const normalize = (v: any) => {
  if (v instanceof Date) return v.toISOString()
  if (v === undefined) return null
  if (v === null) return null
  return v
}

export function diffCases(
  oldData: AnyRecord,
  newData: AnyRecord,
  fieldLabels: Record<string, string> = {}
): ChangeItem[] {

  const changes: ChangeItem[] = []

  for (const key of Object.keys(newData)) {

    const oldNorm = normalize(oldData?.[key])
    const newNorm = normalize(newData?.[key])

    if (oldNorm !== newNorm) {
      changes.push({
        field: key,
        label: fieldLabels[key],
        from: oldData?.[key],
        to: newData?.[key],
      })
    }
  }

  return changes
}