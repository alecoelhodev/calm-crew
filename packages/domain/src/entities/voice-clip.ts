import { BaseEntity } from './base-entity';

export type VoiceClipPurpose =
  'play' | 'check_in' | 'calm_card' | 'reconnect' | 'rehearsal' | 'label';
export type VoiceEffect = 'robot' | 'tiny' | 'giant' | 'none';

export interface VoiceClip extends BaseEntity {
  childId: string;
  purpose: VoiceClipPurpose;
  fileKey: string;
  effect: VoiceEffect;
}
