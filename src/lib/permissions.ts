export function hasPermission(
  userPermissions: string[],
  required: string | string[]
) {
  if (!userPermissions) return false

  if (Array.isArray(required)) {
    return required.some(p => userPermissions.includes(p))
  }

  return userPermissions.includes(required)
}