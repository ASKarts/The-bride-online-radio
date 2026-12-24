'use client';
import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { BIBLE_BOOKS } from '@/lib/bible-books';
type ChapterData = { content?: string; reference?: string; copyright?: string; error?: string };

export default function BibleReader() {
  const [step,setStep] = useState<'books'|'chapters'|'reader'>('books');
  const [testament,setTestament] = useState<'All'|'Old Testament'|'New Testament'>('All');
  const [query,setQuery] = useState('');
  const [bookId,setBookId] = useState('');
  const [chapter,setChapter] = useState(1);
  const [data,setData] = useState<ChapterData|null>(null);
  const [loading,setLoading] = useState(false);
  const book = BIBLE_BOOKS.find(item => item.id === bookId);
  const books = useMemo(() => BIBLE_BOOKS.filter(item => (testament==='All'||item.testament===testament) && item.name.toLowerCase().includes(query.trim().toLowerCase())),[testament,query]);

  function chooseBook(id:string){setBookId(id);setChapter(1);setData(null);setStep('chapters');}
  async function openChapter(number:number){
    if(!book)return;
    setChapter(number);setStep('reader');setLoading(true);setData(null);
    try{
      const response=await fetch('/api/bible?book='+encodeURIComponent(book.id)+'&chapter='+number,{cache:'no-store'});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||'The selected chapter could not be loaded.');
      setData¶»§q«^