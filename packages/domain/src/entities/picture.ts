import { BaseEntity } from './base-entity';

export type PictureKind = 'schedule' | 'calm_card' | 'drawing' | 'coloring' | 'preset';

export interface Picture extends BaseEntity {
  kind: PictureKind;
  fileKey: string;
  label: string;
  voiceClipId?: string;
}
