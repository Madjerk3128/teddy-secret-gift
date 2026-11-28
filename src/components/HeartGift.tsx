import React, { useState } from 'react';

interface HeartGiftProps {
  mode: 'ready' | 'letter';
  onCollectHeart: (x: number, y: number) => void;
  onOpenLetter: (x: number, y: number) => void;
}

export const HeartGift: React.FC<HeartGiftProps> = ({
  mode,
  onCollectHeart,
  onOpenLetter,
}) => {
  const [opening, setOpening] = useState(false);

  if (mode === 'ready') {
    return (
      <div
        className="glass-card animate-fade-up"
        style={{
          padding: '1.4rem 1.75rem',
          borderRadius: '28px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.85rem',
          maxWidth: '420px',
        }}
      >
        <p
          className="font-display"
          style={{
            fontSize: '1.25rem',
            fontWeight: 600,
            color: '#6b274e',
          }}
        >
          Look what your love created! 🥹❤️
        </p>

        <p
          style={{
            fontSize: '0.92rem',
            fontWeight: 700,
            letterSpacing: '0.09em',
            color: '#c93877',
          }}
        >
          TEDDY HAS A GIFT FOR YOU!
        </p>

        <button
          type="button"
          className="magical-btn animate-heartbeat"
          onClick={(e) => {
            if (opening) return;
            setOpening(true);
            const rect = e.currentTarget.getBoundingClientRect();
            onCollectHeart(rect.left + rect.width / 2, rect.top + rect.height / 2);
          }}
        >
          💗 TAP TO COLLECT YOUR HEART
        </button>
      </div>
    );
  }

  return (
    <div
      className="glass-card animate-fade-up"
      style={{
        padding: '2.2rem 2rem',
        borderRadius: '32px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.3rem',
        maxWidth: '440px',
        width: '100%',
      }}
    >
      {/* Glowing Magical Letter / Envelope */}
      <div
        className="animate-float animate-pulse-glow"
        style={{
          width: '116px',
          height: '88px',
          borderRadius: '18px',
          background: 'linear-gradient(135deg, #fff5fa 0%, #ffd6ea 60%, #f5c6ff 100%)',
          border: '2px solid rgba(255, 255, 255, 0.95)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          fontSize: '2.4rem',
        }}
      >
        <svg width="70" height="54" viewBox="0 0 70 54" fill="none">
          <rect
            x="2"
            y="2"
            width="66"
            height="50"
            rx="10"
            fill="#fff8fb"
            stroke="#f082b4"
            strokeWidth="2.5"
          />
          <path
            d="M4 6 L35 30 L66 6"
            stroke="#e85898"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M35 37 C35 37 26 31 26 25 C26 21.8 28.6 19.5 31.5 19.5 C33.3 19.5 34.4 20.6 35 21.8 C35.6 20.6 36.7 19.5 38.5 19.5 C41.4 19.5 44 21.8 44 25 C44 31 35 37 35 37 Z"
            fill="#ff4585"
          />
        </svg>
      </div>

      <p
        className="font-display"
        style={{
          fontSize: 'clamp(1.2rem, 3vw, 1.5rem)',
          fontWeight: 600,
          color: '#5a2647',
          lineHeight: 1.45,
        }}
      >
        A little something from my heart to yours... 💌
      </p>

      <button
        type="button"
        className="magical-btn"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          onOpenLetter(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }}
      >
        OPEN YOUR LITTLE GIFT ✨
      </button>
    </div>
  );
};
