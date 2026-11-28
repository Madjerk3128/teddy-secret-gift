export type SceneType =
  | 'surprise'
  | 'meet'
  | 'petting'
  | 'collect_heart'
  | 'poem'
  | 'final';

export type TeddyMood =
  | 'hidden'
  | 'entering'
  | 'idle'
  | 'petted'
  | 'celebrating'
  | 'right_idle'
  | 'looking_at_poem'
  | 'holding_small_heart';

export interface BurstParticle {
  id: number;
  x: number;
  y: number;
  kind: 'heart' | 'sparkle' | 'flower';
}
