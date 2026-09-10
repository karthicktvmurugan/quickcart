import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import type { StoreDocument } from "./types.ts";

/**
 * A JSON document on disk, held in memory and rewritten in full on change.
 *
 * There is no database in this environment, so persistence has to be
 * self-contained. Two properties make that safe enough for a prototype:
 *
 * - Writes go to a temporary file and are then renamed over the target.
 *   Rename is atomic on POSIX, so a crash part-way through leaves the previous
 *   good document rather than a truncated one.
 * - Every mutation runs against a copy and the copy is only adopted once the
 *   write has landed. A callback that throws, or a write that fails, leaves
 *   memory and disk both untouched -- which recovers most of what a
 *   transaction was providing.
 *
 * Safe for a single process only. Two processes writing the same file would
 * lose each other's changes, because the last rename wins over a stale
 * in-memory copy.
 */
export class JsonDocument {
  readonly #filePath: string;
  #current: StoreDocument;
  /** Serialises mutations so two concurrent requests cannot interleave. */
  #queue: Promise<unknown> = Promise.resolve();

  private constructor(filePath: string, current: StoreDocument) {
    this.#filePath = filePath;
    this.#current = current;
  }

  /** Loads the document, seeding and writing it when the file is absent. */
  static async open(filePath: string, seed: () => StoreDocument): Promise<JsonDocument> {
    try {
      const raw = await readFile(filePath, "utf8");
      return new JsonDocument(filePath, JSON.parse(raw) as StoreDocument);
    } catch (error: unknown) {
      if (!isFileNotFound(error)) {
        throw error;
      }
      const seeded = seed();
      await writeDocument(filePath, seeded);
      return new JsonDocument(filePath, seeded);
    }
  }

  get filePath(): string {
    return this.#filePath;
  }

  /**
   * Reads from the document. The result is cloned, so a caller cannot reach
   * back through it and mutate stored state without going through `mutate`.
   */
  read<T>(project: (document: StoreDocument) => T): T {
    return structuredClone(project(this.#current));
  }

  /** Applies a change, persists it, and returns the callback's result. */
  mutate<T>(apply: (document: StoreDocument) => T): Promise<T> {
    const run = async (): Promise<T> => {
      const draft = structuredClone(this.#current);
      const result = apply(draft);
      await writeDocument(this.#filePath, draft);
      this.#current = draft;
      return structuredClone(result);
    };

    // Chained on both settlement paths so one failed mutation does not stall
    // the queue, and the queue itself never retains a rejection.
    const chained = this.#queue.then(run, run);
    this.#queue = chained.then(
      () => undefined,
      () => undefined,
    );
    return chained;
  }
}

async function writeDocument(filePath: string, document: StoreDocument): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true });
  // Same directory as the target, so the rename stays within one filesystem.
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(document, null, 2)}\n`, "utf8");
  await rename(temporaryPath, filePath);
}

function isFileNotFound(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "ENOENT";
}
