import BibleReader from '@/components/BibleReader';
import Link from 'next/link';
import {ArrowLeft} from 'lucide-react';
export default function BiblePage(){return <main className="br-inner-page br-bible-page"><div className="br-page-heading"><Link href="/" className="br-back-link"><ArrowLeft size={16}/> Home</Link><p className="br-eyebrow br-eyebrow-dark">SCRIPTURE · STUDY · REFLECTION</p><h1>Your daily <em>bread.</em></h1><p>A focused reading space with book navigation, search and saved passages.</p></div><BibleReader/></main>}
