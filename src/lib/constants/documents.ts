export const DOCUMENT_CATEGORIES = [
  "GENERAL",
  "PLEADING",
  "AFFIDAVIT",
  "EVIDENCE",
  "JUDGMENT",
  "CORRESPONDENCE",
  "CONTRACT",
  // add more categories here
]

export const DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

  "image/png",
  "image/jpeg",

  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

  "application/zip",
]

export const MAX_DOCUMENT_MB = 10

// most files accepted in one upload request
export const MAX_FILES_PER_UPLOAD = 20