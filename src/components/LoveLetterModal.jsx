import React, { useEffect, useMemo, useState } from 'react';
import { Heart, Sparkles, X } from 'lucide-react';
import { CONFIG } from '../config/siteConfig.js';

export default function LoveLetterModal({
  isOpen,
  onClose,
  onCelebrate,
  isStoryMode = false,
  onReplay,
  onFreeRoam,
}) {
  const { loveLetter, coupleNames, yearLabel } = CONFIG;

  const fullText = useMemo(() => (loveLetter.message || '').trim(), [loveLetter.message]);
  const [typedCount, setTypedCount] = useState(0);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Smooth typewriter reveal
  useEffect(() => {
    if (!isOpen) {
      setTypedCount(0);
      return undefined;
    }

    setTypedCount(0);
    const interval = setInterval(() => {
      setTypedCount((count) => {
        if (count >= fullText.length) {
          clearInterval(interval);
          return fullText.length;
        }
        return count + 2;
      });
    }, 28);

    return () => clearInterval(interval);
  }, [isOpen, fullText]);

  if (!isOpen) return null;

  const isComplete = typedCount >= fullText.length;
  const visibleText = fullText.slice(0, typedCount);
  const paragraphs = visibleText.split(/\n\s*\n/);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090616]/75 p-3 backdrop-blur-md animate-fade-in sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="love-letter-title"
    >
      <div
        className="relative flex max-h-[86dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-rose-300/25 bg-[#1b122e]/85 text-white shadow-[0_28px_90px_rgba(6,3,18,0.72)] backdrop-blur-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle romantic top glow accent */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-rose-500/20 blur-3xl" />

        {/* Header */}
        <div className="relative flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3.5 sm:px-8 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-pink-600 text-white shadow-lg shadow-rose-500/30">
              <Heart className="h-4 w-4 fill-current" />
            </div>
            <div>
              {loveLetter.date && (
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-rose-200/75">
                  {loveLetter.date}
                </p>
              )}
              <h2
                id="love-letter-title"
                className="font-display text-lg font-semibold text-white sm:text-xl"
              >
                {loveLetter.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close love letter"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Typewriter Letter Body */}
        <div
          className="custom-scroll relative flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-7"
          onClick={() => {
            if (!isComplete) setTypedCount(fullText.length);
          }}
        >
          {loveLetter.greeting && (
            <p className="font-display text-lg italic text-rose-200 sm:text-xl">
              {loveLetter.greeting}
            </p>
          )}

          <div className="mt-3.5 space-y-3.5 text-sm leading-relaxed text-white/90 sm:mt-4 sm:space-y-4 sm:text-[15px]">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx}>
                {paragraph}
                {!isComplete && idx === paragraphs.length - 1 && (
                  <span
                    className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-rose-300 animate-pulse"
                    aria-hidden="true"
                  />
                )}
              </p>
            ))}
          </div>

          {/* Reveal closing & signature once typewriter completes */}
          {isComplete && (
            <div className="mt-8 border-t border-white/10 pt-5 animate-fade-in">
              {loveLetter.closing && (
                <p className="text-sm text-rose-100/75">{loveLetter.closing}</p>
              )}
              {loveLetter.signature && (
                <p className="mt-1 font-display text-2xl font-semibold italic text-rose-300">
                  {loveLetter.signature}
                </p>
              )}
              {loveLetter.postscript && (
                <p className="mt-4 rounded-2xl border border-rose-300/20 bg-rose-500/10 px-4 py-3 text-xs italic leading-relaxed text-rose-100/80">
                  {loveLetter.postscript}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="relative flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 bg-black/20 px-4 py-3 sm:px-8 sm:py-4">
          <span className="text-xs text-white/55">
            {coupleNames} · {yearLabel}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {!isComplete && (
              <button
                type="button"
                onClick={() => setTypedCount(fullText.length)}
                className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-white/85 transition hover:bg-white/20"
              >
                Reveal All
              </button>
            )}
            {isStoryMode && onReplay && (
              <button
                type="button"
                onClick={onReplay}
                className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-white/85 transition hover:bg-white/20"
              >
                Replay Story
              </button>
            )}
            {isStoryMode && onFreeRoam && (
              <button
                type="button"
                onClick={onFreeRoam}
                className="rounded-full border border-rose-300/35 bg-rose-500/20 px-3.5 py-2 text-xs font-semibold text-rose-100 transition hover:bg-rose-500/35"
              >
                Free Roam
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onCelebrate) onCelebrate();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110 active:scale-[0.98]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Light Fireworks
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
