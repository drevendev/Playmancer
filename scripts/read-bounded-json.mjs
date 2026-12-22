import { constants } from "node:fs";
import { open } from "node:fs/promises";

// A pre-parse limit: read at most maxBytes + 1 even if the file grows
// after stat. Reject non-regular inputs instead of consuming a stream.
export async function readBoundedJson(path, maxBytes, label) {
  const handle = await open(path, constants.O_RDONLY | (constants.O_NONBLOCK ?? 0));
  try {
    const info = await handle.stat();
    if (!info.isFile()) throw new Error(`${label} must be a regular file`);
    const tooLarge = () => new Error(`${label} exceeds ${maxBytes} byte limit`);
    if (info.size > maxBytes) throw tooLarge();
    // Stable small inputs need only their actual size plus an overflow probe.
    // Grow on demand if the opened file changes, never beyond the original cap.
    const limit = maxBytes + 1;
    let bytes = Buffer.alloc(info.size + 1);
    let used = 0;
    while (used < limit) {
      if (used === bytes.length) {
        const expanded = Buffer.alloc(Math.min(limit, Math.max(bytes.length * 2, 4096)));
        bytes.copy(expanded, 0, 0, used);
        bytes = expanded;
      }
      const { bytesRead } = await handle.read(bytes, used, bytes.length - used, null);
      if (!bytesRead) break;
      used += bytesRead;
    }
    if (used > maxBytes) throw tooLarge();
    let value;
    try {
      value = JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes.subarray(0, used)));
    } catch {
      throw new Error(`${label} must contain valid UTF-8 JSON`);
    }
    return value;
  } finally {
    await handle.close();
  }
}
