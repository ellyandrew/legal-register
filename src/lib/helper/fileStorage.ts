import fs from "fs"
import path from "path"
import { randomUUID } from "crypto"

// Set UPLOAD_DIR in .env to keep files elsewhere (for example a mounted disk).
// Default: <project>/storage/uploads. Keep it out of git and include it in backups.
export const STORAGE_ROOT = path.resolve(
  process.env.UPLOAD_DIR || path.join(process.cwd(), "storage", "uploads")
)

// The extension comes from the checked file type, never from the user's file name
const EXTENSIONS: Record<string, string> = {
  "application/pdf": ".pdf",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "application/vnd.ms-excel": ".xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "application/zip": ".zip",
}

const startsWith = (buffer: Buffer, bytes: number[]) =>
  bytes.every((byte, i) => buffer[i] === byte)

/**
 * The browser tells us the file type, which anyone can fake.
 * Check the first bytes of the file really match that type.
 */
export function matchesSignature(mime: string, buffer: Buffer) {
  switch (mime) {
    case "application/pdf":
      return startsWith(buffer, [0x25, 0x50, 0x44, 0x46]) // %PDF

    case "image/png":
      return startsWith(buffer, [0x89, 0x50, 0x4e, 0x47])

    case "image/jpeg":
      return startsWith(buffer, [0xff, 0xd8, 0xff])

    // docx, xlsx and zip are all zip files
    case "application/zip":
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      return startsWith(buffer, [0x50, 0x4b]) // PK

    // old .doc and .xls
    case "application/msword":
    case "application/vnd.ms-excel":
      return startsWith(buffer, [0xd0, 0xcf, 0x11, 0xe0])

    default:
      return false
  }
}

/** File name shown to users: no folders, no control characters, not too long */
export function displayName(original: string) {
  const base = path.basename(original.replace(/\\/g, "/"))

  return base.replace(/[\u0000-\u001f]/g, "").slice(0, 200) || "document"
}

/**
 * Saves the file as storage/uploads/cases/<casePublicId>/<random>.<ext>
 * and returns that relative path (stored in Attachment.fileUrl).
 */
export async function saveStoredFile(
  casePublicId: string,
  mime: string,
  buffer: Buffer
) {
  const key = path
    .join("cases", casePublicId, `${randomUUID()}${EXTENSIONS[mime] ?? ""}`)
    .replace(/\\/g, "/")

  const target = path.join(STORAGE_ROOT, key)

  await fs.promises.mkdir(path.dirname(target), { recursive: true })

  // "wx" refuses to overwrite an existing file
  await fs.promises.writeFile(target, buffer, { flag: "wx" })

  return key
}

/**
 * Turns Attachment.fileUrl into a real path, or null if it points outside
 * the allowed folders. Handles files saved by the old upload code
 * (fileUrl like /uploads/cases/123-name.pdf in public/uploads) too.
 */
export function resolveStoredPath(fileUrl: string) {
  const legacy = fileUrl.startsWith("/uploads/")

  const root = legacy
    ? path.resolve(process.cwd(), "public", "uploads")
    : STORAGE_ROOT

  const target = path.resolve(
    root,
    legacy ? fileUrl.slice("/uploads/".length) : fileUrl
  )

  if (target !== root && !target.startsWith(root + path.sep)) return null

  return target
}

/** Deletes a stored file. A file that is already gone is not an error. */
export async function removeStoredFile(fileUrl: string) {
  const target = resolveStoredPath(fileUrl)

  if (!target) return

  try {
    await fs.promises.unlink(target)
  } catch (error: any) {
    if (error?.code !== "ENOENT") {
      console.error("REMOVE FILE ERROR:", error)
    }
  }
}