import fs from 'node:fs';
import path from 'node:path';

// Run after deployment or from a machine with outbound internet access:
// node scripts/verify-live-bible.mjs
const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'lib/bible-books.ts'), 'utf8');
const matches = [...source.matchAll(/\['([A-Z0-9]{3})','([^']+)','(?:Old Testament|New Testament)'\]/g)];
const chapters = Object.fromEntries([...source.matchAll(/(?:'([A-Z0-9]{3})'|([A-Z0-9]{3})):([0-9]+)/g)].map(m => [m[1] || m[2], Number(m[3])]));
if (matches.length !== 66) throw new Error(`Expected 66 book records; found ${matches.length}.`);
const editions = [
  { id: 'WEB', base: 'https://ebible.org/engwebp' },
  { id: 'TWI_AKUAPEM', base: 'https://ebible.org/twi' },
];
const targets = matches.flatMap(([_, id]) => Array.from({ length: chapters[id] || 0 }, (_, index) => ({
  edition: editions[0], book: id, chapter: index + 1,
})).concat(Array.from({ length: chapters[id] || 0 }, (_, index) => ({
  edition: editions[1], book: id, chapter: index + 1,
}))));
let cursor = 0;
let passed = 0;
const failures = [];
async function worker() {
  while (true) {
    const index = cursor++;
    if (index >= targets.length) return;
    const target = targets[index];
    const url = `${target.edition.base}/${target.book}${String(target.chapter).padStart(2, '0')}.htm`;
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'error' });
      const html = await response.text();
¶»§q«^