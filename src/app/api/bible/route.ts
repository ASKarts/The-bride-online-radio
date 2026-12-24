import { NextRequest, NextResponse } from 'next/server';
import { BIBLE_BOOKS, DEFAULT_BIBLE_ID } from '@/lib/bible-books';

export const runtime = 'nodejs';
export const revalidate = 3600;
type Translation = 'WEB' | 'TWI_AKUAPEM' | 'NIV' | 'NKJV';
const TRANSLATIONS: Record<Translation, { label: string; base?: string; available: boolean; note?: string }> = {
  WEB: { label: 'World English Bible (WEB)', base: 'https://ebible.org/engwebp', available: true },
  TWI_AKUAPEM: { label: 'Akuapem Twi Bible', base: 'https://ebible.org/twi', available: true },
  NIV: { label: 'New International Version (NIV)', available: false, note: 'NIV requires a translation-specific license and authorized provider access.' },
  NKJV: { label: 'New King James Version (NKJV)', available: false, note: 'NKJV requires a translation-specific license and authorized provider access.' },
};
function htmlToText(html: string) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ').replace(/<header[\s\S]*?<\/header>/gi, ' ').replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<br\s*\/?\s*>/gi, '\n').replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const resource = params.get('resource') || 'books';
  const translation = (params.get('edition') || 'WEB').toUpperCase() as Translation;
  const edition = TRANSLATIONS[translation];
  if (!edition) return NextResponse.json({ error: 'Unknown Bible translation.' }, { status: 400 });
  if (!edition.available) return NextResponse.json({ error: edition.note, licenseRequired: true, translation }, { status: 423 });
  if (resource === 'books') {
    return NextResponse.json({ data: BIBLE_BOOKS.map(book => ({ id: book.id, name: book.name, chapters: Array.from({ length: book.chapters }, (_, i) => ({ id: `${book.id}.${i+1}`, number: String(i+1) })) })), translation, label: edition.label });
  }
  if (resource === 'chapter') {
    const chapterId = params.get('chapterId') || '';
    const match = /^([A-Z0-9]{3})\.([0-9]{1,3})$/.exec(chapterId);
    if (!match) return NextResponse.json({ error: 'Choose a valid book and chapter.' }, { status: 400 });
    const [, bookId, rawChapter] = match;
    const book = BIBLE_BOOKS.find(item => item.id === bookId);
    const chapter = Number(rawChapter);
    if (!book || chapter < 1 || chapter > book.chapters) return NextResponse.json({ error: 'That chapter does not exist.' }, { status: 404 });
    try {
      const url = `${edition.base}/${bookId}${String(chapter).padStart(2, '0')}.htm`;
      const upstream = await fetch(url, { headers: { 'User-Agent': 'TheBrideOnlineRadio/1.0 BibleReader' }, signal: AbortSignal.timeout(12000), redirect: 'error', next: { revalidate: 86400 } });
      if (!upstream.ok) return NextResponse.json({ error: `The ${edition.label} chapter could not be retrieved.` }, { status: 502 });
      const text = htmlToText(await upstream.text());
      if (text.length < 100 || !/\b1\s+/.test(text)) return NextResponse.json({ error: 'The Bible provider returned incomplete chapter content.' }, { status: 502 });
      const copyright = translation === 'TWI_AKUAPEM'
        ? 'Biblica® Wonhia ɛho kwamma nhoma Akuapem Twi Nkwa Asɛm™. Copyright © 1996, 2020 Biblica, Inc. Licensed under CC BY-SA 4.0. Original source: https://ebible.org/twi/.'
        : 'World English Bible Updated (WEBP). Public domain. Source: https://ebible.org/engwebp/.';
      return NextResponse.json({ data: { reference: `${book.name} ${chapter}`, content: text, copyright }, translation }, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } });
    } catch { return NextResponse.json({ error: 'Could not reach the Bible text provider.' }, { status: 502 }); }
  }
  if (resource === 'search') {
    if (translation === 'TWI_AKUAPEM') return NextResponse.json({ error: 'Twi keyword search is not available in this integration yet. Browse by book and chapter instead.' }, { status: 501 });
    const key = process.env.API_BIBLE_API_KEY;
    if (!key) return NextResponse.json({ error: 'WEB keyword search requires API_BIBLE_API_KEY.' }, { status: 503 });
    const query = (params.get('query') || '').trim();
    if (query.length < 2 || query.length > 100) return NextResponse.json({ error: 'Search must be between 2 and 100 characters.' }, { status: 400 });
    try {
      const bibleId = process.env.API_BIBLE_ID || DEFAULT_BIBLE_ID;
      const upstream = await fetch(`https://rest.api.bible/v1/bibles/${bibleId}/search?query=${encodeURIComponent(query)}&limit=25&sort=relevance`, { headers: { 'api-key': key, 'Content-Type': 'application/json' }, next: { revalidate: 3600 } });
      const payload = await upstream.json();
      if (!upstream.ok) return NextResponse.json({ error: 'The Bible provider could not complete the search.' }, { status: 502 });
      return NextResponse.json(payload);
    } catch { return NextResponse.json({ error: 'Could not reach the Bible search provider.' }, { status: 502 }); }
  }
  return NextResponse.json({ error: 'Unsupported Bible resource.' }, { status: 400 });
}