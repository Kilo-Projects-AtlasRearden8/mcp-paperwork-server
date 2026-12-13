import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { readFileSync } from 'node:fs';
import { parseFile, documentMatches } from '../src/parser.js';

const SAMPLES = new URL('../paperwork', import.meta.url).pathname;

describe('parser.js', () => {
  it('parses a Markdown file and extracts the title from the first heading', () => {
    const doc = parseFile(`${SAMPLES}/electric-bill.md`);
    assert.strictEqual(doc.type, 'markdown');
    assert.strictEqual(doc.title, 'Sample Electric Bill');
    assert.ok(doc.text.includes('$87.42'));
    assert.ok(doc.text.includes('January 15, 2027'));
    assert.ok(Array.isArray(doc.data.headings));
    assert.ok(doc.data.headings.length > 0);
  });

  it('parses a JSON file and uses title/name as the document title', () => {
    const doc = parseFile(`${SAMPLES}/laptop-warranty.json`);
    assert.strictEqual(doc.type, 'json');
    assert.strictEqual(doc.title, 'Sample Laptop');
    assert.strictEqual(doc.data.item, 'Sample Laptop');
    assert.strictEqual(doc.data.warrantyEnd, '2029-03-14');
    assert.ok(doc.text.includes('SampleBook'));
  });

  it('exposes path, name, size, and mtimeMs on every document', () => {
    const doc = parseFile(`${SAMPLES}/passport-info.md`);
    assert.strictEqual(doc.name, 'passport-info.md');
    assert.ok(doc.path.endsWith('passport-info.md'));
    assert.ok(typeof doc.size === 'number' && doc.size > 0);
    assert.ok(typeof doc.mtimeMs === 'number');
  });

  it('matches documents by keyword in title, body, or file name', () => {
    const bill = parseFile(`${SAMPLES}/electric-bill.md`);
    const policy = parseFile(`${SAMPLES}/car-insurance-policy.md`);
    const warranty = parseFile(`${SAMPLES}/laptop-warranty.json`);

    assert.ok(documentMatches(bill, 'electric'));
    assert.ok(documentMatches(bill, '$87.42'));
    assert.ok(documentMatches(policy, 'insurance'));
    assert.ok(documentMatches(warranty, 'laptop'));
    assert.ok(documentMatches(warranty, 'warranty'));
    assert.ok(!documentMatches(bill, 'passport'));
    assert.ok(!documentMatches(policy, 'zzznomatch'));
  });

  it('throws a descriptive error for an unsupported file type', () => {
    assert.throws(() => parseFile(`${SAMPLES}/notes.txt`), /Unsupported file type/);
  });

  it('throws a descriptive error for invalid JSON', () => {
    assert.throws(() => parseFile(`${SAMPLES}/broken.json`), /Failed to parse/);
  });
});
