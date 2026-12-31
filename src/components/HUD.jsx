import React, { useRef, useState } from 'react';
import {
  Anchor,
  Armchair,
  Camera,
  Check,
  ChevronRight,
  Compass,
  Footprints,
  Heart,
  Mail,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { CONFIG } from '../config/siteConfig.js';
import MusicPlayer from './MusicPlayer.jsx';

export const STORY_STEPS = [
  { id: 'boat', label: 'Boat' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'bonfire', label: 'Bonfire' },
  { id: 'dance', label: 'Dance' },
  { id: 'wheel', label: 'Giant Wheel' },
  { id: 'letter', label: 'Letter' },
];

const ZONE_ICONS = {
  cruise: Anchor,
  gallery: Camera,
  bonfire: Music,
  letter: Mail,
  dancefloor: Sparkles,
  ferriswheel: Sparkles,
  heart: Heart,
};

const ACTION_BUTTON_GRADIENTS = {
  cruise: 'from-cyan-400 via-sky-500 to-indigo-500 shadow-cyan-500/30',
  gallery: 'from-amber-400 via-rose-400 to-pink-500 shadow-rose-500/30',
  bonfire: 'from-orange-400 via-amber-400 to-rose-500 shadow-amber-500/30',
  letter: 'from-rose-400 via-pink-500 to-fuchsia-500 shadow-rose-500/35',
  dancefloor: 'from-pink-500 via-fuchsia-500 to-violet-500 shadow-pink-500/30',
  ferriswheel: 'from-violet-400 via-purple-500 to-sky-400 shadow-violet-500/30',
  heart: 'from-pink-400 via-rose-500 to-pink-600 shadow-rose-500/35',
};

const ACTION_PILLS = [
  { id: 'hug', label: 'Hug', Icon: Heart },
  { id: 'dance', label: 'Dance', Icon: Music },
  { id: 'sit', label: 'Sit', Icon: Armchair },
  { id: 'run', label: 'Run', Icon: Footprints },
];

function TouchJoystick({ onChange }) {
  const padRef = useRef(null);
  const draggingRef = useRef(false);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const updateKnob = (clientX, clientY) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    const maxR = rect.width * 0.35;
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onChange(dx / maxR, dy / maxR);
  };

  const reset = () => {
    draggingRef.current = false;
    setKnob({ x: 0, y: 0 });
    onChange(0, 0);
  };

  return (
    <div
      ref={padRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateKnob(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateKnob(e.clientX, e.clientY);
      }}
      onPointerUp={reset}
      onPointerCancel={reset}
      aria-label="Touch movement joystick"
      className="pointer-events-auto glass-panel relative flex h-[72px] w-[72px] shrink-0 touch-none items-center justify-center rounded-full border border-white/20 sm:h-20 sm:w-20"
    >
      <div className="pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-white/15" />
      <div
        className="h-8 w-8 rounded-full bg-gradient-to-br from-rose-300 via-pink-300 to-amber-200 shadow-lg shadow-rose-500/30 transition-transform duration-75"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}

export default function HUD({
  mode,
  storyStage,
  storyStageReady,
  storyPaused,
  nearbyZoneId,
  selectedZoneId,
  hoveredZoneId,
  activeRide,
  boatPhase,
  canGetOffBoat,
  isInGalleryRoom,
  galleryAutoSpin,
  galleryRingSlowMo,
  showBonfirePrompt,
  showDancePrompt,
  coupleAction,
  isPlaying,
  isMuted,
  countdownLabel,
  isNewYearReached,
  toastMessage,
  onTriggerMidnightPreview,
  onAllowBonfireVideo,
  onDismissBonfirePrompt,
  onAllowDanceVideo,
  onDismissDancePrompt,
  onSelectZone,
  onDismissZone,
  onZoneAction,
  onExitRide,
  onGetOffBoat,
  onReturnFromGallery,
  onToggleGalleryAutoSpin,
  onToggleGallerySlowMo,
  onOpenGalleryModal,
  onCoupleAction,
  onJoystickMove,
  onTogglePlay,
  onToggleMute,
  onAudioFallbackChange,
  onResetCamera,
  onTogglePauseStory,
  onNextStoryStep,
  onJumpToStoryStep,
  onReplayStory,
  onToggleMode,
}) {
  const { coupleNames, zones } = CONFIG;
  const isStory = mode === 'story';
  const currentStepIdx = STORY_STEPS.findIndex((s) => s.id === storyStage);
  const isLastStep = currentStepIdx === STORY_STEPS.length - 1;

  const activeZoneId = selectedZoneId || nearbyZoneId;
  const activeZone = zones.find((z) => z.id === activeZoneId) || null;
  const hoveredZone =
    !isStory && !activeZone && hoveredZoneId
      ? zones.find((z) => z.id === hoveredZoneId) || null
      : null;

  const ActiveIcon = activeZone ? ZONE_ICONS[activeZone.id] || Sparkles : Sparkles;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between safe-hud-padding sm:p-4">
      {/* Top Bar + Story Progress + Cruise Sailing Banner */}
      <div className="flex flex-col gap-1.5 sm:gap-2">
        <header className="flex items-center justify-between gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onResetCamera}
            title="Reset 3rd-person camera"
            className="pointer-events-auto glass-panel flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1.5 text-left transition hover:border-rose-300/35 sm:gap-2 sm:px-3.5 sm:py-2"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-amber-300 text-[#23142c] shadow-sm sm:h-7 sm:w-7">
              <Heart className="h-3 w-3 fill-current sm:h-3.5 sm:w-3.5" />
            </span>
            <span className="font-display text-[11px] font-semibold tracking-wide text-white/95 sm:hidden">
              S &amp; P
            </span>
            <span className="hidden font-display text-base font-semibold tracking-wide text-white/95 sm:inline">
              {coupleNames}
            </span>
          </button>

          <div className="pointer-events-auto flex min-w-0 items-center gap-1 sm:gap-2">
            {/* Live Midnight Countdown (tap to preview giant fireworks finale!) */}
            <button
              type="button"
              onClick={onTriggerMidnightPreview}
              title={
                isNewYearReached
                  ? 'HAPPY NEW YEAR Prathamesh ♥ (tap to replay finale)'
                  : 'Countdown to 2027 (tap to preview finale)'
              }
              className="glass-panel inline-flex h-8 shrink-0 items-center gap-1 rounded-full border-amber-300/30 px-2 text-[10px] font-semibold tabular-nums text-amber-100 transition hover:bg-amber-300/20 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-[11px]"
            >
              <Sparkles className="h-3 w-3 text-amber-300 sm:h-3.5 sm:w-3.5" />
              <span>{isNewYearReached ? '2027 ♥' : countdownLabel}</span>
            </button>

            <MusicPlayer
              isPlaying={isPlaying}
              isMuted={isMuted}
              onTogglePlay={onTogglePlay}
              onToggleMute={onToggleMute}
              onFallbackChange={onAudioFallbackChange}
            />

            <button
              type="button"
              onClick={onToggleMode}
              className={`glass-panel inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2 text-[11px] font-semibold transition sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs ${
                !isStory
                  ? 'border-amber-300/45 bg-amber-400/25 text-amber-100'
                  : 'text-white/85 hover:bg-white/15 hover:text-white'
              }`}
              title={isStory ? 'Switch to Free Roam' : 'Return to Guided Story'}
              aria-label={isStory ? 'Switch to Free Roam' : 'Return to Guided Story'}
            >
              <Compass className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isStory ? 'Free Roam' : 'Story'}</span>
            </button>
          </div>
        </header>

        {/* MIDNIGHT CRUISE / Sailing back to the dock... top banner */}
        {(activeRide === 'cruise' ||
          boatPhase === 'sailing_to_island' ||
          boatPhase === 'docked' ||
          boatPhase === 'stepping_off') && (
          <div className="pointer-events-auto mx-auto animate-fade-in">
            <button
              type="button"
              onClick={() => {
                if (canGetOffBoat || activeRide === 'cruise') onGetOffBoat();
              }}
              className="glass-panel flex flex-col items-center rounded-2xl border border-cyan-300/35 bg-[#122645]/85 px-5 py-2 text-center shadow-lg transition hover:bg-cyan-500/25"
            >
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-300">
                <Anchor className="h-3 w-3" />
                MIDNIGHT CRUISE
                {activeRide === 'cruise' && boatPhase !== 'stepping_off' && (
                  <X className="ml-1 h-3 w-3 text-white/60" />
                )}
              </span>
              <span className="text-xs font-medium text-white/95">
                {boatPhase === 'stepping_off'
                  ? 'Stepping onto the pier...'
                  : boatPhase === 'docked'
                    ? 'Docked at the Welcome Pier'
                    : 'Sailing back to the dock...'}
              </span>
            </button>
          </div>
        )}

        {/* Compact Story Progress Bar */}
        {isStory && activeRide !== 'cruise' && (
          <div className="pointer-events-auto no-scrollbar mx-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-[#120d26]/70 px-2 py-1 backdrop-blur-md">
            {STORY_STEPS.map((step, idx) => {
              const isDone = idx < currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              return (
                <React.Fragment key={step.id}>
                  <button
                    type="button"
                    onClick={() => onJumpToStoryStep(step.id)}
                    className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium transition sm:px-2.5 sm:text-[11px] ${
                      isCurrent
                        ? 'bg-gradient-to-r from-rose-400 to-amber-300 text-[#23142c] shadow-sm'
                        : isDone
                          ? 'bg-rose-400/20 text-rose-100 hover:bg-rose-400/30'
                          : 'text-white/55 hover:bg-white/10 hover:text-white/90'
                    }`}
                  >
                    {isDone && <Check className="h-2.5 w-2.5" />}
                    <span>{step.label}</span>
                  </button>
                  {idx < STORY_STEPS.length - 1 && (
                    <ChevronRight className="h-2.5 w-2.5 shrink-0 text-white/25" aria-hidden="true" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>

      {/* Subtle Toast Notification */}
      {toastMessage && activeRide !== 'cruise' && (
        <div className="pointer-events-none mx-auto mt-1 animate-fade-in">
          <div className="glass-panel inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-rose-100">
            <Sparkles className="h-3.5 w-3.5 text-amber-200" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Bottom Area: Center Contextual Popup + Bottom-Left Joystick + Bottom-Right Persistent Pills */}
      <div className="mt-auto flex flex-col gap-2.5">
        {/* Centered dynamic contextual buttons */}
        <div className="flex flex-col items-center gap-2">
          {hoveredZone && !activeRide && !isInGalleryRoom && (
            <div className="pointer-events-none glass-panel hidden animate-fade-in rounded-full px-3.5 py-1 text-[11px] font-medium text-white/90 sm:block">
              {hoveredZone.title}
            </div>
          )}

          {/* Explicit permission gate ONLY for Bonfire YouTube video autoplay */}
          {showBonfirePrompt && (
            <div
              role="dialog"
              aria-modal="false"
              className="pointer-events-auto glass-panel w-full max-w-sm rounded-3xl border border-orange-300/35 bg-[#1b122c]/90 p-4 text-center text-white shadow-[0_20px_60px_rgba(6,3,18,0.7)] backdrop-blur-xl animate-slide-up sm:p-5"
            >
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-rose-500 text-white shadow-md">
                <Music className="h-4 w-4" />
              </div>
              <h3 className="mt-2.5 font-display text-base font-semibold leading-snug text-white sm:text-lg">
                Sit by Bonfire &amp; play &lsquo;Tum Ho Toh&rsquo; from Saiyaara?
              </h3>
              <div className="mt-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onDismissBonfirePrompt}
                  className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white/85 transition hover:bg-white/20"
                >
                  Not Now
                </button>
                <button
                  type="button"
                  onClick={onAllowBonfireVideo}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-400 via-rose-500 to-pink-500 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:scale-[1.03] hover:brightness-110 active:scale-[0.98]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Allow / Play Video
                </button>
              </div>
            </div>
          )}

          {/* Explicit permission gate for Dance Floor YouTube video autoplay */}
          {showDancePrompt && (
            <div
              role="dialog"
              aria-modal="false"
              className="pointer-events-auto glass-panel w-full max-w-sm rounded-3xl border border-pink-300/35 bg-[#1b122c]/90 p-4 text-center text-white shadow-[0_20px_60px_rgba(6,3,18,0.7)] backdrop-blur-xl animate-slide-up sm:p-5"
            >
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500 text-white shadow-md">
                <Sparkles className="h-4 w-4" />
              </div>
              <h3 className="mt-2.5 font-display text-base font-semibold leading-snug text-white sm:text-lg">
                Dance together on the floor with &lsquo;Tum Ho Toh&rsquo; couple dance?
              </h3>
              <div className="mt-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onDismissDancePrompt}
                  className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white/85 transition hover:bg-white/20"
                >
                  Not Now
                </button>
                <button
                  type="button"
                  onClick={onAllowDanceVideo}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-500 via-fuchsia-500 to-amber-400 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-pink-500/30 transition hover:scale-[1.03] hover:brightness-110 active:scale-[0.98]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Allow / Play Dance
                </button>
              </div>
            </div>
          )}

          {/* Inside 360° Love Gallery Dome House controls */}
          {isInGalleryRoom && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 animate-slide-up">
              <button
                type="button"
                onClick={onToggleGalleryAutoSpin}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                  galleryAutoSpin
                    ? 'border-amber-300/60 bg-amber-400/30 text-amber-100 shadow-lg'
                    : 'glass-panel border-white/20 text-white/90 hover:bg-white/20'
                }`}
              >
                {galleryAutoSpin ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {galleryAutoSpin ? 'Pause 360°' : 'Resume 360°'}
              </button>
              <button
                type="button"
                onClick={onOpenGalleryModal}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:brightness-110"
              >
                <Camera className="h-3.5 w-3.5" />
                View Full Gallery
              </button>
              <button
                type="button"
                onClick={onReturnFromGallery}
                className="glass-panel inline-flex items-center gap-1.5 rounded-full border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Return to island
              </button>
            </div>
          )}

          {/* Prominent Get Off Boat button when docked at jetty */}
          {canGetOffBoat && (
            <button
              type="button"
              onClick={onGetOffBoat}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-cyan-200/40 bg-gradient-to-r from-cyan-400 via-sky-500 to-rose-400 px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_40px_rgba(56,189,248,0.38)] backdrop-blur-md transition hover:scale-[1.03] hover:brightness-110 active:scale-[0.98] animate-slide-up"
            >
              <Anchor className="h-4 w-4" />
              Get Off Boat
            </button>
          )}

          {/* Ride Exit Button (Sky Swing / Ferris Wheel) */}
          {activeRide === 'ferriswheel' && (
            <button
              type="button"
              onClick={onExitRide}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/25 bg-gradient-to-r from-violet-500/90 to-rose-500/90 px-6 py-2.5 text-sm font-semibold text-white shadow-xl backdrop-blur-md transition hover:scale-[1.03] active:scale-[0.98] animate-slide-up"
            >
              <X className="h-4 w-4" />
              Exit Swing
            </button>
          )}

          {/* Contextual zone prompt button in Free Roam */}
          {!isStory && !activeRide && !isInGalleryRoom && activeZone && (
            <div className="pointer-events-auto flex items-center gap-2 animate-slide-up">
              <button
                type="button"
                onClick={() => onZoneAction(activeZone)}
                className={`inline-flex items-center gap-2 rounded-full border border-white/25 bg-gradient-to-r px-5 py-2.5 text-sm font-semibold text-white shadow-xl backdrop-blur-md transition hover:scale-[1.03] hover:brightness-110 active:scale-[0.98] ${
                  ACTION_BUTTON_GRADIENTS[activeZone.id] || ACTION_BUTTON_GRADIENTS.letter
                }`}
              >
                <ActiveIcon className="h-4 w-4" />
                <span>{activeZone.actionLabel}</span>
              </button>
              {selectedZoneId && (
                <button
                  type="button"
                  onClick={onDismissZone}
                  aria-label="Dismiss"
                  className="glass-panel flex h-10 w-10 items-center justify-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {/* Story Step controls */}
          {isStory && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={onTogglePauseStory}
                className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white/90 transition hover:bg-white/15"
              >
                {storyPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                <span>{storyPaused ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={onNextStoryStep}
                className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 px-4 py-1.5 text-[11px] font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:brightness-110"
              >
                <span>
                  {isLastStep
                    ? 'Free Roam'
                    : storyStageReady
                      ? 'Continue Journey'
                      : 'Next Step'}
                </span>
                <ChevronRight className="h-3 w-3" />
              </button>

              <button
                type="button"
                onClick={onReplayStory}
                aria-label="Replay story"
                className="glass-panel inline-flex items-center justify-center rounded-full p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
                title="Replay Story"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom row: Touch Joystick (left) + Persistent Quick-Action Pills (bottom-right!) */}
        <div className="flex w-full items-end justify-between gap-2">
          <div className="flex flex-col items-start gap-2">
            {!isStory && !activeRide && !isInGalleryRoom && (
              <div className="md:hidden">
                <TouchJoystick onChange={onJoystickMove} />
              </div>
            )}
          </div>

          {/* Persistent Quick-Action Pills (bottom-right, always accessible!) */}
          <div className="flex flex-col items-end gap-1.5">
            <div
              role="group"
              aria-label="Quick actions"
              className="pointer-events-auto glass-panel flex items-center gap-0.5 rounded-full p-1 sm:gap-1"
            >
              {ACTION_PILLS.map(({ id, label, Icon }) => {
                const isActive = coupleAction === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onCoupleAction(isActive ? 'idle' : id)}
                    aria-label={label}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-[10px] font-semibold transition sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-xs ${
                      isActive
                        ? 'bg-gradient-to-r from-rose-400 to-amber-300 text-[#23142c] shadow-md shadow-rose-500/25'
                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${isActive && id === 'hug' ? 'fill-current' : ''}`} />
                    <span className="hidden min-[400px]:inline">{label}</span>
                  </button>
                );
              })}
            </div>

            {!isStory && (
              <nav
                aria-label="Quick visit zones"
                className="pointer-events-auto hidden items-center gap-1 rounded-full bg-black/25 px-2 py-1 backdrop-blur-md sm:flex"
              >
                {zones.map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => onSelectZone(zone.id)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium transition ${
                      zone.id === activeZoneId
                        ? 'bg-white/20 text-white'
                        : 'text-white/60 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {zone.shortLabel}
                  </button>
                ))}
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
