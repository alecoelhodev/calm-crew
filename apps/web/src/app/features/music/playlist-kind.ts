import { PlaylistKind } from '@calmcrew/domain';

/** URL value for each playlist (`?lista=`), in display order. */
export const LIST_PARAM: Record<PlaylistKind, string> = {
  energy_out: 'energia',
  steady: 'tranquilo',
  calm: 'calma',
};

export const KIND_ORDER: readonly PlaylistKind[] = ['energy_out', 'steady', 'calm'];

export function kindFromParam(param: string | null): PlaylistKind {
  return KIND_ORDER.find((kind) => LIST_PARAM[kind] === param) ?? 'steady';
}

/** Suggested energy for a new track in each list. */
export const DEFAULT_ENERGY: Record<PlaylistKind, 1 | 3 | 4> = {
  energy_out: 4,
  steady: 3,
  calm: 1,
};
