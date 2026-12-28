import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourcePath = path.join(root, 'lib', 'bible-books.ts');
if (!fs.existsSync(sourcePath)) {
  console.error('Missing lib/bible-books.ts. Run this script from the app directory.');
  process.exit(1);
}
const source = fs.readFileSync(sourcePath, 'utf8');
const books = [...source.matchAll(/\['([A-Z0-9]{3})','([^']+)','(?:Old Testament|New Testament)'\]/g)];
const chapters = Object.fromEntries([...source.matchAll(/(?:'([A-Z0-9]{3})'|([A-Z0-9]{3})):([0-9]+)/g)].map(m => [m[1] || m[2], Number(m[3])]));
if (books.length !== 66 || new Set(books.map((m) => m[1])).size !== 66) {
  throw new Error(`Expected 66 unique Bible book records; found ${books.length}.`);
}
const chapterCount = books.reduce((sum, book) => sum + (chapters[book[1]] || 0), 0);
if (chapterCount !== 1189) throw new Error(`Expected 1,189 chapters; found ${chapterCount}.`);

const endpoints = [
  ['World English Bible', 'https://ebible.org/engwebp/GEN01.htm'],
  ['Akuapem Twi', 'https://ebible.org/twi/GEN01.htm'],
];
for (const [name, url] of endpoints) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'error' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.text();
    if (!body || body.length < 500) throw new Error('Response body was unexpectedly short');
    console.log(`PASS ${name}: Genesis 1 endpoint responds (${response.status}).`);
  } catch (error) {
    console.error(`FAIL ${name}: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
console.log(`Canon check: PASS — ${books.length} books, ${chapterCount} chapters.`);
