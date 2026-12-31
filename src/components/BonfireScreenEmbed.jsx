import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { CONFIG } from '../config/siteConfig.js';

/**
 * YouTube iframe overlay:
 * - When `fixed` is true (Bonfire): stays completely locked at top-right
 *   (top: 88px, right: 24px, width: 340px, height: 192px, responsive on mobile)
 *   with zero per-frame movement.
 * - When `fixed` is false (Dance stage): follows its 3D screen via `updateRect`.
 */
const BonfireScreenEmbed = forwardRef(function BonfireScreenEmbed(
  { isOpen, onClose, videoId, title, fixed = false },
  ref
) {
  const boxRef = useRef(null);
  const frameRef = useRef(null);

  const fallback = CONFIG.bonfireSong || {};
  const resolvedId = videoId || fallback.youtubeId || 'rOUuGvJkBrQ';
  const resolvedTitle = title || fallback.title || 'Tum Ho Toh - Saiyaara';
  const embedSrc = `https://www.youtube-nocookie.com/embed/${resolvedId}?autoplay=1&rel=0&playsinline=1`;
  const watchUrl = `https://www.youtube.com/watch?v=${resolvedId}`;

  useImperativeHandle(ref, () => ({
    updateRect(rect) {
      if (fixed) return;
      const el = boxRef.current;
      const frame = frameRef.current;
      if (!el || !frame) return;
      if (!rect || !rect.visible) {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        frame.style.pointerEvents = 'none';
        return;
      }
      el.style.left = `${rect.left}px`;
      el.style.top = `${rect.top}px`;
      el.style.width = `${rect.width}px`;
      el.style.height = `${rect.height}px`;
      el.style.visibility = 'visible';
      el.style.opacity = '1';
      frame.style.pointerEvents = 'auto';
    },
  }));

  if (!isOpen) return null;

  const containerStyle = fixed
    ? {
        position: 'fixed',
        top: '88px',
        right: '24px',
        width: 'min(340px, calc(100vw - 32px))',
        height: '192px',
        zIndex: 40,
      }
    : {
        position: 'fixed',
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        opacity: 0,
        pointerEvents: 'none',
        zIndex: 12,
      };

  return (
    <div
      ref={boxRef}
      style={containerStyle}
      className={`group overflow-hidden rounded-2xl border border-rose-200/35 bg-[#09070e] shadow-[0_18px_48px_rgba(6,3,18,0.72)] ${
        fixed ? 'animate-fade-in' : 'transition-opacity duration-150'
      }`}
    >
      <iframe
        ref={frameRef}
        src={embedSrc}
        title={resolvedTitle}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        style={{ pointerEvents: fixed ? 'auto' : 'none' }}
        className="h-full w-full border-0"
      />

      {/* Compact top-right YouTube & Close controls inside container corner */}
      <div className="pointer-events-auto absolute right-2 top-2 flex items-center gap-1 opacity-90 transition-opacity duration-200 hover:opacity-100">
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Open on YouTube"
          className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white/95 backdrop-blur transition hover:bg-rose-500/85"
        >
          <ExternalLink className="h-2.5 w-2.5" />
          <span className="hidden sm:inline">YouTube</span>
        </a>
        <button
          type="button"
          onClick={onClose}
          title="Close Video"
          aria-label="Close video"
          className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white/95 backdrop-blur transition hover:bg-rose-500/85"
        >
          <X className="h-2.5 w-2.5" />
          <span className="hidden sm:inline">Close</span>
        </button>
      </div>
    </div>
  );
});

export default BonfireScreenEmbed;
