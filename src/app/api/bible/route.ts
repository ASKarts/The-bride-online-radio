import { NextRequest, NextResponse } from 'next/server';
import { BIBLE_BOOKS, DEFAULT_BIBLE_ID } from '@/lib/bible-books';

export const runtime = 'nodejs';
export const revalidate = 3600;

type Translation = 'WEB' | 'KJV' | 'TWI_AKUAPEM' | 'NIV' | 'NKJV';
const TRANSLATIONS: Record<Translation, { label: string; available: boolean; note?: string }> = {
  WEB: { label: 'World English Bible (WEB)', available: true },
  KJV: { label: 'King James Version (KJV)', available: true },
  TWI_AKUAPEM: { label: 'Akuapem Twi Bible', available: false, note: 'This edition is not connected to the configured API.Bible edition yet.' },
  NIV: { label: 'New International Version (NIV)', available: false, note: 'NIV requires a translation-specific licence and authorized provider access.' },
  NKJV: { label: 'New King James Version (NKJV)', available: false, note: 'NKJV requires a translation-specific licence and authorized provider access.' },
};

function apiHeaders(key: string) {
  return { 'api-key': key, Accept: 'application/json' };
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const resource = params.get('resource') || 'books';
  const translation = (params.get('edition') || 'WEB').toUpperCase() as Translation;
  const edition = TRANSLATIONS[translation];
  if (!edition) return NextResponse.json({ error: 'Unknown Bible translation.' }, { status: 400 });
  if (!edition.available) return NextResponse.json({ error: edition.note, licenseRequired: true, translation }, { status: 423 });

  if (resource === 'books') {
    return NextResponse.json({
      data: BIBLE_BOOKS.map(book => ({
        id: book.id,
        name: book.name,
        chapters: Array.from({ length: book.chapters }, (_, i) => ({ id: book.id + '.' + (i + 1), number: String(i + 1) })),
      })),
      translation,
      label: edition.label,
    }, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } });
  }

  const country = request.headers.get('x-vercel-ip-country') || '';
  const restrictedKJVCountries = new Set(['GB','IM','JE','GG','AI','BM','IO','VG','KY','FK','GI','MS','PN','SH','GS','TC']);
  if (translation === 'KJV' && restrictedKJVCountries.has(country)) {
    return NextResponse.json({ error: 'The King James Version is not available in this territory under the current provider terms.' }, { status: 451 });
  }
  const publicTranslation = translation === 'KJV' ? 'kjv' : 'web';

  if (resource === 'chapter') {
    const chapterId = (params.get('chapterId') || '').trim();
    const match = /^([A-Z0-9]{3})\.([0-9]{1,3})$/.exec(chapterId);
    if (!match) return NextResponse.json({ error: 'Choose a valid book and chapter.' }, { status: 400 });
    const book = BIBLE_BOOKS.find(item => item.id === match[1]);
    const chapterNumber = Number(match[2]);
    if (!book || chapterNumber < 1 || chapterNumber > book.chapters) {
      return NextResponse.json({ error: 'That chapter does not exist.' }, { status: 404 });
    }
    try {
      const url = new URL('https://bible-api.com/data/' + publicTranslation + '/' + encodeURIComponent(match[1]) + '/' + chapterNumber);
      const upstream = await fetch(url, { signal: AbortSignal.timeout(12000), next: { revalidate: 86400 } });
      const payload = await upstream.json();
      if (!upstream.ok || !Array.isArray(payload?.verses) || payload.verses.length === 0) {
        return NextResponse.json({ error: 'The Scripture provider could not return this chapter. Please retry shortly.' }, { status: upstream.status === 404 ? 404 : 502 });
      }
      const content = payload.verses.map((verse: { verse?: number; text?: string }) => {
        const number = Number.isFinite(verse.verse) ? verse.verse : '';
        return String(number) + ' ' + String(verse.text || '').replace(/\s+/g, ' ').trim();
      }).join('\n');
      return NextResponse.json({
        data: {
          reference: payload.reference || book.name + ' ' + chapterNumber,
          content,
          copyright: (payload.translation_name || edition.label) + ' · ' + (payload.translation_note || 'Text served by bible-api.com.'),
          verseCount: payload.verses.length,
        },
        translation,
      }, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } });
    } catch {
      return NextResponse.json({ error: 'Could not reach the Scripture provider. Please try again.' }, { status: 502 });
    }
  }

  if (resource === 'search') {
    const query = (params.get('query') || '').trim();
    if (query.length < 2 || query.length > 100) return NextResponse.json({ error: 'Search must be between 2 and 100 characters.' }, { status: 400 });
    const key = process.env.API_BIBLE_API_KEY;
    const bibleId = translation === 'KJV' ? (process.env.API_BIBLE_KJV_ID || 'de4e12af7f28f599-01') : (process.env.API_BIBLE_ID || DEFAULT_BIBLE_ID);
    if (!key) {
      try {
        const url = new URL('https://bible-api.com/' + encodeURIComponent(query));
        url.searchParams.set('translation', publicTranslation);
        const upstream = await fetch(url, { signal: AbortSignal.timeout(12000), next: { revalidate: 3600 } });
        const payload = await upstream.json();
        if (!upstream.ok || !Array.isArray(payload?.verses)) {
          return NextResponse.json({ error: 'Reference lookup is available without a key. Full-text phrase search needs an API.Bible key.' }, { status: 422 });
        }
        return NextResponse.json({ data: { verses: payload.verses.map((verse: { book_name?: string; chapter?: number; verse?: number; text?: string }) => ({
          id: [verse.book_name, verse.chapter, verse.verse].filter(Boolean).join(' '),
          reference: [verse.book_name, verse.chapter].filter(Boolean).join(' ') + ':' + String(verse.verse || ''),
          text: verse.text || '',
        })) } }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } });
      } catch {
        return NextResponse.json({ error: 'Could not reach the Scripture provider. Please try again.' }, { status: 502 });
      }
    }
    try {
      const url = new URL('https://rest.api.bible/v1/bibles/' + encodeURIComponent(bibleId) + '/search');
      url.searchParams.set('query', query);
      url.searchParams.set('limit', '25');
      url.searchParams.set('sort', 'relevance');
      const upstream = await fetch(url, { headers: apiHeaders(key), signal: AbortSignal.timeout(12000), next: { revalidate: 3600 } });
      const payload = await upstream.json();
      if (!upstream.ok) return NextResponse.json({ error: 'API.Bible could not complete the search.' }, { status: 502 });
      return NextResponse.json(payload, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } });
    } catch {
      return NextResponse.json({ error: 'Could not reach API.Bible. Please try again.' }, { status: 502 });
    }
  }

  return NextResponse.json({ error: 'Unsupported Bible resource.' }, { status: 400 });
}
