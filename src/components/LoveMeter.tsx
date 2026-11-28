import React from 'react';

interface LoveMeterProps {
  love: number;
}

export const LoveMeter: React.FC<LoveMeterProps> = ({ love }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(love)));

  const getMessage = (val: number): string => {
    if (val >= 100) return "YOU FILLED TEDDY'S HEART! 💖";
    if (val >= 75) return 'Almost there! One more little love! 🥺';
    if (val >= 50) return 'Teddy is falling in love with your hugs! 🫂';
    if (val >= 25) return 'Someone is making teddy very happy! 💗';
    return 'Aww! Teddy is getting shy! 🥹';
  };

  // Heart SVG fill level from bottom (y=92) to top (y=8)
  const fillY = 92 - (clamped / 100) * 84;

  return (
    <div
      className="glass-card animate-fade-up"
      style={{
        padding: '1.35rem 1.4rem',
        borderRadius: '26px',
        width: 'min(310px, 90vw)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.85rem',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: '0.82rem',
          fontWeight: 700,
          letterSpacing: '0.12em',
          color: '#b03970',
        }}
      >
        LOVE COLLECTED 💗
      </div>

      {/* Glowing Heart-Shaped Progress Bar */}
      <div
        style={{
          position: 'relative',
          width: '116px',
          height: '108px',
          filter:
            clamped >= 100
              ? 'drop-shadow(0 0 18px rgba(255, 64, 129, 0.78))'
              : 'drop-shadow(0 6px 14px rgba(232, 75, 138, 0.28))',
          transition: 'filter 0.4s ease',
        }}
      >
        <svg viewBox="0 0 100 96" width="100%" height="100%">
          <defs>
            <clipPath id="loveHeartClip">
              <path d="M50 88 C50 88 8 60 8 31 C8 15 21 6 34 6 C42 6 47 11 50 16 C53 11 58 6 66 6 C79 6 92 15 92 31 C92 60 50 88 50 88 Z" />
            </clipPath>
            <linearGradient id="loveHeartGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#ff3377" />
              <stop offset="55%" stopColor="#ff6ea8" />
              <stop offset="100%" stopColor="#ffb3d9" />
            </linearGradient>
          </defs>

          {/* Background Heart */}
          <path
            d="M50 88 C50 88 8 60 8 31 C8 15 21 6 34 6 C42 6 47 11 50 16 C53 11 58 6 66 6 C79 6 92 15 92 31 C92 60 50 88 50 88 Z"
            fill="rgba(255, 224, 238, 0.7)"
            stroke="rgba(255, 255, 255, 0.95)"
            strokeWidth="3"
          />

          {/* Animated Fill */}
          <g clipPath="url(#loveHeartClip)">
            <rect
              x="0"
              y={fillY}
              width="100"
              height="100"
              fill="url(#loveHeartGrad)"
              style={{ transition: 'y 0.28s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </g>

          {/* Glossy highlight */}
          <path
            d="M24 22 C20 26 19 33 21 39"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '1.15rem',
            color: clamped > 48 ? '#ffffff' : '#9c2d62',
            textShadow: clamped > 48 ? '0 1px 6px rgba(130,10,60,0.45)' : 'none',
          }}
        >
          {clamped}%
        </div>
      </div>

      <p
        style={{
          fontSize: '0.96rem',
          fontWeight: 600,
          color: '#5a2d4c',
          lineHeight: 1.4,
          minHeight: '2.6em',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {getMessage(clamped)}
      </p>
    </div>
  );
};
