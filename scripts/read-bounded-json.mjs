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
    const bytes = Buffer.alloc(maxBytes + 1);
    let used = 0;
    while (used < bytes.length) {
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
