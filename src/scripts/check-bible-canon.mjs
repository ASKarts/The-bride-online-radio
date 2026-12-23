import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = fs.readFileSync(new URL('../lib/bible-books.ts', import.meta.url), 'utf8');
const entries = [...source.matchAll(/\['([^']+)','([^']+)','(Old Testament|New Testament)'\]/g)].map(match => ({ id: match[1], name: match[2], testament: match[3] }));
const countsBlock = source.split('const CHAPTER_COUNTS')[1]?.split('};')[0] || '';
const chapterCounts = Object.fromEntries([...countsBlock.matchAll(/(?:'([^']+)'|([A-Z0-9]+)):(\d+)/g)].map(match => [match[1] || match[2], Number(match[3])]));

assert.equal(entries.length, 66, 'The Protestant Bible catalogue must contain 66 books.');
assert.equal(new Set(entries.map(book => book.id)).size, 66, 'Book IDs must be unique.');
assert.equal(entries.filter(book => book.testament === 'Old Testament').length, 39, 'Old Testament must contain 39 books.');
assert.equal(entries.filter(book => book.testament === 'New Testament').length, 27, 'New Testament must contain 27 books.');
for (const book of entries) assert.ok(chapterCounts[book.id] > 0, `Missing chapter count for ${book.name}.`);
assert.equal(Object.values(chapterCounts).reduce((sum, count) => sum + count, 0), 1189, 'The Protestant canon should contain 1,189 chapters.');
console.log('PASS: 66 unique books (39 OT + 27 NT), all chapter counts present, 1,189 chapters total.');
