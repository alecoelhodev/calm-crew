import { BaseEntity } from './base-entity';

/** Single record (id `device`), device only, never synced. */
export interface Settings extends BaseEntity {
  pinHash: string | null;
  pinSalt: string | null;
  pinFailedCount: number;
  /** How many times the pad has locked since the last correct PIN; sets the next lock length. */
  pinLockouts: number;
  pinLockedUntil: string | null;
  /** While true, every route except child mode redirects to it. */
  childMode: boolean;
  /** 20–100, the loudest child mode may play, in percent. */
  childVolumeCap: number;
  language: 'es';
  /** When the last backup file was saved; the parent home reminds after 7 days (R1-12). */
  lastBackupAt: string | null;
}
