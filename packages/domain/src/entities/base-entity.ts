/** Fields every stored record has. Timestamps are ISO strings; `updatedAt` decides sync conflicts (newest wins). */
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  /** Set instead of deleting, so deletions also sync. */
  deletedAt: string | null;
}
