import { useEffect, useRef, useState } from 'react';
import type { SiteContent } from '../lib/types';
import { MusicOff, MusicOn } from './Icons';

/**
 * Background music with a visible toggle. Never autoplays before a user
 * gesture: with `startOnInteraction` it starts on the visitor's first tap /
 * click anywhere; otherwise only when they press the music button.
 */
export function MusicPlayer({
  music,
  url,
  rootRef,
}: {
  music: SiteContent['music'];
  url: string | undefined;
  rootRef: React.RefObject<HTMLElement | null>;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = Math.min(1, Math.max(0, music.volume));
  }, [music.volume]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.loop = music.loop;
  }, [music.loop]);

  useEffect(() => {
    if (!music.enabled || !url || !music.startOnInteraction) return;
    const root = rootRef.current;
    if (!root) return;
    const onFirst = () => {
      if (userPaused.current) return;
      audioRef.current
        ?.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    };
    root.addEventListener('pointerdown', onFirst, { once: true });
    return () => root.removeEventListener('pointerdown', onFirst);
  }, [music.enabled, music.startOnInteraction, url, rootRef]);

  useEffect(() => {
    // Pause when the component unmounts / music is disabled
    const a = audioRef.current;
    return () => a?.pause();
  }, [url, music.enabled]);

  if (!music.enabled || !url) return null;

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      userPaused.current = false;
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      userPaused.current = true;
      a.pause();
      setPlaying(false);
    }
  };

  return (
    <>
      <audio ref={audioRef} src={url} preload="auto" loop={music.loop} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={toggle}
        aria-label={playing ? 'Pause music' : 'Play music'}
        className="glass-card absolute right-4 bottom-4 z-50 grid h-12 w-12 place-items-center rounded-full text-primary transition hover:scale-105"
      >
        {playing ? <MusicOn size={20} className="heartbeat" /> : <MusicOff size={20} />}
      </button>
    </>
  );
}
