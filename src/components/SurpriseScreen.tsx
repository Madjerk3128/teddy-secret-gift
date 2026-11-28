import React, { useState } from 'react';

interface SurpriseScreenProps {
  onReveal: (x: number, y: number) => void;
}

export const SurpriseScreen: React.FC<SurpriseScreenProps> = ({ onReveal }) => {
  const [bursting, setBursting] = useState(false);

  const handleTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (bursting) return;
    setBursting(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    window.setTimeout(() => {
      onReveal(cx, cy);
    }, 520);
  };

  return (
    <div
      style={{
        position: 'relative',
        zIndex: 10,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.25rem',
        textAlign: 'center',
      }}
    >
      <div
        className="animate-fade-up"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.75rem',
          maxWidth: '520px',
        }}
      >
        <p
          className="font-display"
          style={{
            fontSize: 'clamp(1.35rem, 3.6vw, 1.95rem)',
            fontWeight: 600,
            color: '#5c2d4a',
            lineHeight: 1.4,
            textShadow: '0 2px 18px rgba(255, 255, 255, 0.8)',
          }}
        >
          Someone has a little surprise for you... 🥹💗
        </p>

        <div style={{ position: 'relative', margin: '0.5rem 0' }}>
          {bursting && (
            <div
              style={{
                position: 'absolute',
                inset: '-30px',
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,140,198,0.65) 45%, transparent 72%)',
                animation: 'burstOut 0.6s ease-out forwards',
                pointerEvents: 'none',
              }}
            />
          )}

          <button
            type="button"
            onClick={handleTap}
            aria-label="Tap to reveal your surprise"
            className="animate-heartbeat animate-pulse-glow"
            style={{
              width: '132px',
              height: '132px',
              borderRadius: '50%',
              border: '2px solid rgba(255, 255, 255, 0.9)',
              background:
                'radial-gradient(circle at 35% 30%, #fff8fc 0%, #ffd6ea 55%, #f5b8df 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'transform 0.3s ease',
            }}
          >
            {/* Custom glowing mini plush teddy icon */}
            <svg
              width="74"
              height="74"
              viewBox="0 0 80 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="22" cy="24" r="10" fill="#c98a5b" />
              <circle cx="22" cy="24" r="5.5" fill="#f7a8c4" />
              <circle cx="58" cy="24" r="10" fill="#c98a5b" />
              <circle cx="58" cy="24" r="5.5" fill="#f7a8c4" />
              <circle cx="40" cy="40" r="22" fill="#c98a5b" />
              <ellipse cx="40" cy="46" rx="10" ry="8" fill="#f8e2ce" />
              <ellipse cx="40" cy="43" rx="3.8" ry="2.6" fill="#3b1f26" />
              <circle cx="31.5" cy="36" r="2.8" fill="#1e1318" />
              <circle cx="48.5" cy="36" r="2.8" fill="#1e1318" />
              <circle cx="32.4" cy="35" r="0.9" fill="#ffffff" />
              <circle cx="49.4" cy="35" r="0.9" fill="#ffffff" />
              <ellipse cx="26" cy="42" rx="4" ry="2.3" fill="#ff7aa8" opacity="0.6" />
              <ellipse cx="54" cy="42" rx="4" ry="2.3" fill="#ff7aa8" opacity="0.6" />
              <path
                d="M35.5 48.5C37.5 51 42.5 51 44.5 48.5"
                stroke="#3b1f26"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <button
          type="button"
          onClick={handleTap}
          className="magical-btn"
          style={{ fontSize: '0.92rem' }}
        >
          ✨ TAP TO REVEAL YOUR SURPRISE ✨
        </button>
      </div>
    </div>
  );
};
