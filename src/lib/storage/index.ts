import "server-only";
import { LocalStorage } from "./local";
import { R2Storage } from "./r2";

export interface StorageProvider {
  /** Store bytes under `key` and return the public URL. */
  put(key: string, body: Buffer, contentType: string): Promise<string>;
}

let provider: StorageProvider | undefined;

export function getStorage(): StorageProvider {
  provider ??= process.env.STORAGE_DRIVER === "r2" ? new R2Storage() : new LocalStorage();
  return provider;
}
