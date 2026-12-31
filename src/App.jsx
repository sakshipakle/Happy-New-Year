import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { CONFIG } from './config/siteConfig.js';
import { IslandScene } from './scene/IslandScene.js';
import HUD, { STORY_STEPS } from './components/HUD.jsx';
import LoveLetterModal from './components/LoveLetterModal.jsx';
import GalleryModal from './components/GalleryModal.jsx';
import BonfireScreenEmbed from './components/BonfireScreenEmbed.jsx';

export default function App() {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const screenEmbedRef = useRef(null);
  const toastTimerRef = useRef(null);
  const audioFallbackRef = useRef(false);

  const [hasStarted, setHasStarted] = useState(false);
  const [mode, setMode] = useState('story'); // 'story' | 'freeroam'
  const [storyStage, setStoryStage] = useState('boat');
  const [storyStageReady, setStoryStageReady] = useState(false);
  const [storyPaused, setStoryPaused] = useState(false);

  const [nearbyZoneId, setNearbyZoneId] = useState(null);
  const [selectedZoneId, setSelectedZoneId] = useState(null);
  const [hoveredZoneId, setHoveredZoneId] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const [boatPhase, setBoatPhase] = useState('on_island');
  const [canGetOffBoat, setCanGetOffBoat] = useState(false);
  const [isInGalleryRoom, setIsInGalleryRoom] = useState(false);
  const [galleryAutoSpin, setGalleryAutoSpin] = useState(true);
  const [galleryRingSlowMo, setGalleryRingSlowMo] = useState(true);
  const [coupleAction, setCoupleAction] = useState('idle');

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showBonfirePrompt, setShowBonfirePrompt] = useState(false);
  const [bonfireMusicActive, setBonfireMusicActive] = useState(false);
  const [currentActivity, setCurrentActivity] = useState(null);
  const [showDancePrompt, setShowDancePrompt] = useState(false);
  const [isDanceVideoOpen, setIsDanceVideoOpen] = useState(false);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [countdownLabel, setCountdownLabel] = useState('--:--:--');
  const [isNewYearReached, setIsNewYearReached] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const celebratedMidnightRef = useRef(false);
  const [toastMessage, setToastMessage] = useState('');
  const [webglError, setWebglError] = useState(false);

  const showToast = useCallback((msg, duration = 3000) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), duration);
  }, []);

  const closeBonfireVideo = useCallback(() => {
    setBonfireMusicActive(false);
    setShowBonfirePrompt(false);
    setCurrentActivity((prev) => (prev === 'bonfire' ? null : prev));
    sceneRef.current?.setBonfireMusicActive(false);
  }, []);

  const closeDanceVideo = useCallback(() => {
    setIsDanceVideoOpen(false);
  }, []);

  const goToStoryStage = useCallback(
    (stageId) => {
      setMode('story');
      setStoryStage(stageId);
      setStoryStageReady(false);
      setStoryPaused(false);
      setIsGalleryOpen(false);
      setIsLetterOpen(false);
      setShowBonfirePrompt(false);
      setShowDancePrompt(false);
      if (stageId !== 'bonfire') closeBonfireVideo();
      if (stageId !== 'dance') closeDanceVideo();
      setSelectedZoneId(null);

      if (stageId !== 'gallery' && sceneRef.current?.inGalleryView) {
        setIsInGalleryRoom(false);
        setGalleryAutoSpin(false);
        sceneRef.current.exitGalleryView();
      }

      if (sceneRef.current) {
        sceneRef.current.startStoryStage(stageId);
      }

      const messages = {
        boat: 'Sailing toward our island jetty...',
        gallery: 'Walking to the 360° Gallery Dome',
        bonfire: 'Heading to the Bonfire & Music Spot',
        dance: 'Walking to the Neon Dance Floor',
        wheel: 'Heading to the Giant Wheel',
        letter: 'Walking to the Love Letter Pedestal',
      };
      if (messages[stageId]) showToast(messages[stageId], 2400);
    },
    [showToast]
  );

  // Direct execution on waypoint completion — no permission popup!
  const handleStageComplete = useCallback(
    (completedStage) => {
      setStoryStageReady(true);

      if (completedStage === 'boat') {
        goToStoryStage('gallery');
      } else if (completedStage === 'gallery') {
        setIsInGalleryRoom(true);
        setGalleryAutoSpin(true);
        sceneRef.current?.enterGalleryView();
        showToast('Enjoy the 360° Gallery — drag anytime or Pause 360°');
      } else if (completedStage === 'bonfire') {
        setCoupleAction('sit');
        sceneRef.current?.seatAtBonfire();
        setShowBonfirePrompt(true);
        showToast('Tap "Allow / Play Video" to play our bonfire song');
      } else if (completedStage === 'dance') {
        setCoupleAction('idle');
        setShowDancePrompt(true);
        showToast('Tap "Allow / Play Dance" to start the couple routine');
      } else if (completedStage === 'wheel') {
        sceneRef.current?.rideFerrisWheel();
        showToast('Enjoy the view from the Giant Wheel!');
      } else if (completedStage === 'letter') {
        sceneRef.current?.triggerFireworks(3);
        setIsLetterOpen(true);
      }
    },
    [goToStoryStage, showToast]
  );

  const stageCompleteRef = useRef(handleStageComplete);
  useEffect(() => {
    stageCompleteRef.current = handleStageComplete;
  }, [handleStageComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    try {
      const scene = new IslandScene(canvas, {
        onNearbyZone: (zoneId) => setNearbyZoneId(zoneId),
        onSelectZone: (zoneId) => {
          if (scene.mode === 'freeroam') {
            setSelectedZoneId(zoneId);
            scene.focusZone(zoneId);
          }
        },
        onHoverZone: (zoneId) => setHoveredZoneId(zoneId),
        onRideChange: (ride) => setActiveRide(ride),
        onBoatStateChange: ({ boatPhase: nextPhase, canGetOffBoat: nextCan }) => {
          setBoatPhase(nextPhase);
          setCanGetOffBoat(nextCan);
        },
        onBonfireScreenRect: (rect) => {
          screenEmbedRef.current?.updateRect(rect);
        },
        onGalleryAutoSpinChange: (val) => {
          setGalleryAutoSpin(val);
        },
        onBonfireLeave: () => {
          setBonfireMusicActive(false);
          setShowBonfirePrompt(false);
          setCurrentActivity((prev) => (prev === 'bonfire' ? null : prev));
        },
        onStoryStageComplete: (stageId) => stageCompleteRef.current(stageId),
      });
      sceneRef.current = scene;

      return () => {
        scene.dispose();
        sceneRef.current = null;
      };
    } catch (err) {
      console.error('Failed to initialize 3D island scene:', err);
      setWebglError(true);
      return undefined;
    }
  }, []);

  useEffect(() => {
    if (sceneRef.current) sceneRef.current.setStoryPaused(storyPaused);
  }, [storyPaused]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Live Midnight Countdown with automatic 3-wave grand finale
  // Resets trigger guard whenever CONFIG.countdownTarget changes
  useEffect(() => {
    const targetStr = CONFIG.countdownTarget || '2027-01-01T00:00:00+05:30';
    const targetMs = new Date(targetStr).getTime();
    const storageKey = `ny2027_celebrated_${targetStr}`;
    celebratedMidnightRef.current = false;

    const triggerOnce = () => {
      if (celebratedMidnightRef.current) return;
      try {
        if (sessionStorage.getItem(storageKey) === '1') {
          celebratedMidnightRef.current = true;
          return;
        }
        sessionStorage.setItem(storageKey, '1');
      } catch {
        // Ignore storage restrictions in private browsing
      }
      celebratedMidnightRef.current = true;
      setShowCelebration(true);
      sceneRef.current?.triggerGrandFinale();
    };

    const updateTimer = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setIsNewYearReached(true);
        setCountdownLabel('00:00:00');
        triggerOnce();
        return;
      }
      setIsNewYearReached(false);
      const totalSec = Math.floor(diff / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      const pad = (n) => String(n).padStart(2, '0');
      setCountdownLabel(`${pad(hrs)}:${pad(mins)}:${pad(secs)}`);
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleTriggerMidnightPreview = useCallback(() => {
    setShowCelebration(true);
    sceneRef.current?.triggerGrandFinale();
  }, []);

  const handleStartJourney = () => {
    setHasStarted(true);
    setIsPlaying(true);
    goToStoryStage('boat');
  };

  const handleReplayStory = useCallback(() => {
    setIsLetterOpen(false);
    setIsGalleryOpen(false);
    goToStoryStage('boat');
  }, [goToStoryStage]);

  const handleSwitchToFreeRoam = useCallback(() => {
    setMode('freeroam');
    setStoryPaused(false);
    setStoryStageReady(false);
    setIsInGalleryRoom(false);
    setGalleryAutoSpin(false);
    setIsGalleryOpen(false);
    setIsLetterOpen(false);
    setShowBonfirePrompt(false);
    setShowDancePrompt(false);
    closeBonfireVideo();
    closeDanceVideo();
    if (sceneRef.current) {
      if (sceneRef.current.inGalleryView) sceneRef.current.exitGalleryView();
      sceneRef.current.setMode('freeroam');
    }
    showToast('Free Roam — drag to orbit, WASD or joystick to walk');
  }, [showToast, closeBonfireVideo, closeDanceVideo]);

  const handleToggleMode = useCallback(() => {
    if (mode === 'story') handleSwitchToFreeRoam();
    else goToStoryStage('gallery');
  }, [mode, handleSwitchToFreeRoam, goToStoryStage]);

  const handleNextStoryStep = useCallback(() => {
    // Immediately unmount bonfire YouTube embed BEFORE starting the next transition
    closeBonfireVideo();
    closeDanceVideo();
    const idx = STORY_STEPS.findIndex((s) => s.id === storyStage);
    if (idx === -1 || idx >= STORY_STEPS.length - 1) {
      handleSwitchToFreeRoam();
    } else {
      goToStoryStage(STORY_STEPS[idx + 1].id);
    }
  }, [storyStage, goToStoryStage, handleSwitchToFreeRoam, closeBonfireVideo, closeDanceVideo]);

  const handleTogglePauseStory = useCallback(() => {
    setStoryPaused((p) => {
      const next = !p;
      sceneRef.current?.setStoryPaused(next);
      return next;
    });
  }, []);

  const handleSelectZone = useCallback((zoneId) => {
    setSelectedZoneId(zoneId);
    sceneRef.current?.focusZone(zoneId);
  }, []);

  const handleResetCamera = useCallback(() => {
    setSelectedZoneId(null);
    if (sceneRef.current) {
      if (sceneRef.current.activeRide) {
        sceneRef.current.exitRide();
        return;
      }
      if (sceneRef.current.inGalleryView) {
        sceneRef.current.exitGalleryView();
        setIsInGalleryRoom(false);
        setGalleryAutoSpin(false);
        return;
      }
      sceneRef.current.resetCamera();
    }
  }, []);

  const handleCoupleAction = useCallback((action) => {
    setCoupleAction(action);
    sceneRef.current?.setCoupleAction(action);
  }, []);

  const handleJoystickMove = useCallback((x, y) => {
    sceneRef.current?.setJoystickInput(x, y);
  }, []);

  const handleReturnFromGallery = useCallback(() => {
    setIsInGalleryRoom(false);
    setGalleryAutoSpin(false);
    sceneRef.current?.exitGalleryView();
  }, []);

  const handleToggleGalleryAutoSpin = useCallback(() => {
    setGalleryAutoSpin((prev) => {
      const next = !prev;
      sceneRef.current?.setGalleryAutoSpin(next);
      return next;
    });
  }, []);

  const handleToggleGallerySlowMo = useCallback(() => {
    setGalleryRingSlowMo((prev) => {
      const next = !prev;
      sceneRef.current?.setGalleryRingSlowMo(next);
      return next;
    });
  }, []);

  const handleAllowBonfireVideo = useCallback(() => {
    setShowBonfirePrompt(false);
    setCoupleAction('sit');
    sceneRef.current?.seatAtBonfire();
    // Pause background ambient track so audio never clashes with YouTube
    setIsPlaying(false);
    setCurrentActivity('bonfire');
    setBonfireMusicActive(true);
    sceneRef.current?.setBonfireMusicActive(true);
  }, []);

  const handleCloseBonfireVideo = useCallback(() => {
    closeBonfireVideo();
    // In Story Mode, closing the Bonfire smoothly walks them onto the Dance Floor!
    if (mode === 'story' && storyStage === 'bonfire') {
      goToStoryStage('dance');
    }
  }, [closeBonfireVideo, mode, storyStage, goToStoryStage]);

  const handleAllowDanceVideo = useCallback(() => {
    setShowDancePrompt(false);
    setIsPlaying(false);
    setCurrentActivity('dance');
    setCoupleAction('dance');
    sceneRef.current?.danceOnFloor();
    setIsDanceVideoOpen(false);
    showToast('Dancing together!');
  }, [showToast]);

  const handleCloseDanceVideo = closeDanceVideo;

  // Direct one-click zone actions (Bonfire asks explicit autoplay permission for YouTube!)
  const handleZoneAction = useCallback(
    (zone) => {
      switch (zone.actionType) {
        case 'cruise':
          closeBonfireVideo();
          sceneRef.current?.boardCruise();
          showToast('Sailing back to the dock...');
          break;
        case 'gallery':
          closeBonfireVideo();
          setIsInGalleryRoom(true);
          setGalleryAutoSpin(true);
          sceneRef.current?.enterGalleryView();
          showToast('Enjoy the 360° Gallery — drag anytime or Pause 360°');
          break;
        case 'music':
          setCoupleAction('sit');
          sceneRef.current?.seatAtBonfire();
          setShowBonfirePrompt(true);
          break;
        case 'letter':
          setIsLetterOpen(true);
          break;
        case 'dance':
          closeBonfireVideo();
          setCoupleAction('idle');
          setShowDancePrompt(true);
          break;
        case 'ferriswheel':
          closeBonfireVideo();
          sceneRef.current?.rideFerrisWheel();
          showToast('Enjoy the view from the Sky Swing');
          break;
        case 'hug':
          closeBonfireVideo();
          setCoupleAction('hug');
          sceneRef.current?.hugInHeart();
          showToast('Hugging inside the heart ring');
          break;
        default:
          break;
      }
    },
    [showToast, closeBonfireVideo]
  );

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#121024]">
      <canvas
        ref={canvasRef}
        className="block h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Single Bonfire YouTube iframe locked directly onto the central 3D black screen */}
      <BonfireScreenEmbed
        ref={screenEmbedRef}
        isOpen={bonfireMusicActive && currentActivity === 'bonfire'}
        videoId={CONFIG.bonfireSong?.youtubeId}
        title={CONFIG.bonfireSong?.title}
        onClose={handleCloseBonfireVideo}
      />

      {webglError && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#121024] p-6 text-center text-white">
          <div className="glass-panel max-w-md rounded-3xl p-8">
            <Heart className="mx-auto h-10 w-10 fill-rose-400 text-rose-400" />
            <h2 className="mt-4 font-display text-2xl font-semibold">
              {CONFIG.coupleNames}
            </h2>
            <p className="mt-2 text-sm text-white/75">
              Your browser could not start the 3D WebGL scene, but you can still view the
              gallery and read the New Year love letter below.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsGalleryOpen(true)}
                className="rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Enter Love Gallery
              </button>
              <button
                type="button"
                onClick={() => setIsLetterOpen(true)}
                className="rounded-full bg-rose-500 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-400"
              >
                Read the Letter
              </button>
            </div>
          </div>
        </div>
      )}

      {hasStarted && !webglError && (
        <HUD
          mode={mode}
          storyStage={storyStage}
          storyStageReady={storyStageReady}
          storyPaused={storyPaused}
          nearbyZoneId={nearbyZoneId}
          selectedZoneId={selectedZoneId}
          hoveredZoneId={hoveredZoneId}
          activeRide={activeRide}
          boatPhase={boatPhase}
          canGetOffBoat={canGetOffBoat}
          isInGalleryRoom={isInGalleryRoom}
          galleryAutoSpin={galleryAutoSpin}
          galleryRingSlowMo={galleryRingSlowMo}
          showBonfirePrompt={showBonfirePrompt}
          showDancePrompt={showDancePrompt}
          coupleAction={coupleAction}
          isPlaying={isPlaying}
          isMuted={isMuted}
          countdownLabel={countdownLabel}
          isNewYearReached={isNewYearReached}
          toastMessage={toastMessage}
          onTriggerMidnightPreview={handleTriggerMidnightPreview}
          onAllowBonfireVideo={handleAllowBonfireVideo}
          onDismissBonfirePrompt={() => {
            closeBonfireVideo();
          }}
          onAllowDanceVideo={handleAllowDanceVideo}
          onDismissDancePrompt={() => setShowDancePrompt(false)}
          onSelectZone={handleSelectZone}
          onDismissZone={() => setSelectedZoneId(null)}
          onZoneAction={handleZoneAction}
          onExitRide={() => sceneRef.current?.exitRide()}
          onGetOffBoat={() => sceneRef.current?.getOffBoat()}
          onReturnFromGallery={handleReturnFromGallery}
          onToggleGalleryAutoSpin={handleToggleGalleryAutoSpin}
          onToggleGallerySlowMo={handleToggleGallerySlowMo}
          onOpenGalleryModal={() => setIsGalleryOpen(true)}
          onCoupleAction={handleCoupleAction}
          onJoystickMove={handleJoystickMove}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onToggleMute={() => setIsMuted((m) => !m)}
          onAudioFallbackChange={(val) => {
            audioFallbackRef.current = val;
          }}
          onResetCamera={handleResetCamera}
          onTogglePauseStory={handleTogglePauseStory}
          onNextStoryStep={handleNextStoryStep}
          onJumpToStoryStep={goToStoryStage}
          onReplayStory={handleReplayStory}
          onToggleMode={handleToggleMode}
        />
      )}

      {!hasStarted && !webglError && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#090616]/40 p-4 backdrop-blur-[2px] animate-fade-in sm:p-5">
          <div className="glass-panel max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-rose-200/20 px-5 py-7 text-center text-white sm:px-9 sm:py-10 animate-slide-up">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-amber-300 text-[#23142c] shadow-lg shadow-rose-500/30 animate-pulse-soft">
              <Heart className="h-6 w-6 fill-current" />
            </div>

            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-200/90">
              {CONFIG.skyGreeting}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
              {CONFIG.welcomeText}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              {CONFIG.welcomeSubtitle}
            </p>

            <button
              type="button"
              onClick={handleStartJourney}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-500/35 transition hover:scale-[1.03] hover:brightness-110 active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" />
              Start Journey - {CONFIG.coupleNames}
            </button>

            <p className="mt-4 text-[11px] text-white/50">
              Boat · Gallery · Bonfire · Dance · Giant Wheel · Letter
            </p>
          </div>
        </div>
      )}

      <GalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        isStoryMode={mode === 'story' && storyStage === 'gallery'}
        onContinue={() => goToStoryStage('bonfire')}
      />

      <LoveLetterModal
        isOpen={isLetterOpen}
        onClose={() => setIsLetterOpen(false)}
        isStoryMode={mode === 'story' && storyStage === 'letter'}
        onReplay={handleReplayStory}
        onFreeRoam={handleSwitchToFreeRoam}
        onCelebrate={() => {
          sceneRef.current?.triggerGrandFinale();
          showToast(CONFIG.skyGreeting);
        }}
      />

      {/* Midnight Celebration Screen Overlay */}
      {showCelebration && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090616]/65 p-4 backdrop-blur-sm animate-fade-in sm:p-5"
          onClick={() => setShowCelebration(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel max-h-[86dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-amber-300/40 bg-[#1a1030]/90 px-5 py-7 text-center text-white shadow-[0_30px_100px_rgba(255,140,180,0.3)] animate-slide-up sm:px-7 sm:py-9"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-amber-300 sm:text-xs sm:tracking-[0.3em]">
              Midnight · 2026 → 2027
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-white sm:text-5xl">
              {CONFIG.skyGreeting}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Cheers to a brand new year of laughs, adventures, cozy nights, and loving each
              other a little more every single day.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  sceneRef.current?.triggerGrandFinale();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/20 px-5 py-2.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-400/35"
              >
                <Sparkles className="h-3.5 w-3.5" />
                More Fireworks
              </button>
              <button
                type="button"
                onClick={() => setShowCelebration(false)}
                className="rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:brightness-110"
              >
                Keep Exploring
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
