import { Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BaseEntity } from '@calmcrew/domain';
import { liveQuery, Table } from 'dexie';
import { from } from 'rxjs';

/** What callers write: the entity without the fields the repository manages. */
export type Draft<T extends BaseEntity> = Omit<T, 'createdAt' | 'updatedAt' | 'deletedAt'>;

/** Typed access to one table. Writes stamp `createdAt`/`updatedAt`; deletes are soft so they can sync later. */
export class Repository<T extends BaseEntity> {
  constructor(private readonly table: Table<T, string>) {}

  get(id: string): Promise<T | undefined> {
    return this.table.get(id);
  }

  list(): Promise<T[]> {
    return this.table.filter(isLive).toArray();
  }

  /** Creates or replaces the record. Keeps `createdAt` and `deletedAt` of an existing one. */
  put(draft: Draft<T>): Promise<T> {
    return this.table.db.transaction('rw', this.table, async () => {
      const existing = await this.table.get(draft.id);
      const now = new Date().toISOString();
      const record = {
        ...draft,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        deletedAt: existing?.deletedAt ?? null,
      } as T;
      await this.table.put(record);
      return record;
    });
  }

  /** Marks the record deleted. Returns false if there is no such record. */
  async softDelete(id: string): Promise<boolean> {
    const now = new Date().toISOString();
    return (await this.table.update(id, { deletedAt: now, updatedAt: now } as never)) === 1;
  }

  /** Live, non-deleted records; `undefined` until the first read. Call it in an injection context. */
  liveList(): Signal<T[] | undefined> {
    return toSignal(from(liveQuery(() => this.list())));
  }
}

function isLive(record: BaseEntity): boolean {
  return record.deletedAt === null;
}
