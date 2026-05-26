export const formatText = (text?: string) =>
  text
    ? text
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (l) => l.toUpperCase())
    : ""