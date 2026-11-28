import { BaseEntity } from './base-entity';

/** Single record, device only, never synced. PIN fields are filled in R1-06. */
export interface Settings extends BaseEntity {
  pinHash: string | null;
  pinSalt: string | null;
  pinFailedCount: number;
  pinLockedUntil: string | null;
  /** 0–100, the loudest child mode may play. */
  childVolumeCap: number;
  language: 'es';
}
