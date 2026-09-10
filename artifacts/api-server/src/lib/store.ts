import path from "node:path";

import { QuickCartStore } from "@workspace/store";

/**
 * Where the JSON document lives. Relative to the api-server package, so
 * `pnpm --filter @workspace/api-server run dev` finds it. Git-ignored; delete
 * it to reset the catalogue, carts and orders to the seeded state.
 */
const DEFAULT_DATA_FILE = "./.data/quickcart.json";

const dataFilePath = path.resolve(process.env["QUICKCART_DATA_FILE"] ?? DEFAULT_DATA_FILE);

let opening: Promise<QuickCartStore> | undefined;

/**
 * The process-wide store. Opened once and shared, because the store holds the
 * document in memory and serialises its own writes -- a second instance over
 * the same file would lose updates.
 */
export function getStore(): Promise<QuickCartStore> {
  opening ??= QuickCartStore.open(dataFilePath);
  return opening;
}

export function getDataFilePath(): string {
  return dataFilePath;
}
