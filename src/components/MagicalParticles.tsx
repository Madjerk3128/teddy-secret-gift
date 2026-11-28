import React, { useEffect, useRef } from 'react';
import type { BurstParticle } from '../types';

interface MagicalParticlesProps {
  bursts: BurstParticle[];
  dimmed?: boolean;
  intense?: boolean;
}

interface AmbientDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  kind: 'star' | 'heart' | 'dot';
  color: string;
}

interface ActiveBurst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  kind: 'heart' | 'sparkle' | 'flower';
  color: string;
}

const COLORS = ['#ff7eb6', '#ffb3d6', '#d8b4fe', '#ffd6a5', '#ffffff', '#ff5c93'];

export const MagicalParticles: React.FC<MagicalParticlesProps> = ({
  bursts,
  dimmed = false,
  intense = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeBurstsRef = useRef<ActiveBurst[]>([]);
  const seenIdsRef = useRef<Set<number>>(new Set());

  // Queue new burst particles when bursts prop updates
  useEffect(() => {
    for (const b of bursts) {
      if (seenIdsRef.current.has(b.id)) continue;
      seenIdsRef.current.add(b.id);
      const count = b.kind === 'heart' ? 7 : 10;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = 1.2 + Math.random() * 2.8;
        activeBurstsRef.current.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.6,
          life: 0,
          maxLife: 46 + Math.random() * 24,
          size: 8 + Math.random() * 10,
          kind: b.kind,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
    }
    if (seenIdsRef.current.size > 400) {
      seenIdsRef.current.clear();
    }
  }, [bursts]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const ambientCount = intense ? 75 : 46;
    const dots: AmbientDot[] = Array.from({ length: ambientCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.2 - Math.random() * 0.45,
      size: 2.2 + Math.random() * 4.5,
      alpha: 0.3 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      kind: Math.random() < 0.22 ? 'heart' : Math.random() < 0.55 ? 'star' : 'dot',
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));

    const drawHeart = (x: number, y: number, size: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = color;
      ctx.translate(x, y);
      const s = size * 0.06;
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.bezierCurveTo(0, 0, -5, -2, -5, -6);
      ctx.bezierCurveTo(-5, -10, 0, -10, 0, -6);
      ctx.bezierCurveTo(0, -10, 5, -10, 5, -6);
      ctx.bezierCurveTo(5, -2, 0, 0, 0, 3);
      ctx.fill();
      ctx.restore();
    };

    const drawStar = (x: number, y: number, size: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = color;
      ctx.translate(x, y);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
        ctx.lineTo(
          Math.cos(angle + Math.PI / 4) * (size * 0.32),
          Math.sin(angle + Math.PI / 4) * (size * 0.32)
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let frame = 0;
    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      for (const d of dots) {
        d.x += d.vx + Math.sin(frame * 0.015 + d.phase) * 0.18;
        d.y += d.vy;
        if (d.y < -20) {
          d.y = height + 20;
          d.x = Math.random() * width;
        }
        if (d.x < -20) d.x = width + 20;
        if (d.x > width + 20) d.x = -20;

        const twinkle = 0.55 + 0.45 * Math.sin(frame * 0.04 + d.phase);
        const alpha = d.alpha * twinkle * (dimmed ? 0.9 : 0.75);

        if (d.kind === 'heart') {
          drawHeart(d.x, d.y, d.size * 2.1, d.color, alpha);
        } else if (d.kind === 'star') {
          drawStar(d.x, d.y, d.size * 1.15, d.color, alpha);
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Draw interactive burst particles
      const remaining: ActiveBurst[] = [];
      for (const p of activeBurstsRef.current) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.035; // gentle gravity
        const progress = p.life / p.maxLife;
        const alpha = 1 - progress;

        if (p.kind === 'heart') {
          drawHeart(p.x, p.y, p.size * (1 + progress * 0.3), p.color, alpha);
        } else {
          drawStar(p.x, p.y, p.size * 0.65, p.color, alpha);
        }
        remaining.push(p);
      }
      activeBurstsRef.current = remaining;

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [dimmed, intense]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 5,
      }}
    />
  );
};
