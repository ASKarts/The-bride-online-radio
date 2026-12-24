'use client';
import { useEffect, useRef, useState } from 'react';
import { AudioLines, BookOpen, CalendarDays, ChevronRight, Headphones, Home, Library, Menu, Mic2, Pause, Play, Radio, ShieldCheck, Sparkles, Waves, X } from 'lucide-react';
import BibleReader from '@/components/BibleReader';

type Broadcast = { streamUrl: string; displayName: string; isLive: boolean };
const nav = [
  { label: 'Home', icon: Home }, { label: 'Live radio', icon: Headphones }, { label: 'Bible', icon: BookOpen },
  { label: 'Sermons', icon: Mic2 }, { label: 'Library', icon: Library }, { label: 'Events', icon: CalendarDays },
];
const photo = {
  home: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2000&q=85',
  live: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1800&q=85',
  sermons: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1800&q=85',
  library: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1800&q=85',
  events: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1800&q=85',
};

export default function HomePage() {
  const [active, setActive] = useState('Home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [broadcast, setBroadcast] = useState<Broadcast>({ streamUrl: '', displayName: 'Radio stream not configured', isLive: false });
  const [playing, setPlaying] = useState(false);
  const [chec¶»§q«^