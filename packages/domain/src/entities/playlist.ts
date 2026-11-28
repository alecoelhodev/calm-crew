import { BaseEntity } from './base-entity';

export type PlaylistKind = 'energy_out' | 'steady' | 'calm';
export const PLAYLIST_KINDS: readonly PlaylistKind[] = ['energy_out', 'steady', 'calm'];

/** Exactly three per child, one of each kind. */
export interface Playlist extends BaseEntity {
  childId: string;
  kind: PlaylistKind;
  trackIds: string[];
}
