import { NextRequest, NextResponse } from 'next/server';
import { BIBLE_BOOKS } from '@/lib/bible-books';
export const runtime='nodejs';
export const dynamic='force-dynamic';

function htmlToText(html:string){
  return html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ')
    .replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/(p|div|h[1-6]|li|tr)>/gi,'\n').replace(/<[^>]+>/g,' ')
    .replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'")
    .replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&#(\d+);/g,(_,n:string)=>String.fromCodePoint(Number(n)))
    .replace(/[ \t]+/g,' ').replace(/\n[ \t]+/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}

export async function GET(request:NextRequest){
  const params=request.nextUrl.searchParams;
  const bookId=params.get('book')||'';
  const chapterNumber=Number(params.get('chapter'));
  const book=BIBLE_BOOKS.find(item=>item.id===bookId);
  if(!book||!Number.isInteger(chapterNumber)||chapterNumber<1||chapterNumber>book.chapters)
    return NextResponse.json({error:'Choose a valid Bible book and chapter.'},{status:400});
  const apiKey=process.env.API_BIBLE_API_KEY;
  const bibleId=process.env.API_BIBLE_ID;
  if(!apiKey||!bibleId)return NextResponse.json({error:'No licensed Bible edition is connected. The administrator must choose a translation, accept its licence and configure API_BIBLE_API_KEY and API_BIBLE_ID.'},{status:503});
  try{
    const chapterId=bookId+'¶»§q«^