import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { CONFIG } from '../config/siteConfig.js';

// Gentle dreamy music-box chords (Fmaj7 -> Dm7 -> Bbmaj7 -> C6)
// Used automatically if `CONFIG.songUrl` is missing or not uploaded yet.
const CHORD_SEQUENCE = [
  [261.63, 329.63, 392.0, 493.88],
  [293.66, 349.23, 440.0, 523.25],
  [233.08, 293.66, 349.23, 440.0],
  [261.63, 329.63, 392.0, 440.0],
];

export default function MusicPlayer({
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute,
  onFallbackChange,
  compact = false,
}) {
  const url = CONFIG.songUrl?.trim() || '';
  const meta = CONFIG.songMeta || {};
  const title = meta.title || 'Our Song';
  const fallbackTitle = meta.fallbackTitle || 'Ambient Melody';

  const [useFallback, setUseFallback] = useState(!url);
  const audioRef = useRef(null);
  const synthRef = useRef({ ctx: null, masterGain: null, timer: null, step: 0 });

  useEffect(() => {
    if (onFallbackChange) onFallbackChange(useFallback);
  }, [useFallback, onFallbackChange]);

  const stopAmbientSynth = () => {
    const s = synthRef.current;
    if (s.timer) {
      clearInterval(s.timer);
      s.timer = null;
    }
    if (s.ctx) {
      s.ctx.close().catch(() => {});
      s.ctx = null;
      s.masterGain = null;
    }
  };

  const startAmbientSynth = () => {
    stopAmbientSynth();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(isMuted ? 0 : 0.12, ctx.currentTime);
    masterGain.connect(ctx.destination);

    const playChord = () => {
      if (!ctx || ctx.state === 'closed') return;
      const chord = CHORD_SEQUENCE[synthRef.current.step % CHORD_SEQUENCE.length];
      synthRef.current.step += 1;

      chord.forEach((freq, idx) => {
        const now = ctx.currentTime + idx * 0.22;
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();

        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.exponentialRampToValueAtTime(0.28 / (idx + 1), now + 0.08);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

        osc.connect(noteGain);
        noteGain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 3.5);
      });
    };

    playChord();
    const timer = setInterval(playChord, 3800);
    synthRef.current = { ctx, masterGain, timer, step: synthRef.current.step };
  };

  // Sync mute state to whichever backend is active
  useEffect(() => {
    if (!useFallback && audioRef.current) {
      audioRef.current.muted = isMuted;
    }
    if (synthRef.current.masterGain && synthRef.current.ctx) {
      synthRef.current.masterGain.gain.setTargetAtTime(
        isMuted ? 0 : 0.12,
        synthRef.current.ctx.currentTime,
        0.08
      );
    }
  }, [isMuted, useFallback]);

  // Sync play/pause state driven by App.jsx
  useEffect(() => {
    let cancelled = false;

    const syncPlayback = async () => {
      if (!isPlaying) {
        if (audioRef.current) audioRef.current.pause();
        stopAmbientSynth();
        return;
      }

      if (!useFallback && url && audioRef.current) {
        try {
          audioRef.current.volume = 0.55;
          audioRef.current.muted = isMuted;
          await audioRef.current.play();
        } catch {
          if (!cancelled) {
            setUseFallback(true);
            startAmbientSynth();
          }
        }
      } else {
        startAmbientSynth();
      }
    };

    syncPlayback();
    return () => {
      cancelled = true;
    };
  }, [isPlaying, useFallback, url]);

  useEffect(() => {
    return () => {
      stopAmbientSynth();
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const handleAudioError = () => {
    // Clean fallback if /assets/our-song.mp3 isn't uploaded yet
    setUseFallback(true);
  };

  return (
    <div className="flex items-center gap-1.5">
      {url && !useFallback && (
        <audio
          ref={audioRef}
          src={url}
          loop
          preload="none"
          onError={handleAudioError}
        />
      )}

      <div
        className="glass-panel flex h-8 items-center gap-1 rounded-full px-1.5 text-white/95 sm:h-9 sm:gap-2 sm:px-2.5"
        title={useFallback ? `${fallbackTitle} (upload ${url} to replace)` : title}
      >
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-400/25 text-rose-100 transition hover:bg-rose-400/45 sm:h-7 sm:w-7"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5 translate-x-[1px]" />
          )}
        </button>

        {!compact && (
          <div className="hidden items-center gap-1.5 pr-1 sm:flex">
            {isPlaying ? (
              <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                <span className="w-[2px] rounded-full bg-rose-300 animate-eq-1" />
                <span className="w-[2px] rounded-full bg-amber-200 animate-eq-2" />
                <span className="w-[2px] rounded-full bg-pink-300 animate-eq-3" />
              </span>
            ) : (
              <Music className="h-3 w-3 text-rose-200/80" />
            )}
            <span className="max-w-[96px] truncate text-xs font-medium text-white/90">
              {useFallback ? fallbackTitle : title}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          title={isMuted ? 'Unmute music' : 'Mute music'}
          className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-rose-300" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
