import { readFileSync, statSync } from 'node:fs';

/**
 * Normalized document produced from a local paperwork file.
 * @typedef {Object} Document
 * @property {string} path - absolute file path
 * @property {string} name - file name
 * @property {string} type - 'markdown' | 'json'
 * @property {string} title - human readable title
 * @property {string} text - plain-text body for search/context
 * @property {Object} data - parsed structure (markdown headings or JSON object)
 * @property {number} size - byte size
 * @property {number} mtimeMs - last modified time
 */

/**
 * Strip markdown formatting into plain text suitable for search and context.
 * @param {string} markdown
 * @returns {string}
 */
function markdownToText(markdown) {
  let text = markdown
    .replace(/^#{1,6}\s+/gm, '')          // headings
    .replace(/\*\*(.*?)\*\*/g, '$1')      // bold
    .replace(/__(.*?)__/g, '$1')          // bold alt
    .replace(/\*(.*?)\*/g, '$1')          // italic
    .replace(/_(.*?)_/g, '$1')            // italic alt
    .replace(/`{3}[\s\S]*?`{3}/g, '')     // code fences
    .replace(/`([^`]+)`/g, '$1')          // inline code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links -> text
    .replace(/^\s*[-*+]\s+/gm, '')        // list bullets
    .replace(/^\s*\d+\.\s+/gm, '')        // ordered lists
    .replace(/^\s*>\s+/gm, '')            // blockquotes
    .replace(/\[\[?[^\]]*\]\]?/g, '')     // wikilinks
    .replace(/---+/g, '')                 // horizontal rules
    .replace(/\n{3,}/g, '\n\n')           // collapse blank lines
    .trim();
  return text;
}

/**
 * Extract headings from markdown.
 * @param {string} markdown
 * @returns {Array<{level: number, text: string}>}
 */
function extractHeadings(markdown) {
  const headings = [];
  for (const line of markdown.split('\n')) {
    const match = line.match(/^(#{1,6})\s+(.*)/);
    if (match) {
      headings.push({ level: match[1].length, text: match[2].trim() });
    }
  }
  return headings;
}

/**
 * Parse a markdown file into a Document.
 * @param {string} filePath
 * @param {string} name
 * @returns {Document}
 */
function parseMarkdown(filePath, name) {
  const raw = readFileSync(filePath, 'utf8');
  const headings = extractHeadings(raw);
  const title = headings.length > 0 ? headings[0].text : name.replace(/\.[^/.]+$/, '');
  const text = markdownToText(raw);
  return {
    path: filePath,
    name,
    type: 'markdown',
    title,
    text,
    data: { headings, raw },
    size: Buffer.byteLength(raw, 'utf8'),
    mtimeMs: statSync(filePath).mtimeMs,
  };
}

/**
 * Parse a JSON file into a Document.
 * @param {string} filePath
 * @param {string} name
 * @returns {Document}
 */
function parseJSON(filePath, name) {
  const raw = readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  const title =
    (parsed && typeof parsed === 'object' && (parsed.title || parsed.name)) ||
    name.replace(/\.[^/.]+$/, '');
  const text = JSON.stringify(parsed, null, 2);
  return {
    path: filePath,
    name,
    type: 'json',
    title,
    text,
    data: parsed,
    size: Buffer.byteLength(raw, 'utf8'),
    mtimeMs: statSync(filePath).mtimeMs,
  };
}

/**
 * Parse a local paperwork file (Markdown or JSON) into a Document.
 * Throws a descriptive error on unreadable or invalid files.
 * @param {string} filePath
 * @returns {Document}
 */
export function parseFile(filePath) {
  const name = filePath.split(/[/\\]/).pop();
  const lower = name.toLowerCase();
  try {
    if (lower.endsWith('.md') || lower.endsWith('.markdown')) {
      return parseMarkdown(filePath, name);
    }
    if (lower.endsWith('.json')) {
      return parseJSON(filePath, name);
    }
    throw new Error(`Unsupported file type: ${name}`);
  } catch (error) {
    throw new Error(`Failed to parse ${name}: ${error.message}`);
  }
}

/**
 * Case-insensitive substring search within a Document's text.
 * @param {Document} doc
 * @param {string} query
 * @returns {boolean}
 */
export function documentMatches(doc, query) {
  const q = query.toLowerCase();
  return (
    doc.title.toLowerCase().includes(q) ||
    doc.text.toLowerCase().includes(q) ||
    (doc.name && doc.name.toLowerCase().includes(q))
  );
}
