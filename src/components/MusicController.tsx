import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface MusicControllerProps {
  isMuted: boolean;
  hasStarted: boolean;
  onToggleMute: () => void;
}

export const MusicController: React.FC<MusicControllerProps> = ({
  isMuted,
  hasStarted,
  onToggleMute,
}) => {
  return (
    <button
      type="button"
      onClick={onToggleMute}
      aria-label={isMuted ? 'Turn music on' : 'Turn music off'}
      className="glass-card"
      style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        zIndex: 60,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.45rem',
        padding: '0.55rem 1rem',
        borderRadius: '9999px',
        cursor: 'pointer',
        color: '#5a2d4c',
        fontWeight: 700,
        fontSize: '0.82rem',
        letterSpacing: '0.03em',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      {isMuted || !hasStarted ? (
        <>
          <VolumeX size={16} color="#b84b7c" />
          <span>Music: OFF</span>
        </>
      ) : (
        <>
          <Volume2 size={16} color="#e84b8a" />
          <span>Music: ON</span>
        </>
      )}
    </button>
  );
};
