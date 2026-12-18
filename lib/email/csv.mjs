/**
 * Minimal RFC 4180 CSV parser: quoted fields, "" escapes, commas and newlines
 * inside quotes, CRLF/LF line endings and a UTF-8 BOM. Returns an array of
 * objects keyed by the header row.
 */
export function parseCsv(input) {
  const text = String(input).replace(/^\uFEFF/, "")
  const rows = []
  let row = []
  let field = ""
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
      continue
    }
    if (ch === '"') {
      inQuotes = true
    } else if (ch === ",") {
      row.push(field)
      field = ""
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++
      row.push(field)
      rows.push(row)
      row = []
      field = ""
    } else {
      field += ch
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  const nonEmpty = rows.filter((r) => r.some((cell) => cell.trim() !== ""))
  if (nonEmpty.length === 0) return []
  const header = nonEmpty[0].map((h) => h.trim())
  return nonEmpty.slice(1).map((cells) => {
    const obj = {}
    header.forEach((key, idx) => {
      obj[key] = (cells[idx] ?? "").trim()
    })
    return obj
  })
}
