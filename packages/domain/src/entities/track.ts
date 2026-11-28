import { BaseEntity } from './base-entity';

export type TrackSource = 'library' | 'recording' | 'upload';
export type Energy = 1 | 2 | 3 | 4 | 5;

export interface Track extends BaseEntity {
  title: string;
  bpm: number;
  energy: Energy;
  source: TrackSource;
  /** Blob key for recordings and uploads; the asset path for library tracks. */
  fileKey: string;
  durationSec: number;
}
