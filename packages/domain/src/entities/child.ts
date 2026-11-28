import { BaseEntity } from './base-entity';

/** The one child in the MVP. No full name, birthdate or photo. */
export interface Child extends BaseEntity {
  nickname: string;
  ageBand: string | null;
  calmColor: string | null;
}
