import React from 'react';

interface FinalMessageProps {
  onReplay: () => void;
}

export const FinalMessage: React.FC<FinalMessageProps> = ({ onReplay }) => {
  return (
    <div
      className="glass-card animate-fade-up"
      style={{
        padding: 'clamp(1.75rem, 4vw, 2.6rem)',
        borderRadius: '32px',
        maxWidth: '520px',
        width: '100%',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.35rem',
      }}
    >
      <div
        className="font-poem"
        style={{
          fontSize: 'clamp(1.3rem, 3.3vw, 1.68rem)',
          fontWeight: 600,
          color: '#5a2647',
          lineHeight: 1.6,
        }}
      >
        <p>Some gifts are wrapped in boxes...</p>
        <p style={{ marginTop: '0.55rem', color: '#c03572', fontWeight: 700 }}>
          But the best ones are wrapped in love. 💗
        </p>
      </div>

      <div
        style={{
          width: '64px',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #ff7eb6, transparent)',
        }}
      />

      <div
        className="font-handwritten"
        style={{
          fontSize: 'clamp(1.65rem, 4vw, 2.1rem)',
          fontWeight: 700,
          color: '#7a2254',
          lineHeight: 1.35,
        }}
      >
        <p>Forever your teddy,</p>
        <p>With unlimited love... 🫂</p>
      </div>

      <button
        type="button"
        onClick={onReplay}
        className="magical-btn"
        style={{ marginTop: '0.5rem' }}
      >
        EXPERIENCE THE MAGIC AGAIN 🧸
      </button>
    </div>
  );
};
