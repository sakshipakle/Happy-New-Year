import React, { useEffect, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import { CONFIG } from '../config/siteConfig.js';

const FALLBACK_GRADIENTS = [
  'from-[#2e1f47] via-[#8b4162] to-[#f48c72]',
  'from-[#4f3267] via-[#b4535a] to-[#fb923c]',
  'from-[#172554] via-[#3730a3] to-[#8b5cf6]',
  'from-[#3b1d4a] via-[#9d174d] to-[#ec4899]',
  'from-[#0f172a] via-[#2e2954] to-[#5b4b8a]',
  'from-[#1e1b4b] via-[#7e22ce] to-[#be185d]',
];

export default function GalleryModal({
  isOpen,
  onClose,
  isStoryMode = false,
  onContinue,
}) {
  const photos = CONFIG.galleryPhotos || [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState('carousel'); // 'carousel' | 'grid'
  const [brokenIds, setBrokenIds] = useState({});

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && photos.length > 0) {
        setActiveIndex((idx) => (idx + 1) % photos.length);
      } else if (e.key === 'ArrowLeft' && photos.length > 0) {
        setActiveIndex((idx) => (idx - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, photos.length, onClose]);

  if (!isOpen || photos.length === 0) return null;

  const getOffset = (idx) => {
    let diff = idx - activeIndex;
    const half = photos.length / 2;
    if (diff > half) diff -= photos.length;
    if (diff < -half) diff += photos.length;
    return diff;
  };

  const activePhoto = photos[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070513]/80 p-2.5 backdrop-blur-lg animate-fade-in sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-modal-title"
    >
      <div
        className="relative flex max-h-[88dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#17112b]/90 text-white shadow-[0_32px_100px_rgba(4,2,14,0.8)] backdrop-blur-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-3 sm:px-7 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-300/30 to-rose-400/30 text-amber-200 ring-1 ring-amber-200/25">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="gallery-modal-title"
                className="font-display text-lg font-semibold text-white sm:text-2xl"
              >
                {CONFIG.galleryTitle || 'The Love Gallery'}
              </h2>
              <p className="text-[11px] text-white/55 sm:text-xs">
                {CONFIG.coupleNames} · {activeIndex + 1} / {photos.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'carousel' ? 'grid' : 'carousel'))}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              {viewMode === 'carousel' ? 'Grid View' : '3D Stage'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close gallery"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        {viewMode === 'carousel' ? (
          /* 3D Perspective Stage Carousel */
          <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-3 py-4 sm:px-8 sm:py-6">
            <div
              className="relative flex h-[220px] w-full shrink-0 items-center justify-center overflow-hidden sm:h-[360px]"
              style={{ perspective: '1200px' }}
            >
              {photos.map((photo, idx) => {
                const offset = getOffset(idx);
                const absOff = Math.abs(offset);
                const isVisible = absOff <= 2;
                if (!isVisible) return null;

                const translateX = offset * (absOff === 1 ? 58 : 88);
                const rotateY = offset * -24;
                const scale = offset === 0 ? 1 : absOff === 1 ? 0.78 : 0.62;
                const opacity = offset === 0 ? 1 : absOff === 1 ? 0.62 : 0.25;
                const zIndex = 20 - absOff;

                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    style={{
                      transform: `translateX(${translateX}%) rotateY(${rotateY}deg) scale(${scale})`,
                      opacity,
                      zIndex,
                    }}
                    className={`group absolute aspect-[4/3] w-[72%] max-w-[440px] overflow-hidden rounded-2xl border bg-[#110c22] shadow-2xl transition-all duration-500 ease-out sm:w-[62%] sm:rounded-3xl ${
                      offset === 0
                        ? 'border-rose-300/45 shadow-[0_24px_70px_rgba(244,114,182,0.28)]'
                        : 'border-white/15 hover:opacity-90'
                    }`}
                  >
                    {brokenIds[photo.id] ? (
                      <div
                        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br text-white ${
                          FALLBACK_GRADIENTS[idx % FALLBACK_GRADIENTS.length]
                        }`}
                      >
                        <Heart className="h-9 w-9 fill-white/80 text-white" />
                        <span className="font-display text-base">{photo.title}</span>
                      </div>
                    ) : (
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        onError={() =>
                          setBrokenIds((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                    <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium tracking-widest text-white/95 backdrop-blur">
                      0{idx + 1}
                    </span>
                  </button>
                );
              })}

              {/* Prev / Next arrows */}
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((idx) => (idx - 1 + photos.length) % photos.length)
                    }
                    aria-label="Previous memory"
                    className="absolute left-0.5 z-30 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur transition hover:bg-rose-500/45 sm:left-3 sm:h-10 sm:w-10"
                  >
                    <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((idx) => (idx + 1) % photos.length)}
                    aria-label="Next memory"
                    className="absolute right-0.5 z-30 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur transition hover:bg-rose-500/45 sm:right-3 sm:h-10 sm:w-10"
                  >
                    <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Active Caption */}
            <div className="mt-4 max-w-xl px-1 text-center sm:mt-5">
              <h3 className="font-display text-xl font-semibold text-white sm:text-2xl">
                {activePhoto.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-white/75 sm:mt-1.5 sm:text-sm">
                {activePhoto.caption}
              </p>

              {/* Dot indicators */}
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5 sm:mt-4 sm:gap-2">
                {photos.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View memory ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === activeIndex
                        ? 'w-7 bg-gradient-to-r from-rose-400 to-amber-300'
                        : 'w-2 bg-white/30 hover:bg-white/55'
                    }`}
                  />
                ))}
              </div>

              {isStoryMode && onContinue && (
                <div className="mt-5 flex justify-center">
                  <button
                    type="button"
                    onClick={onContinue}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:scale-[1.03] hover:brightness-110 active:scale-[0.98]"
                  >
                    Continue Journey
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Clean 3D-hover Grid View */
          <div className="custom-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-7">
            <div
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
              style={{ perspective: '1000px' }}
            >
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setViewMode('carousel');
                  }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-2.5 text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-rose-300/40 hover:bg-white/10 hover:shadow-[0_18px_40px_rgba(244,114,182,0.2)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#110c22]">
                    {brokenIds[photo.id] ? (
                      <div
                        className={`flex h-full w-full items-center justify-center bg-gradient-to-br text-white ${
                          FALLBACK_GRADIENTS[idx % FALLBACK_GRADIENTS.length]
                        }`}
                      >
                        <Heart className="h-7 w-7 fill-white/80 text-white" />
                      </div>
                    ) : (
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        loading="lazy"
                        onError={() =>
                          setBrokenIds((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] text-white/95 backdrop-blur">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="px-1.5 pb-1 pt-3">
                    <h3 className="font-display text-base font-semibold text-white">
                      {photo.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/65">
                      {photo.caption}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
