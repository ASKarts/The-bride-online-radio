import fs from 'node:fs';
import path from 'node:path';

const sourcePath = path.join(process.cwd(), 'lib', 'bible-books.ts');
if (!fs.existsSync(sourcePath)) throw new Error('Missing lib/bible-books.ts; run from the app directory.');
const source = fs.readFileSync(sourcePath, 'utf8');
const books = [...source.matchAll(/\{ id: '([^']+)', name: '([^']+)', testament: '(Old Testament|New Testament)', chapters: CHAPTER_COUNTS\.([A-Z0-9]+) \}/g)];
const countsBlock = source.split('export const CHAPTER_COUNTS')[1]?.split('};')[0] || '';
const counts = Object.fromEntries([...countsBlock.matchAll(/([A-Z0-9]+): (\d+)/g)].map(m => [m[1], Number(m[2])]));
if (books.length !== 66 || new Set(books.map(m => m[1])).size !== 66) throw new Error('Expected 66 unique canonical Bible book records.');
if (Object.keys(counts).length !== 66 || Object.values(counts).reduce((a,b)=>a+b,0) !== 1189) throw new Error('Expected 66 chapter counts totaling 1,189.');
console.log('PASS: Bible catalogue metadata — 66 books, 1,189 chapters.');

const endpoints = [
  ['World English Bible', 'https://ebible.org/engwebp/GEN01.htm'],
  ['Akuapem Twi', 'https://ebible.org/twi/GEN01.htm'],
];
for (const [name, url] of endpoints) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.text();
    if (body.length < 500) throw new Error('Unexpectedly short response');
    console.log(`PASS: ${name} Genesis 1 endpoint responded (${response.status}).`);
  } catch (error) {
    console.error(`BLOCKED: ${name} — ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
