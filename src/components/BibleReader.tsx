'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { BookOpen, Bookmark, ChevronLeft, ChevronRight, Search, Type } from 'lucide-react';
import { BIBLE_BOOKS } from '@/lib/bible-books';

type ChapterMeta = { id: string; number?: string; reference?: string };
type BookMeta = { id: string; name: string; chapters?: ChapterMeta[] };
type VerseContent = { content?: string; reference?: string; copyright?: string; verseCount?: number };
type SearchItem = { id?: string; reference?: string; text?: string };
type Edition = 'WEB' | 'KJV' | 'TWI_AKUAPEM' | 'NIV' | 'NKJV';
const EDITIONS: { id: Edition; label: string; language: string; note: string }[] = [
  { id: 'WEB', label: 'World English Bible (WEB)', language: 'English', note: 'Public domain' },
  { id: 'KJV', label: 'King James Version (KJV)', language: 'English', note: 'API.Bible edition; territorial usage restrictions may apply.' },
  { id: 'TWI_AKUAPEM', label: 'Akuapem Twi Bible', language: 'Twi', note: 'CC BY-SA 4.0; attribution required' },
  { id: 'NIV', label: 'New International Version (NIV)', language: 'English', note: 'Unavailable — publisher licence required' },
  { id: 'NKJV', label: 'New King James Version (NKJV)', language: 'English', note: 'Unavailable — publisher licence required' },
];

function plainText(html: string) {
  return html
    .replace(/<\/(p|div|h[1-6]|li)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}

export default function BibleReader() {
  const [books, setBooks] = useState<BookMeta[]>(BIBLE_BOOKS.map(b => ({ id: b.id, name: b.name })));
  const [edition, setEdition] = useState<Edition>('WEB');
  const [selectedBook, setSelectedBook] = useState('GEN');
  const [selectedChapter, setSelectedChapter] = useState('GEN.1');
  const [chapterData, setChapterData] = useState<VerseContent | null>(null);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupRequired, setSetupRequired] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string,string>>({});
  const [noteDraft, setNoteDraft] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [tab, setTab] = useState<'books'|'search'>('books');

  const oldBooks = useMemo(() => books.filter(book => BIBLE_BOOKS.find(b => b.id === book.id)?.testament === 'Old Testament'), [books]);
  const newBooks = useMemo(() => books.filter(book => BIBLE_BOOKS.find(b => b.id === book.id)?.testament === 'New Testament'), [books]);
  const currentBook = books.find(book => book.id === selectedBook);
  const chapters = currentBook?.chapters || [];

  useEffect(() => {
    try {
      setBookmarks(JSON.parse(localStorage.getItem('bride-bible-bookmarks') || '[]'));
      setHistory(JSON.parse(localStorage.getItem('bride-bible-history') || '[]'));
      setHighlights(JSON.parse(localStorage.getItem('bride-bible-highlights') || '[]'));
      setNotes(JSON.parse(localStorage.getItem('bride-bible-notes') || '{}'));
    } catch { /* Ignore invalid local browser storage and start with an empty shelf. */ }
    setStorageReady(true);
    fetch('/api/bible/library', { cache: 'no-store' }).then(async response => {
      if (!response.ok) return null;
      return response.json();
    }).then(payload => {
      if (!payload) return;
      setBookmarks((payload.bookmarks || []).filter((row: {translation:string}) => row.translation === edition).map((row: {verse_ref:string}) => row.verse_ref));
      setHighlights((payload.highlights || []).filter((row: {translation:string}) => row.translation === edition).map((row: {verse_ref:string}) => row.verse_ref));
      setNotes((payload.notes || []).reduce((acc: Record<string,string>, row: {translation:string;verse_ref:string;note_text:string}) => {
        acc[row.translation + ':' + row.verse_ref] = row.note_text; return acc;
      }, {}));
    }).catch(() => { /* Device storage remains available when signed out or offline. */ });
  }, [edition]);

  useEffect(() => {
    if (storageReady) localStorage.setItem('bride-bible-bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks, storageReady]);

  useEffect(() => {
    if (storageReady) localStorage.setItem('bride-bible-history', JSON.stringify(history));
  }, [history, storageReady]);
  useEffect(() => { if (storageReady) localStorage.setItem('bride-bible-highlights', JSON.stringify(highlights)); }, [highlights, storageReady]);
  useEffect(() => { if (storageReady) localStorage.setItem('bride-bible-notes', JSON.stringify(notes)); }, [notes, storageReady]);
  useEffect(() => { setNoteDraft(notes[edition + ':' + selectedChapter] || ''); }, [edition, selectedChapter, notes]);

  useEffect(() => {
    if (chapterData?.content) {
      setHistory(items => [selectedChapter, ...items.filter(item => item !== selectedChapter)].slice(0, 12));
    }
  }, [chapterData, selectedChapter]);

  useEffect(() => {
    let active = true;
    fetch(`/api/bible?resource=books&edition=${edition}`)
      .then(async response => {
        const payload = await response.json();
        if (!response.ok) throw Object.assign(new Error(payload.error || 'Could not load Bible books.'), { setupRequired: payload.setupRequired });
        return payload.data as BookMeta[];
      })
      .then(data => {
        if (!active || !Array.isArray(data)) return;
        const canonical = data.filter(book => BIBLE_BOOKS.some(item => item.id === book.id));
        setBooks(canonical);
        if (canonical.length !== 66) setError(`The selected edition returned ${canonical.length} books; the expected Protestant collection has 66. Check the edition before reading.`);
        const genesis = canonical.find(book => book.id === 'GEN');
        const firstChapter = genesis?.chapters?.[0]?.id;
        if (firstChapter) loadChapter('GEN', firstChapter);
      })
      .catch((err: Error & { setupRequired?: boolean }) => {
        if (!active) return;
        setError(err.message);
        setSetupRequired(Boolean(err.setupRequired));
      });
    return () => { active = false; };
  }, [edition]);

  async function loadChapter(bookId = selectedBook, chapterId = selectedChapter) {
    setLoading(true); setError(''); setChapterData(null); setTab('books');
    try {
      const response = await fetch(`/api/bible?resource=chapter&edition=${edition}&chapterId=${encodeURIComponent(chapterId)}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not load this chapter.');
      setChapterData(payload.data as VerseContent);
      try {
        const cacheKey = 'bride-bible-cache-' + edition;
        const cached = JSON.parse(localStorage.getItem(cacheKey) || '{}') as Record<string,VerseContent>;
        cached[chapterId] = payload.data as VerseContent;
        const recent = Object.entries(cached).slice(-15);
        localStorage.setItem(cacheKey, JSON.stringify(Object.fromEntries(recent)));
      } catch { /* Storage can be unavailable or full; online reading still works. */ }
      setSelectedBook(bookId); setSelectedChapter(chapterId);
    } catch (err) {
      try {
        const cached = JSON.parse(localStorage.getItem('bride-bible-cache-' + edition) || '{}') as Record<string,VerseContent>;
        if (!cached[chapterId]) throw err;
        setChapterData(cached[chapterId]); setSelectedBook(bookId); setSelectedChapter(chapterId);
        setError('Offline mode: showing a chapter saved on this device.');
      } catch { setError(err instanceof Error ? err.message : 'Could not load this chapter.'); }
    } finally { setLoading(false); }
  }

  async function saveLibrary(kind:'bookmark'|'note'|'highlight', verseRef:string, value?:string, remove=false) {
    try { await fetch('/api/bible/library', { method: remove ? 'DELETE' : 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({kind, verseRef, translation:edition, value}) }); } catch { /* Local browser storage remains the offline fallback. */ }
  }

  async function runSearch(event: FormEvent) {
    event.preventDefault(); if (search.trim().length < 2) return;
    setLoading(true); setError(''); setTab('search');
    try {
      const response = await fetch(`/api/bible?resource=search&edition=${edition}&query=${encodeURIComponent(search.trim())}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Search could not be completed.');
      setResults(payload.data?.verses || []);
    } catch (err) { setError(err instanceof Error ? err.message : 'Search could not be completed.'); }
    finally { setLoading(false); }
  }

  function chooseBook(id: string) {
    const book = books.find(item => item.id === id);
    const firstChapter = book?.chapters?.[0]?.id || `${id}.1`;
    setSelectedBook(id); setSelectedChapter(firstChapter); setChapterData(null);
    if (book?.chapters?.length) loadChapter(id, firstChapter);
  }

  function changeChapter(direction: -1 | 1) {
    const index = chapters.findIndex(chapter => chapter.id === selectedChapter);
    const next = chapters[index + direction];
    if (next) loadChapter(selectedBook, next.id);
  }

  const chapterText = plainText(chapterData?.content || '');
  const canRead = Boolean(chapterData?.content);

  return <section className="content-page bible-reader">
    <div className="page-kicker">SCRIPTURE · REFLECTION · GROWTH</div>
    <h1>Your daily <em>bread.</em></h1>
    <p className="page-intro">Explore the complete 66-book Protestant Bible, chapter by chapter.</p>
    <div className="scripture-feature"><span className="feature-tag">YOUR SCRIPTURE LIBRARY</span><blockquote>“Your word is a lamp to my feet, and a light for my path.”</blockquote><span className="scripture-ref">PSALM 119:105 · WORLD ENGLISH BIBLE</span><div className="bible-feature-meta"><span>39 Old Testament books</span><span>27 New Testament books</span><span>66 books total</span></div></div>

    <div className="bible-edition-picker"><label htmlFor="bible-edition">Translation</label><select id="bible-edition" value={edition} onChange={event=>{setEdition(event.target.value as Edition);setBooks(BIBLE_BOOKS.map(b=>({id:b.id,name:b.name})));setSelectedBook('GEN');setSelectedChapter('GEN.1');setChapterData(null);setResults([]);setError('');}}>{EDITIONS.map(item=><option key={item.id} value={item.id} disabled={item.id==='NIV'||item.id==='NKJV'}>{item.label} — {item.language}{item.id==='NIV'||item.id==='NKJV'?' (not licensed)':''}</option>)}</select><small>{EDITIONS.find(item=>item.id===edition)?.note}</small></div>

    <div className="bible-tools">
      <div className="tab-pills"><button className={tab==='books'?'active':''} onClick={()=>setTab('books')}>Browse books</button><button className={tab==='search'?'active':''} onClick={()=>setTab('search')}>Search Scripture</button></div>
      <form className="bible-search" onSubmit={runSearch}><Search size={16}/><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Look up a reference (e.g. John 3:16)…" aria-label="Search Scripture"/><button type="submit" disabled={loading || search.trim().length<2}>Search</button></form>
    </div>

    {error && <div className="bible-alert" role="status"><strong>{error.toLowerCase().includes('license')?'Translation access required':setupRequired?'Bible connection required':'Bible service notice'}</strong><p>{error}</p>{setupRequired&&<small>The Bible catalogue is available, but the chapter text provider could not be reached. Please retry when the service is available.</small>}</div>}
    {tab==='books' ? <>
      <div className="bible-selectors"><label>Book<select value={selectedBook} onChange={event=>chooseBook(event.target.value)}>{['Old Testament','New Testament'].map(testament=><optgroup label={testament} key={testament}>{(testament==='Old Testament'?oldBooks:newBooks).map(book=><option key={book.id} value={book.id}>{book.name}</option>)}</optgroup>)}</select></label><label>Chapter<select value={selectedChapter} onChange={event=>loadChapter(selectedBook,event.target.value)}>{(chapters.length?chapters:Array.from({length:BIBLE_BOOKS.find(book=>book.id===selectedBook)?.chapters || 1},(_,i)=>({id:`${selectedBook}.${i+1}`,number:String(i+1)}))).map(chapter=><option key={chapter.id} value={chapter.id}>{chapter.number || chapter.id.split('.')[1]}</option>)}</select></label><div className="bible-font-tools"><Type size={16}/><button onClick={()=>setFontScale(value=>Math.max(.85,Number((value-.1).toFixed(2))))} aria-label="Decrease text size">A−</button><button onClick={()=>setFontScale(value=>Math.min(1.5,Number((value+.1).toFixed(2))))} aria-label="Increase text size">A+</button></div></div>
      <div className="bible-reader-panel"><div className="bible-reader-heading"><div><span className="feature-tag">{EDITIONS.find(item=>item.id===edition)?.label.toUpperCase()}</span><h2>{currentBook?.name || BIBLE_BOOKS.find(book=>book.id===selectedBook)?.name} {selectedChapter.split('.')[1]}</h2></div><button className="round-btn" onClick={()=>{const exists=bookmarks.includes(selectedChapter);setBookmarks(items=>exists?items.filter(item=>item!==selectedChapter):[...items,selectedChapter]);void saveLibrary('bookmark',selectedChapter,undefined,exists)}} aria-label="Bookmark chapter"><Bookmark size={17} fill={bookmarks.includes(selectedChapter)?'currentColor':'none'}/></button></div>
        {loading?<p className="bible-loading">Loading Scripture…</p>:canRead?<div className="bible-chapter-text" style={{fontSize:`${18*fontScale}px`}}>{chapterText.split('\n').filter(Boolean).map((line,index)=>{const key=selectedChapter+':'+index;return <p key={key} className={highlights.includes(key)?'bible-highlighted':''} onClick={()=>{const exists=highlights.includes(key);setHighlights(items=>exists?items.filter(item=>item!==key):[...items,key]);void saveLibrary('highlight',key,undefined,exists)}} title="Tap to highlight or remove highlight">{line}</p>})}<small className="bible-copyright">{chapterData?.copyright}</small></div>:<div className="bible-empty"><BookOpen size={25}/><p>Choose a book and chapter to read the Scripture text.</p><small>Chapter text is retrieved securely from the selected Scripture source.</small></div>}
        <div className="bible-chapter-nav"><button onClick={()=>changeChapter(-1)} disabled={!chapters.length || chapters.findIndex(chapter=>chapter.id===selectedChapter)<=0}><ChevronLeft size={16}/> Previous</button><span>{selectedChapter}</span><button onClick={()=>changeChapter(1)} disabled={!chapters.length || chapters.findIndex(chapter=>chapter.id===selectedChapter)>=chapters.length-1}>Next <ChevronRight size={16}/></button></div>
        <div className="bible-note-editor"><label htmlFor="bible-note">Personal note · {selectedChapter}</label><textarea id="bible-note" rows={3} maxLength={3000} value={noteDraft} onChange={event=>setNoteDraft(event.target.value)} placeholder="Write a private reflection on this chapter…"/><div><button type="button" onClick={()=>{setNotes(items=>({...items,[edition+':'+selectedChapter]:noteDraft}));void saveLibrary('note',selectedChapter,noteDraft,!noteDraft.trim())}}>Save note</button><button type="button" onClick={()=>{if(navigator.clipboard)void navigator.clipboard.writeText(chapterText)}}>Copy chapter text</button><button type="button" onClick={()=>{const text=chapterText+' — '+selectedChapter+' ('+edition+')';if(navigator.share)void navigator.share({title:selectedChapter,text});else if(navigator.clipboard)void navigator.clipboard.writeText(text)}}>Share</button></div></div><div className="bible-personal-shelf"><div><b>Bookmarked chapters</b><small>{bookmarks.length ? bookmarks.join(' · ') : 'Your saved chapters will appear here.'}</small></div><div><b>Recently read</b><small>{history.length ? history.slice(0,5).join(' · ') : 'Your reading history will appear here.'}</small></div></div>
      </div>
    </> : <div className="bible-search-results">{loading?<p>Searching Scripture…</p>:results.length?results.map((item,index)=><article key={item.id||index}><b>{item.reference || item.id}</b><p>{plainText(item.text||'')}</p></article>):<p>Search for a word, phrase or Bible reference to find matching verses.</p>}</div>}
    <p className="bible-attribution">{edition==='TWI_AKUAPEM' ? <>Akuapem Twi Bible: Biblica® Wonhia ɛho kwamma nhoma Akuapem Twi Nkwa Asɛm™. Copyright © 1996, 2020 Biblica, Inc. Licensed under CC BY-SA 4.0. <a href="https://ebible.org/find/show.php?id=twi" target="_blank" rel="noreferrer">License and source details</a>. Redistribution must retain attribution and the same license.</> : edition==='NIV' ? <>New International Version®. Copyrighted translation. Not enabled until the required license and provider access are configured.</> : edition==='NKJV' ? <>New King James Version®. Copyrighted translation. Not enabled until the required license and provider access are configured.</>  : edition==='KJV' ? <>King James Version (KJV), public-domain text served through bible-api.com. <a href="https://bible-api.com/" target="_blank" rel="noreferrer">Provider information and terms</a>.</> : <>World English Bible Updated (WEBP), Protestant 66-book edition. Public domain. <a href="https://www.ebible.org/engwebp/copyright.htm" target="_blank" rel="noreferrer">Text and usage information</a>.</>}</p>
  </section>;
}