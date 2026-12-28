/**
 * The JSON body of a public request, or null when it is missing, invalid or bigger than `maxBytes`.
 * Size is checked while reading, before parsing: Zod reports every bad element of a huge array (GHSA-mrhx-c7xc-m3w5).
 */
export async function readJson(req: Request, maxBytes: number): Promise<unknown> {
  const reader = req.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return null;
  }
}
