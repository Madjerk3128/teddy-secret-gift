import { useCallback, useEffect, useRef, useState } from 'react';
import { FinalMessage } from './components/FinalMessage';
import { HeartGift } from './components/HeartGift';
import { LoveMeter } from './components/LoveMeter';
import { MagicalParticles } from './components/MagicalParticles';
import { MusicController } from './components/MusicController';
import { PoemReveal } from './components/PoemReveal';
import { SurpriseScreen } from './components/SurpriseScreen';
import { TeddyCharacter } from './components/TeddyCharacter';
import type { BurstParticle, SceneType, TeddyMood } from './types';
import { soundEngine } from './utils/soundEngine';

export function App() {
  const [scene, setScene] = useState<SceneType>('surprise');
  const [love, setLove] = useState(0);
  const [isPettingPulse, setIsPettingPulse] = useState(false);
  const [isDimmed, setIsDimmed] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasStartedAudio, setHasStartedAudio] = useState(false);
  const [bursts, setBursts] = useState<BurstParticle[]>([]);
  const [showMobileTeddy, setShowMobileTeddy] = useState(true);

  const burstIdRef = useRef(1);
  const petTimeoutRef = useRef<number | null>(null);

  const spawnBurst = useCallback(
    (x: number, y: number, kind: BurstParticle['kind'] = 'heart') => {
      const id = burstIdRef.current++;
      setBursts((prev) => [...prev.slice(-28), { id, x, y, kind }]);
    },
    []
  );

  const handleToggleMute = () => {
    if (!hasStartedAudio) {
      soundEngine.startMusic();
      setHasStartedAudio(true);
      setIsMuted(false);
      soundEngine.setMuted(false);
      return;
    }
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
  };

  // Scene 1 -> Scene 2
  const handleRevealSurprise = (x: number, y: number) => {
    soundEngine.startMusic();
    setHasStartedAudio(true);
    soundEngine.playMagicBurst();
    spawnBurst(x, y, 'sparkle');
    spawnBurst(x, y, 'heart');
    setScene('meet');
  };

  // Scene 2 -> Scene 3
  const handleStartPetting = () => {
    soundEngine.playTransition();
    setScene('petting');
  };

  // Petting interaction (click, tap, or drag)
  const handlePetTeddy = useCallback(
    (x: number, y: number) => {
      soundEngine.playPetSound();
      spawnBurst(x, y, 'heart');
      spawnBurst(x, y, 'sparkle');

      setIsPettingPulse(true);
      if (petTimeoutRef.current) {
        window.clearTimeout(petTimeoutRef.current);
      }
      petTimeoutRef.current = window.setTimeout(() => {
        setIsPettingPulse(false);
      }, 360);

      if (scene === 'meet') {
        setScene('petting');
      }

      setLove((prev) => {
        if (prev >= 100) return 100;
        const next = Math.min(100, prev + 8);
        if (next === 100 && prev < 100) {
          soundEngine.playHeartFull();
          spawnBurst(window.innerWidth / 2, window.innerHeight / 2, 'heart');
        }
        return next;
      });
    },
    [scene, spawnBurst]
  );

  // Scene 3 -> Scene 4
  const handleCollectHeart = (x: number, y: number) => {
    soundEngine.playMagicBurst();
    spawnBurst(x, y, 'heart');
    spawnBurst(x, y, 'sparkle');
    setScene('collect_heart');
  };

  // Scene 4 -> Scene 5
  const handleOpenLetter = (x: number, y: number) => {
    soundEngine.playTransition();
    spawnBurst(x, y, 'sparkle');
    setScene('poem');
  };

  const handleEnterFinalVerses = useCallback(() => {
    setIsDimmed(true);
    soundEngine.playTransition();
  }, []);

  const handleLoveFinaleExplosion = useCallback(() => {
    soundEngine.playHeartFull();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    for (let i = 0; i < 6; i++) {
      window.setTimeout(() => {
        spawnBurst(
          cx + (Math.random() - 0.5) * 260,
          cy + (Math.random() - 0.5) * 200,
          i % 2 === 0 ? 'heart' : 'sparkle'
        );
      }, i * 140);
    }
  }, [spawnBurst]);

  // Scene 5 -> Scene 6
  const handleCompletePoem = () => {
    soundEngine.playTransition();
    setIsDimmed(false);
    setScene('final');
  };

  // Replay from Scene 1
  const handleReplay = () => {
    soundEngine.playMagicBurst();
    setLove(0);
    setIsDimmed(false);
    setIsPettingPulse(false);
    setScene('surprise');
  };

  useEffect(() => {
    return () => {
      if (petTimeoutRef.current) window.clearTimeout(petTimeoutRef.current);
    };
  }, []);

  const getTeddyMood = (): TeddyMood => {
    if (scene === 'surprise') return 'hidden';
    if (scene === 'meet') return isPettingPulse ? 'petted' : 'entering';
    if (scene === 'petting') {
      if (love >= 100) return 'celebrating';
      return isPettingPulse ? 'petted' : 'idle';
    }
    if (scene === 'collect_heart') return 'right_idle';
    if (scene === 'poem') return isDimmed ? 'looking_at_poem' : 'right_idle';
    if (scene === 'final') return 'holding_small_heart';
    return 'idle';
  };

  const bgClass = isDimmed
    ? 'stage-bg scene-dimmed'
    : scene === 'surprise'
      ? 'stage-bg scene-surprise'
      : scene === 'poem'
        ? 'stage-bg scene-poem'
        : 'stage-bg';

  const isSplitScene = scene === 'collect_heart' || scene === 'poem';

  return (
    <div style={{ position: 'relative', minHeight: '100vh', width: '100%' }}>
      <div className={bgClass} />

      <MagicalParticles
        bursts={bursts}
        dimmed={isDimmed}
        intense={scene === 'final' || isDimmed}
      />

      <MusicController
        isMuted={isMuted}
        hasStarted={hasStartedAudio}
        onToggleMute={handleToggleMute}
      />

      {scene === 'surprise' && <SurpriseScreen onReveal={handleRevealSurprise} />}

      {/* SCENE 2 & 3: Meet & Petting */}
      {(scene === 'meet' || scene === 'petting') && (
        <main
          style={{
            position: 'relative',
            zIndex: 10,
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4.25rem 1.25rem 2rem',
            gap: '1.25rem',
          }}
        >
          {scene === 'meet' && (
            <div
              className="animate-fade-up"
              style={{ textAlign: 'center', maxWidth: '520px' }}
            >
              <h1
                className="font-display"
                style={{
                  fontSize: 'clamp(1.65rem, 4.2vw, 2.35rem)',
                  fontWeight: 700,
                }}
              >
                <span className="shimmer-title">Heyyy little one!</span> 🥹💗
              </h1>
              <p
                style={{
                  marginTop: '0.45rem',
                  fontSize: 'clamp(1.05rem, 2.6vw, 1.25rem)',
                  fontWeight: 600,
                  color: '#6b3656',
                }}
              >
                Un teddy ku konjam love kudukuriya?
              </p>
            </div>
          )}

          {scene === 'petting' && (
            <p
              className="animate-fade-up"
              style={{
                fontSize: '0.92rem',
                fontWeight: 700,
                color: '#8f3968',
                background: 'rgba(255,255,255,0.65)',
                padding: '0.42rem 1rem',
                borderRadius: '9999px',
              }}
            >
              ✨ Tap, click, or gently rub Teddy to share your love! ✨
            </p>
          )}

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1.8rem',
              width: '100%',
              maxWidth: '920px',
            }}
          >
            {/* Love Meter on the LEFT side of Teddy */}
            {scene === 'petting' && <LoveMeter love={love} />}

            {/* Center 3D Teddy */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <TeddyCharacter
                mood={getTeddyMood()}
                interactive={love < 100}
                onPet={handlePetTeddy}
              />
            </div>
          </div>

          {scene === 'meet' && (
            <button
              type="button"
              onClick={handleStartPetting}
              className="magical-btn animate-fade-up"
            >
              💕 PET YOUR TEDDY
            </button>
          )}

          {scene === 'petting' && love >= 100 && (
            <HeartGift
              mode="ready"
              onCollectHeart={handleCollectHeart}
              onOpenLetter={handleOpenLetter}
            />
          )}
        </main>
      )}

      {/* SCENE 4 & 5: Collect Heart (Left Letter) + Poem (Left) with Teddy on RIGHT */}
      {isSplitScene && (
        <main
          style={{
            position: 'relative',
            zIndex: 10,
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4.25rem 1.25rem 2rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap-reverse',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '2rem',
              width: '100%',
              maxWidth: '1120px',
            }}
          >
            {/* LEFT SIDE: Letter or Poem */}
            <div
              style={{
                flex: '1 1 440px',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              {scene === 'collect_heart' ? (
                <HeartGift
                  mode="letter"
                  onCollectHeart={handleCollectHeart}
                  onOpenLetter={handleOpenLetter}
                />
              ) : (
                <PoemReveal
                  onEnterFinalVerses={handleEnterFinalVerses}
                  onLoveFinaleExplosion={handleLoveFinaleExplosion}
                  onStanzaReveal={() => soundEngine.playStanzaChime()}
                  onCompletePoem={handleCompletePoem}
                />
              )}
            </div>

            {/* RIGHT SIDE: Teddy sitting comfortably (collapsible on mobile in poem) */}
            <div
              style={{
                flex: '0 1 320px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              {scene === 'poem' && (
                <button
                  type="button"
                  onClick={() => setShowMobileTeddy((s) => !s)}
                  className="glass-card mobile-only-toggle"
                  style={{
                    padding: '0.35rem 0.9rem',
                    borderRadius: '9999px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: '#7a2f5c',
                    cursor: 'pointer',
                  }}
                >
                  {showMobileTeddy ? 'Hide Teddy 🧸' : 'Show Teddy 🧸'}
                </button>
              )}
              {(scene !== 'poem' || showMobileTeddy) && (
                <TeddyCharacter
                  mood={getTeddyMood()}
                  size={scene === 'poem' ? 'compact' : 'normal'}
                />
              )}
            </div>
          </div>
        </main>
      )}

      {/* SCENE 6: Final Message */}
      {scene === 'final' && (
        <main
          style={{
            position: 'relative',
            zIndex: 10,
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4.25rem 1.25rem 2rem',
            gap: '1.25rem',
          }}
        >
          <TeddyCharacter mood="holding_small_heart" size="compact" />
          <FinalMessage onReplay={handleReplay} />
        </main>
      )}
    </div>
  );
}

export default App;
