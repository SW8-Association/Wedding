import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { StorageProvider } from "./index";

/** Outside /public on purpose: `next start` only serves public files that existed at build time. */
export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");

/** Resolve a storage key to a path inside LOCAL_UPLOAD_DIR, rejecting traversal. */
export function localPathFor(key: string): string | null {
  const full = path.resolve(LOCAL_UPLOAD_DIR, key);
  return full.startsWith(LOCAL_UPLOAD_DIR + path.sep) ? full : null;
}

export class LocalStorage implements StorageProvider {
  async put(key: string, body: Buffer): Promise<string> {
    const file = localPathFor(key);
    if (!file) throw new Error("Invalid storage key");
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
    return `/media/${key}`;
  }
}
