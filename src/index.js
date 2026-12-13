import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseFile } from './parser.js';

/**
 * Builds and refreshes an in-memory index of paperwork files in a directory.
 * @param {string} dir
 * @returns {Object}
 */
export function createServerPaperworkIndex(dir) {
  function load() {
    const docs = [];
    try {
      const entries = readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const name = entry.name;
        const lower = name.toLowerCase();
        if (
          !(lower.endsWith('.md') || lower.endsWith('.markdown') || lower.endsWith('.json'))
        ) {
          continue;
        }
        const filePath = join(dir, name);
        try {
          const doc = parseFile(filePath);
          const { size, mtimeMs } = statSync(filePath);
          doc.size = size;
          doc.mtimeMs = mtimeMs;
          docs.push(doc);
        } catch (error) {
          process.stderr.write(`Skipping ${name}: ${error.message}\n`);
        }
      }
    } catch (error) {
      process.stderr.write(`Paperwork directory "${dir}" unavailable: ${error.message}\n`);
    }
    docs.sort((a, b) => a.name.localeCompare(b.name));
    return docs;
  }

  let docs = load();

  return {
    allDocs: () => docs,
    docByName: (name) => docs.find((d) => d.name === name),
    refresh: () => {
      docs = load();
      return docs.length;
    },
  };
}
