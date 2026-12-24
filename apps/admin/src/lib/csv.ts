/**
 * RFC 4180 CSV. Every field is quoted, and one that a spreadsheet would read as
 * a formula (= + - @, tab or CR first) gets a leading apostrophe — contact
 * messages are written by strangers, and "=HYPERLINK(...)" in one shouldn't run
 * when the export is opened in Excel.
 */
export function toCsv(rows: string[][]): string {
  const cell = (value: string) => {
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  // CRLF line endings and a BOM so Excel opens it as UTF-8 with names intact.
  return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
