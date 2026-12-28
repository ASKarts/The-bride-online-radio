'use client';

import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from 'react';
import { Pause, Play, Radio, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';

type RadioStatus = 'loading' | 'idle' | 'connecting' | 'playing' | 'buffering' | 'offline' | 'failed';
type RadioContextValue = {
  streamUrl: string;
  displayName: string;
  isLive: boolean;
  status: RadioStatus;
  message: string;
  playing: boolean;
  volume: number;
  muted: boolean;
  durationLeft: number | null;
  play: () => Promise<void>;
  pause: () => void;
  retry: () => Promise<void>;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  setSleepTimer: (minutes: number | null) => void;
  share: () => Promise<void>;
};

const RadioContext = createContext<RadioContextValue | null>(null);

export function useRadio() {
  const value = useContext(RadioContext);
  if (!value) throw new Error('useRadio must be used inside RadioProvider');
  return value;
}

export function RadioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryCount = useRef(0);
  const wasLive = useRef(false);
  const wantsPlayback = useRef(false);
  const sleepTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [streamUrl, setStreamUrl] = useState('');
  const [displayName, setDisplayName] = useState('In His Presence');
  const [isLive, setIsLive] = useState(false);
  const [status, setStatus] = useState<RadioStatus>('loading');
  const [volume, setVolumeState] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [durationLeft, setDurationLeft] = useState<number | null>(null);

  const playing = status === 'playing';
  const message = ({
    loading: 'Loading broadcast settings…',
    idle: 'Ready when you are. Press play to listen.',
    connecting: 'Connecting to the radio stream…',
    playing: 'You are listening to In His Presence.',
    buffering: 'The stream is buffering. Please wait…',
    offline: isLive ? 'The stream is unavailable. Check your connection or try again.' : 'The station is currently off air. Please check back later.',
    failed: 'We could not connect to the live stream. Tap Retry to try again.',
  } satisfies Record<RadioStatus, string>)[status];

  const clearRetry = useCallback(() => {
    if (retryTimer.current) clearTimeout(retryTimer.current);
    retryTimer.current = null;
  }, []);

  useEffect(() => {
    let active = true;
    let refreshTimer: ReturnType<typeof setInterval> | null = null;

    const refreshBroadcast = async () => {
      try {
        const response = await fetch('/api/broadcast', { cache: 'no-store' });
        if (!response.ok) throw new Error('Broadcast settings unavailable');
        const data: { streamUrl?: string; displayName?: string; isLive?: boolean } = await response.json();
        if (!active) return;
        const nextStreamUrl = typeof data.streamUrl === 'string' ? data.streamUrl : '';
        setStreamUrl(nextStreamUrl);
        setDisplayName(typeof data.displayName === 'string' ? data.displayName : 'In His Presence');
        const nextIsLive = Boolean(data.isLive && nextStreamUrl);
        setIsLive(nextIsLive);
        if (!nextIsLive) {
          wasLive.current = false;
          wantsPlayback.current = false;
          clearRetry();
          const audio = audioRef.current;
          audio?.pause();
          audio?.removeAttribute('src');
          audio?.load();
          setStatus('offline');
          return;
        }
        if (!wasLive.current) setStatus('idle');
        wasLive.current = true;
      } catch {
        if (active) {
          wantsPlayback.current = false;
          clearRetry();
          const audio = audioRef.current;
          audio?.pause();
          audio?.removeAttribute('src');
          audio?.load();
          wasLive.current = false;
          setIsLive(false);
          setStatus('offline');
        }
      }
    };

    void refreshBroadcast();
    refreshTimer = setInterval(() => { void refreshBroadcast(); }, 15_000);
    const refreshOnFocus = () => { if (document.visibilityState === 'visible') void refreshBroadcast(); };
    window.addEventListener('focus', refreshOnFocus);
    document.addEventListener('visibilitychange', refreshOnFocus);

    return () => {
      active = false;
      if (refreshTimer) clearInterval(refreshTimer);
      window.removeEventListener('focus', refreshOnFocus);
      document.removeEventListener('visibilitychange', refreshOnFocus);
      clearRetry();
      if (sleepTimer.current) clearTimeout(sleepTimer.current);
      audioRef.current?.pause();
    };
  }, [clearRetry]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !streamUrl || !isLive) {
      wantsPlayback.current = false;
      setStatus('offline');
      return;
    }
    wantsPlayback.current = true;
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('bride:pause-sermon'));
    clearRetry();
    retryCount.current = 0;
    setStatus('connecting');
    try {
      if (audio.src !== streamUrl) audio.src = streamUrl;
      await audio.play();
    } catch {
      setStatus('failed');
    }
  }, [streamUrl, isLive, clearRetry]);

  const pause = useCallback(() => {
    wantsPlayback.current = false;
    clearRetry();
    audioRef.current?.pause();
    setStatus('idle');
  }, [clearRetry]);

  const retry = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !streamUrl || !isLive) {
      wantsPlayback.current = false;
      setStatus('offline');
      return;
    }
    wantsPlayback.current = true;
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('bride:pause-sermon'));
    clearRetry();
    if (status === 'failed') retryCount.current = 0;
    setStatus('connecting');
    try {
      audio.src = streamUrl;
      audio.load();
      await audio.play();
    } catch {
      setStatus('failed');
    }
  }, [streamUrl, isLive, clearRetry, status]);

  const setVolume = useCallback((value: number) => {
    const next = Math.min(1, Math.max(0, value));
    setVolumeState(next);
    if (next > 0) setMuted(false);
  }, []);

  const toggleMute = useCallback(() => setMuted((current) => !current), []);

  const setSleepTimer = useCallback((minutes: number | null) => {
    if (sleepTimer.current) clearTimeout(sleepTimer.current);
    sleepTimer.current = null;
    setDurationLeft(minutes === null ? null : Math.max(1, minutes) * 60);
    if (minutes !== null) {
      sleepTimer.current = setTimeout(() => {
        wantsPlayback.current = false;
        audioRef.current?.pause();
        setStatus('idle');
        setDurationLeft(null);
      }, Math.max(1, minutes) * 60_000);
    }
  }, []);

  useEffect(() => {
    if (durationLeft === null) return;
    const tick = setInterval(() => setDurationLeft((value) => value === null || value <= 1 ? null : value - 1), 1000);
    return () => clearInterval(tick);
  }, [durationLeft !== null]);

  const share = useCallback(async () => {
    const shareData = { title: 'The Bride Online Radio', text: 'Listen to In His Presence — The Bride Online Radio.', url: window.location.origin };
    if (navigator.share) await navigator.share(shareData);
    else if (navigator.clipboard) await navigator.clipboard.writeText(shareData.url);
  }, []);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: 'In His Presence',
      artist: 'The Bride Online Radio',
      album: 'Live Christian Radio',
    });
    navigator.mediaSession.setActionHandler('play', () => { void play(); });
    navigator.mediaSession.setActionHandler('pause', pause);
    navigator.mediaSession.setActionHandler('stop', pause);
    navigator.mediaSession.setActionHandler('seekbackward', () => { const audio = document.querySelector('audio'); if (audio) audio.currentTime = Math.max(0, audio.currentTime - 15); });
    navigator.mediaSession.setActionHandler('seekforward', () => { const audio = document.querySelector('audio'); if (audio && Number.isFinite(audio.duration)) audio.currentTime = Math.min(audio.duration, audio.currentTime + 15); });
    return () => {
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
      navigator.mediaSession.setActionHandler('stop', null);
      navigator.mediaSession.setActionHandler('seekbackward', null);
      navigator.mediaSession.setActionHandler('seekforward', null);
    };
  }, [play, pause]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
  }, [playing]);

  const handleError = useCallback(() => {
    if (!isLive || !wantsPlayback.current) { setStatus('offline'); return; }
    if (retryCount.current < 3) {
      retryCount.current += 1;
      const delay = Math.min(8000, 1500 * (2 ** (retryCount.current - 1)));
      setStatus('buffering');
      retryTimer.current = setTimeout(() => { void retry(); }, delay);
    } else {
      setStatus('failed');
    }
  }, [retry, isLive]);

  useEffect(() => {
    const saved = Number(localStorage.getItem('bride-radio-volume'));
    if (Number.isFinite(saved) && saved >= 0 && saved <= 1) setVolumeState(saved);
  }, []);
  useEffect(() => { localStorage.setItem('bride-radio-volume', String(volume)); }, [volume]);

  useEffect(() => {
    const resume = () => { if (wantsPlayback.current && (status === 'offline' || status === 'failed')) void retry(); };
    window.addEventListener('online', resume);
    return () => window.removeEventListener('online', resume);
  }, [retry, status]);

  const value = useMemo(() => ({
    streamUrl, displayName, isLive, status, message, playing, volume, muted, durationLeft,
    play, pause, retry, setVolume, toggleMute, setSleepTimer, share,
  }), [streamUrl, displayName, isLive, status, message, playing, volume, muted, durationLeft, play, pause, retry, setVolume, toggleMute, setSleepTimer, share]);

  return (
    <RadioContext.Provider value={value}>
      <audio
        ref={audioRef}
        preload="none"
        playsInline
        onPlaying={() => { retryCount.current = 0; clearRetry(); setStatus('playing'); }}
        onPause={() => setStatus((current) => current === 'offline' || current === 'failed' ? current : 'idle')}
        onWaiting={() => setStatus('buffering')}
        onStalled={() => setStatus('buffering')}
        onError={handleError}
      />
      {children}
    </RadioContext.Provider>
  );
}
