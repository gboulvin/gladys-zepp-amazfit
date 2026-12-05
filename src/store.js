// -----------------------------------------------------------------------------
// Known watches and their last metrics, persisted under /data (the only
// writable volume of the sandbox) so devices and the "last known" values
// survive a restart. `DATA_DIR` overrides the folder, for the tests.
// -----------------------------------------------------------------------------

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const FILE_NAME = 'watches.json';
const MAX_WATCHES = 20;

export function createStore(dir = process.env.DATA_DIR ?? '/data') {
  const file = join(dir, FILE_NAME);
  /** @type {Map<string, { id: string, name: string, metrics: Record<string, unknown>, updated_at: number|null }>} */
  const watches = new Map();

  async function persist() {
    await mkdir(dir, { recursive: true });
    const tmp = `${file}.tmp`;
    await writeFile(tmp, JSON.stringify([...watches.values()]), 'utf8');
    await rename(tmp, file);
  }

  return {
    async load() {
      try {
        const list = JSON.parse(await readFile(file, 'utf8'));
        for (const watch of list) watches.set(watch.id, watch);
      } catch {
        // First start or unreadable file: begin empty.
      }
    },
    list: () => [...watches.values()],
    get: (id) => watches.get(id),
    /**
     * Merge a payload into a watch (created on first sight).
     * Resolves `{ watch, previous, created }`; `previous` is the metrics
     * object before the merge, or null when the payload was refused (too
     * many watches).
     */
    async update(id, { name, metrics }, now = Date.now()) {
      let watch = watches.get(id);
      const created = !watch;
      if (created) {
        if (watches.size >= MAX_WATCHES) return null;
        watch = { id, name: name ?? `Zepp ${id}`, metrics: {}, updated_at: null };
        watches.set(id, watch);
      }
      const previous = watch.metrics;
      watch.metrics = { ...previous, ...metrics };
      watch.updated_at = now;
      await persist();
      return { watch, previous, created };
    },
  };
}
