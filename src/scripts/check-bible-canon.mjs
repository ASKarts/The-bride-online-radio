import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = fs.readFileSync(new URL('../lib/bible-books.ts', import.meta.url), 'utf8');
const books = [...source.matchAll(/\{ id: '([^']+)', name: '([^']+)', testament: '(Old Testament|New Testament)', chapters: CHAPTER_COUNTS\.([A-Z0-9]+) \}/g)];
const countsBlock = source.split('export const CHAPTER_COUNTS')[1]?.split('};')[0] || '';
const counts = Object.fromEntries([...countsBlock.matchAll(/([A-Z0-9]+): (\d+)/g)].map(m => [m[1], Number(m[2])]));
assert.equal(books.length, 66, 'Expected 66 canonical book records.');
assert.equal(new Set(books.map(m => m[1])).size, 66, 'Book IDs must be unique.');
assert.equal(books.filter(m => m[3] === 'Old Testament').length, 39, 'Expected 39 Old Testament books.');
assert.equal(books.filter(m => m[3] === 'New Testament').length, 27, 'Expected 27 New Testament books.');
assert.equal(Object.keys(counts).length, 66, 'Expected chapter counts for all 66 books.');
assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), 1189, 'Expected 1,189 chapters.');
for (const m of books) assert.equal(counts[m[1]], counts[m[4]], `Chapter count mismatch for ${m[2]}.`);
console.log('PASS: 66 books (39 OT + 27 NT), 1,189 chapters. Metadata only; no verse text included.');
